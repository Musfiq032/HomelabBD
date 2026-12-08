from django.urls import path

from . import views

app_name = "marketing"

urlpatterns = [
    path("sms/", views.sms, name="sms"),
    path("sms/drafts/", views.drafts, name="drafts"),
    path("sms/history/", views.history, name="history"),
]
