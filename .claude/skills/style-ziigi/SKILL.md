---
name: style-ziigi
description: Carnet de style des dessins de ZiiGi Arts pour « Never Again : La Trappe-cœur ». À lire AVANT de dessiner, créer, retoucher ou proposer la moindre image, icône, sprite, fond ou élément graphique pour ce jeu (SVG, canvas, GIMP, CSS), et à compléter après chaque retour de l'auteur sur un dessin.
---

# Carnet de style : ZiiGi Arts

Ce carnet décrit la façon de dessiner de l'auteur, d'après ses dessins du dépôt
(étude du 14 novembre 2026). Il grandit avec ses retours : voir « Leçons ».
Les dessins de l'auteur font foi. En cas de doute, regarde-les avant de dessiner.

## D'abord : quels dessins sont de l'auteur

| Dessins de l'auteur (référence) | Pas de l'auteur (ne pas imiter) |
|---|---|
| `images/boss-final.webp`, `images/chef-sushi.webp`, `images/boucher-aveugle.webp` | `maquettes/elements-png/**` : dessins vectoriels faits par code, style « appli mignonne » générique |
| `images/fonds/*.webp` | Le Bouton actuel (ourson vert lime dessiné par le code du jeu) |
| `images/objets/*.webp` | |

L'auteur n'a pas encore dessiné Bouton lui-même. Sa vision de l'ourson est
le Gardien (`boss-final.webp`) : ourson cousu, moitié œil-bouton, moitié grand œil.

## Deux registres

### 1. Les illustrations : « peluche psychédélique », mignon et inquiétant
Boss, fonds, cœurs de fond (`coeur-fond.webp`), fleur.

- **Thème** : peluches abîmées et recousues. Coutures en zigzag (souvent une
  couture verticale au milieu du visage), un œil remplacé par un **bouton à
  4 trous ou à croix**, du rembourrage et des « entrailles » qui sortent du ventre
  (mousse, os, fils, petits objets), une étiquette « toi ». Mignon en haut, viscéral en bas.
- **Visages** : un grand œil kawaii noir avec 2 reflets blancs (un gros, un petit),
  petite bouche, joues roses. L'autre œil est un bouton. Pupilles minuscules pour le Boucher (aveugle).
- **Couleurs** : très saturées, complémentaires et collées les unes aux autres,
  façon néon ou lumière noire : jaune `#fdca1f`, orange `#bf6626`→`#ff7a00`,
  violet `#681560` / `#990f71`, vert acide `#c1f015`, sur des ombres bleu nuit `#080524`.
  Les ombres virent au violet ou au bleu, jamais au gris.
- **Volume** : rendu « bonbon gélifié » : dégradés doux, gros reflets blancs
  ou jaune pâle sur les bosses, ombres colorées. Arcs-en-ciel sur les bords (vert→jaune→orange).
- **Trait** : contour **noir épais** et un peu irrégulier, fait à la main, autour de toute la silhouette.
- **Composition** : personnage seul, souvent penché, entouré de cœurs ou de gouttes,
  fond transparent ou noir.

### 2. Les icônes du jeu : « néon plat »
Objets qui tombent, icônes de bonus et de talents (`images/objets/`).

- **Une couleur dominante** très pure, presque sans dégradé :
  rouge cœur `#af0000`, vert néon `#00ff28` (wasabi, dash, cœur de niveau),
  orange `#ff9100` (cœur doré, Revivre), violet `#90399d` (cœur brisé, cadeau),
  bleu ciel `#53bcff` (cœur en diamant), jaune pâle `#fedb73` (pièce-bouton),
  rose `#fe948f` (pétale), gris `#969696` (bouclier, couperet).
- **Contour de la même teinte en plus foncé**, pas noir : rouge `#780000`
  autour de `#af0000`, vert `#00c103` autour de `#00ff28`, violet `#5847c5`.
  Épaisseur ≈ 3 % de la taille de l'icône (environ 6 px pour 192 px).
- **Reflet signature** sur les formes rondes et les cœurs : une virgule blanche
  courbe en haut à droite, avec un petit point blanc à côté.
- **Symboles en blanc cassé** (`#e1dada`) posés sur la forme : « +1 », « x3 », croix médicale, petit cœur.
- **Main levée** : formes un peu irrégulières et vivantes, pas des formes
  géométriques parfaites. Le cœur a des lobes bien ronds et une pointe longue, légèrement de travers.
- Parfois un **halo clair** autour de l'objet pour qu'il ressorte sur fond sombre (goutte, os, sushi).
- Fond transparent, objet centré, format carré (160 ou 192 px).

## Les mondes (fonds des chapitres)

Toujours un **fond noir** avec un motif dense et des couleurs vives qui ressortent :
- **Chapitre 1, fleurs** : grandes marguerites blanches au contour violet `#574f82`
  et au cœur jaune, roses rouges, petites fleurs lilas, feuilles vertes.
- **Chapitre 2, sushis** : sushis et onigiris éparpillés, petits et sombres, beaucoup de noir.
- **Chapitre 3, cœurs** : cœurs « flamme » rouge-orange au centre, bord violet lumineux, comme des braises.

## Univers et objets récurrents

Ourson Bouton, coutures, boutons à 4 trous, bobine de fil rouge et aiguille,
cœurs (entiers, brisés, dorés, en diamant, magiques), couperet de boucher,
sushis, baguettes, wasabi, pétales, os, gouttes de sang ou de cœur.
Le ton est **mignon et un peu macabre** : jamais gore réaliste, toujours peluche.

## Quand Claude dessine

1. Choisir le registre : illustration (1) ou icône (2).
2. Reprendre les couleurs exactes ci-dessus, ou extraire celles d'un dessin voisin
   avec `gimpctl palette`.
3. Icône : silhouette simple, aplat, contour foncé de même teinte, reflet virgule + point.
   Légère irrégularité du tracé (courbes de Bézier un peu asymétriques, pas de cercles parfaits).
4. Rendre le dessin en PNG, le regarder (outil Read) **à côté des dessins de l'auteur**
   de la même famille, et corriger ce qui détonne avant de le montrer.
5. Présenter le dessin comme une proposition. L'auteur décide.
6. Après chaque retour de l'auteur, ajouter la leçon ci-dessous (date + ce qui
   a été dit + ce qu'il faut faire désormais).

## Questions encore ouvertes (à demander à l'auteur)

- Les icônes plates doivent-elles se rapprocher du style des boss (contour noir, volumes) ou rester plates ?
- Bouton doit-il être redessiné dans le style du Gardien ?

## Leçons (retours de l'auteur)

- **14/11/2026, cadenas des talents** : entre un cadenas gris simple (A) et le même
  recousu d'une couture en travers d'un coin (B), l'auteur a choisi **B** et l'a mis
  tel quel dans le jeu. → Les objets peuvent porter une **couture de peluche**
  (trait foncé + points de couture obliques), même quand ils ne sont pas en tissu.
  Le trou de serrure en cœur a été gardé. Le gris métal du bouclier
  (`#969696`, contour `#4c4c4c`, filets `#dbdbdb`) convient aux objets en métal.
  Dans le jeu, une petite icône se montre seule, sans rond autour, pour rester lisible.
- **14/11/2026, aperçus des chapitres** : l'auteur veut garder la surprise des boss.
  La silhouette noire du boss, bordée d'une lueur violette `#a78bfa`, avec un « ? »
  vert lime `#d7f651` en police Chewy, lui a beaucoup plu (« J'adore »). → Pour
  cacher un personnage ou un secret : silhouette noire + lueur violette + « ? » lime.
