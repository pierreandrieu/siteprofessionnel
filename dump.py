#!/usr/bin/env python3
"""Affiche le chemin et le contenu des fichiers texte d'un dossier."""

import argparse
import os
import sys
import tokenize
from pathlib import Path


EXTENSIONS_PAR_DEFAUT = (".py", ".js")


def main():
    analyseur = argparse.ArgumentParser(description=__doc__)
    analyseur.add_argument(
        "dossier",
        nargs="?",
        type=Path,
        default=Path("../../Téléchargements"),
        help="dossier à parcourir récursivement (dossier courant par défaut)",
    )
    analyseur.add_argument(
        "--extensions",
        nargs="+",
        default=EXTENSIONS_PAR_DEFAUT,
        help="extensions à inclure (par défaut : .py .js)",
    )
    analyseur.add_argument(
        "--exclure",
        nargs="+",
        default=(),
        metavar="DOSSIER",
        help="noms des sous-dossiers à ignorer, par exemple .venv node_modules",
    )
    arguments = analyseur.parse_args()

    dossier = arguments.dossier.expanduser()
    if not dossier.is_dir():
        analyseur.error(f"Ce chemin ne désigne pas un dossier : {dossier}")

    extensions = {"." + extension.lower().lstrip(".") for extension in arguments.extensions}
    exclusions = set(arguments.exclure)
    erreurs = []

    for racine, sous_dossiers, noms_fichiers in os.walk(dossier, onerror=erreurs.append):
        sous_dossiers[:] = sorted(nom for nom in sous_dossiers if nom not in exclusions)
        for nom in sorted(noms_fichiers):
            fichier = Path(racine) / nom
            extension = fichier.suffix.lower()
            if (extension not in extensions or fichier.is_symlink() or not fichier.is_file()
                    or nom.lower().endswith(".min.js")) or nom.lower().endswith(".min.css"):
                continue

            try:
                if extension == ".py":
                    # Respecte une éventuelle déclaration d'encodage du fichier Python.
                    with tokenize.open(fichier) as source:
                        contenu = source.read()
                else:
                    contenu = fichier.read_text(encoding="utf-8-sig")
            except (OSError, UnicodeError, SyntaxError) as erreur:
                erreurs.append(f"{fichier} : {erreur}")
                continue

            print(fichier.relative_to(dossier))
            sys.stdout.write(contenu)
            if contenu and not contenu.endswith("\n"):
                print()
            print()

    for erreur in erreurs:
        print(erreur, file=sys.stderr)
    return int(bool(erreurs))


if __name__ == "__main__":
    sys.exit(main())

'''
# Dossier courant, fichiers .py et .js
python3 dump.py

# Dossier et extensions au choix
python3 dump.py ~/olympiadesnsi --extensions .py .js .html .css

# Enregistrer le résultat en ignorant certains dossiers
python3 dump.py ~/olympiadesnsi --exclure .venv node_modules > dump.txt
'''