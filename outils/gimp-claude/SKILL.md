---
name: gimp
description: Retouche et préparation d'images avec GIMP 3 via la commande `gimpctl` (sans fenêtre, sortie JSON). À utiliser dès que l'utilisateur veut redimensionner, rogner, convertir, filtrer, détourer, ajouter du texte ou un contour, extraire des calques d'un .xcf/.psd, créer une palette, assembler des calques ou faire une planche de sprites, sur une image ou un lot d'images, ou qu'il mentionne GIMP.
---

# GIMP avec gimpctl

`gimpctl` lance GIMP 3 en arrière-plan, exécute le travail et renvoie du JSON :
`{"ok": true, "result": ..., "seconds": 2.1}` ou `{"ok": false, "error": "..."}`
(code de sortie 1 en cas d'erreur). Chaque appel prend environ 2 s : regroupe
les opérations dans un seul appel plutôt que d'en enchaîner plusieurs.

## Méthode

1. **Regarder avant d'agir** : `gimpctl info fichier` (taille, mode, calques).
   Ouvre aussi l'image avec l'outil Read pour la voir si le résultat dépend du contenu.
2. **Ne jamais écraser un original** sans demande explicite : écris dans un
   nouveau fichier ou un dossier de sortie (`--in-place` seulement si on te le demande).
3. **Vérifier le résultat** : ouvre le fichier produit avec Read et regarde-le
   avant d'annoncer que c'est fait. Si c'est raté, ajuste et relance.
4. Si une commande échoue (`ok: false`), lis `error` : il dit en général
   quel paramètre corriger. `--debug` ajoute le journal de GIMP.
5. Si `gimpctl` est introuvable ou que `gimpctl doctor` échoue, dis-le à
   l'utilisateur avec la correction proposée dans le JSON au lieu d'improviser.

## Commandes

```bash
gimpctl doctor                                   # vérifie GIMP 3 + Python
gimpctl info a.png b.xcf                         # description JSON
gimpctl apply IN OUT -o op -o op ...             # une image
gimpctl batch DOSSIER_OU_FICHIERS -d SORTIE [--ext webp] [--suffix -64] -o ...   # plusieurs images, 1 seul lancement
gimpctl layers dessin.xcf -d calques/ [--trim] [--hidden]   # un PNG par calque
gimpctl palette img.png -n 8 [--gpl palette.gpl] # couleurs dominantes
gimpctl sheet frames/*.png -O planche.png [--cols 4] [--padding 2] [--cell 64x64] [--json coords.json]
gimpctl compose -O out.xcf -l fond.png -l "perso.png@40,60:opacity=80:mode=multiply:name=Perso" [--size 800x600]
gimpctl new out.png --size 512x512 [--fill "#202030"] -o "text:Titre,x=20,y=20,size=48,color=white"
gimpctl run script.py [--arg cle=valeur]         # script Python libre dans GIMP
gimpctl ops                                      # aide de toutes les opérations -o
gimpctl gegl list [mot] / gimpctl gegl help <op> # filtres GEGL et leurs propriétés
gimpctl pdb search [mot] / gimpctl pdb help <procédure>
gimpctl fonts [mot]
```

Le format de sortie suit l'extension (.png, .webp, .jpg, .xcf, .tif, .psd...).
Seul `.xcf` conserve les calques.

## Opérations `-o` (appliquées dans l'ordre)

Syntaxe : `nom:arg1,arg2,cle=valeur`. Écris `\,` pour une virgule dans un texte.
Mets les opérations entre guillemets si elles contiennent `#`, espaces ou `;`.

- Taille : `resize:512x512` · `resize:512x` (proportions gardées) · `fit:256x256`
  · `scale:50%` · `crop:x,y,l,h` · `autocrop[:marge]` (alias `trim`) · `pad:N`
  · `canvas:LxH,anchor=bottom` · `flip:h|v` · `rotate:90|180|270|angle`
  · `interp=none` sur resize/fit/scale pour du **pixel art** (pixels nets)
- Couleurs : `brightness:-1..1` · `contrast:-1..1` · `hsl:teinte,sat,lum` · `hue:30`
  · `saturation:-100..100` · `lightness:` · `desaturate` · `invert` · `colorize:h,s,l`
  · `posterize:N` · `mode:indexed,16` · `mode:gray`
- Filtres : `blur:r` · `sharpen:0.5` · `pixelate:N` · `color-to-alpha:#ffffff`
  · `outline:3,#000000` (contour de sprite) · `shadow:x,y,rayon,#couleur,opacité`
  · `gegl:<operation>,prop=val,...` pour tout autre filtre GEGL
- Calques : `text:Bonjour,x=10,y=10,size=32,color=#fff,font=Sans-serif`
  · `background:#couleur` · `opacity:50` · `move:x,y,layer=Nom` · `merge` · `flatten[:#fond]`
- `layer=Nom` sur un filtre le limite à ce calque (sinon tous les calques).

Astuces : `autocrop` puis `pad:N` avant `outline`/`shadow` pour que l'effet ne
soit pas coupé au bord. Pour un nouveau filtre, `gimpctl gegl help <op>`
d'abord pour connaître les noms exacts des propriétés.

## Scripts libres (`gimpctl run`)

Pour ce que les opérations ne couvrent pas (sélections, masques, chemins,
boucles complexes). Le script tourne dans GIMP 3 (API Python `gi.repository.Gimp`).
Disponibles sans import : `Gimp, Gio, Gegl, GObject, os, json, math`,
`load(chemin)`, `save(img, chemin)`, `close(img)`, `pdb(nom, **args)`,
`gegl(calque, "gegl:op", **props)`, `apply_ops`, `describe(img)`,
`find_layer(img, nom)`, `color("#hex")`, `color_hex(gegl_color)`, `content_bounds(img)`,
`ARGS` (dict des `--arg`). Mets la valeur à renvoyer dans `result`.

```python
img = load(ARGS["src"])
calque = find_layer(img, "Perso")
gegl(calque, "gegl:gaussian-blur", std_dev_x=3, std_dev_y=3)
pdb("gimp-drawable-invert", drawable=calque, linear=False)
img.select_rectangle(Gimp.ChannelOps.REPLACE, 10, 10, 100, 50)
save(img, ARGS["out"]); result = describe(img); close(img)
```

Rappels API GIMP 3 : `img.get_layers()`, `layer.get_offsets()` →
`(ok, x, y)`, `Gimp.Layer.new(img, nom, l, h, Gimp.ImageType.RGBA_IMAGE, 100, Gimp.LayerMode.NORMAL)`
puis `img.insert_layer(layer, None, 0)`, `Gimp.context_set_foreground(color("#f00"))`,
`layer.fill(Gimp.FillType.FOREGROUND)`, `Gimp.Selection.none(img)`.
En cas de doute sur une procédure : `gimpctl pdb search` puis `gimpctl pdb help`.
Toujours `close(img)` les images ouvertes.
