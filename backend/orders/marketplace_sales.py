
from django.db import transaction
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from rest_framework.exceptions import ValidationError

from .models import MarketplaceOrder, MarketplaceOrderItem
from .serializers import MarketplaceOrderSerializer
from .services import place_marketplace_order_atomic

class MarketplaceOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "buyer":
            return Response(
                {"detail": "Only buyers can view their marketplace purchases."},
                status=status.HTTP_403_FORBIDDEN,
            )

        orders = MarketplaceOrder.objects.filter(
            buyer=request.user,
            is_deleted=False,
        ).prefetch_related("items").order_by("-created_at")

        serializer = MarketplaceOrderSerializer(orders, many=True)

        return Response(serializer.data, status=status.HTTP_200_OK)

    def post(self, request):
        if request.user.role != "buyer":
            return Response(
                {"detail": "Only buyer accounts can place marketplace orders."},
                status=status.HTTP_403_FORBIDDEN,
            )

        items_data = request.data.get("items", [])
        shipping_address = request.data.get("shipping_address", "")

        if not isinstance(items_data, list):
            return Response(
                {"detail": "Order items must be provided as a list."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not shipping_address or not str(shipping_address).strip():
            return Response(
                {"detail": "Delivery or collection address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            order = place_marketplace_order_atomic(
                buyer=request.user,
                items_data=items_data,
                shipping_address=str(shipping_address).strip(),
            )

            serializer = MarketplaceOrderSerializer(order)

            return Response(
                serializer.data,
                status=status.HTTP_201_CREATED,
            )

        except ValidationError:
            raise

        except Exception as exc:
            print(f"[MARKETPLACE ORDER ERROR] {exc}")

            return Response(
                {"detail": "An unexpected error occurred while creating your marketplace order."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

class MarketplaceSalesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != "farmer":
            return Response(
                {"detail": "Only farmers can view marketplace sales."},
                status=status.HTTP_403_FORBIDDEN,
            )

        items = MarketplaceOrderItem.objects.filter(
            seller=request.user,
        ).select_related(
            "order__buyer",
            "listing",
            "seller",
        ).order_by("-order__created_at")

        grouped = {}

        for item in items:
            order = item.order

            if order.is_deleted:
                continue

            if order.id not in grouped:
                grouped[order.id] = {
                    "id": order.id,
                    "order_number": order.order_number,
                    "buyer_name": (
                        order.buyer.get_full_name()
                        or order.buyer.username
                    ),
                    "buyer_contact": order.buyer.phone or "",
                    "status": order.status,
                    "payment_status": order.payment_status,
                    "total_amount": str(order.total_amount),
                    "created_at": order.created_at,
                    "items": [],
                }

            grouped[order.id]["items"].append({
                "id": item.id,
                "listing": item.listing_id,
                "listing_title": item.listing_title,
                "crop_name": item.crop_name,
                "unit": item.unit,
                "quantity": str(item.quantity),
                "unit_price": str(item.unit_price),
                "subtotal": str(item.subtotal),
                "fulfillment_status": item.fulfillment_status,
            })

        return Response(
            list(grouped.values()),
            status=status.HTTP_200_OK,
        )

    def patch(self, request):
        if request.user.role != "farmer":
            return Response(
                {"detail": "Only farmers can update marketplace sales."},
                status=status.HTTP_403_FORBIDDEN,
            )

        item_id = request.data.get("item_id")
        new_status = request.data.get("fulfillment_status")

        allowed = {
            "pending",
            "confirmed",
            "processing",
            "ready",
            "dispatched",
            "delivered",
            "cancelled",
        }

        if not item_id:
            return Response(
                {"detail": "Marketplace order item ID is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_status not in allowed:
            return Response(
                {"detail": "Invalid fulfillment status."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            with transaction.atomic():
                item = MarketplaceOrderItem.objects.select_for_update().get(
                    id=item_id,
                    seller=request.user,
                )

                item.fulfillment_status = new_status
                item.save(update_fields=["fulfillment_status"])

        except MarketplaceOrderItem.DoesNotExist:
            return Response(
                {"detail": "Marketplace sale not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response(
            {
                "id": item.id,
                "fulfillment_status": item.fulfillment_status,
            },
            status=status.HTTP_200_OK,
        )