"use strict";

// Les trois cookies sont réservés au TP et à ses sous-pages.
const noms_cookies = ["snt_nombre_visites", "snt_nombre_secret", "snt_preference"];
const accueil = "/iai/tp-cookie/";
const attributs_cookie = "; Path=" + accueil + "; SameSite=Lax" +
    (location.protocol === "https:" ? "; Secure" : "");
const element = id => document.getElementById(id);
const page = document.body.dataset.page;

// Ces hypothèses sont volontairement fictives : aucune évaluation psychologique.
const destinations = {
    montagne: {
        nom: "la montagne",
        profil: "plutôt introverti",
        raison: "Règle fictive : choisir la montagne est interprété comme une préférence pour le calme."
    },
    ville: {
        nom: "une grande ville",
        profil: "plutôt extraverti",
        raison: "Règle fictive : choisir la ville est interprété comme une préférence pour l'animation."
    }
};

function lire_cookie(nom) {
    const prefixe = nom + "=";
    const cookie = document.cookie.split(";").map(c => c.trim())
        .find(c => c.startsWith(prefixe));
    return cookie === undefined ? null : cookie.slice(prefixe.length);
}

function ecrire_cookie(nom, valeur) {
    document.cookie = nom + "=" + valeur + "; Max-Age=86400" + attributs_cookie;
    if (lire_cookie(nom) !== String(valeur)) {
        throw new Error("Le navigateur n'a pas conservé le cookie. Vérifiez ses réglages.");
    }
}

function effacer_cookie(nom) {
    document.cookie = nom + "=; Max-Age=0" + attributs_cookie;
}

function secret_valide() {
    const valeur = lire_cookie("snt_nombre_secret");
    return valeur !== null && /^\d+$/.test(valeur) &&
        Number(valeur) >= 1 && Number(valeur) <= 1000;
}

function preference_valide() {
    const valeur = lire_cookie("snt_preference");
    return valeur === "montagne" || valeur === "ville" ? valeur : null;
}

function incrementer_compteur() {
    const valeur = Number(lire_cookie("snt_nombre_visites"));
    const nombre = Number.isSafeInteger(valeur) && valeur >= 0
        && valeur < Number.MAX_SAFE_INTEGER ? valeur : 0;
    ecrire_cookie("snt_nombre_visites", nombre + 1);
}

function afficher_section(nom) {
    document.querySelectorAll(".etape").forEach(section => {
        section.hidden = section.id !== nom;
    });
}

function afficher_accueil() {
    if (!secret_valide()) {
        afficher_section("avant");
        return;
    }
    const nombre = lire_cookie("snt_nombre_secret");
    const choix = preference_valide();
    if (choix === null) {
        element("nombre_retrouve").textContent = nombre;
        afficher_section("revelation");
        return;
    }
    const destination = destinations[choix];
    element("bilan_nombre").textContent = nombre;
    element("bilan_preference").textContent = destination.nom;
    element("bilan_compteur").textContent = lire_cookie("snt_nombre_visites") ?? "non disponible";
    element("bilan_inference").textContent = destination.profil;
    element("bilan_raison").textContent = destination.raison;
    const image = element("bilan_image");
    image.src = image.dataset[choix];
    image.alt = choix === "montagne" ? "Paysage de montagne" : "Grande ville";
    afficher_section("bilan");
}

function afficher() {
    if (page === "accueil") {
        afficher_accueil();
    } else if (page === "choix") {
        afficher_section(secret_valide() ? "etape_choix" : "reprendre");
    } else if (page === "observer") {
        if (!secret_valide() || preference_valide() === null) {
            const nombre_present = secret_valide();
            element("reprendre_texte").textContent = nombre_present
                ? "Choisissez d'abord votre destination de vacances."
                : "Choisissez d'abord un nombre.";
            element("reprendre_lien").href = nombre_present ? accueil + "choix/" : accueil;
            afficher_section("reprendre");
            return;
        }
        // Lire le contenu réel des seuls cookies du TP.
        const contenu = noms_cookies.map(nom => [nom, lire_cookie(nom)])
            .filter(([, valeur]) => valeur !== null)
            .map(([nom, valeur]) => nom + "=" + valeur).join("\n");
        element("contenu").textContent = contenu || "(aucun cookie de démonstration)";
        afficher_section("etape_observer");
    }
}

function executer(action) {
    try {
        element("etat").textContent = "";
        action();
    } catch (erreur) {
        element("etat").textContent = erreur.message || "Les cookies ne sont pas accessibles.";
    }
}

if (page === "accueil") {
    element("formulaire_nombre").addEventListener("submit", evenement => {
        evenement.preventDefault();
        const nombre = element("nombre_secret").valueAsNumber;
        if (!Number.isInteger(nombre) || nombre < 1 || nombre > 1000) return;
        executer(() => {
            // Si une ancienne partie a expiré en partie, repartir de zéro.
            effacer_cookie("snt_preference");
            effacer_cookie("snt_nombre_visites");
            ecrire_cookie("snt_nombre_secret", nombre);
            incrementer_compteur();
            afficher_section("attente");
            element("titre_attente").focus();
        });
    });
} else if (page === "choix") {
    document.querySelectorAll("[data-choix]").forEach(bouton => {
        bouton.addEventListener("click", () => executer(() => {
            if (!secret_valide()) {
                afficher();
                return;
            }
            const choix = bouton.dataset.choix;
            if (choix !== "montagne" && choix !== "ville") return;
            ecrire_cookie("snt_preference", choix);
            location.assign(accueil + "observer/");
        }));
    });
}

element("effacer").addEventListener("click", () => executer(() => {
    noms_cookies.forEach(effacer_cookie);
    if (noms_cookies.some(nom => lire_cookie(nom) !== null)) {
        throw new Error("Certains cookies du TP n'ont pas pu être effacés.");
    }
    if (page !== "accueil") {
        location.replace(accueil + "?efface=1");
        return;
    }
    element("nombre_secret").value = "";
    afficher();
    element("etat").textContent = "Les cookies du TP ont été effacés.";
}));

// Aucun cookie créé lors d'une simple première visite.
// Seule une visite réelle de l'accueil incrémente un compteur déjà démarré.
executer(() => {
    if (page === "accueil" && secret_valide()) incrementer_compteur();
    afficher();
    if (page === "accueil" && new URLSearchParams(location.search).get("efface") === "1") {
        if (noms_cookies.every(nom => lire_cookie(nom) === null)) {
            element("etat").textContent = "Les cookies du TP ont été effacés.";
        }
        // Retirer le paramètre de confirmation sans recharger.
        history.replaceState(null, "", accueil);
    }
});

// En revenant via l'historique, relire les cookies plutôt que garder un ancien écran.
window.addEventListener("pageshow", evenement => {
    if (evenement.persisted) executer(afficher);
});
