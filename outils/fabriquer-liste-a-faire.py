#!/usr/bin/env python3
"""Fabrique maquettes/La-Trappe-coeur-a-faire.pdf : la liste des choses à faire.

Usage : python3 outils/fabriquer-liste-a-faire.py
(il faut ReportLab : pip install reportlab)

Pour mettre la liste à jour, change seulement DATE et LISTE ci-dessous :
  - état "fait"   : case cochée et étiquette verte « Fait »
  - état "partie" : case vide et étiquette orange « En partie »
  - état ""       : case vide (à faire)
  - sous=True     : tâche décalée sous la précédente (une étape qui en dépend)
Les cases restent cliquables dans le PDF pour cocher à la main.
"""
import os

from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "maquettes", "La-Trappe-coeur-a-faire.pdf")
MASCOTTE = os.path.join(RACINE, "maquettes", "elements-png", "bouton-tenues", "01-bouton-cousu.png")

DATE = "Mise à jour du 16 novembre 2026 (soir)"

LISTE = [
    ("Le jeu", [
        ("Équilibrer les prix de la boutique", "Selon l'or gagné par partie.", ""),
        ("Confirmer le bouclier des cartes bonus",
         "Le jeu fait aujourd'hui 1, 2 puis 3 coups selon le niveau : à confirmer, ou toujours 1 ?", "partie"),
        ("Tester les missions de boss en vrai", "25 secondes : trop dur ou trop facile ?", ""),
        ("Essayer le mode Histoire sur téléphone", "Difficulté du chapitre 3, récompenses.", ""),
        ("Ajouter des boss",
         "Fait : le Gardien, boss final. Reste : d'autres boss en plus des trois ?", "partie"),
    ]),
    ("Boss final", [
        ("Décrire le Boss final", "Le Gardien des petits bouts de toi.", "fait"),
        ("Claude : remplacer le dessin et les attaques temporaires",
         "Ton dessin ; gouttes de cœur annoncées, os et boutons.", "fait", True),
    ]),
    ("Les mondes de chaque chapitre", [
        ("Chapitre 1 « L'amour aveugle »", "Fleurs, ta fleur qui tombe, couleurs du monde.", "fait"),
        ("Chapitre 2 « Trop de sushis ! »", "Sushis, palette saumon vif et cadre wasabi.", "fait"),
        ("Chapitre 3 « Never Again »", "Cœurs comme des braises.", "fait"),
        ("Mode infini", "Garder le décor actuel ou en faire un : à décider.", ""),
    ]),
    ("Graphiques à refaire", [
        ("Bouton — les 7 tenues",
         "Cousu, Panda gourmand, fraise, de nuit, wasabi, doré, héros. Encore dessinées par le code.", ""),
        ("Bouton — en jeu",
         "En forme, blessé, 1 vie, K.-O., gros panda, Super Bouton, bouclier. Encore dessinés par le code.", ""),
        ("Les 12 objets qui tombent",
         "Cœurs, pièce, diamant, cadeau, parchemin, sushi, couperet, bobine, wasabi.", "fait"),
        ("Les boss", "Le Boucher aveugle, le Chef Sushi et le Gardien : tes dessins.", "fait"),
        ("Égoportraits des boss (cartes de chapitre)",
         "images/apercus/chapitre-1, 2 et 3.webp. Silhouette mystère jusqu'à la victoire.", "", True),
        ("Icônes des bonus et des talents",
         "Faits : Temps ralenti, Bouclier, Robustesse, Dash, cadenas. Reste : X2, Super Bouton, Vitesse, Aimant, Chance.",
         "partie"),
        ("Interface", "Vies, pièce d'or et diamant du porte-monnaie.", "fait"),
        ("Icônes de la page Règles", "Les versions plates des objets, niveau, combo, revivre.", "fait"),
        ("Mode Histoire",
         "Faits : décors, cartes de chapitre (silhouettes mystère). Reste : icône du mode infini (∞).", "partie"),
        ("Mode Histoire (suite)", "Bannière de chapitre, écran de fin (Bouton recousu), générique.", "", True),
    ]),
    ("Textes", [
        ("Revisiter tous les textes", "Accueil, règles, boutique, missions, progression, chapitres, fins.", ""),
        ("Vérifier l'anglais et l'espagnol", "Après la révision du français.", "", True),
    ]),
    ("Avant de partager le jeu", [
        ("Cacher le bouton de test « +5 niveaux »",
         "TEST_LEVEL_BUTTON = false dans js/jeu.js. Remets true pour tes essais.", "fait"),
        ("Test et publication automatiques",
         "Claude : outils/tester-le-jeu.js (53 vérifications) et .github/workflows/publier.yml.", "fait", True),
        ("Publication automatique du lien : réglage à faire une fois",
         "GitHub → Settings → Pages → Source : « GitHub Actions ».", ""),
    ]),
    ("Classement partagé (plus tard)", [
        ("Décider de se lancer", "Le code d'un jeu en ligne peut être lu et copié par les joueurs.", ""),
        ("Créer un compte Netlify (ou Cloudflare Pages)",
         "Gratuit. Met le jeu en ligne ; le dépôt GitHub reste privé.", "", True),
        ("Créer un compte Supabase (ou Firebase)", "Gratuit. Range les scores de tout le monde.", "", True),
        ("Claude : écran de pseudo et envoi des scores",
         "Avec une limite anti-triche et un filtre des pseudos.", "", True),
        ("Claude : classement partagé, retirer le faux classement",
         "Vider FAUX_CLASSEMENT dans js/jeu.js.", "", True),
    ]),
]

