
import uuid
from decimal import Decimal, InvalidOperation

from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import (
    Order,
    OrderItem,
    MarketplaceOrder,
    MarketplaceOrderItem,
)
from inventory.models import Product
from marketplace.models import MarketplaceListing


try:
    from django_q.tasks import async_task
except ImportError:
    async_task = None


def send_order_confirmation_notification(order_id: int):
    try:
        order = Order.objects.get(id=order_id)
        print(
            f"[ASYNC TASK] Order Confirmation sent to "
            f"{order.farmer.email or order.farmer.username} "
            f"for Order #{order.order_number}"
        )
        return True
    except Order.DoesNotExist:
        return False


# ---------------------------------------------------------
# EXISTING FARMER STORE ORDER SERVICE
# ---------------------------------------------------------

def place_order_atomic(user, items_data: list, shipping_address: str) -> Order:
    if not items_data:
        raise ValidationError("Order must contain at least one item.")

    with transaction.atomic():
        order_number = f"AGR-{uuid.uuid4().hex[:8].upper()}"

        order = Order.objects.create(
            order_number=order_number,
            farmer=user,
            total_amount=Decimal("0.00"),
            status="placed",
            shipping_address=shipping_address,
        )

        total = Decimal("0.00")

        for item in items_data:
            product_id = item.get("product_id")

            try:
                raw_quantity = Decimal(str(item.get("quantity", 1)))

                if (
                    not raw_quantity.is_finite()
                    or raw_quantity != raw_quantity.to_integral_value()
                ):
                    raise ValidationError(
                        "Store product quantity must be a whole number."
                    )

                quantity = int(raw_quantity)

            except (TypeError, ValueError, ArithmeticError):
                raise ValidationError(
                    "Store product quantity must be a whole number."
                )

            if quantity <= 0:
                raise ValidationError("Quantity must be greater than zero.")

            try:
                product = Product.objects.select_for_update().get(
                    id=product_id,
                    is_deleted=False,
                )
            except Product.DoesNotExist:
                raise ValidationError(f"Product ID {product_id} not found.")

            if product.stock < quantity:
                raise ValidationError(
                    f"Insufficient stock for {product.name}. "
                    f"Available: {product.stock}, requested: {quantity}"
                )

            product.stock -= quantity
            product.save(update_fields=["stock"])

            unit_price = Decimal(str(product.price_per_unit))
            subtotal = unit_price * quantity
            total += subtotal

            OrderItem.objects.create(
                order=order,
                product=product,
                quantity=quantity,
                unit_price=unit_price,
                subtotal=subtotal,
            )

        order.total_amount = total
        order.save(update_fields=["total_amount"])

    if async_task:
        try:
            async_task(
                "orders.services.send_order_confirmation_notification",
                order.id,
            )
        except Exception as exc:
            print(f"[ORDER NOTIFICATION] Task skipped safely: {exc}")

    return order


# ---------------------------------------------------------
# NEW BUYER MARKETPLACE ORDER SERVICE
# ---------------------------------------------------------

def place_marketplace_order_atomic(
    buyer,
    items_data: list,
    shipping_address: str,
) -> MarketplaceOrder:

    if not items_data:
        raise ValidationError("Your marketplace cart is empty.")

    if getattr(buyer, "role", "").lower() != "buyer":
        raise ValidationError("Only buyer accounts can place marketplace orders.")

    # Combine repeated listing IDs so the same listing is not
    # accidentally processed more than once in one order.
    combined_items = {}

    for item in items_data:
        listing_id = item.get("listing_id")

        try:
            quantity = Decimal(str(item.get("quantity", "")))
        except (InvalidOperation, TypeError, ValueError):
            raise ValidationError("Each item must have a valid quantity.")

        if not quantity.is_finite() or quantity <= 0:
            raise ValidationError("Quantity must be greater than zero.")

        if not listing_id:
            raise ValidationError("Each marketplace item needs a listing_id.")

        try:
            listing_id = int(listing_id)
        except (TypeError, ValueError):
            raise ValidationError("Invalid marketplace listing ID.")

        combined_items[listing_id] = (
            combined_items.get(listing_id, Decimal("0.00")) + quantity
        )

    with transaction.atomic():
        order = MarketplaceOrder.objects.create(
            order_number=f"AGM-{uuid.uuid4().hex[:8].upper()}",
            buyer=buyer,
            total_amount=Decimal("0.00"),
            status="placed",
            payment_status="pending",
            shipping_address=shipping_address,
        )

        total = Decimal("0.00")

        for listing_id, quantity in combined_items.items():
            try:
                listing = MarketplaceListing.objects.select_for_update().get(
                    id=listing_id,
                    is_deleted=False,
                    status="Active",
                )
            except MarketplaceListing.DoesNotExist:
                raise ValidationError(
                    f"Marketplace listing {listing_id} is no longer available."
                )

            if listing.seller_id == buyer.id:
                raise ValidationError(
                    f"You cannot purchase your own listing: {listing.title}."
                )

            if quantity > listing.quantity:
                raise ValidationError(
                    f"Not enough {listing.title} available. "
                    f"Available: {listing.quantity} {listing.unit}; "
                    f"requested: {quantity}."
                )

            unit_price = Decimal(str(listing.price_per_unit))
            subtotal = unit_price * quantity
            total += subtotal

            MarketplaceOrderItem.objects.create(
                order=order,
                listing=listing,
                seller=listing.seller,
                listing_title=listing.title,
                crop_name=listing.crop_name,
                unit=listing.unit,
                quantity=quantity,
                unit_price=unit_price,
                subtotal=subtotal,
            )

            listing.quantity -= quantity

            if listing.quantity == 0:
                listing.status = "Sold"

            listing.save(update_fields=["quantity", "status", "updated_at"])

        order.total_amount = total
        order.save(update_fields=["total_amount"])

    return order
