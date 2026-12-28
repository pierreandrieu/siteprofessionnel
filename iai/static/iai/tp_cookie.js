// Le cookie est limité à la page du TP et sécurisé sur HTTPS.
const attributs_cookie = "; Path=/iai/tp-cookie/; SameSite=Lax" +
  (location.protocol === "https:" ? "; Secure" : "");

// lire uniquement le cookie créé pour ce TP
function lire_cookie() {
  var cookies = document.cookie.split(";");
  for (var i = 0; i < cookies.length; i++) {
    var cookie = cookies[i].trim();
    if (cookie.indexOf("snt_nombre_visites=") === 0) {
      return cookie.substring("snt_nombre_visites=".length);
    }
  }
  return null;
}

// afficher la valeur réellement enregistrée dans le navigateur
function afficher() {
  var valeur = lire_cookie();
  document.getElementById("demarrer").hidden = valeur !== null;
  document.getElementById("recharger").hidden = valeur === null;
  document.getElementById("nombre").textContent = valeur === null ? "0" : valeur;
  document.getElementById("contenu").textContent =
    valeur === null ? "(aucun cookie de démonstration)" : "snt_nombre_visites=" + valeur;
}

function initialiser(demarrage = false) {
  if (location.protocol === "file:") {
    document.getElementById("etat").textContent =
      "Ouvrez cette page depuis un serveur web (http://127.0.0.1:8000), pas directement depuis le fichier.";
    return;
  }

  try {
    // retrouver le compteur, ou partir de zéro
    var ancienne_valeur = lire_cookie();
    if (ancienne_valeur === null && !demarrage) {
      afficher();
      return;
    }
    var nombre_visites = parseInt(ancienne_valeur, 10) || 0;

    // mémoriser le compteur augmenté, pour une durée d'un jour
    nombre_visites = nombre_visites + 1;
    document.cookie = "snt_nombre_visites=" + nombre_visites +
      "; Max-Age=86400" + attributs_cookie;

    afficher();
    document.getElementById("etat").textContent = "";

    if (lire_cookie() !== String(nombre_visites)) {
      document.getElementById("etat").textContent =
        "Le navigateur n'a pas conservé le cookie. Vérifiez ses réglages.";
    }
  } catch (erreur) {
    document.getElementById("etat").textContent =
      "Le navigateur ne permet pas l'accès aux cookies sur cette page.";
  }
}

document.getElementById("demarrer").onclick = function () {
  initialiser(true);
};

document.getElementById("recharger").onclick = function () {
  location.reload();
};

document.getElementById("effacer").onclick = function () {
  try {
    // une durée nulle supprime le cookie
    document.cookie = "snt_nombre_visites=; Max-Age=0" + attributs_cookie;
    afficher();
    document.getElementById("etat").textContent =
      lire_cookie() === null ? "Cookie effacé. Vous pouvez démarrer une nouvelle expérience." : "Le cookie n'a pas pu être effacé.";
  } catch (erreur) {
    document.getElementById("etat").textContent = "Les cookies ne sont pas accessibles.";
  }
};

initialiser();
