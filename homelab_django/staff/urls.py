from django.urls import path

from . import views

app_name = "staff"

urlpatterns = [
    path("", views.dashboard, name="dashboard"),
    path("home/", views.home, name="home"),
    path("orders/", views.order_list, name="order_list"),
    path("orders/new/", views.order_create, name="order_create"),
    path("orders/search/", views.order_search, name="order_search"),
    path("orders/customer/", views.customer_lookup, name="customer_lookup"),
    path("orders/<str:order_id>/move/", views.order_move, name="order_move"),
    path("orders/<str:order_id>/peek/", views.order_peek, name="order_peek"),
    path("orders/<str:order_id>/", views.order_detail, name="order_detail"),
    path("orders/<str:order_id>/invoice/", views.order_invoice, name="order_invoice"),
    path("reports/", views.reports, name="reports"),
    path("collections/", views.assignments, name="assignments"),
    path("collections/<int:pk>/update/", views.assignment_update, name="assignment_update"),
    path("my-collections/", views.my_collections, name="my_collections"),
    path("prescriptions/", views.prescriptions, name="prescriptions"),
    path("notifications/", views.notifications, name="notifications"),
    path("notifications/poll/", views.notifications_poll, name="notifications_poll"),
]
