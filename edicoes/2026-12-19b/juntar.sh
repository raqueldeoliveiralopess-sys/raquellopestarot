#!/bin/bash
# Junta o base.mp4 (Pantene, 16,7 s) com o trecho da finalização (versão arrumada) em pantene/assets/base.mp4.
# Rodar na raiz do projeto, depois de cortes.py: bash edicoes/2026-12-19b/juntar.sh
set -e
D=edicoes/2026-12-19b
ffmpeg -nostdin -v error -y -i $D/base.mp4 -i brutos/finalizacao-arrumada-magnific.mp4 -filter_complex "
[0:v]trim=0:16.7,setpts=PTS-STARTPTS,fps=30,format=yuv420p[v0];
[1:v]scale=1080:1920:flags=lanczos,setsar=1,unsharp=5:5:0.5:5:5:0.0,eq=contrast=1.03:saturation=1.04,vignette=PI/6.5,noise=alls=4:allf=t,fps=30,format=yuv420p[v1];
[0:a]atrim=0:16.7,asetpts=PTS-STARTPTS,volume=1.4dB,afade=t=out:st=16.62:d=0.08,aresample=48000,aformat=channel_layouts=stereo[a0];
[1:a]afade=t=in:d=0.04,aresample=48000,aformat=channel_layouts=stereo[a1];
[v0][a0][v1][a1]concat=n=2:v=1:a=1[v][a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 17 -g 30 -c:a aac -b:a 192k $D/pantene/assets/base.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/pantene/assets/base.mp4
