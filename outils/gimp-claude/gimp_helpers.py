# -*- coding: utf-8 -*-
"""
gimp_helpers.py : code exécuté À L'INTÉRIEUR de GIMP 3 (plug-in python-fu-eval).

Ce fichier n'est pas lancé directement. `gimpctl` le lit, ajoute à la fin
l'appel `_gimpctl_main(<job>)` et envoie le tout à :

    gimp-console-3.0 -i --quit --batch-interpreter=python-fu-eval -b -

Le résultat est imprimé sur la sortie standard entre deux marqueurs, puis
récupéré par gimpctl.

Les fonctions publiques (load, save, pdb, gegl, apply_ops, ...) sont aussi
disponibles dans les scripts lancés avec `gimpctl run`.
"""
import gi

gi.require_version("Gimp", "3.0")
gi.require_version("Gegl", "0.4")
from gi.repository import Gimp, Gio, Gegl, GObject, GLib  # noqa: E402,F401

import glob  # noqa: E402
import json  # noqa: E402
import math  # noqa: E402,F401
import os  # noqa: E402
import traceback  # noqa: E402

RESULT_BEGIN = "@@GIMPCTL_RESULT_BEGIN@@"
RESULT_END = "@@GIMPCTL_RESULT_END@@"

IMAGE_EXTS = (".png", ".jpg", ".jpeg", ".webp", ".xcf", ".tif", ".tiff",
              ".gif", ".bmp", ".psd", ".avif", ".heic", ".ora", ".tga")


class GimpctlError(Exception):
    """Erreur « propre » : le message est montré tel quel, sans traceback."""


# --------------------------------------------------------------------------
# Fichiers
# --------------------------------------------------------------------------

def _gfile(path):
    return Gio.File.new_for_path(os.path.abspath(path))


def load(path):
    """Ouvre une image (tout format lisible par GIMP) et renvoie un Gimp.Image."""
    if not os.path.exists(path):
        raise GimpctlError("Fichier introuvable : %s" % path)
    img = Gimp.file_load(Gimp.RunMode.NONINTERACTIVE, _gfile(path))
    if img is None:
        raise GimpctlError("GIMP n'a pas pu ouvrir : %s" % path)
    return img


def save(img, path):
    """Enregistre l'image. Le format est déduit de l'extension.

    .xcf garde tous les calques. Pour les autres formats, GIMP fusionne
    les calques visibles (et aplatit sur fond blanc pour le JPEG).
    """
    folder = os.path.dirname(os.path.abspath(path))
    os.makedirs(folder, exist_ok=True)
    ext = os.path.splitext(path)[1].lower()
    target = img
    tmp = None
    if ext in (".jpg", ".jpeg", ".bmp") and _has_alpha(img):
        tmp = img.duplicate()
        tmp.flatten()
        target = tmp
    try:
        ok = Gimp.file_save(Gimp.RunMode.NONINTERACTIVE, target, _gfile(path), None)
    finally:
        if tmp is not None:
            tmp.delete()
    if not ok:
        raise GimpctlError("Échec de l'enregistrement : %s" % path)
    return os.path.abspath(path)


def close(img):
    """Libère une image (évite les avertissements « stray image »)."""
    try:
        if img is not None and img.is_valid():
            img.delete()
    except Exception:
        pass


def _has_alpha(img):
    return any(l.has_alpha() for l in img.get_layers())


def expand_inputs(inputs):
    """Accepte fichiers, dossiers et motifs glob ; renvoie une liste triée."""
    out = []
    for item in inputs:
        if os.path.isdir(item):
            for name in sorted(os.listdir(item)):
                p = os.path.join(item, name)
                if os.path.isfile(p) and name.lower().endswith(IMAGE_EXTS):
                    out.append(p)
        elif any(ch in item for ch in "*?["):
            out.extend(sorted(glob.glob(item)))
        else:
            out.append(item)
    return out


# --------------------------------------------------------------------------
# PDB et GEGL
# --------------------------------------------------------------------------

def pdb(name, **kwargs):
    """Appelle une procédure de la PDB de GIMP.

    Les arguments s'écrivent avec des tirets bas (num_cols) ou en dict
    (**{"num-cols": 6}). Renvoie la liste des valeurs de retour (sans le statut).
    """
    proc = Gimp.get_pdb().lookup_procedure(name)
    if proc is None:
        raise GimpctlError("Procédure PDB inconnue : %s (voir `gimpctl pdb search`)" % name)
    cfg = proc.create_config()
    for key, value in kwargs.items():
        cfg.set_property(key.replace("_", "-"), value)
    res = proc.run(cfg)
    status = res.index(0)
    if status != Gimp.PDBStatusType.SUCCESS:
        msg = ""
        if res.length() > 1:
            try:
                msg = str(res.index(1))
            except Exception:
                msg = ""
        raise GimpctlError("La procédure %s a échoué (%s) %s" % (name, status.value_nick, msg))
    return [res.index(i) for i in range(1, res.length())]