# --- Apparence (reprise de la liste du 11 novembre) ---
FOND = HexColor("#f3efff")
ENCRE = HexColor("#1e1033")
GRIS = HexColor("#6b6385")
VIOLET = HexColor("#6d28d9")
ROSE = HexColor("#ff2e88")
BORD_CARTE = HexColor("#d9cff7")
BORD_CASE = HexColor("#a78bfa")
VERT, VERT_FOND = HexColor("#15803d"), HexColor("#dcfce7")
ORANGE, ORANGE_FOND = HexColor("#b45309"), HexColor("#fef3c7")
W, H = letter
MARGE = 50
LARGEUR = W - 2 * MARGE


def polices():
    for nom, fichier in (("DV", "DejaVuSans.ttf"), ("DVB", "DejaVuSans-Bold.ttf")):
        for dossier in ("/usr/share/fonts/truetype/dejavu", "/usr/share/fonts/dejavu",
                        "/Library/Fonts", os.path.expanduser("~/Library/Fonts"), "C:/Windows/Fonts"):
            p = os.path.join(dossier, fichier)
            if os.path.exists(p):
                pdfmetrics.registerFont(TTFont(nom, p))
                break
        else:
            raise SystemExit("Police DejaVu introuvable (%s). Installe le paquet fonts-dejavu." % fichier)


