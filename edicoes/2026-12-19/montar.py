#!/usr/bin/env python3
"""Gera finalizacao/index.html (legenda palavra por palavra, janela retrô, zooms, estrelas).
Rodar na raiz do projeto: python3 edicoes/2026-12-19/montar.py"""
import json, html
DUR = 14.5
CORTES = [3.6, 5.552, 6.384, 7.76, 9.632, 11.616]   # emendas do vídeo já cortado (s)
# grupos de legenda: (palavras [(texto, início)], fim, palavra-chave, estilo)
G = [
 ([("Então",0.07),("eu",0.51),("finalizo",0.63)], 1.08, None, ""),
 ([("com",1.08),("esse",1.27),("leave-in",1.52)], 2.0, "leave-in", ""),
 ([("que",2.01),("é",2.14),("muito",2.19),("prático",2.45)], 2.86, "prático", ""),
 ([("para",2.89),("o",3.02),("dia",3.07),("a",3.27),("dia",3.4)], 3.68, None, ""),
 ([("Ele",3.73),("vai",3.97),("selar",4.29)], 4.82, "selar", "check"),
 ([("esse",4.84),("brilho",5.07)], 5.6, "brilho", "cromo"),
 ([("nos",5.64),("meus",5.72),("fios",6.06)], 6.5, None, ""),
 ([("deixar",6.55),("o",7.0),("cabelo",7.08)], 7.55, None, ""),
 ([("bem",7.55),("hidratado",7.79)], 8.54, "hidratado", "check"),
 ([("ao",8.54),("longo",8.67),("do",8.91),("dia",9.01),("a",9.22),("dia",9.36)], 9.7, None, "peq"),
 ([("Máscara",9.74),("e",10.1),("leave-in",10.19)], 10.46, None, ""),
 ([("na",10.46),("finalização",10.58)], 11.24, "finalização", ""),
 ([("e",11.24),("olha!",11.3)], 11.68, "olha!", "cromo"),
 ([("Meu",11.69),("cabelo",11.82),("pronto",12.1)], 12.38, None, ""),
 ([("pra",12.38),("brilhar",12.57)], 12.9, "brilhar", "cromo"),
 ([("nessas",12.9),("festas",13.34)], 13.56, "festas", ""),
 ([("de",13.56),("fim",13.79),("de",13.83),("ano",13.94)], DUR, None, ""),
]
BRILHOS = [5.07, 11.3, 12.57]          # momentos de estrelas
TITULOS = [(0, "leave-in.exe"), (9.632, "resultado.exe")]

grupos_html, js = [], []
for i, (ws, fim, chave, estilo) in enumerate(G):
    spans = []
    for j, (t, ini) in enumerate(ws):
        cls = "w" + (" k" if t == chave else "") + (" cromo" if t == chave and estilo == "cromo" else "")
        spans.append(f'<span class="{cls}" id="g{i}w{j}"><span class="t">{html.escape(t)}</span></span>')
        if i == 0 and j == 0: continue   # primeira palavra já no quadro 0 (capa)
        js.append(f'tl.fromTo("#g{i}w{j}", {{opacity:0, y:18, scale:0.86}}, {{opacity:1, y:0, scale:1, duration:0.1, ease:"back.out(2.2)"}}, {max(ini-0.04,0):.3f});')
    chk = '<span class="chk">✓</span>' if estilo == "check" else ""
    grupos_html.append(f'<div class="g {"peq" if estilo=="peq" else ""}" id="g{i}">{chk}{"".join(spans)}</div>')
    ini_g = max(ws[0][1] - 0.05, 0)
    if i > 0: js.append(f'tl.set("#g{i}", {{opacity:1, visibility:"visible"}}, {ini_g:.3f});')
    if fim < DUR: js.append(f'tl.set("#g{i}", {{opacity:0, visibility:"hidden"}}, {fim - 0.02:.3f});')
# zoom alternado a cada emenda
z = 1.0
for c in CORTES:
    z = 1.075 if z == 1.0 else 1.0
    js.append(f'tl.set("#quadro", {{scale:{z}}}, {c:.3f});')
# janela: pulinho a cada emenda e troca de título
for c in CORTES: js.append(f'tl.fromTo("#janela", {{y:-10}}, {{y:0, duration:0.22, ease:"back.out(3)"}}, {c:.3f});')
for k, (t, nome) in enumerate(TITULOS):
    if k > 0:
        js.append(f'tl.set("#tit{k-1}", {{opacity:0}}, {t:.3f});')
        js.append(f'tl.fromTo("#tit{k}", {{opacity:0, x:-14}}, {{opacity:1, x:0, duration:0.2, ease:"steps(4)"}}, {t:.3f});')
tit_html = "".join(f'<span class="tit" id="tit{k}"{"" if k==0 else " style=\"opacity:0\""}>{nome}</span>' for k, (t, nome) in enumerate(TITULOS))
# estrelas
STAR = 'M4 0h1v3h1v1h3v1H6v1H5v3H4V6H3V5H0V4h3V3h1z'
POS = [(70, 236, 120, "#e8a0c8"), (880, 262, 92, "#f4eedc"), (120, 540, 76, "#f4eedc"), (870, 560, 124, "#e8a0c8"), (40, 800, 70, "#e8a0c8"), (950, 850, 76, "#f4eedc")]
stars_html = "".join(f'<svg class="star" id="s{n}" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px" viewBox="0 0 9 9" shape-rendering="crispEdges"><path fill="{c}" stroke="#120c14" stroke-width="0.35" d="{STAR}"/></svg>' for n, (x, y, s, c) in enumerate(POS))
js.append('tl.set(".star", {scale:0}, 0);')
for b in BRILHOS:
    for n in range(len(POS)):
        t0 = b + n * 0.06
        js.append(f'tl.to("#s{n}", {{scale:1, rotation:90, duration:0.18, ease:"steps(3)"}}, {t0:.3f});')
        js.append(f'tl.to("#s{n}", {{scale:0, rotation:180, duration:0.24, ease:"steps(3)"}}, {t0+0.5:.3f});')