def color(value):
    """'#ff8800', 'red', 'rgba(255,0,0,0.5)' -> Gegl.Color"""
    if isinstance(value, Gegl.Color):
        return value
    c = Gegl.Color.new(str(value))
    return c


def color_hex(c):
    rgba = c.get_rgba()
    r, g, b, a = (max(0, min(255, int(round(v * 255)))) for v in (rgba.red, rgba.green, rgba.blue, rgba.alpha))
    return "#%02x%02x%02x" % (r, g, b) + ("" if a == 255 else "%02x" % a)


def _coerce_for_pspec(pspec, value):
    vt = pspec.value_type
    tname = vt.name
    if vt.is_a(Gegl.Color.__gtype__):
        return color(value)
    if tname in ("gboolean",):
        if isinstance(value, str):
            return value.lower() in ("1", "true", "yes", "oui", "on")
        return bool(value)
    if tname in ("gint", "guint", "gint64", "guint64", "glong", "gulong"):
        return int(float(value))
    if tname in ("gdouble", "gfloat"):
        return float(value)
    if vt.is_a(GObject.TYPE_ENUM):
        if isinstance(value, str):
            enum_cls = type(pspec.default_value)
            for member in enum_cls.__enum_values__.values():
                if value in (member.value_nick, member.value_name):
                    return member
            return enum_cls(int(value))
        return value
    return str(value) if not isinstance(value, GObject.Object) else value


def gegl(drawable, operation, **props):
    """Applique un filtre GEGL (ex. 'gegl:gaussian-blur') de façon destructive.

    Les propriétés s'écrivent std_dev_x=3 (le tiret bas devient tiret).
    Voir `gimpctl gegl help <operation>` pour la liste.
    """
    if ":" not in operation:
        operation = "gegl:" + operation
    flt = Gimp.DrawableFilter.new(drawable, operation, "")
    if flt is None:
        raise GimpctlError("Opération GEGL inconnue : %s" % operation)
    cfg = flt.get_config()
    for key, value in props.items():
        name = key.replace("_", "-")
        pspec = cfg.find_property(name)
        if pspec is None:
            known = [p.name for p in cfg.list_properties()]
            raise GimpctlError("Propriété « %s » inconnue pour %s. Possibles : %s"
                               % (name, operation, ", ".join(known)))
        cfg.set_property(name, _coerce_for_pspec(pspec, value))
    drawable.merge_filter(flt)
    return drawable


def _gegl_ready():
    # Sans cet appel, Gegl.list_operations() fait planter le plug-in.
    if not getattr(_gegl_ready, "done", False):
        Gegl.init(None)
        _gegl_ready.done = True


# --------------------------------------------------------------------------
# Description d'une image
# --------------------------------------------------------------------------

def _layer_info(layer):
    ok, ox, oy = layer.get_offsets()
    d = {
        "name": layer.get_name(),
        "x": ox, "y": oy,
        "width": layer.get_width(), "height": layer.get_height(),
        "visible": layer.get_visible(),
        "opacity": round(layer.get_opacity(), 2),
        "mode": layer.get_mode().value_nick,
        "alpha": layer.has_alpha(),
        "type": "text" if layer.is_text_layer() else ("group" if layer.is_group() else "layer"),
    }
    if layer.is_group():
        d["children"] = [_layer_info(ch) for ch in layer.get_children()]
    return d


def describe(img, path=None):
    ok, xres, yres = img.get_resolution()
    info = {
        "width": img.get_width(),
        "height": img.get_height(),
        "mode": img.get_base_type().value_nick,
        "precision": img.get_precision().value_nick,
        "dpi": [round(xres, 1), round(yres, 1)],
        "layers": [_layer_info(l) for l in img.get_layers()],
    }
    if path:
        info = {"path": os.path.abspath(path), **info}
    return info


def find_layer(img, name):
    def walk(layers):
        for l in layers:
            if l.get_name() == name:
                return l
            if l.is_group():
                hit = walk(l.get_children())
                if hit:
                    return hit
        return None
    layer = walk(img.get_layers())
    if layer is None:
        raise GimpctlError("Calque introuvable : %s" % name)
    return layer


def _all_layers(img, include_groups=False):
    out = []

    def walk(layers):
        for l in layers:
            if l.is_group():
                if include_groups:
                    out.append(l)
                walk(l.get_children())
            else:
                out.append(l)
    walk(img.get_layers())
    return out


