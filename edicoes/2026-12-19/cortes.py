#!/usr/bin/env python3
"""Corta silêncios e tomadas repetidas de IMG_6584 + IMG_6585 e junta em um vídeo.
Uso: python3 cortes.py  (rodar na raiz do projeto). Os originais em brutos/ não são alterados."""
import subprocess, sys, re, os
V = 1.25  # aceleração da fala
# (arquivo, início, fim) em segundos do vídeo bruto — trechos mantidos, na ordem
CORTES = [
    ("brutos/IMG_6584.mp4", 6.09, 10.59),   # "Então eu finalizo com esse leave-in, que é muito prático para o dia a dia." (2ª tomada)
    ("brutos/IMG_6584.mp4", 11.04, 13.48),  # "Ele vai selar esse brilho"
    ("brutos/IMG_6584.mp4", 14.19, 15.23),  # "nos meus fios"
    ("brutos/IMG_6584.mp4", 18.18, 19.90),  # "e deixar o cabelo bem"
    ("brutos/IMG_6584.mp4", 20.41, 22.75),  # "hidratado ao longo do dia."
    ("brutos/IMG_6585.mp4", 1.04, 3.52),    # "Máscara e leave-in na finalização, e olha!"
]
# Fecho: "Meu cabelo pronto pra brilhar nessas festas de fim de ano."
FECHO = {"ultima": ("brutos/IMG_6585.mp4", 19.78, 23.10),    # 4ª e última tomada (padrão)
         "terceira": ("brutos/IMG_6585.mp4", 12.83, 16.30)}  # 3ª tomada (alternativa)
qual = sys.argv[1] if len(sys.argv) > 1 else "ultima"
CORTES.append(FECHO[qual])
SAIDA = "edicoes/2026-12-19/finalizacao-corte" + ("" if qual == "ultima" else "-B") + ".mp4"
arquivos = sorted({c[0] for c in CORTES})
cmd = ["ffmpeg", "-nostdin", "-loglevel", "error", "-y"]
for a in arquivos: cmd += ["-i", a]
f = []
for i, (a, s, e) in enumerate(CORTES):
    n = arquivos.index(a); d = e - s
    f.append(f"[{n}:v]trim={s}:{e},setpts=PTS-STARTPTS,fps=30,scale=1080:1920:flags=lanczos,setsar=1[v{i}]")
    f.append(f"[{n}:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st={d-0.02:.3f}:d=0.02[a{i}]")
f.append("".join(f"[v{i}][a{i}]" for i in range(len(CORTES))) + f"concat=n={len(CORTES)}:v=1:a=1[vc][ac]")
f.append(f"[vc]setpts=PTS/{V}[v]")
f.append(f"[ac]atempo={V},loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]")
cmd += ["-filter_complex", ";".join(f), "-map", "[v]", "-map", "[a]", "-r", "30",
        "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "tmp_corte.mp4"]
subprocess.run(cmd, check=True)
# Ajuste fino do volume para -14 LUFS (o loudnorm de uma passada erra em vídeos curtos)
def lufs(arq):
    m = subprocess.run(["ffmpeg", "-nostdin", "-i", arq, "-af", "ebur128", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", m)[-1])
ganho = -14 - lufs("tmp_corte.mp4")
for _ in range(3):
    subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", "tmp_corte.mp4", "-c:v", "copy",
                    "-af", f"volume={ganho:.2f}dB,alimiter=limit=0.84:level=false", "-c:a", "aac", "-b:a", "192k",
                    "-movflags", "+faststart", SAIDA], check=True)
    erro = -14 - lufs(SAIDA)
    if abs(erro) <= 0.3: break
    ganho += erro
os.remove("tmp_corte.mp4")
print(SAIDA)
