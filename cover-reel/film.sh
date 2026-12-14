#!/bin/zsh
# Assemble the abstract montage: encode each slide to a clip, then chain them
# with cross-dissolves (ffmpeg xfade), looping back to the first slide.
set -e
cd "$(dirname "$0")"

FPS=60
XF=0.4          # default cross-dissolve duration (seconds)
XF1=0.22        # faster first transition (jobcard -> job details panel)
SLIDES=(jobcard panel submit milestone donut)

mkdir -p clips
# 1) encode each slide folder to a lossless-ish intermediate clip
for s in $SLIDES; do
  ffmpeg -y -framerate $FPS -i "frames/$s/f%04d.png" \
    -c:v libx264 -preset slow -crf 12 -pix_fmt yuv420p "clips/$s.mp4" >/dev/null 2>&1
  echo "encoded clip: $s"
done

# 2) duration of each clip (seconds), needed for xfade offsets
typeset -A DUR
for s in $SLIDES; do
  DUR[$s]=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "clips/$s.mp4")
done

# 3) build the xfade filter chain. For a clean loop we append a short tail of
#    the first slide and dissolve into it at the end.
#    inputs: 0..5 the slides, 6 the loop-tail (jobcard again, trimmed).
ffmpeg -y \
  -i clips/jobcard.mp4 -i clips/panel.mp4 -i clips/submit.mp4 \
  -i clips/milestone.mp4 -i clips/donut.mp4 \
  -i clips/jobcard.mp4 \
  -filter_complex "
    [0][1]xfade=transition=fade:duration=$XF1:offset=$(printf '%.3f' $((DUR[jobcard]-XF1)))[a];
    [a][2]xfade=transition=fade:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]-XF1-XF)))[b];
    [b][3]xfade=transition=fade:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]-XF1-2*XF)))[c];
    [c][4]xfade=transition=fade:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]+DUR[milestone]-XF1-3*XF)))[d];
    [d][5]xfade=transition=fade:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]+DUR[milestone]+DUR[donut]-XF1-4*XF)))[v]
  " -map "[v]" \
  -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -movflags +faststart \
  cover-reel.mp4

echo "---"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of default=nw=1 cover-reel.mp4
ls -lh cover-reel.mp4
