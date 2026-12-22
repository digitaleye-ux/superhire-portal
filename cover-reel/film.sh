#!/bin/zsh
# Assemble the abstract montage: encode each slide to a clip, then chain them
# with cross-dissolves (ffmpeg xfade), looping back to the first slide.
set -e
cd "$(dirname "$0")"

FPS=60
# Transition durations (seconds). Slightly longer than a hard cut so the
# directional slides read as confident, not snappy.
XF=0.55         # default transition duration
XF1=0.45        # first transition (jobcard -> job details panel)
SLIDES=(jobcard panel submit milestone donut)

# Per-cut transition style. Confident-and-subtle: gentle directional slides
# that read as forward motion through the flow, with a clean dissolve on the
# loop back to the first slide.
#   jobcard -> panel      : smoothup   (move up into the detail)
#   panel   -> submit     : smoothleft (advance in the flow)
#   submit  -> milestone  : smoothup   (progress)
#   milestone -> donut    : smoothleft (advance to the payoff)
#   donut   -> jobcard    : fade       (clean loop)
T1=smoothup
T2=smoothleft
T3=smoothup
T4=smoothleft
T5=fade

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
    [0][1]xfade=transition=$T1:duration=$XF1:offset=$(printf '%.3f' $((DUR[jobcard]-XF1)))[a];
    [a][2]xfade=transition=$T2:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]-XF1-XF)))[b];
    [b][3]xfade=transition=$T3:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]-XF1-2*XF)))[c];
    [c][4]xfade=transition=$T4:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]+DUR[milestone]-XF1-3*XF)))[d];
    [d][5]xfade=transition=$T5:duration=$XF:offset=$(printf '%.3f' $((DUR[jobcard]+DUR[panel]+DUR[submit]+DUR[milestone]+DUR[donut]-XF1-4*XF)))[v]
  " -map "[v]" \
  -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -movflags +faststart \
  cover-reel.mp4

echo "---"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of default=nw=1 cover-reel.mp4
ls -lh cover-reel.mp4
