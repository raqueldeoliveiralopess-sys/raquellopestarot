#!/usr/bin/env python3
"""Pantene Diamond Glow — corta silêncios/repetições de 4 brutos, junta, acelera 1,25x e trata a imagem.
Rodar na raiz do projeto: python3 edicoes/2026-12-19b/cortes.py  → edicoes/2026-12-19b/base.mp4
Os originais em brutos/ não são alterados."""
import subprocess, re, os, json
V = 1.25
B = "brutos/"
CORTES = [  # (arquivo, início, fim) no bruto
    (B+"IMG_6575.mp4", 7.19, 11.42),   # "Esse é o novo Pantene Diamond Glow, com brilho glow." (2ª tomada)
    (B+"IMG_6580.mp4", 1.52, 4.16),    # "Eu começo com a máscara no banho."
    (B+"IMG_6581.mp4", 14.34, 18.98),  # "Ela é uma máscara hidratante que prepara o cabelo para o brilho." (última tomada)
    (B+"IMG_6580.mp4", 4.85, 6.25),    # "Olha essa textura!"
    (B+"IMG_6580.mp4", 6.56, 7.49),    # (frase curta sobre a textura)
    (B+"IMG_6580.mp4", 7.83, 9.90),    # "Prontinho." + textura na mão
    (B+"IMG_6583.mp4", 0.81, 3.90),    # "Olhe o que acontece quando eu passo esse leave-in no braço."
    (B+"IMG_6583.mp4", 4.43, 6.40),    # "Olhe esse efeito glow."
]
# Tratamento de imagem: redução leve de ruído, contraste/cor, nitidez, vinheta e grão de filme.
# Sem suavizar pele (regra da identidade).
GRADE = ("hqdn3d=1.5:1.5:4:4,scale=1080:1920:flags=lanczos,setsar=1,"
         "eq=contrast=1.07:saturation=1.10:gamma=0.98,"
         "curves=m='0/0 0.25/0.22 0.75/0.79 1/1',colorbalance=bm=0.02:bh=0.015,"
         "unsharp=5:5:0.6:5:5:0.0,vignette=PI/6.5,noise=alls=5:allf=t")
arqs = sorted({c[0] for c in CORTES})
cmd = ["ffmpeg", "-nostdin", "-loglevel", "error", "-y"]
for a in arqs: cmd += ["-i", a]
f = []
for i, (a, s, e) in enumerate(CORTES):
    n = arqs.index(a); d = e - s
    f.append(f"[{n}:v]trim={s}:{e},setpts=PTS-STARTPTS,fps=30,{GRADE}[v{i}]")
    f.append(f"[{n}:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.02:.3f}:d=0.02[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(len(CORTES))) + f"concat=n={len(CORTES)}:v=1:a=1[vc][ac]")
f.append(f"[vc]setpts=PTS/{V}[v]")
f.append(f"[ac]atempo={V},highpass=f=70,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
SAIDA = "edicoes/2026-12-19b/base.mp4"
cmd += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-r", "30", "-c:v", "libx264", "-crf", "16",
        "-g", "30", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", SAIDA]
subprocess.run(cmd, check=True)
t = 0; emendas = []
for a, s, e in CORTES:
    t += (e - s) / V; emendas.append(round(t, 3))
json.dump({"emendas": emendas}, open("edicoes/2026-12-19b/emendas.json", "w"))
print(SAIDA, emendas)
