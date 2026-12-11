
from rest_framework import serializers

from .models import (
    Order,
    OrderItem,
    MarketplaceOrder,
    MarketplaceOrderItem,
)
from inventory.serializers import ProductSerializer


# ==========================================
# EXISTING FARMER AGRI STORE SERIALIZERS
# ==========================================

class OrderItemSerializer(serializers.ModelSerializer):
    product = ProductSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)

    class Meta:
        model = OrderItem
        fields = (
            "id",
            "product",
            "product_id",
            "quantity",
            "unit_price",
            "subtotal",
        )
        read_only_fields = (
            "id",
            "unit_price",
            "subtotal",
        )


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    farmer_name = serializers.ReadOnlyField(
        source="farmer.username"
    )

    class Meta:
        model = Order
        fields = (
            "id",
            "order_number",
            "farmer",
            "farmer_name",
            "total_amount",
            "status",
            "shipping_address",
            "created_at",
            "updated_at",
            "items",
            "is_deleted",
        )
        read_only_fields = (
            "id",
            "order_number",
            "farmer",
            "total_amount",
            "created_at",
            "updated_at",
            "is_deleted",
        )


# ==========================================
# BUYER MARKETPLACE ORDER SERIALIZERS
# ==========================================

class MarketplaceOrderItemSerializer(serializers.ModelSerializer):
    seller_name = serializers.CharField(
        source="seller.username",
        read_only=True,
    )

    class Meta:
        model = MarketplaceOrderItem
        fields = (
            "id",
            "listing",
            "listing_title",
            "crop_name",
            "seller",
            "seller_name",
            "unit",
            "quantity",
            "unit_price",
            "subtotal",
            "fulfillment_status",
        )
        read_only_fields = fields


class MarketplaceOrderSerializer(serializers.ModelSerializer):
    buyer_name = serializers.CharField(
        source="buyer.username",
        read_only=True,
    )

    items = MarketplaceOrderItemSerializer(
        many=True,
        read_only=True,
    )

    class Meta:
        model = MarketplaceOrder
        fields = (
            "id",
            "order_number",
            "buyer",
            "buyer_name",
            "total_amount",
            "status",
            "payment_status",
            "shipping_address",
            "created_at",
            "updated_at",
            "items",
        )
        read_only_fields = fields


# ==========================================
# FARMER MARKETPLACE SALES SERIALIZER
# ==========================================

class MarketplaceSaleSerializer(serializers.ModelSerializer):
    order_number = serializers.CharField(
        source="order.order_number",
        read_only=True,
    )

    buyer = serializers.IntegerField(
        source="order.buyer_id",
        read_only=True,
    )

    buyer_name = serializers.CharField(
        source="order.buyer.username",
        read_only=True,
    )

    buyer_email = serializers.EmailField(
        source="order.buyer.email",
        read_only=True,
    )

    seller_name = serializers.CharField(
        source="seller.username",
        read_only=True,
    )

    shipping_address = serializers.CharField(
        source="order.shipping_address",
        read_only=True,
    )

    payment_status = serializers.CharField(
        source="order.payment_status",
        read_only=True,
    )

    order_date = serializers.DateTimeField(
        source="order.created_at",
        read_only=True,
    )

    class Meta:
        model = MarketplaceOrderItem
        fields = (
            "id",
            "order",
            "order_number",
            "buyer",
            "buyer_name",
            "buyer_email",
            "seller",
            "seller_name",
            "shipping_address",
            "payment_status",
            "order_date",
            "listing",
            "listing_title",
            "crop_name",
            "unit",
            "quantity",
            "unit_price",
            "subtotal",
            "fulfillment_status",
        )
        read_only_fields = fields
