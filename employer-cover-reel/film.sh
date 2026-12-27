#!/bin/zsh
# Assemble the Employer Portal cover reel: encode each slide folder to a clip,
# chain them with smooth ffmpeg xfade transitions, and loop cleanly back to the
# first slide (post-cta). Copies final MP4 to case-study-assets/videos/.
set -e
cd "$(dirname "$0")"

FPS=60
XF=0.50
XF_FAST=0.45
SLIDES=(post-cta post-drawer posted-toast jobcard jobdetail screening milestone)

# Per-cut transitions: confident forward flow, clean fade on loop.
T1=smoothleft   # post-cta     -> post-drawer
T2=smoothup     # post-drawer  -> posted-toast
T3=smoothleft   # posted-toast -> jobcard
T4=smoothup     # jobcard      -> jobdetail
T5=smoothleft   # jobdetail    -> screening
T6=fade         # screening    -> milestone (identical Shortlisted state; zero jerk)
T7=fade         # milestone    -> post-cta (loop)

mkdir -p clips
if [[ "$1" != "--stitch-only" ]]; then
  for s in $SLIDES; do
    ffmpeg -y -framerate $FPS -i "frames/$s/f%04d.png" \
      -c:v libx264 -preset slow -crf 12 -pix_fmt yuv420p "clips/$s.mp4" >/dev/null 2>&1
    echo "encoded clip: $s"
  done
fi

dur_of() {
  ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "clips/$1.mp4"
}
D1=$(dur_of post-cta)
D2=$(dur_of post-drawer)
D3=$(dur_of posted-toast)
D4=$(dur_of jobcard)
D5=$(dur_of jobdetail)
D6=$(dur_of screening)
D7=$(dur_of milestone)

O1=$(awk "BEGIN{printf \"%.3f\", $D1 - $XF_FAST}")
O2=$(awk "BEGIN{printf \"%.3f\", $O1 + $D2 - $XF_FAST}")
O3=$(awk "BEGIN{printf \"%.3f\", $O2 + $D3 - $XF_FAST}")
O4=$(awk "BEGIN{printf \"%.3f\", $O3 + $D4 - $XF}")
O5=$(awk "BEGIN{printf \"%.3f\", $O4 + $D5 - $XF}")
O6=$(awk "BEGIN{printf \"%.3f\", $O5 + $D6 - $XF}")
O7=$(awk "BEGIN{printf \"%.3f\", $O6 + $D7 - $XF}")
echo "offsets: $O1 $O2 $O3 $O4 $O5 $O6 $O7"

ffmpeg -y \
  -i clips/post-cta.mp4 \
  -i clips/post-drawer.mp4 \
  -i clips/posted-toast.mp4 \
  -i clips/jobcard.mp4 \
  -i clips/jobdetail.mp4 \
  -i clips/screening.mp4 \
  -i clips/milestone.mp4 \
  -i clips/post-cta.mp4 \
  -filter_complex "
    [0][1]xfade=transition=$T1:duration=$XF_FAST:offset=${O1}[a];
    [a][2]xfade=transition=$T2:duration=$XF_FAST:offset=${O2}[b];
    [b][3]xfade=transition=$T3:duration=$XF_FAST:offset=${O3}[c];
    [c][4]xfade=transition=$T4:duration=$XF:offset=${O4}[d];
    [d][5]xfade=transition=$T5:duration=$XF:offset=${O5}[e];
    [e][6]xfade=transition=$T6:duration=$XF:offset=${O6}[f];
    [f][7]xfade=transition=$T7:duration=$XF:offset=${O7}[v]
  " -map "[v]" \
  -c:v libx264 -preset slow -crf 14 -pix_fmt yuv420p -movflags +faststart \
  employer-cover-reel.mp4

mkdir -p ../case-study-assets/videos
cp employer-cover-reel.mp4 ../case-study-assets/videos/employer-01-hero-walkthrough.mp4

echo "---"
ffprobe -v error -select_streams v:0 -show_entries stream=width,height,r_frame_rate -show_entries format=duration -of default=nw=1 employer-cover-reel.mp4
ls -lh employer-cover-reel.mp4 ../case-study-assets/videos/employer-01-hero-walkthrough.mp4
