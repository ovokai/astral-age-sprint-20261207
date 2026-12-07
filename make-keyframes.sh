#!/bin/sh
# make-keyframes.sh — builds keyframes.jpg from video.mp4 with exactly
# the commands RULES.txt prescribes (ffprobe + awk for the sample times,
# ffmpeg stills scaled to 248x441, tiled 4x2). Run from this directory.
# If the sheet is over 1 MiB, the last command is re-run with -q:v 8.
set -e
cd "$(dirname "$0")"

D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 video.mp4)
for i in 0 1 2 3 4 5 6 7; do
  T=$(awk -v i=$i -v d="$D" 'BEGIN { printf "%.3f", (i + 0.5) * d / 8 }')
  ffmpeg -v error -y -ss "$T" -i video.mp4 -frames:v 1 \
    -vf "scale=248:441:force_original_aspect_ratio=decrease,pad=248:441:(ow-iw)/2:(oh-ih)/2:black" still-$i.png
done
ffmpeg -v error -y -i still-%d.png -vf "tile=4x2:padding=4:color=black" -frames:v 1 -q:v 3 keyframes.jpg

SIZE=$(stat -c %s keyframes.jpg)
if [ "$SIZE" -gt 1048576 ]; then
  echo "keyframes.jpg is $SIZE bytes (> 1 MiB); rebuilding with -q:v 8"
  ffmpeg -v error -y -i still-%d.png -vf "tile=4x2:padding=4:color=black" -frames:v 1 -q:v 8 keyframes.jpg
fi

rm -f still-0.png still-1.png still-2.png still-3.png still-4.png still-5.png still-6.png still-7.png
echo "wrote keyframes.jpg ($(stat -c %s keyframes.jpg) bytes)"