# --------------------------------------------------------------------------
# Opérations (pipeline `-o`)
# --------------------------------------------------------------------------

INTERP = {
    "none": Gimp.InterpolationType.NONE,      # pixel art : pixels nets
    "linear": Gimp.InterpolationType.LINEAR,
    "cubic": Gimp.InterpolationType.CUBIC,
    "nohalo": Gimp.InterpolationType.NOHALO,
    "lohalo": Gimp.InterpolationType.LOHALO,
}

ANCHORS = {
    "center": (0.5, 0.5), "top": (0.5, 0), "bottom": (0.5, 1),
    "left": (0, 0.5), "right": (1, 0.5),
    "top-left": (0, 0), "top-right": (1, 0),
    "bottom-left": (0, 1), "bottom-right": (1, 1),
}


def _targets(img, kw):
    """Calques visés par un filtre : layer=Nom, sinon tous les calques."""
    name = kw.pop("layer", None)
    if name:
        return [find_layer(img, name)]
    return _all_layers(img)


def _size(spec, cur_w, cur_h):
    """'512x512', '512x', 'x256' -> (w, h) en gardant les proportions."""
    spec = str(spec).lower()
    if "x" not in spec:
        raise GimpctlError("Taille attendue sous la forme LxH, Lx ou xH : %s" % spec)
    w, h = spec.split("x", 1)
    w = int(w) if w else 0
    h = int(h) if h else 0
    if not w and not h:
        raise GimpctlError("Taille vide : %s" % spec)
    if not w:
        w = max(1, round(cur_w * h / cur_h))
    if not h:
        h = max(1, round(cur_h * w / cur_w))
    return w, h


def _set_interp(kw):
    Gimp.context_set_interpolation(INTERP.get(str(kw.pop("interp", "cubic")).lower(), Gimp.InterpolationType.CUBIC))


def op_resize(img, args, kw):
    _set_interp(kw)
    w, h = _size(args[0], img.get_width(), img.get_height())
    img.scale(w, h)


def op_fit(img, args, kw):
    """Réduit/agrandit pour tenir dans la boîte LxH, proportions gardées."""
    _set_interp(kw)
    bw, bh = _size(args[0], img.get_width(), img.get_height())
    ratio = min(bw / img.get_width(), bh / img.get_height())
    if kw.pop("upscale", "yes") in ("no", "false", "0") and ratio > 1:
        return
    img.scale(max(1, round(img.get_width() * ratio)), max(1, round(img.get_height() * ratio)))


def op_scale(img, args, kw):
    _set_interp(kw)
    f = float(str(args[0]).rstrip("%")) / 100.0
    img.scale(max(1, round(img.get_width() * f)), max(1, round(img.get_height() * f)))


def op_crop(img, args, kw):
    x, y, w, h = (int(v) for v in args[:4])
    img.crop(w, h, x, y)


def content_bounds(img):
    """Rectangle (x, y, w, h) des pixels non transparents, tous calques visibles."""
    dup = img.duplicate()
    try:
        merged = dup.merge_visible_layers(Gimp.MergeType.CLIP_TO_IMAGE)
        if not merged.has_alpha():
            return 0, 0, img.get_width(), img.get_height()
        dup.select_item(Gimp.ChannelOps.REPLACE, merged)
        b = Gimp.Selection.bounds(dup)
        if not b.non_empty:
            return None
        return b.x1, b.y1, b.x2 - b.x1, b.y2 - b.y1
    finally:
        dup.delete()


def op_autocrop(img, args, kw):
    """Rogne les bords transparents (pas de transparence : bords de couleur unie)."""
    pad = int(args[0]) if args else int(kw.pop("pad", 0))
    if not _has_alpha(img):
        layers = img.get_layers()
        if len(layers) == 1:
            pdb("gimp-image-autocrop", image=img, drawable=layers[0])
        return
    b = content_bounds(img)
    if b is None:
        return
    x, y, w, h = b
    img.crop(w, h, x, y)
    if pad:
        _pad(img, pad)


def _pad(img, n):
    img.resize(img.get_width() + 2 * n, img.get_height() + 2 * n, n, n)
    for l in img.get_layers():
        l.resize_to_image_size()


def op_pad(img, args, kw):
    _pad(img, int(args[0]))


def op_canvas(img, args, kw):
    """Change la taille du canevas (sans étirer). anchor=center|top-left|..."""
    w, h = _size(args[0], img.get_width(), img.get_height())
    ax, ay = ANCHORS.get(kw.pop("anchor", args[1] if len(args) > 1 else "center"), (0.5, 0.5))
    offx = round((w - img.get_width()) * ax)
    offy = round((h - img.get_height()) * ay)
    img.resize(w, h, offx, offy)
    for l in img.get_layers():
        l.resize_to_image_size()


