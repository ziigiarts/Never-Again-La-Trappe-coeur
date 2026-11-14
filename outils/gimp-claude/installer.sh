#!/usr/bin/env bash
# Installe gimpctl et la skill « gimp » pour Claude Code (Linux, utilisateur courant).
#   bash installer.sh            installe
#   bash installer.sh --remove   désinstalle
set -euo pipefail

SRC="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEST="${XDG_DATA_HOME:-$HOME/.local/share}/gimpctl"
BIN="$HOME/.local/bin"
SKILL="$HOME/.claude/skills/gimp"

if [[ "${1:-}" == "--remove" ]]; then
  rm -rf "$DEST" "$SKILL"
  rm -f "$BIN/gimpctl"
  echo "gimpctl et la skill gimp ont été retirés."
  exit 0
fi

command -v python3 >/dev/null || { echo "Python 3 est requis (sudo apt install python3)."; exit 1; }

mkdir -p "$DEST" "$BIN" "$SKILL"
cp "$SRC/gimpctl" "$SRC/gimp_helpers.py" "$DEST/"
chmod +x "$DEST/gimpctl"
ln -sf "$DEST/gimpctl" "$BIN/gimpctl"
cp "$SRC/SKILL.md" "$SKILL/SKILL.md"

echo "✔ gimpctl installé dans $DEST (commande : $BIN/gimpctl)"
echo "✔ skill Claude Code installée dans $SKILL"

case ":$PATH:" in
  *":$BIN:"*) ;;
  *) echo
     echo "⚠ $BIN n'est pas dans ton PATH. Ajoute cette ligne à ~/.bashrc puis rouvre le terminal :"
     echo "    export PATH=\"\$HOME/.local/bin:\$PATH\"" ;;
esac

echo
echo "Vérification de GIMP 3…"
if "$BIN/gimpctl" doctor --compact; then
  echo
  echo "Tout est prêt. Dans Claude Code, demande par exemple :"
  echo "  « Redimensionne toutes les images de images/objets en 128 px avec un contour noir »"
else
  echo
  echo "GIMP 3 n'est pas encore utilisable. Installe-le, par exemple :"
  echo "  Ubuntu 25.04+ / Debian 13+ :  sudo apt install gimp"
  echo "  Autres distributions       :  flatpak install flathub org.gimp.GIMP"
  echo "puis relance : gimpctl doctor"
fi
