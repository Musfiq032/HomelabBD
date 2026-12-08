from django.urls import path

from . import views

app_name = "hr"

urlpatterns = [
    path("employees/", views.employees, name="employees"),
    path("employees/<int:pk>/", views.employee_detail, name="employee_detail"),
    path("salaries/", views.salaries, name="salaries"),
    path("bonuses/", views.bonuses, name="bonuses"),
]
