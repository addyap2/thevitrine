#!/bin/bash
# "Human" cut: full-bleed photo pan, full-screen site scroll, letterboxed crest ident, sting, calm end card.
# Run render2.mjs first. Needs assets/music.wav (music.py) and build/site820-free source assets/site-full.png.
set -e
cd "$(dirname "$0")"
T=build2; mkdir -p $T
A=assets; O=ov2; FPS=24
ENC="-c:v libx264 -preset veryfast -crf 16 -pix_fmt yuv420p"
E() { echo "if(lt(t,$1),0,if(gt(t,$2),1,(3*pow((t-$1)/($2-$1),2)-2*pow((t-$1)/($2-$1),3))))"; }

# 1. Selfie, full bleed, slow pan from Antony across to the fans and pitch (6.0 s)
ffmpeg -v error -y -i $A/selfie.jpg -vf "scale=-2:1920" -frames:v 1 $T/selfie1920.png
ffmpeg -v error -y -loop 1 -framerate $FPS -i $T/selfie1920.png -vf "crop=1080:1920:'560+1760*$(E 0.3 5.8)':0" -t 6.0 $ENC $T/s1.mp4

# 2. The live site, full screen, scrolling to the result (5.5 s)
ffmpeg -v error -y -i $A/site-full.png -vf "crop=975:6000:0:0,scale=1080:-2" -frames:v 1 $T/site1080.png
ffmpeg -v error -y -loop 1 -framerate $FPS -i $T/site1080.png -vf "crop=1080:1920:0:'4180*$(E 0.5 3.7)'" -t 5.5 $ENC $T/s2.mp4

# 3. Crest ident, whole, letterboxed on black (6.6 s)
ffmpeg -v error -y -t 6.6 -i $A/crest-ident.mp4 -vf "fps=$FPS,scale=1080:-2,pad=1080:1920:0:(oh-ih)/2-60:black" -an $ENC $T/s3.mp4

# 4. Logo sting (3.5 s) and end card (4.0 s)
ffmpeg -v error -y -i $A/thevitrine-logo-sting-3s-9x16.mp4 -vf "fps=$FPS" -an $ENC $T/sting.mp4
ffmpeg -v error -y -i $A/thevitrine-logo-sting-3s-9x16.mp4 -vn -ar 48000 $T/sting.wav
ffmpeg -v error -y -loop 1 -framerate $FPS -t 4.0 -i $O/endcard.png $ENC $T/end.mp4

# Chain, 0.25 s crossfades. Starts: 0, 5.75, 11.0, 17.35, 20.6; end 24.6
X="settb=1/$FPS,fps=$FPS"
ffmpeg -v error -y -i $T/s1.mp4 -i $T/s2.mp4 -i $T/s3.mp4 -i $T/sting.mp4 -i $T/end.mp4 -filter_complex \
"[0]$X[a];[1]$X[b];[2]$X[c];[3]$X[d];[4]$X[e];\
[a][b]xfade=transition=fade:duration=0.25:offset=5.75[x1];[x1][c]xfade=transition=fadeblack:duration=0.25:offset=11.0[x2];\
[x2][d]xfade=transition=fade:duration=0.25:offset=17.35[x3];[x3][e]xfade=transition=fade:duration=0.25:offset=20.6,format=yuv420p" $ENC $T/base.mp4

# Text: file start dur
ov() { echo "-loop 1 -framerate $FPS -t $3 -i $O/$1.png"; }
IN="$(ov pill 0.4 5.4) $(ov t1 0.4 2.6) $(ov t2 3.1 2.8) $(ov t3 6.0 2.7) $(ov t4 8.8 2.3) $(ov t5 11.5 2.5) $(ov t6 14.1 3.1)"
f() { echo "[$1]format=rgba,fade=in:st=0:d=0.2:alpha=1,fade=out:st=$(python3 -c "print($3-0.25)"):d=0.25:alpha=1,setpts=PTS+$2/TB[t$1]"; }
F="$(f 1 0.4 5.4);$(f 2 0.4 2.6);$(f 3 3.1 2.8);$(f 4 6.0 2.7);$(f 5 8.8 2.3);$(f 6 11.5 2.5);$(f 7 14.1 3.1);\
[0][t1]overlay=eof_action=pass[o1];[o1][t2]overlay=eof_action=pass:y='if(lt(t,0.4+0.3),60*pow(1-max(0,(t-0.4)/0.3),2),0)'[o2];[o2][t3]overlay=eof_action=pass:y='if(lt(t,3.1+0.3),60*pow(1-max(0,(t-3.1)/0.3),2),0)'[o3];[o3][t4]overlay=eof_action=pass:y='if(lt(t,6.0+0.3),60*pow(1-max(0,(t-6.0)/0.3),2),0)'[o4];\
[o4][t5]overlay=eof_action=pass:y='if(lt(t,8.8+0.3),60*pow(1-max(0,(t-8.8)/0.3),2),0)'[o5];[o5][t6]overlay=eof_action=pass:y='if(lt(t,11.5+0.3),60*pow(1-max(0,(t-11.5)/0.3),2),0)'[o6];[o6][t7]overlay=eof_action=pass:y='if(lt(t,14.1+0.3),60*pow(1-max(0,(t-14.1)/0.3),2),0)',format=yuv420p[v]"

# Sound: the music bed, then the sting's own sound
ffmpeg -v error -y -i $A/music.wav -i $T/sting.wav -filter_complex \
"[0]aresample=48000,atrim=0:18.4,afade=in:d=0.3,afade=out:st=16.9:d=1.3[mu];[1]aresample=48000,adelay=17350|17350[lg];\
[mu][lg]amix=inputs=2:normalize=0:duration=longest,apad=whole_dur=24.6,afade=out:st=23.8:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" -ac 2 -t 24.6 $T/mix.wav

ffmpeg -v error -y -i $T/base.mp4 $IN -i $T/mix.wav -filter_complex "$F" -map "[v]" -map 8:a -t 24.6 -r $FPS -c:v libx264 -preset veryfast -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -movflags +faststart thevitrine-reel-filton-noel.mp4
ffmpeg -v error -y -ss 1.2 -i thevitrine-reel-filton-noel.mp4 -frames:v 1 -q:v 2 thevitrine-reel-filton-noel-cover.jpg
echo done
