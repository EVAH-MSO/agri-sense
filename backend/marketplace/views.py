
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from .models import MarketplaceListing, ListingInquiry
from .serializers import (
    MarketplaceListingSerializer,
    ListingInquirySerializer,
)


class MarketplaceListingViewSet(viewsets.ModelViewSet):
    serializer_class = MarketplaceListingSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]

    def get_queryset(self):
        queryset = MarketplaceListing.objects.filter(is_deleted=False)
        user = self.request.user

        # For editing and deleting, retrieve the listing first.
        # Ownership is checked separately before saving or deleting.
        if self.action in ["update", "partial_update", "destroy"]:
            return queryset

        my_listings_param = (
            self.request.query_params.get("my_listings", "false").lower()
        )
        my_listings = my_listings_param in ["true", "1", "yes"]

        crop = self.request.query_params.get("crop")
        location = self.request.query_params.get("location")
        status_param = self.request.query_params.get("status", "Active")

        if my_listings:
            if not user.is_authenticated:
                return queryset.none()

            if str(getattr(user, "role", "")).lower() != "farmer":
                return queryset.none()

            queryset = queryset.filter(seller=user)

            if status_param != "All":
                queryset = queryset.filter(status=status_param)
        else:
            queryset = queryset.filter(status="Active")

        if crop and crop != "All":
            queryset = queryset.filter(crop_name__icontains=crop)

        if location:
            queryset = queryset.filter(location__icontains=location)

        return queryset.order_by("-id")

    def _check_farmer_owner(self, instance):
        user = self.request.user

        if not user.is_authenticated:
            raise PermissionDenied("You must log in to manage listings.")

        if str(getattr(user, "role", "")).lower() != "farmer":
            raise PermissionDenied("Only farmers can manage produce listings.")

        if instance.seller_id != user.id:
            raise PermissionDenied("You can only manage your own listings.")

    def perform_create(self, serializer):
        user = self.request.user

        if not user.is_authenticated:
            raise PermissionDenied("You must log in to post a listing.")

        if str(getattr(user, "role", "")).lower() != "farmer":
            raise PermissionDenied(
                "Only farmers are allowed to post produce listings."
            )

        serializer.save(
            seller=user,
            contact_phone=(
                self.request.data.get("contact_phone")
                or getattr(user, "phone", "")
                or ""
            ),
        )

    def perform_update(self, serializer):
        self._check_farmer_owner(serializer.instance)
        serializer.save(seller=self.request.user)

    def perform_destroy(self, instance):
        self._check_farmer_owner(instance)
        instance.is_deleted = True
        instance.save(update_fields=["is_deleted"])

    @action(
        detail=True,
        methods=["post"],
        permission_classes=[permissions.AllowAny],
    )
    def inquire(self, request, pk=None):
        listing = self.get_object()

        if listing.status != "Active":
            return Response(
                {"error": "This listing is no longer available."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = ListingInquirySerializer(data=request.data)

        if serializer.is_valid():
            buyer_user = (
                request.user if request.user.is_authenticated else None
            )

            serializer.save(
                listing=listing,
                buyer=buyer_user,
            )

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED,
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST,
        )
