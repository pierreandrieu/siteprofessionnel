# comments in French
from __future__ import annotations
from django.templatetags.static import static
from django.views.generic import RedirectView

from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import HttpResponse
from django.urls import include, path
from django.views.generic import TemplateView
from sitepro.importmap_view import importmap_view


def healthz(_request) -> HttpResponse:
    """endpoint très simple pour les sondes de liveness."""
    return HttpResponse("ok", content_type="text/plain")

urlpatterns = [
    # admin django (chemin obscurci déjà en place si tu le souhaites)
    path("super-portal-f0b2b3/", admin.site.urls),

    # pages vitrines (accueil, à-propos, etc.)
    path("", include(("pages.urls", "pages"), namespace="pages")),

    # app cours (index, par niveau, détail)
    path("cours/", include(("cours.urls", "cours"), namespace="cours")),

    path("plandeclasse/", include(("plandeclasse.urls", "plandeclasse"), namespace="plandeclasse")),
    path("iai/", include("iai.urls")),

    path(
        "robots.txt",
        TemplateView.as_view(template_name="pages/robots.txt", content_type="text/plain"),
        name="robots_txt",
    ),
    path("healthz", healthz),
    path("importmap.json", importmap_view, name="importmap"),
    path(
        "favicon.ico",
        RedirectView.as_view(
            url=static("favicon.ico"),
            permanent=True
        ),
    ),

]

# en dev seulement : servir les fichiers media via django
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
