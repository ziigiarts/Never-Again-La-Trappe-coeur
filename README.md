# Never Again : La Trappe-cœur

Le jeu de la collection **Never Again**, par ZiiGi Arts (@ziigi.arts).
L'ourson cousu a besoin de cœurs pour recoudre le sien : attrape les cœurs qui tombent… et esquive tout ce qui peut lui faire mal.

> Pour savoir où en est le projet et ce qui reste à faire : **[OU-ON-EN-EST.md](OU-ON-EN-EST.md)**.

## Jouer
- **Sur ordinateur** : ouvre `index.html`.
- **Sur téléphone** : ouvre `La-Trappe-coeur-tout-en-un.html` (tout est dans un seul fichier).

## Ce qu'il y a dans le dossier
| Fichier | Rôle |
|---|---|
| `index.html` | La page du jeu : accueil, partie, classement, règles, missions, boutique, progression |
| `css/style.css` | Couleurs, polices (Chewy et Nunito) et mise en page |
| `css/boutique.css` | Le look de la boutique |
| `css/progression.css` | Le look de la page Progression (stats et défis) |
| `css/histoire.css` | Le look du mode Histoire (chapitres, titre de chapitre, écran de fin) |
| `js/jeu.js` | Tout le code du jeu |
| `js/boutique-donnees.js` | Ce qui se vend dans la boutique et à quel prix |
| `polices/` | Les polices Chewy et Nunito, avec leurs licences |
| `css/polices.css` | Charge les polices du dossier `polices/` |
| `images/` | Les dessins des boss (Boucher aveugle, Chef Sushi) et, dans `images/objets/`, les objets et icônes (cœurs, pièce-bouton, wasabi) |
| `images/fonds/` | Les fonds des chapitres (fleurs, sushis, cœurs) : des motifs immobiles, avec des pétales qui tombent doucement au chapitre 1 (marguerite) et 2 (cerisier) et des petits cœurs au chapitre 3 (`CHAPTER_PETALS`, `PETAL_COUNT`). Réglages en haut de `js/jeu.js` (`CHAPTER_BACKGROUNDS`, `BG_OPACITY`, `BG_SPEED`) |
| `La-Trappe-coeur-tout-en-un.html` | Le jeu complet en un seul fichier, fabriqué à partir des autres |
Mode Histoire et mode infini
----------------------------
Le jeu a 3 chapitres de 10 niveaux. Chacun se termine par un boss : le Boucher
aveugle (niveau 10), le Chef Sushi (niveau 20), puis le Boss final (niveau 30).
Un boss battu débloque le chapitre suivant pour toujours : si Bouton perd, on
reprend au début du chapitre. Battre le Boss final montre la fin, donne la tenue
« Bouton héros » et débloque le mode infini (le jeu sans fin, avec le classement).
Les réglages sont en haut de js/jeu.js : STORY_CHAPTERS, FINAL_BOSS_HP,
STORY_REWARD_FIRST, STORY_REWARD_AGAIN et CHAPTER_START_POINTS.

Changer un dessin de boss
-------------------------
Remplace le fichier dans images/ en gardant le même nom.
Ou mets un nouveau nom dans js/jeu.js, en haut du fichier, dans BOSS_IMAGES.
On peut aussi y ajouter des images pour le Boss final (final) et la bobine de fil (spool).

Aperçus des chapitres (égoportraits des boss)
---------------------------------------------
Sur l'écran « Choisis ton aventure », un boss pas encore battu reste un mystère :
sa silhouette noire avec un « ? ». Une fois battu, la carte montre son égoportrait.
Dépose les dessins dans images/apercus/ : chapitre-1.webp, chapitre-2.webp,
chapitre-3.webp (voir le LISEZ-MOI.md du dossier). Tant qu'un égoportrait manque,
un boss battu s'affiche avec son dessin complet.

Changer un objet ou une icône
Remplace le fichier dans images/objets/ en gardant le même nom (PNG ou WEBP carré, fond transparent).
La liste est en haut de js/jeu.js, dans ITEM_IMAGES : cœur rouge, cœur doré, cœur brisé,
cœur magique (+1), pièce d'or (bouton) et boule de wasabi. Ces images servent pour les objets
qui tombent et pour les icônes (vies, porte-monnaie, règles, boutique).

Changer un prix ou une tenue de la boutique
-------------------------------------------
Ouvre js/boutique-donnees.js : chaque tenue et chaque coup de pouce a son prix
(price) et sa monnaie (cur : "gold" pour l'or, "dia" pour les diamants).
Tu peux aussi y changer le rabais de l'offre du jour, le prix du coffre
et l'or donné quand on échange 1 diamant.

Polices
-------
Les polices Chewy et Nunito sont rangées dans le dossier polices/ (et intégrées
dans La-Trappe-coeur-tout-en-un.html) : plus besoin d'Internet pour les voir.
Leurs licences (libres, usage commercial permis) sont à côté.

Sauvegarde
----------
L'or, les diamants, le classement, les achats de la boutique et la progression (stats et défis) sont gardés dans le navigateur, sur cet appareil.

Changer un défi
---------------
Ouvre js/jeu.js et cherche DEFIS : need = l'objectif, gold / dia = la récompense.

Jouer sur téléphone
-------------------
Sur Android ou iPhone, ouvre plutôt La-Trappe-coeur-tout-en-un.html : tout est dedans
(styles, code, images), il marche même ouvert seul depuis Drive ou les Fichiers.
Il est fabriqué à partir des autres fichiers : si tu modifies css/, js/ ou images/,
refais-le avec `python3 outils/fabriquer-tout-en-un.py` (ou demande-le à Claude).
Sur GitHub, c'est automatique : voir « Test et publication automatiques » ci-dessous.

Test et publication automatiques
--------------------------------
- `node outils/tester-le-jeu.js` ouvre les deux versions du jeu dans un navigateur
  sans fenêtre, visite chaque écran, lance une partie et signale toute erreur ou
  image cassée (il faut Node.js et Playwright).
- `.github/workflows/publier.yml` : à chaque changement sur main, GitHub refait la
  version téléphone, lance le test, puis republie le site du jeu si tout passe.
  On peut aussi le lancer à la main : onglet Actions → « Vérifier et publier le jeu » → Run workflow.
  Réglage à faire une seule fois : Settings → Pages → Source : « GitHub Actions ».
- Le bouton de test « +5 niveaux » est caché : pour tes essais, mets
  `TEST_LEVEL_BUTTON = true` dans js/jeu.js (et remets false avant de publier).

## Droits
© 2026 ZiiGi Arts — Tous droits réservés. Voir le fichier `LICENSE`.