class Liste:
    def __init__(self):
        polices()
        self.c = canvas.Canvas(SORTIE, pagesize=letter)
        self.c.setTitle("La Trappe-cœur : à faire")
        self.c.setAuthor("ZiiGi Arts")
        self.n = 0
        self.page = 0
        self.nouvelle_page()

    def nouvelle_page(self):
        if self.page:
            self.c.showPage()
        self.page += 1
        c = self.c
        c.setFillColor(FOND)
        c.rect(0, 0, W, H, stroke=0, fill=1)
        c.setFillColor(VIOLET)
        c.setFont("DVB", 7.5)
        if self.page == 1:
            c.drawString(MARGE, H - 52, "NEVER AGAIN · LA TRAPPE-CŒUR")
            c.setFillColor(ENCRE)
            c.setFont("DVB", 24)
            c.drawString(MARGE, H - 80, "À faire")
            c.setFillColor(GRIS)
            c.setFont("DV", 8.5)
            c.drawString(MARGE, H - 97, "Touche une case pour la cocher quand c'est fait.  ·  " + DATE)
            fait = sum(1 for _, t in LISTE for x in t if x[2] == "fait")
            partie = sum(1 for _, t in LISTE for x in t if x[2] == "partie")
            total = sum(len(t) for _, t in LISTE)
            c.setFillColor(VIOLET)
            c.setFont("DVB", 8.5)
            c.drawString(MARGE, H - 111, "%d faits · %d en partie · %d à faire, sur %d" % (
                fait, partie, total - fait - partie, total))
            if os.path.exists(MASCOTTE):
                c.drawImage(ImageReader(MASCOTTE), W - MARGE - 58, H - 118, 56, 58, mask="auto")
            self.y = H - 135
        else:
            c.drawString(MARGE, H - 52, "NEVER AGAIN · LA TRAPPE-CŒUR · À FAIRE (SUITE)")
            self.y = H - 70

    def section(self, titre):
        if self.y < 150:
            self.nouvelle_page()
        c = self.c
        self.y -= 22
        c.setFillColor(ROSE)
        c.setFont("DVB", 13)
        c.drawString(MARGE, self.y, titre)
        self.y -= 8
        c.setStrokeColor(BORD_CARTE)
        c.setLineWidth(0.8)
        c.line(MARGE, self.y, W - MARGE, self.y)
        self.y -= 4

    def tache(self, titre, detail, etat="", sous=False):
        x = MARGE + (18 if sous else 0)
        largeur = LARGEUR - (18 if sous else 0)
        texte_x = x + 32
        tag = {"fait": ("Fait", VERT, VERT_FOND), "partie": ("En partie", ORANGE, ORANGE_FOND)}.get(etat)
        tag_l = (pdfmetrics.stringWidth(tag[0], "DVB", 7) + 12) if tag else 0
        titre_l = largeur - 40 - (tag_l + 8 if tag else 0)
        lignes_t = simpleSplit(titre, "DVB", 9.5, titre_l)
        lignes_d = simpleSplit(detail, "DV", 7, largeur - 44)
        h = 12 + 12 * len(lignes_t) + 9 * len(lignes_d)
        if self.y - h - 6 < 50:
            self.nouvelle_page()
        self.y -= 6
        haut, bas = self.y, self.y - h
        c = self.c
        c.setFillColor(HexColor("#ffffff"))
        c.setStrokeColor(BORD_CARTE)
        c.setLineWidth(0.9)
        c.roundRect(x, bas, largeur, h, 8, stroke=1, fill=1)
        # case à cocher (cliquable)
        self.n += 1
        taille = 14
        cy = haut - 10 - 12 * len(lignes_t) / 2 - 2 - taille / 2 + 4
        c.acroForm.checkbox(name="fait_%d" % self.n, tooltip=titre, x=x + 9, y=cy, size=taille,
                            checked=(etat == "fait"), buttonStyle="check",
                            borderColor=BORD_CASE, fillColor=HexColor("#ffffff"),
                            textColor=VERT if etat == "fait" else VIOLET, borderWidth=1, forceBorder=True)
        ty = haut - 15
        c.setFillColor(ENCRE)
        c.setFont("DVB", 9.5)
        for l in lignes_t:
            c.drawString(texte_x, ty, l)
            ty -= 12
        if tag:
            tx = x + largeur - tag_l - 9
            c.setFillColor(tag[2])
            c.roundRect(tx, haut - 18, tag_l, 12, 6, stroke=0, fill=1)
            c.setFillColor(tag[1])
            c.setFont("DVB", 7)
            c.drawCentredString(tx + tag_l / 2, haut - 14.3, tag[0])
        c.setFillColor(GRIS)
        c.setFont("DV", 7)
        ty += 2
        for l in lignes_d:
            c.drawString(texte_x, ty, l)
            ty -= 9
        self.y = bas

    def notes(self):
        if self.y < 220:
            self.nouvelle_page()
        c = self.c
        self.y -= 26
        c.setFillColor(ENCRE)
        c.setFont("DVB", 10)
        c.drawString(MARGE, self.y, "Mes notes")
        self.y -= 8
        h = self.y - 50
        c.acroForm.textfield(name="notes", tooltip="Mes notes", x=MARGE, y=50, width=LARGEUR, height=h,
                             fieldFlags="multiline", borderColor=BORD_CASE, fillColor=HexColor("#ffffff"),
                             textColor=ENCRE, fontName="Helvetica", fontSize=10, borderWidth=0.8,
                             forceBorder=True)

    def finir(self):
        self.c.save()


def main():
    doc = Liste()
    for titre, taches in LISTE:
        doc.section(titre)
        for t in taches:
            doc.tache(t[0], t[1], t[2], t[3] if len(t) > 3 else False)
    doc.notes()
    doc.finir()
    print("Écrit : %s (%d pages, %d cases)" % (os.path.relpath(SORTIE, RACINE), doc.page, doc.n))


if __name__ == "__main__":
    main()
