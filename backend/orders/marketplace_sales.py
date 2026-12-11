from django.db import transaction
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from .models import MarketplaceOrder, MarketplaceOrderItem
from .serializers import MarketplaceOrderSerializer


class MarketplaceOrdersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'buyer':
            return Response(
                {'detail': 'Only buyers can view their marketplace purchases.'},
                status=status.HTTP_403_FORBIDDEN
            )

        orders = MarketplaceOrder.objects.filter(
            buyer=request.user
        ).prefetch_related('items').order_by('-created_at')

        return Response(
            MarketplaceOrderSerializer(orders, many=True).data
        )

    def post(self, request):
        from .services import place_marketplace_order

        order = place_marketplace_order(
            user=request.user,
            items_data=request.data.get('items', []),
            shipping_address=request.data.get('shipping_address', '')
        )

        return Response(
            MarketplaceOrderSerializer(order).data,
            status=status.HTTP_201_CREATED
        )


class MarketplaceSalesView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'farmer':
            return Response(
                {'detail': 'Only farmers can view marketplace sales.'},
                status=status.HTTP_403_FORBIDDEN
            )

        items = MarketplaceOrderItem.objects.filter(
            seller=request.user
        ).select_related(
            'order', 'listing', 'buyer' if False else 'seller'
        ).order_by('-order__created_at')

        grouped = {}

        for item in items:
            order = item.order

            if order.id not in grouped:
                grouped[order.id] = {
                    'id': order.id,
                    'order_number': order.order_number,
                    'buyer_name': (
                        order.buyer.get_full_name()
                        or order.buyer.username
                    ),
                    'buyer_contact': order.buyer.phone or '',
                    'status': order.status,
                    'payment_status': order.payment_status,
                    'total_amount': str(order.total_amount),
                    'created_at': order.created_at,
                    'items': []
                }

            grouped[order.id]['items'].append({
                'id': item.id,
                'listing': item.listing_id,
                'listing_title': item.listing_title,
                'crop_name': item.crop_name,
                'unit': item.unit,
                'quantity': str(item.quantity),
                'unit_price': str(item.unit_price),
                'subtotal': str(item.subtotal),
                'fulfillment_status': item.fulfillment_status
            })

        return Response(list(grouped.values()))

    def patch(self, request):
        if request.user.role != 'farmer':
            return Response(
                {'detail': 'Only farmers can update marketplace sales.'},
                status=status.HTTP_403_FORBIDDEN
            )

        item_id = request.data.get('item_id')
        new_status = request.data.get('fulfillment_status')

        allowed = {
            'pending', 'confirmed', 'processing',
            'ready', 'dispatched', 'delivered', 'cancelled'
        }

        if new_status not in allowed:
            return Response(
                {'detail': 'Invalid fulfillment status.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            with transaction.atomic():
                item = MarketplaceOrderItem.objects.select_for_update().get(
                    id=item_id,
                    seller=request.user
                )
                item.fulfillment_status = new_status
                item.save(update_fields=['fulfillment_status'])
        except MarketplaceOrderItem.DoesNotExist:
            return Response(
                {'detail': 'Marketplace sale not found.'},
                status=status.HTTP_404_NOT_FOUND
            )

        return Response({
            'id': item.id,
            'fulfillment_status': item.fulfillment_status
        })
