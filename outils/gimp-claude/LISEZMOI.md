# gimp-claude : faire travailler Claude avec GIMP

Cet outil permet à **Claude Code** de se servir de **GIMP 3** sur ton ordinateur
Linux : redimensionner, rogner, détourer, ajouter des contours ou du texte,
convertir des lots d'images, extraire les calques d'un `.xcf`, créer des
palettes ou des planches de sprites…

GIMP travaille en arrière-plan, sans ouvrir de fenêtre. Claude décrit ce qu'il
veut faire, GIMP l'exécute, puis Claude regarde le résultat pour le vérifier.

## Contenu

| Fichier | Rôle |
|---|---|
| `gimpctl` | La commande que Claude utilise (Python 3, aucune dépendance) |
| `gimp_helpers.py` | Le code qui s'exécute à l'intérieur de GIMP |
| `SKILL.md` | Le mode d'emploi pour Claude (installé comme skill Claude Code) |
| `installer.sh` | Installation en une commande |

## Installation

1. **GIMP 3** (s'il n'est pas déjà installé) :
   - Ubuntu 25.04 ou plus récent, Debian 13 : `sudo apt install gimp`
   - Ubuntu 24.04 et autres : `flatpak install flathub org.gimp.GIMP`
     (l'Ubuntu 24.04 ne propose que GIMP 2.10 en apt)
2. **L'outil** : depuis ce dossier, lance
   ```bash
   bash installer.sh
   ```
   L'installateur copie `gimpctl` dans `~/.local/bin`, installe la skill dans
   `~/.claude/skills/gimp/` et vérifie que GIMP répond.
3. **Claude Code** sur ton ordinateur ([installation](https://code.claude.com/docs)) :
   ouvre un terminal dans ton projet, lance `claude`, et demande ce que tu veux.
   La skill « gimp » se charge toute seule quand il s'agit d'images.

Si GIMP est installé autrement (AppImage, chemin inhabituel), indique la commande :
```bash
export GIMPCTL_GIMP="/chemin/vers/gimp-console-3.0"
```

Pour désinstaller : `bash installer.sh --remove`.

## Exemples de demandes à Claude

- « Mets toutes les images de `images/objets` en 128 px de large, en WebP, dans `images/objets-128`. »
- « Détoure le fond blanc de `logo.png` et ajoute un contour blanc de 3 px. »
- « Exporte chaque calque de `boss.xcf` en PNG rogné. »
- « Fais une planche de sprites avec les images de `frames/`, 4 colonnes, et donne-moi les coordonnées. »
- « Sors-moi une palette de 8 couleurs à partir de ce fond, au format GIMP. »

## Utilisation directe (sans Claude)

```bash
gimpctl doctor
gimpctl info image.png
gimpctl apply perso.png perso-64.png -o autocrop -o pad:4 -o resize:64x,interp=none -o "outline:2,#000000"
gimpctl batch images/objets -d sortie --ext webp --suffix -128 -o fit:128x128
gimpctl layers dessin.xcf -d calques --trim
gimpctl palette fond.png -n 8 --gpl fond.gpl
gimpctl sheet frames/*.png -O planche.png --cols 4 --json planche.json
gimpctl ops            # toutes les opérations disponibles
```

Chaque commande renvoie du JSON (`"ok": true/false`) et prend environ 2 secondes,
le temps de démarrer GIMP. `batch` traite tout un dossier en un seul lancement.

## Limites

- Linux et GIMP 3 uniquement (testé avec GIMP 3.0.4).
- GIMP tourne sans fenêtre : Claude ne voit pas et ne modifie pas une image
  ouverte dans ton GIMP à l'écran. Il travaille sur les fichiers.
- Les originaux ne sont jamais écrasés, sauf si tu le demandes (`--in-place`).