def op_flip(img, args, kw):
    d = (args[0] if args else "h").lower()
    img.flip(Gimp.OrientationType.VERTICAL if d.startswith("v") else Gimp.OrientationType.HORIZONTAL)


def op_rotate(img, args, kw):
    deg = int(float(args[0])) % 360
    table = {90: Gimp.RotationType.DEGREES90, 180: Gimp.RotationType.DEGREES180,
             270: Gimp.RotationType.DEGREES270}
    if deg == 0:
        return
    if deg in table:
        img.rotate(table[deg])
        return
    # angle libre : rotation de chaque calque puis canevas ajusté
    Gimp.context_set_interpolation(Gimp.InterpolationType.CUBIC)
    for l in _all_layers(img):
        l.transform_rotate(math.radians(deg), True, 0, 0)
    img.resize_to_layers()


def op_blur(img, args, kw):
    r = float(args[0]) if args else 2.0
    for l in _targets(img, kw):
        gegl(l, "gegl:gaussian-blur", std_dev_x=r, std_dev_y=r)


def op_sharpen(img, args, kw):
    amount = float(args[0]) if args else 0.5
    radius = float(kw.pop("radius", 1.5))
    for l in _targets(img, kw):
        gegl(l, "gegl:unsharp-mask", std_dev=radius, scale=amount)


def op_brightness(img, args, kw):
    v = float(args[0])
    for l in _targets(img, kw):
        l.brightness_contrast(v, 0.0)


def op_contrast(img, args, kw):
    v = float(args[0])
    for l in _targets(img, kw):
        l.brightness_contrast(0.0, v)


def op_hsl(img, args, kw):
    """hsl:teinte,saturation,luminosité  (teinte -180..180, autres -100..100)"""
    vals = [float(a) for a in args] + [0.0] * 3
    hue, sat, light = vals[:3]
    for l in _targets(img, kw):
        l.hue_saturation(Gimp.HueRange.ALL, hue, light, sat, 0.0)


def op_hue(img, args, kw):
    op_hsl(img, [args[0], 0, 0], kw)


def op_saturation(img, args, kw):
    op_hsl(img, [0, args[0], 0], kw)


def op_lightness(img, args, kw):
    op_hsl(img, [0, 0, args[0]], kw)


def op_desaturate(img, args, kw):
    for l in _targets(img, kw):
        l.desaturate(Gimp.DesaturateMode.LUMINANCE)


def op_invert(img, args, kw):
    for l in _targets(img, kw):
        l.invert(False)


def op_colorize(img, args, kw):
    h, s, li = (float(a) for a in (list(args) + [50, 0])[:3])
    for l in _targets(img, kw):
        l.colorize_hsl(h, s, li)


def op_posterize(img, args, kw):
    n = int(args[0]) if args else 4
    for l in _targets(img, kw):
        l.posterize(n)


def op_pixelate(img, args, kw):
    n = int(args[0]) if args else 8
    for l in _targets(img, kw):
        gegl(l, "gegl:pixelize", size_x=n, size_y=n)


def op_color_to_alpha(img, args, kw):
    c = args[0] if args else "#ffffff"
    for l in _targets(img, kw):
        if not l.has_alpha():
            l.add_alpha()
        gegl(l, "gegl:color-to-alpha", color=c)


def op_shadow(img, args, kw):
    """shadow:x,y,rayon,couleur,opacité  (ou outline avec x=0,y=0,grow=N)"""
    vals = list(args) + [None] * 5
    props = {
        "x": float(vals[0] if vals[0] is not None else kw.pop("x", 4)),
        "y": float(vals[1] if vals[1] is not None else kw.pop("y", 4)),
        "radius": float(vals[2] if vals[2] is not None else kw.pop("radius", 4)),
        "color": vals[3] if vals[3] is not None else kw.pop("color", "black"),
        "opacity": float(vals[4] if vals[4] is not None else kw.pop("opacity", 0.6)),
    }
    if "grow" in kw:
        props["grow_radius"] = float(kw.pop("grow"))
    for l in _targets(img, kw):
        gegl(l, "gegl:dropshadow", **props)


def op_outline(img, args, kw):
    """Contour autour des formes (sprites) : outline:épaisseur,couleur"""
    width = float(args[0]) if args else 2
    col = args[1] if len(args) > 1 else kw.pop("color", "black")
    for l in _targets(img, kw):
        gegl(l, "gegl:dropshadow", x=0, y=0, radius=0, grow_radius=width, color=col, opacity=1.0)


def op_opacity(img, args, kw):
    v = float(args[0])
    for l in _targets(img, kw):
        l.set_opacity(v)


