#!/bin/bash
# Builds thevitrine-reel-filton-noel.mp4 from assets/ and ov/ (run render.mjs first)
set -e
cd "$(dirname "$0")"
T=build; mkdir -p $T
A=assets; O=ov; FPS=24
NAVY=0x081227
Z() { # zoompan helper: in out dur zfrom zto
  local n=$(python3 -c "print(int($3*$FPS))")
  ffmpeg -v error -y -loop 1 -i "$1" -vf "scale=2160:3840,zoompan=z='$4+($5-$4)*on/$n':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=$n:s=1080x1920:fps=$FPS,format=yuv420p" -frames:v $n -c:v libx264 -preset veryfast -crf 16 "$2"
}
# Scene 1: selfie, sharp at 1.3x over blurred fill, head below the caption
ffmpeg -v error -y -i $A/selfie.jpg -filter_complex "[0]split[a][b];[a]scale=-2:1920,crop=1080:1920:(iw-1080)*0.45:0,gblur=sigma=40,eq=brightness=-0.12[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=0:705" -frames:v 1 $T/s1.png
Z $T/s1.png $T/s1.mp4 4.2 1.0 1.04
# Scene 3: the crowd at the rail, from the right of the same selfie
ffmpeg -v error -y -i $A/selfie.jpg -vf "crop=633:1125:1330:0,scale=1080:1920" -frames:v 1 $T/s3.png
Z $T/s3.png $T/s3.mp4 3.6 1.08 1.0
# Scene 4: live site scrolling inside a phone
ffmpeg -v error -y -i $A/site-full.png -vf "crop=975:6000:0:0,scale=820:-1" -frames:v 1 $T/site820.png
YT=3480
ffmpeg -v error -y -f lavfi -i "color=$NAVY:s=1080x1920:r=$FPS:d=5.0" -loop 1 -framerate $FPS -i $T/site820.png -loop 1 -framerate $FPS -i $O/phone.png -filter_complex \
"[1]crop=820:1300:0:'$YT*if(lt(t,0.4),0,if(gt(t,3.4),1,(3*pow((t-0.4)/3.0,2)-2*pow((t-0.4)/3.0,3))))'[site];[0][site]overlay=130:620:shortest=1[a];[a][2]overlay=0:0:shortest=1,format=yuv420p" -t 5.0 -c:v libx264 -preset veryfast -crf 16 $T/s4.mp4
# Scene 5: the club's crest ident, framed on a blurred copy of itself
ffmpeg -v error -y -ss 0 -t 6.6 -i $A/crest-ident.mp4 -filter_complex "[0]fps=$FPS,split[a][b];[a]scale=-2:1920,crop=1080:1920,gblur=sigma=30,eq=brightness=-0.15[bg];[b]scale=1080:-2[fg];[bg][fg]overlay=0:750,format=yuv420p" -c:v libx264 -preset veryfast -crf 16 $T/s5.mp4
# Logo scene + end card
ffmpeg -v error -y -ss 3.4 -t 5.1 -i $A/thevitrine-logo-animation-9x16.mp4 -vf "fps=$FPS,format=yuv420p" -an -c:v libx264 -preset veryfast -crf 16 $T/logo.mp4
ffmpeg -v error -y -ss 3.4 -t 5.1 -i $A/thevitrine-logo-animation-9x16.mp4 -vn $T/logo.wav
ffmpeg -v error -y -loop 1 -framerate $FPS -t 4.0 -i $O/endcard.png -vf format=yuv420p -c:v libx264 -preset veryfast -crf 16 $T/end.mp4

# Chain with 0.4 s crossfades. Starts: 0, 3.8, 7.0, 11.6, 17.8, 22.5; end 26.5
X="settb=1/$FPS,fps=$FPS"
ffmpeg -v error -y -i $T/s1.mp4 -i $T/s3.mp4 -i $T/s4.mp4 -i $T/s5.mp4 -i $T/logo.mp4 -i $T/end.mp4 -filter_complex \
"[0]$X[v0];[1]$X[v1];[2]$X[v2];[3]$X[v3];[4]$X[v4];[5]$X[v5];\
[v0][v1]xfade=transition=fade:duration=0.4:offset=3.8[x1];[x1][v2]xfade=transition=fade:duration=0.4:offset=7.0[x2];\
[x2][v3]xfade=transition=fade:duration=0.4:offset=11.6[x3];[x3][v4]xfade=transition=fade:duration=0.4:offset=17.8[x4];\
[x4][v5]xfade=transition=fade:duration=0.4:offset=22.5,format=yuv420p" \
-c:v libx264 -preset veryfast -crf 16 $T/base.mp4

ov() { echo "-loop 1 -framerate $FPS -t $3 -i $1"; }
IN="$(ov $O/cap1.png 0 4.0) $(ov $O/cap2.png 3.85 3.35) $(ov $O/cap3.png 7.05 4.75) $(ov $O/cap4.png 11.65 6.35) $(ov $O/bar.png 0 18.1)"
F="[1]format=rgba,fade=out:st=3.75:d=0.25:alpha=1[c1];\
[2]format=rgba,fade=in:st=0:d=0.3:alpha=1,fade=out:st=3.1:d=0.25:alpha=1,setpts=PTS+3.85/TB[c2];\
[3]format=rgba,fade=in:st=0:d=0.3:alpha=1,fade=out:st=4.5:d=0.25:alpha=1,setpts=PTS+7.05/TB[c3];\
[4]format=rgba,fade=in:st=0:d=0.3:alpha=1,fade=out:st=6.05:d=0.3:alpha=1,setpts=PTS+11.65/TB[c4];\
[5]format=rgba,fade=out:st=17.8:d=0.3:alpha=1[bar];\
[0][c1]overlay=eof_action=pass[o1];[o1][c2]overlay=eof_action=pass[o2];[o2][c3]overlay=eof_action=pass[o3];[o3][c4]overlay=eof_action=pass[o4];[o4][bar]overlay=eof_action=pass,format=yuv420p[v]"

# Sound: warm music bed (assets/music.wav, composed by music.py) under the clips, then the logo's own sound
ffmpeg -v error -y -i $A/music.wav -i $T/logo.wav -filter_complex \
"[0]aresample=48000,atrim=0:18.4,afade=in:d=0.3,afade=out:st=17.3:d=1.1,volume=0.9[mu];\
[1]aresample=48000,adelay=17800|17800[lg];\
[mu][lg]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=26.5,afade=out:st=25.8:d=0.7,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -ac 2 -t 26.5 $T/mix.wav

ffmpeg -v error -y -i $T/base.mp4 $IN -i $T/mix.wav -filter_complex "$F" -map "[v]" -map 6:a -t 26.5 -r $FPS -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart thevitrine-reel-filton-noel.mp4
ffmpeg -v error -y -ss 1.5 -i thevitrine-reel-filton-noel.mp4 -frames:v 1 -q:v 2 thevitrine-reel-filton-noel-cover.jpg
echo done