# janela entra já visível no quadro 0, com um assentar rápido
js.insert(0, 'tl.fromTo("#janela", {scale:0.94}, {scale:1, duration:0.25, ease:"back.out(2.5)"}, 0);')

doc = f'''<!doctype html>
<html lang="pt-BR">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      @font-face {{ font-family: "Bodoni Moda"; font-style: italic; font-weight: 400 900; src: url("assets/fonts/BodoniModa-Italic.woff2") format("woff2"); }}
      @font-face {{ font-family: "Pixelify Sans"; font-weight: 400 700; src: url("assets/fonts/PixelifySans.woff2") format("woff2"); }}
      @font-face {{ font-family: "DM Sans"; font-weight: 400 700; src: url("assets/fonts/DMSans.woff2") format("woff2"); }}
      :root {{ --obsidiana:#120c14; --ameixa:#4a183c; --cereja:#8e1c5d; --gloss:#e8a0c8; --baunilha:#f4eedc; }}
      * {{ margin:0; padding:0; box-sizing:border-box; }}
      html, body {{ width:1080px; height:1920px; overflow:hidden; background:#000; }}
      #root {{ position:relative; width:1080px; height:1920px; overflow:hidden; }}
      #quadro {{ position:absolute; inset:0; transform-origin:50% 44%; }}
      #base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
      #sobre {{ position:absolute; inset:0; z-index:5; }}
      #janela {{ position:absolute; left:150px; top:296px; width:728px; background:var(--obsidiana); border:5px solid var(--gloss); box-shadow:12px 12px 0 var(--cereja); transform-origin:50% 0; }}
      #barra {{ position:relative; height:58px; background:var(--cereja); border-bottom:5px solid var(--gloss); display:flex; align-items:center; justify-content:flex-end; padding:0 16px; }}
      .tit {{ position:absolute; left:18px; top:9px; font-family:"Pixelify Sans",sans-serif; font-weight:700; font-size:32px; color:var(--baunilha); }}
      #ass {{ font-family:"Bodoni Moda",serif; font-style:italic; font-weight:600; font-size:34px; color:var(--baunilha); margin-right:16px; }}
      #barra i {{ display:block; width:30px; height:30px; background:var(--baunilha); border:4px solid var(--obsidiana); margin-left:8px; }}
      #corpo {{ position:relative; height:128px; }}
      .g {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:16px; white-space:nowrap; font-family:"DM Sans",sans-serif; font-weight:700; font-size:54px; color:var(--baunilha); }}
      .g.peq {{ font-size:46px; gap:13px; }}
      .w {{ display:inline-block; }}
      .w.k {{ font-size:1.3em; color:var(--gloss); }}
      .w.cromo {{ font-family:"Bodoni Moda",serif; font-style:italic; font-weight:700; font-size:1.6em; }}
      .w.cromo .t {{ background:linear-gradient(180deg,#ffffff 0%,#d5d9e6 38%,#8d94a8 52%,#f6f6fb 64%,#c4c9d8 100%); -webkit-background-clip:text; background-clip:text; color:transparent; padding:0 8px; }}
      .chk {{ font-family:"Pixelify Sans",sans-serif; font-size:50px; color:var(--gloss); }}
      .star {{ position:absolute; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920" data-fps="30">
      <div id="quadro">
        <video id="base" class="clip" data-start="0" data-duration="{DUR}" data-track-index="0" src="assets/base.mp4" playsinline data-has-audio="true"></video>
      </div>
      <div id="sobre" class="clip" data-start="0" data-duration="{DUR}" data-track-index="1" data-track-kind="captions">
        {stars_html}
        <div id="janela">
          <div id="barra">{tit_html}<span id="ass">raquel lopes</span><i></i><i></i></div>
          <div id="corpo">
            {chr(10).join("            " + g for g in grupos_html).strip()}
          </div>
        </div>
      </div>
    </div>
    <script>
      const tl = gsap.timeline({{ paused: true }});
      gsap.set(".g:not(#g0)", {{ opacity: 0, visibility: "hidden" }});
      {chr(10).join("      " + l for l in js).strip()}
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = tl;
      tl.seek(0);
    </script>
  </body>
</html>
'''
open("edicoes/2026-12-19/finalizacao/index.html", "w").write(doc)
print("ok", len(G), "grupos")

# Depois de gerar o index.html:
#   cd edicoes/2026-12-19/finalizacao && node ../../../.claude/skills/hyperframes/scripts/plugin-cli.mjs render --quality delivery -o ../render.mp4
# O render sai mais alto que o corte; ajustar para -14 LUFS:
#   ffmpeg -i ../render.mp4 -c:v copy -af "volume=<ganho>dB" -c:a aac -b:a 192k ../finalizacao-editado.mp4