def op_flatten(img, args, kw):
    if args:
        Gimp.context_set_background(color(args[0]))
    img.flatten()


def op_merge(img, args, kw):
    img.merge_visible_layers(Gimp.MergeType.CLIP_TO_IMAGE)


def op_background(img, args, kw):
    """Ajoute un fond uni sous tous les calques (garde les calques)."""
    col = args[0] if args else "white"
    layer = Gimp.Layer.new(img, "Fond", img.get_width(), img.get_height(),
                           Gimp.ImageType.RGBA_IMAGE, 100.0, Gimp.LayerMode.NORMAL)
    img.insert_layer(layer, None, len(img.get_layers()))
    Gimp.context_set_foreground(color(col))
    layer.fill(Gimp.FillType.FOREGROUND)


def op_text(img, args, kw):
    """text:Bonjour,x=10,y=10,size=32,color=#ffffff,font=Sans-serif"""
    txt = args[0] if args else kw.pop("value", "")
    font_name = kw.pop("font", "Sans-serif")
    font = Gimp.Font.get_by_name(font_name)
    if font is None:
        raise GimpctlError("Police introuvable : %s (voir `gimpctl fonts`)" % font_name)
    Gimp.context_set_foreground(color(kw.pop("color", "black")))
    layer = Gimp.text_font(img, None, float(kw.pop("x", 0)), float(kw.pop("y", 0)), txt, 0, True,
                           float(kw.pop("size", 32)), font)
    if layer is None:
        raise GimpctlError("Impossible de créer le texte")
    name = kw.pop("name", None)
    if name:
        layer.set_name(name)
    # un calque flottant doit être ancré pour devenir un vrai calque
    if layer.is_floating_sel():
        Gimp.floating_sel_to_layer(layer)


def op_mode(img, args, kw):
    """mode:rgb | mode:gray | mode:indexed,16"""
    m = (args[0] if args else "rgb").lower()
    if m == "rgb":
        img.convert_rgb()
    elif m in ("gray", "grey", "grayscale"):
        img.convert_grayscale()
    elif m == "indexed":
        n = int(args[1]) if len(args) > 1 else int(kw.pop("colors", 16))
        dither = Gimp.ConvertDitherType.FS if kw.pop("dither", "no") in ("yes", "true", "1", "oui") else Gimp.ConvertDitherType.NONE
        pdb("gimp-image-convert-indexed", image=img, dither_type=dither,
            palette_type=Gimp.ConvertPaletteType.GENERATE, num_cols=n,
            alpha_dither=False, remove_unused=True, palette="")
    else:
        raise GimpctlError("Mode inconnu : %s (rgb, gray, indexed)" % m)


def op_gegl(img, args, kw):
    """gegl:nom-operation,prop=valeur,...   ex. gegl:gegl:emboss,azimuth=45"""
    if not args:
        raise GimpctlError("Il faut le nom de l'opération : -o gegl:gaussian-blur,std-dev-x=3")
    opname = args[0]
    targets = _targets(img, kw)
    for l in targets:
        gegl(l, opname, **kw)
    kw.clear()


def op_layer_offset(img, args, kw):
    """move:x,y,layer=Nom  déplace un calque"""
    layer = find_layer(img, kw.pop("layer")) if "layer" in kw else img.get_layers()[0]
    layer.set_offsets(int(args[0]), int(args[1]))


OPS = {
    "resize": op_resize, "fit": op_fit, "scale": op_scale, "crop": op_crop,
    "autocrop": op_autocrop, "trim": op_autocrop, "pad": op_pad, "canvas": op_canvas,
    "flip": op_flip, "rotate": op_rotate,
    "blur": op_blur, "sharpen": op_sharpen,
    "brightness": op_brightness, "contrast": op_contrast,
    "hsl": op_hsl, "hue": op_hue, "saturation": op_saturation, "lightness": op_lightness,
    "desaturate": op_desaturate, "invert": op_invert, "colorize": op_colorize,
    "posterize": op_posterize, "pixelate": op_pixelate,
    "color-to-alpha": op_color_to_alpha, "shadow": op_shadow, "outline": op_outline,
    "opacity": op_opacity, "flatten": op_flatten, "merge": op_merge,
    "background": op_background, "text": op_text, "mode": op_mode,
    "gegl": op_gegl, "move": op_layer_offset,
}


def apply_ops(img, ops):
    """ops : liste de {"name": ..., "args": [...], "kw": {...}} (préparée par gimpctl)."""
    for op in ops:
        name = op["name"]
        fn = OPS.get(name)
        if fn is None:
            raise GimpctlError("Opération inconnue : %s. Disponibles : %s" % (name, ", ".join(sorted(OPS))))
        kw = dict(op.get("kw", {}))
        try:
            fn(img, list(op.get("args", [])), kw)
        except GimpctlError:
            raise
        except Exception as e:
            raise GimpctlError("Opération « %s » : %s" % (op.get("raw", name), e))
        if kw:
            raise GimpctlError("Opération « %s » : paramètre(s) non reconnu(s) %s" % (name, ", ".join(kw)))
    return img


