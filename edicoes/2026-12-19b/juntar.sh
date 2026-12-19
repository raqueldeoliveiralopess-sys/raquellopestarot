#!/bin/bash
# Monta pantene/assets/base.mp4: base.mp4 (Pantene, 16,7 s) + trecho da finalização (versão arrumada, sem o "nos meus fios" do começo: 8,0 s).
# Nos últimos 2,82 s ("Meu cabelo pronto pra brilhar...") a imagem vem de cabelo-pronto-broll.mp4 a partir do segundo 3; o áudio continua o da finalização.
# Rodar na raiz do projeto, depois de cortes.py: bash edicoes/2026-12-19b/juntar.sh
set -e
D=edicoes/2026-12-19b
T="scale=1080:1920:flags=lanczos,setsar=1,unsharp=5:5:0.5:5:5:0.0,eq=contrast=1.03:saturation=1.04,vignette=PI/6.5,noise=alls=4:allf=t,fps=30,format=yuv420p"
ffmpeg -nostdin -v error -y -i $D/base.mp4 -i brutos/finalizacao-arrumada-magnific.mp4 -i brutos/cabelo-pronto-broll.mp4 -filter_complex "
[0:v]trim=0:16.7,setpts=PTS-STARTPTS,fps=30,format=yuv420p[v0];
[1:v]trim=0.9:6.08,setpts=PTS-STARTPTS,$T[v1];
[2:v]trim=3:5.82,setpts=PTS-STARTPTS,$T[v2];
[v0][v1][v2]concat=n=3:v=1:a=0[v];
[0:a]atrim=0:16.7,asetpts=PTS-STARTPTS,volume=1.4dB,afade=t=out:st=16.62:d=0.08,aresample=48000,aformat=channel_layouts=stereo[a0];
[1:a]atrim=start=0.9,asetpts=PTS-STARTPTS,afade=t=in:d=0.03,aresample=48000,aformat=channel_layouts=stereo[a1];
[a0][a1]concat=n=2:v=0:a=1[a]" -map "[v]" -map "[a]" -c:v libx264 -preset medium -crf 17 -g 30 -c:a aac -b:a 192k -t 24.7 $D/pantene/assets/base.mp4
ffprobe -v error -show_entries format=duration -of csv=p=0 $D/pantene/assets/base.mp4
