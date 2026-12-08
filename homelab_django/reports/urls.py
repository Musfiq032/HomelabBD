from django.urls import path

from . import views

app_name = "reports"

urlpatterns = [
    path("reports/<int:pk>/file/", views.report_file, name="file"),
    path("staff/prescriptions/<int:pk>/file/", views.prescription_file, name="prescription_file"),
]
