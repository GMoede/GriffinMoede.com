#!/bin/bash
# Builds public/resume.png, the image shown in the "My Resume" window on
# /profile, from public/resume.pdf. Run it again after replacing the PDF.
#
# Needs: brew install imagemagick ghostscript
set -euo pipefail

cd "$(dirname "$0")/.."

# All pages stacked into one image, at 2x resolution so it stays sharp on
# high-density screens.
magick -density 192 public/resume.pdf -background white -alpha remove -append \
  -strip -define png:compression-level=9 public/resume.png

echo "Wrote public/resume.png"
