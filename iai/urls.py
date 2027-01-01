from django.urls import path, include
from django.views.generic import TemplateView

app_name = "iai"

urlpatterns = [
    path(
        "tp-cookie/",
        TemplateView.as_view(template_name="iai/tp_cookie.html"),
        name="tp_cookie",
    ),
    path("", include("iai.urls_tp")),
]
