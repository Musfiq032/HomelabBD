from django.urls import path

from . import views

app_name = "finance"

urlpatterns = [
    path("lab-bills/", views.lab_bills, name="lab_bills"),
    path("commissions/", views.commissions, name="commissions"),
    path("expenses/", views.expenses, name="expenses"),
    path("reports/", views.report_index, name="report_index"),
    path("reports/<slug:slug>/", views.report_view, name="report"),
]