# --------------------------------------------------------------------------
# Commandes
# --------------------------------------------------------------------------

def cmd_info(job):
    out = []
    for p in expand_inputs(job["inputs"]):
        img = load(p)
        try:
            out.append(describe(img, p))
        finally:
            close(img)
    return out


def cmd_apply(job):
    img = load(job["input"])
    try:
        apply_ops(img, job["ops"])
        saved = save(img, job["output"])
        return {"output": saved, "width": img.get_width(), "height": img.get_height(),
                "layers": len(img.get_layers())}
    finally:
        close(img)


def cmd_batch(job):
    files = expand_inputs(job["inputs"])
    if not files:
        raise GimpctlError("Aucune image trouvée dans : %s" % ", ".join(job["inputs"]))
    done, failed = [], []
    for p in files:
        base = os.path.splitext(os.path.basename(p))[0]
        ext = job.get("ext") or os.path.splitext(p)[1].lstrip(".")
        out = os.path.join(job["out_dir"], "%s%s.%s" % (base, job.get("suffix", ""), ext))
        img = None
        try:
            img = load(p)
            apply_ops(img, job["ops"])
            save(img, out)
            done.append({"input": os.path.abspath(p), "output": os.path.abspath(out),
                         "width": img.get_width(), "height": img.get_height()})
        except Exception as e:
            failed.append({"input": os.path.abspath(p), "error": str(e)})
        finally:
            close(img)
    return {"done": done, "failed": failed}


def _safe(name):
    keep = "".join(c if c.isalnum() or c in "-_ ." else "_" for c in name).strip()
    return keep or "calque"


def cmd_layers(job):
    img = load(job["input"])
    out = []
    try:
        layers = _all_layers(img)
        for i, layer in enumerate(layers):
            if not layer.get_visible() and not job.get("hidden"):
                continue
            new = Gimp.Image.new(img.get_width(), img.get_height(), Gimp.ImageBaseType.RGB)
            try:
                copy = Gimp.Layer.new_from_drawable(layer, new)
                new.insert_layer(copy, None, 0)
                copy.set_visible(True)
                copy.set_opacity(100.0)
                ok, ox, oy = layer.get_offsets()
                copy.set_offsets(ox, oy)
                if job.get("trim"):
                    new.resize_to_layers()
                    b = content_bounds(new)
                    if b:
                        new.crop(b[2], b[3], b[0], b[1])
                path = os.path.join(job["out_dir"], "%02d-%s.%s" % (i + 1, _safe(layer.get_name()), job.get("ext", "png")))
                save(new, path)
                out.append({"layer": layer.get_name(), "output": os.path.abspath(path),
                            "x": ox, "y": oy, "width": new.get_width(), "height": new.get_height()})
            finally:
                close(new)
    finally:
        close(img)
    return out


def cmd_palette(job):
    img = load(job["input"])
    try:
        dup = img.duplicate()
        try:
            if dup.get_base_type() != Gimp.ImageBaseType.RGB:
                dup.convert_rgb()
            dup.merge_visible_layers(Gimp.MergeType.CLIP_TO_IMAGE)
            pdb("gimp-image-convert-indexed", image=dup, dither_type=Gimp.ConvertDitherType.NONE,
                palette_type=Gimp.ConvertPaletteType.GENERATE, num_cols=int(job.get("colors", 8)),
                alpha_dither=False, remove_unused=True, palette="")
            colors = [color_hex(c)[:7] for c in dup.get_palette().get_colors()]
        finally:
            dup.delete()
    finally:
        close(img)
    gpl = job.get("gpl")
    if gpl:
        name = job.get("name") or os.path.splitext(os.path.basename(job["input"]))[0]
        os.makedirs(os.path.dirname(os.path.abspath(gpl)), exist_ok=True)
        with open(gpl, "w", encoding="utf-8") as f:
            f.write("GIMP Palette\nName: %s\nColumns: %d\n#\n" % (name, min(len(colors), 8)))
            for i, h in enumerate(colors):
                r, g, b = int(h[1:3], 16), int(h[3:5], 16), int(h[5:7], 16)
                f.write("%3d %3d %3d\t%s\n" % (r, g, b, h))
    return {"colors": colors, "gpl": os.path.abspath(gpl) if gpl else None}


