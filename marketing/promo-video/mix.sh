#!/bin/zsh
# Builds assets/nuit-sound.wav (pre-splice timeline, 24.2 s) from the logo pack + synth stem.
set -e
cd "$(dirname "$0")"
PACK="$HOME/Downloads/The-Vitrine-Logo-Animation/3-Sound/the-vitrine-film-soundtrack.wav"
ffmpeg -v error -y -i "$PACK" -i assets/nuit-synth.wav -filter_complex "
[0:a]aresample=44100,asplit=3[s1][s2][s3];
[s1]atrim=0:4.9,asetpts=PTS-STARTPTS,afade=t=out:st=4.3:d=0.6,adelay=950|950[door];
[s2]atrim=0.9:2.3,asetpts=PTS-STARTPTS,asplit=2[c1][c2];
[c2]areverse[c2r];
[c1][c2r]concat=n=2:v=0:a=1,aloop=loop=-1:size=2147483647,atrim=0:24.2,asetpts=PTS-STARTPTS,volume=0.4,afade=t=in:st=0:d=0.15,afade=t=out:st=22.6:d=1.6[night];
[s3]atrim=2.3:4.9,asetpts=PTS-STARTPTS,afade=t=out:st=2.0:d=0.6,adelay=12750|12750[ouvert];
[1:a]aresample=44100[syn];
[door][night][ouvert][syn]amix=inputs=4:normalize=0:duration=longest,atrim=0:24.2,alimiter=limit=0.9[a]" -map "[a]" -ac 2 assets/nuit-sound.wav
echo mixed
