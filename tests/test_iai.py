from django.contrib.staticfiles import finders
from django.templatetags.static import static
from django.urls import reverse


def test_tp_cookie(client):
    url = reverse("iai:tp_cookie")
    assert url == "/iai/tp-cookie/"
    reponse = client.get(url)
    assert reponse.status_code == 200
    contenu = reponse.content.decode()
    assert "Un cookie à la loupe" in contenu
    for extension in ("css", "js"):
        chemin = f"iai/tp_cookie.{extension}"
        assert finders.find(chemin) is not None
        assert static(chemin) in contenu
    assert "<style>" not in contenu
    assert "<script>" not in contenu
    # Le cookie pédagogique est créé uniquement par le JavaScript.
    assert "snt_nombre_visites" not in reponse.cookies
