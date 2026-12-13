from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied

from accounts.permissions import IsAgricultureUser, IsFarmerOrAdmin
from .models import Land, SoilData
from .serializers import LandSerializer, SoilDataSerializer


class LandViewSet(viewsets.ModelViewSet):
    serializer_class = LandSerializer

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsFarmerOrAdmin()]
        return [IsAgricultureUser()]

    def get_queryset(self):
        user = self.request.user
        queryset = Land.objects.filter(is_deleted=False)

        if user.role == "farmer":
            queryset = queryset.filter(owner=user)

        return queryset.order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_deleted = True
        instance.save(update_fields=["is_deleted"])
        return Response(status=status.HTTP_204_NO_CONTENT)


class SoilDataViewSet(viewsets.ModelViewSet):
    serializer_class = SoilDataSerializer

    def get_permissions(self):
        if self.action in ["create", "update", "partial_update", "destroy"]:
            return [IsFarmerOrAdmin()]
        return [IsAgricultureUser()]

    def get_queryset(self):
        user = self.request.user
        queryset = SoilData.objects.filter(is_deleted=False)

        if user.role == "farmer":
            queryset = queryset.filter(land__owner=user)

        land_id = self.request.query_params.get("land")
        if land_id:
            queryset = queryset.filter(land_id=land_id)

        return queryset.order_by("-sample_date", "-created_at")

    def perform_create(self, serializer):
        land = serializer.validated_data.get("land")

        if self.request.user.role == "farmer":
            if not land or land.owner_id != self.request.user.id:
                raise PermissionDenied(
                    "You can only add soil records to your own farm."
                )

        serializer.save()

    def perform_update(self, serializer):
        land = serializer.validated_data.get(
            "land", serializer.instance.land
        )

        if self.request.user.role == "farmer":
            if land.owner_id != self.request.user.id:
                raise PermissionDenied(
                    "You can only update soil records belonging to your own farm."
                )

        serializer.save()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_deleted = True
        instance.save(update_fields=["is_deleted"])
        return Response(status=status.HTTP_204_NO_CONTENT)
