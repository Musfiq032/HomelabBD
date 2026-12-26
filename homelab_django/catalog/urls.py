from django.urls import path

from . import views

app_name = "catalog"

# পুরনো Next.js সাইটের URL-ই রাখা হলো (/diagnostic, /package), যাতে পুরনো লিংক ও Google-এ থাকা পেজ কাজ করে।
urlpatterns = [
    path("diagnostic/", views.service_list, name="service_list"),
    path("diagnostic/suggest/", views.service_suggest, name="service_suggest"),  # slug-এর আগে থাকতে হবে
    path("diagnostic/<str:slug>/", views.service_detail, name="service_detail"),
    path("package/", views.package_list, name="package_list"),
    path("package/<str:slug>/", views.package_detail, name="package_detail"),
]
