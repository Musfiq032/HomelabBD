from django.urls import path
from django.views.generic import RedirectView

from . import views

app_name = "orders"

urlpatterns = [
    path("cart/", views.cart_detail, name="cart"),
    path("cart-details/", RedirectView.as_view(pattern_name="orders:cart", permanent=True)),  # পুরনো URL
    path("cart/add/<int:service_id>/", views.cart_add_service, name="cart_add_service"),
    path("cart/remove/<int:service_id>/", views.cart_remove_service, name="cart_remove_service"),
    path("cart/package/<int:package_id>/", views.cart_add_package, name="cart_add_package"),
    path("cart/package/remove/", views.cart_remove_package, name="cart_remove_package"),
    path("cart/lab/", views.cart_set_lab, name="cart_set_lab"),
    path("cart/coupon/", views.cart_coupon, name="cart_coupon"),
    path("checkout/", views.checkout, name="checkout"),
    path("my-orders/", views.my_orders, name="my_orders"),
    path("orders/<str:order_id>/", views.order_detail, name="order_detail"),
    path("orders/<str:order_id>/again/", views.order_again, name="order_again"),
    path("track/", views.track_order, name="track"),
    path("report-login/", RedirectView.as_view(pattern_name="orders:track", query_string=True)),  # পুরনো URL
    path("upload-prescription/", views.upload_prescription, name="upload_prescription"),
]
