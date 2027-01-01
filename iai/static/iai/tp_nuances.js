"use strict";

const element = id => document.getElementById(id);
const sections = ["parametres", "introduction", "question", "bilan"];
const parametres_url = new URLSearchParams(location.search);
const resultats = [];
let etapes = [];
let indice_etape = 0;
let indice_question = 0;
let bonnes_reponses = 0;
let questions = [];
let reponse_en_cours = false;

function entier_valide(valeur, defaut) {
    const nombre = Number(valeur);
    return Number.isInteger(nombre) && nombre >= 1 && nombre <= 100 ? nombre : defaut;
}

element("nb_binaire").value = entier_valide(parametres_url.get("binaire"), 10);
element("nb_decimal").value = entier_valide(parametres_url.get("decimal"), 20);

function actualiser_lien() {
    const formulaire = element("formulaire_parametres");
    const lien = element("lien_parametres");
    lien.hidden = !formulaire.checkValidity();
    if (!lien.hidden) {
        const params = new URLSearchParams({
            binaire: element("nb_binaire").value,
            decimal: element("nb_decimal").value
        });
        lien.href = "?" + params.toString();
    }
}

element("formulaire_parametres").addEventListener("input", actualiser_lien);
actualiser_lien();

function afficher_section(nom) {
    for (const section of sections) element(section).hidden = section !== nom;
}

// Mélange de Fisher-Yates ; chaque état apparaît aussi souvent que possible.
function melanger(tableau) {
    for (let i = tableau.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [tableau[i], tableau[j]] = [tableau[j], tableau[i]];
    }
    return tableau;
}

function construire_questions(nombre, niveaux) {
    const valeurs = Array.from({length: niveaux}, (_, i) => i);
    const liste = [];
    while (liste.length < nombre) {
        liste.push(...melanger([...valeurs]));
    }
    return melanger(liste.slice(0, nombre));
}

function gris(valeur, niveaux) {
    const intensite = Math.round(255 * valeur / (niveaux - 1));
    return "rgb(" + intensite + ", " + intensite + ", " + intensite + ")";
}

function preparer_etape() {
    const etape = etapes[indice_etape];
    indice_question = 0;
    bonnes_reponses = 0;
    questions = construire_questions(etape.nombre, etape.niveaux);
    element("titre_etape").textContent = "Étape " + (indice_etape + 1) + " sur 2 — " +
        (etape.niveaux === 2 ? "Deux états" : "Dix états");
    const echelle = element("echelle");
    echelle.className = etape.niveaux === 2 ? "echelle echelle-binaire" : "echelle";
    echelle.replaceChildren();
    for (let valeur = 0; valeur < etape.niveaux; valeur++) {
        const bloc = document.createElement("div");
        const couleur = document.createElement("div");
        couleur.className = "echantillon";
        couleur.style.backgroundColor = gris(valeur, etape.niveaux);
        const etiquette = document.createElement("span");
        etiquette.textContent = valeur;
        bloc.append(couleur, etiquette);
        echelle.append(bloc);
    }
    afficher_section("introduction");
    element("lancer").focus();
}

function afficher_question() {
    const etape = etapes[indice_etape];
    element("progression").textContent = "Étape " + (indice_etape + 1) + " — Question " +
        (indice_question + 1) + " / " + etape.nombre;
    element("nuance").style.backgroundColor = gris(questions[indice_question], etape.niveaux);
    const reponses = element("reponses");
    reponses.replaceChildren();
    for (let valeur = 0; valeur < etape.niveaux; valeur++) {
        const bouton = document.createElement("button");
        bouton.type = "button";
        bouton.textContent = valeur;
        bouton.addEventListener("click", () => repondre(valeur));
        reponses.append(bouton);
    }
    afficher_section("question");
    element("progression").focus();
    reponse_en_cours = false;
}

function repondre(valeur) {
    // Une seule réponse par question, aucune correction avant le bilan.
    if (reponse_en_cours || element("question").hidden) return;
    reponse_en_cours = true;
    if (valeur === questions[indice_question]) bonnes_reponses++;
    indice_question++;
    if (indice_question < questions.length) {
        afficher_question();
        return;
    }
    resultats.push({bonnes: bonnes_reponses, total: questions.length});
    indice_etape++;
    if (indice_etape < etapes.length) preparer_etape();
    else afficher_bilan();
}

function afficher_bilan() {
    ["binaire", "decimal"].forEach((nom, i) => {
        const resultat = resultats[i];
        const taux = Math.round(100 * resultat.bonnes / resultat.total);
        element("score_" + nom).textContent = resultat.bonnes + " / " + resultat.total + " (" + taux + " %)";
        element("barre_" + nom).style.width = taux + "%";
    });
    afficher_section("bilan");
    element("titre_bilan").focus();
}

element("formulaire_parametres").addEventListener("submit", evenement => {
    evenement.preventDefault();
    etapes = [
        {niveaux: 2, nombre: entier_valide(element("nb_binaire").value, 10)},
        {niveaux: 10, nombre: entier_valide(element("nb_decimal").value, 20)}
    ];
    resultats.length = 0;
    indice_etape = 0;
    preparer_etape();
});
element("lancer").addEventListener("click", afficher_question);
element("recommencer").addEventListener("click", () => {
    afficher_section("parametres");
    element("nb_binaire").focus();
});
