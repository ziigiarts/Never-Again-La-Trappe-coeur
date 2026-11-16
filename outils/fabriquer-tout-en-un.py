#!/usr/bin/env python3
"""Fabrique La-Trappe-coeur-tout-en-un.html à partir de index.html, css/, js/, images/ et polices/.

Usage : python3 outils/fabriquer-tout-en-un.py [fichier-de-sortie]
Les feuilles de style et les scripts sont collés dans la page, et chaque image
ou police référencée (images/..., polices/...) est remplacée par son contenu en base64.
"""
import base64, os, re, sys

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "La-Trappe-coeur-tout-en-un.html")
TYPES = {".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
         ".svg": "image/svg+xml", ".gif": "image/gif", ".woff": "font/woff", ".woff2": "font/woff2",
         ".ttf": "font/ttf", ".otf": "font/otf"}
FICHIER = re.compile(r'(?:\.\./)?((?:images|polices)/[\w./-]+\.(?:webp|png|jpe?g|svg|gif|woff2?|ttf|otf))')


def lire(chemin):
    with open(os.path.join(RACINE, chemin), encoding="utf-8") as f:
        return f.read()


def data_uri(match):
    chemin = match.group(1)
    complet = os.path.join(RACINE, chemin)
    if not os.path.exists(complet):
        return match.group(0)  # fichier absent : on laisse le chemin tel quel
    with open(complet, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("ascii")
    return "data:%s;base64,%s" % (TYPES[os.path.splitext(chemin)[1].lower()], b64)


def main():
    page = lire("index.html")
    page = re.sub(r'[ \t]*<link rel="stylesheet" href="([^"]+)" />',
                  lambda m: "    <style>\n%s\n</style>" % lire(m.group(1)), page)
    page = re.sub(r'[ \t]*<script src="([^"]+)"></script>',
                  lambda m: "    <script>\n%s\n</script>" % lire(m.group(1)), page)
    page = FICHIER.sub(data_uri, page)
    sortie = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else SORTIE
    with open(sortie, "w", encoding="utf-8") as f:
        f.write(page)
    print("Écrit : %s (%d Ko)" % (os.path.relpath(sortie, RACINE), os.path.getsize(sortie) // 1024))


if __name__ == "__main__":
    main()
