from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import OrderViewSet
from .marketplace_sales import (
    MarketplaceOrdersView,
    MarketplaceSalesView,
)

router = DefaultRouter()
router.register(r'', OrderViewSet, basename='order')

urlpatterns = [
    path('marketplace/', MarketplaceOrdersView.as_view(), name='marketplace-orders'),
    path('marketplace-sales/', MarketplaceSalesView.as_view(), name='marketplace-sales'),
]

urlpatterns += router.urls
