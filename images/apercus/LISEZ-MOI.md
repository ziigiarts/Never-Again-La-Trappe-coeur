# Aperçus des chapitres : les égoportraits des boss

Sur l'écran « Choisis ton aventure », un boss pas encore battu reste caché :
sa silhouette noire avec un « ? ». Une fois le boss battu, la carte du chapitre
montre son égoportrait, une petite récompense.

| Fichier à déposer ici | Chapitre | Boss |
|---|---|---|
| `chapitre-1.webp` | 1 — L'amour aveugle | Le Boucher aveugle |
| `chapitre-2.webp` | 2 — Trop de sushis ! | Le Chef Sushi |
| `chapitre-3.webp` | 3 — Never Again | Le Gardien des petits bouts de toi |

- Format : carré, fond transparent, au moins 256 × 256 px (affiché en 70 px).
  WEBP ou PNG ; pour un PNG, change l'extension dans `CHAPTER_PREVIEWS` en haut de `js/jeu.js`.
- Tant qu'un fichier manque, un boss battu s'affiche avec son dessin complet.
- Après avoir ajouté ou changé un fichier : `python3 outils/fabriquer-tout-en-un.py`
  pour mettre à jour la version téléphone.