def cmd_sheet(job):
    """Planche de sprites : toutes les images dans une grille."""
    files = expand_inputs(job["inputs"])
    if not files:
        raise GimpctlError("Aucune image pour la planche")
    imgs = [load(p) for p in files]
    try:
        if job.get("cell"):
            cw, ch = _size(job["cell"], 1, 1)
        else:
            cw = max(i.get_width() for i in imgs)
            ch = max(i.get_height() for i in imgs)
        cols = int(job.get("cols") or math.ceil(math.sqrt(len(imgs))))
        rows = math.ceil(len(imgs) / cols)
        pad = int(job.get("padding", 0))
        W = cols * cw + (cols + 1) * pad
        H = rows * ch + (rows + 1) * pad
        sheet = Gimp.Image.new(W, H, Gimp.ImageBaseType.RGB)
        frames = []
        try:
            for n, (src, path) in enumerate(zip(imgs, files)):
                merged = src.merge_visible_layers(Gimp.MergeType.CLIP_TO_IMAGE)
                layer = Gimp.Layer.new_from_drawable(merged, sheet)
                sheet.insert_layer(layer, None, 0)
                layer.set_name(os.path.splitext(os.path.basename(path))[0])
                c, r = n % cols, n // cols
                x = pad + c * (cw + pad) + (cw - layer.get_width()) // 2
                y = pad + r * (ch + pad) + (ch - layer.get_height()) // 2
                layer.set_offsets(x, y)
                frames.append({"name": layer.get_name(), "x": pad + c * (cw + pad),
                               "y": pad + r * (ch + pad), "w": cw, "h": ch})
            if job.get("background"):
                op_background(sheet, [job["background"]], {})
            saved = save(sheet, job["output"])
        finally:
            close(sheet)
    finally:
        for i in imgs:
            close(i)
    result = {"output": saved, "width": W, "height": H, "cols": cols, "rows": rows,
              "cell": [cw, ch], "frames": frames}
    if job.get("json"):
        with open(job["json"], "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
        result["json"] = os.path.abspath(job["json"])
    return result


def cmd_compose(job):
    """Assemble plusieurs images en calques (garder .xcf pour conserver les calques)."""
    specs = job["layers"]
    if job.get("size"):
        W, H = _size(job["size"], 1, 1)
    else:
        W = H = 0
    loaded = []
    try:
        for s in specs:
            loaded.append(load(s["path"]))
        if not W:
            W = max(s.get("x", 0) + i.get_width() for s, i in zip(specs, loaded))
            H = max(s.get("y", 0) + i.get_height() for s, i in zip(specs, loaded))
        out = Gimp.Image.new(W, H, Gimp.ImageBaseType.RGB)
        try:
            for s, src in zip(specs, loaded):
                merged = src.merge_visible_layers(Gimp.MergeType.CLIP_TO_IMAGE)
                layer = Gimp.Layer.new_from_drawable(merged, out)
                out.insert_layer(layer, None, 0)  # chaque nouvelle couche au-dessus
                layer.set_name(s.get("name") or os.path.splitext(os.path.basename(s["path"]))[0])
                layer.set_offsets(int(s.get("x", 0)), int(s.get("y", 0)))
                if "opacity" in s:
                    layer.set_opacity(float(s["opacity"]))
                if "mode" in s:
                    mode = getattr(Gimp.LayerMode, str(s["mode"]).upper().replace("-", "_"), None)
                    if mode is None:
                        raise GimpctlError("Mode de fusion inconnu : %s" % s["mode"])
                    layer.set_mode(mode)
            if job.get("background"):
                op_background(out, [job["background"]], {})
            apply_ops(out, job.get("ops", []))
            saved = save(out, job["output"])
            return {"output": saved, "width": W, "height": H, "layers": [_layer_info(l) for l in out.get_layers()]}
        finally:
            close(out)
    finally:
        for i in loaded:
            close(i)


def cmd_new(job):
    W, H = _size(job["size"], 1, 1)
    img = Gimp.Image.new(W, H, Gimp.ImageBaseType.RGB)
    try:
        layer = Gimp.Layer.new(img, job.get("layer_name", "Calque"), W, H, Gimp.ImageType.RGBA_IMAGE,
                               100.0, Gimp.LayerMode.NORMAL)
        img.insert_layer(layer, None, 0)
        if job.get("fill"):
            Gimp.context_set_foreground(color(job["fill"]))
            layer.fill(Gimp.FillType.FOREGROUND)
        else:
            layer.fill(Gimp.FillType.TRANSPARENT)
        apply_ops(img, job.get("ops", []))
        return {"output": save(img, job["output"]), "width": W, "height": H}
    finally:
        close(img)


def cmd_run(job):
    """Exécute un script Python de l'utilisateur dans GIMP.

    Le script dispose de : Gimp, Gio, Gegl, load, save, close, pdb, gegl,
    apply_ops, describe, find_layer, color, ARGS (dict), et doit mettre
    ce qu'il veut renvoyer dans la variable `result`.
    """
    ns = {k: v for k, v in globals().items() if not k.startswith("_")}
    ns["ARGS"] = job.get("args", {})
    ns["result"] = None
    code = job["code"]
    exec(compile(code, job.get("script", "<script>"), "exec"), ns)
    return ns.get("result")


def cmd_pdb_search(job):
    term = job.get("term", "")
    names = Gimp.get_pdb().query_procedures(".*%s.*" % term if term else ".*", "", "", "", "", "", "", "")
    out = []
    for n in sorted(names)[: int(job.get("limit", 60))]:
        p = Gimp.get_pdb().lookup_procedure(n)
        out.append({"name": n, "blurb": p.get_blurb() if p else ""})
    return {"count": len(names), "procedures": out}


def _pspec_info(p):
    d = {"name": p.name, "type": p.value_type.name, "blurb": p.get_blurb()}
    try:
        dv = p.get_default_value()
        if isinstance(dv, (int, float, str, bool)):
            d["default"] = dv
        elif isinstance(dv, Gegl.Color):
            d["default"] = color_hex(dv)
        elif hasattr(dv, "value_nick"):
            d["default"] = dv.value_nick
    except Exception:
        pass
    for attr in ("minimum", "maximum"):
        if hasattr(p, attr):
            try:
                v = getattr(p, attr)
                if not isinstance(v, (int, float)) or abs(v) < 1e15:
                    d[attr[:3]] = v
            except Exception:
                pass
    return d


def cmd_pdb_help(job):
    p = Gimp.get_pdb().lookup_procedure(job["name"])
    if p is None:
        raise GimpctlError("Procédure inconnue : %s" % job["name"])
    return {"name": job["name"], "blurb": p.get_blurb(), "help": p.get_help(),
            "arguments": [_pspec_info(a) for a in p.get_arguments()],
            "returns": [_pspec_info(a) for a in p.get_return_values()]}


def cmd_gegl_list(job):
    _gegl_ready()
    term = job.get("term", "").lower()
    ops = [o for o in Gegl.list_operations() if term in o.lower()]
    return {"count": len(ops), "operations": ops}


def cmd_gegl_help(job):
    _gegl_ready()
    name = job["name"] if ":" in job["name"] else "gegl:" + job["name"]
    if not Gegl.has_operation(name):
        raise GimpctlError("Opération GEGL inconnue : %s (voir `gimpctl gegl list`)" % name)
    props = Gegl.Operation.list_properties(name)
    return {"operation": name,
            "description": Gegl.Operation.get_key(name, "description"),
            "properties": [_pspec_info(p) for p in props]}


def cmd_fonts(job):
    fonts = Gimp.fonts_get_list(job.get("term", ""))
    return {"count": len(fonts), "fonts": sorted(f.get_name() for f in fonts)}


def cmd_version(job):
    return {"gimp": Gimp.version(), "ops": sorted(OPS)}


COMMANDS = {
    "info": cmd_info, "apply": cmd_apply, "batch": cmd_batch, "layers": cmd_layers,
    "palette": cmd_palette, "sheet": cmd_sheet, "compose": cmd_compose, "new": cmd_new,
    "run": cmd_run, "pdb-search": cmd_pdb_search, "pdb-help": cmd_pdb_help,
    "gegl-list": cmd_gegl_list, "gegl-help": cmd_gegl_help, "fonts": cmd_fonts,
    "version": cmd_version,
}


def _jsonable(value):
    if value is None or isinstance(value, (bool, int, float, str)):
        return value
    if isinstance(value, dict):
        return {str(k): _jsonable(v) for k, v in value.items()}
    if isinstance(value, (list, tuple)):
        return [_jsonable(v) for v in value]
    if isinstance(value, Gegl.Color):
        return color_hex(value)
    if isinstance(value, Gimp.Image):
        return describe(value)
    if hasattr(value, "value_nick"):
        return value.value_nick
    return str(value)


def _gimpctl_main(job):
    try:
        Gimp.context_push()
        try:
            result = COMMANDS[job["command"]](job)
        finally:
            Gimp.context_pop()
        payload = {"ok": True, "result": _jsonable(result)}
    except GimpctlError as e:
        payload = {"ok": False, "error": str(e)}
    except Exception as e:
        payload = {"ok": False, "error": "%s: %s" % (type(e).__name__, e),
                   "traceback": traceback.format_exc()}
    print(RESULT_BEGIN + json.dumps(payload, ensure_ascii=False) + RESULT_END, flush=True)
