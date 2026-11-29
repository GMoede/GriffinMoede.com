#!/bin/bash
# Builds public/resume.png (shown in the "My Resume" window) and
# public/disks/resume.dsk: a 1.44 MB classic Mac (HFS) floppy image
# holding the resume as files that SimpleText opens in Mac OS 7.6:
#   "Resume (picture)" - public/resume.pdf rendered as a PICT image
#   "Resume (text)"    - a plain-text copy
# The emulator on /profile mounts this disk when Macintosh HD is opened.
# Run it again after replacing public/resume.pdf.
#
# Needs: brew install hfsutils imagemagick ghostscript
set -euo pipefail

cd "$(dirname "$0")/.."
PDF=public/resume.pdf
DISK=public/disks/resume.dsk
WORK=$(mktemp -d)
trap 'humount >/dev/null 2>&1 || true; rm -rf "$WORK"' EXIT

# Picture: render each page at 96 dpi as a 16-shade grayscale PICT.
# A multi-page resume becomes "Resume (picture) 1", "Resume (picture) 2", ...
magick -density 96 "$PDF" -background white -alpha remove \
  -colorspace Gray -colors 16 -type Palette "$WORK/page-%d.pict"

# Web image for the "My Resume" window on /profile: all pages stacked into
# one image, at 2x resolution so it stays sharp on high-density screens.
magick -density 192 "$PDF" -background white -alpha remove -append \
  -strip -define png:compression-level=9 public/resume.png

# Text: extract it, tidy the spacing, and convert to Mac Roman with
# carriage-return line endings, as classic Mac OS expects.
gs -q -dNOPAUSE -dBATCH -sDEVICE=txtwrite -sOutputFile="$WORK/raw.txt" "$PDF"
python3 - "$WORK/raw.txt" "$WORK/clean.txt" <<'EOF'
import re, sys
lines = []
for line in open(sys.argv[1], encoding="utf-8"):
    line = line.rstrip().replace("●", "•").replace("∙", "•").strip()
    line = re.sub(r"•\s+", "• ", line)
    line = re.sub(r" {3,}", "    ", line)
    lines.append(line)
text = re.sub(r"\n{3,}", "\n\n", "\n".join(lines)).strip() + "\n"
open(sys.argv[2], "w", encoding="utf-8").write(text)
EOF
iconv -f UTF-8 -t MACINTOSH//TRANSLIT "$WORK/clean.txt" | tr '\n' '\r' > "$WORK/resume.txt"

# Disk: a blank HFS floppy with the files typed so SimpleText ('ttxt') opens them.
mkdir -p "$(dirname "$DISK")"
rm -f "$DISK"
dd if=/dev/zero of="$DISK" bs=1k count=1440 2>/dev/null
hformat -l "Griffin's Resume" "$DISK" >/dev/null

pages=("$WORK"/page-*.pict)
for i in "${!pages[@]}"; do
  name="Resume (picture)"
  [ "${#pages[@]}" -gt 1 ] && name="$name $((i + 1))"
  hcopy -r "${pages[$i]}" ":$name"
  hattrib -t PICT -c ttxt ":$name"
done
hcopy -r "$WORK/resume.txt" ":Resume (text)"
hattrib -t TEXT -c ttxt ":Resume (text)"

hls -l
humount
echo "Wrote $DISK"
