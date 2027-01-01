"""Ressources pédagogiques complémentaires de l'application IAI."""
from django.urls import path
from django.views.generic import TemplateView

urlpatterns = [
    path("tp-cookie/choix/", TemplateView.as_view(template_name="iai/tp_cookie_choix.html"),
         name="tp_cookie_choix"),
    path("tp-cookie/observer/", TemplateView.as_view(template_name="iai/tp_cookie_observer.html"),
         name="tp_cookie_observer"),
    path("tp-nuances/", TemplateView.as_view(template_name="iai/tp_nuances.html"),
         name="tp_nuances"),
]
