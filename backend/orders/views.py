
from django.db import transaction

from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework.exceptions import PermissionDenied

from .models import (
    Order,
    MarketplaceOrder,
    MarketplaceOrderItem,
)
from .serializers import (
    OrderSerializer,
    MarketplaceOrderSerializer,
    MarketplaceSaleSerializer,
)
from .services import (
    place_order_atomic,
    place_marketplace_order_atomic,
)


class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        queryset = Order.objects.filter(is_deleted=False)

        role = getattr(user, "role", "").lower()

        if role == "farmer":
            return queryset.filter(farmer=user).order_by("-created_at")

        if role in ["admin", "manager"]:
            return queryset.order_by("-created_at")

        return queryset.none()

    def create(self, request, *args, **kwargs):
        if getattr(request.user, "role", "").lower() != "farmer":
            raise PermissionDenied(
                "This checkout is for farmer-store purchases. "
                "Use the marketplace checkout for produce orders."
            )

        items_data = request.data.get("items", [])
        shipping_address = request.data.get(
            "shipping_address",
            getattr(request.user, "address", "") or "Standard Farm Address",
        )

        order = place_order_atomic(
            user=request.user,
            items_data=items_data,
            shipping_address=shipping_address,
        )

        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(
        detail=False,
        methods=["get", "post"],
        url_path="marketplace",
        permission_classes=[permissions.IsAuthenticated],
    )
    def marketplace(self, request):
        if getattr(request.user, "role", "").lower() != "buyer":
            raise PermissionDenied(
                "Only buyer accounts can access marketplace orders."
            )

        if request.method == "GET":
            orders = (
                MarketplaceOrder.objects.filter(
                    buyer=request.user,
                    is_deleted=False,
                )
                .prefetch_related("items")
                .order_by("-created_at")
            )

            serializer = MarketplaceOrderSerializer(orders, many=True)
            return Response(serializer.data)

        items_data = request.data.get("items", [])
        shipping_address = request.data.get("shipping_address", "").strip()

        if not shipping_address:
            return Response(
                {
                    "shipping_address": [
                        "Please provide a delivery or collection address."
                    ]
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        order = place_marketplace_order_atomic(
            buyer=request.user,
            items_data=items_data,
            shipping_address=shipping_address,
        )

        serializer = MarketplaceOrderSerializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)

    @action(
        detail=False,
        methods=["get", "patch"],
        url_path="marketplace-sales",
        permission_classes=[permissions.IsAuthenticated],
    )
    def marketplace_sales(self, request):
        if getattr(request.user, "role", "").lower() != "farmer":
            raise PermissionDenied(
                "Only farmers can access their marketplace sales."
            )

        if request.method == "GET":
            sales = (
                MarketplaceOrderItem.objects.filter(
                    seller=request.user,
                    order__is_deleted=False,
                )
                .select_related("order", "order__buyer", "listing")
                .order_by("-order__created_at")
            )

            serializer = MarketplaceSaleSerializer(sales, many=True)
            return Response(serializer.data)

        item_id = request.data.get("item_id")
        new_status = request.data.get("fulfillment_status")

        allowed_statuses = [
            "pending",
            "confirmed",
            "processing",
            "ready",
            "dispatched",
            "delivered",
            "cancelled",
        ]

        if not item_id:
            return Response(
                {"item_id": ["An order item ID is required."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status not in allowed_statuses:
            return Response(
                {"fulfillment_status": ["Invalid fulfilment status."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            try:
                sale = (
                    MarketplaceOrderItem.objects.select_for_update()
                    .select_related("order", "order__buyer", "listing")
                    .get(
                        id=item_id,
                        seller=request.user,
                        order__is_deleted=False,
                    )
                )
            except MarketplaceOrderItem.DoesNotExist:
                return Response(
                    {"error": "Sale not found or you do not own this sale."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if sale.fulfillment_status == "delivered":
                return Response(
                    {"error": "A delivered sale cannot be changed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if sale.fulfillment_status == "cancelled":
                return Response(
                    {"error": "A cancelled sale cannot be changed."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            sale.fulfillment_status = new_status
            sale.save(update_fields=["fulfillment_status"])

        return Response(MarketplaceSaleSerializer(sale).data)

    @action(
        detail=True,
        methods=["patch"],
        permission_classes=[permissions.IsAuthenticated],
    )
    def update_status(self, request, pk=None):
        if getattr(request.user, "role", "").lower() not in [
            "admin",
            "manager",
        ]:
            return Response(
                {"error": "Permission denied"},
                status=status.HTTP_403_FORBIDDEN,
            )

        order = self.get_object()
        new_status = request.data.get("status")

        allowed_statuses = [
            "placed",
            "confirmed",
            "shipped",
            "delivered",
            "cancelled",
        ]

        if new_status not in allowed_statuses:
            return Response(
                {"error": "Invalid status"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])

        return Response(self.get_serializer(order).data)

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        instance.is_deleted = True
        instance.save(update_fields=["is_deleted", "updated_at"])
        return Response(status=status.HTTP_204_NO_CONTENT)
