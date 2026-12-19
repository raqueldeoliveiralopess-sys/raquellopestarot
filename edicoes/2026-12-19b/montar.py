#!/usr/bin/env python3
"""Gera pantene/index.html (gancho, legenda palavra por palavra, janela retrô, etiquetas, estrelas, sons CC0).
Rodar na raiz do projeto: python3 edicoes/2026-12-19b/montar.py"""
import html
DUR = 25.6
CORTES = [3.384, 5.496, 9.208, 10.328, 11.072, 12.728, 15.2, 16.7, 20.86, 22.78]   # emendas do base.mp4
CENA2, CENA3, CENA4 = 3.384, 12.728, 16.7                                    # bancada -> pote -> braço
# grupos de legenda: (palavras [(texto, início)], fim, palavras-chave, estilo)
G = [
 ([("Esse",0.05),("é",0.32),("o",0.40),("novo",0.48)], 0.78, {"novo"}, ""),
 ([("Pantene",0.80)], 1.44, set(), ""),
 ([("Diamond",1.46),("Glow",1.97)], 2.44, {"Diamond","Glow"}, "cromo"),
 ([("com",2.46),("brilho",2.52),("glow",3.01)], 3.40, {"glow"}, "cromo"),
 ([("Eu",3.45),("começo",3.55)], 3.97, set(), ""),
 ([("com",3.99),("a",4.21),("máscara",4.28)], 4.84, {"máscara"}, ""),
 ([("no",4.86),("banho",4.94)], 5.50, {"banho"}, ""),
 ([("Ela",5.55),("é",5.72),("uma",5.78),("máscara",5.99)], 6.46, set(), ""),
 ([("hidratante",6.48)], 7.18, {"hidratante"}, "check"),
 ([("que",7.20),("prepara",7.40)], 7.88, set(), ""),
 ([("o",7.90),("cabelo",7.96)], 8.26, set(), ""),
 ([("para",8.28),("o",8.54),("brilho",8.60)], 9.22, {"brilho"}, "cromo"),
 ([("Olha",9.29),("essa",9.53),("textura",9.81)], 10.34, {"textura"}, ""),
 ([("com",10.36),("pérolas",10.50),("Pro-V",11.14)], 12.70, {"pérolas","Pro-V"}, ""),
 ([("Olhe",12.79),("o",12.91),("que",12.95)], 13.05, set(), ""),
 ([("acontece",13.07)], 13.47, {"acontece"}, ""),
 ([("quando",13.49),("eu",13.71),("passo",13.85)], 14.02, set(), ""),
 ([("esse",14.04),("leave-in",14.21)], 14.59, {"leave-in"}, ""),
 ([("no",14.61),("braço",14.65)], 15.22, {"braço"}, ""),
 ([("Olhe",15.29),("esse",15.47)], 15.68, set(), ""),
 ([("efeito",15.70),("glow",16.04)], 16.70, {"glow"}, "cromo"),
] + [([(w, round(CENA4 + t, 2)) for w, t in ws], round(CENA4 + f, 2), k, e) for ws, f, k, e in [
 # trecho da finalização (tempos locais do trecho)
 ([("nos",0.03),("meus",0.15),("fios",0.52)], 0.90, {"fios"}, ""),
 ([("deixar",0.92),("o",1.39),("cabelo",1.47)], 1.91, set(), ""),
 ([("bem",1.93),("hidratado",2.19)], 3.00, {"hidratado"}, "check"),
 ([("ao",3.02),("longo",3.07),("do",3.41),("dia",3.58),("a",3.72),("dia",3.83)], 4.14, set(), "peq"),
 ([("Máscara",4.16),("e",4.51),("leave-in",4.56)], 4.94, set(), ""),
 ([("na",4.96),("finalização",5.01)], 5.56, {"finalização"}, ""),
 ([("e",5.58),("olha!",5.63)], 6.06, {"olha!"}, "cromo"),
 ([("Meu",6.08),("cabelo",6.13),("pronto",6.43)], 6.72, set(), ""),
 ([("pra",6.74),("brilhar",6.94)], 7.33, {"brilhar"}, "cromo"),
 ([("nessas",7.35),("festas",7.54)], 7.77, {"festas"}, ""),
 ([("de",7.79),("fim",7.89),("de",8.04),("ano",8.27)], 8.90, set(), ""),
]]
BRILHOS = [0.0, 1.97, 3.01, 8.60, 11.14, 16.04, 22.33, 23.64, 24.97]
TITULOS = [(0, "diamond-glow.exe"), (CENA2, "máscara.exe"), (CENA3, "glow.exe"), (CENA4, "finalização.exe"), (20.86, "resultado.exe")]
# sons (arquivo, início, volume) — todos CC0, ver assets/sfx/LICENCAS.md
SONS = [("whoosh",0.0,.5),("sininho",0.10,.4),("clique",0.48,.35),("pop",1.46,.4),("brilho",1.97,.45),
        ("sininho",3.01,.3),("whoosh2",3.36,.4),("whoosh",5.47,.3),("brilho",8.60,.35),("pop",9.81,.4),
        ("sininho",11.14,.35),("whoosh2",12.70,.4),("brilho",16.04,.4),
        ("whoosh",16.67,.45),("pop",18.89,.4),("whoosh2",20.84,.35),("sininho",22.33,.35),("brilho",23.64,.4),("clique",24.24,.3),("sininho",24.97,.35)]

grupos_html, js = [], []
for i, (ws, fim, chaves, estilo) in enumerate(G):
    spans = []
    for j, (t, ini) in enumerate(ws):
        k = t in chaves
        cls = "w" + (" k" if k else "") + (" cromo" if k and estilo == "cromo" else "")
        spans.append(f'<span class="{cls}" id="g{i}w{j}"><span class="t">{html.escape(t)}</span></span>')
        if i == 0 and j == 0: continue   # primeira palavra já no quadro 0
        js.append(f'tl.fromTo("#g{i}w{j}", {{opacity:0, y:18, scale:0.86}}, {{opacity:1, y:0, scale:1, duration:0.1, ease:"back.out(2.2)"}}, {max(ini-0.04,0):.3f});')
    chk = '<span class="chk">✓</span>' if estilo == "check" else ""
    grupos_html.append(f'<div class="g{" peq" if CENA3 <= ws[0][1] < CENA4 or estilo == "peq" else ""}" id="g{i}">{chk}{"".join(spans)}</div>')
    if i > 0: js.append(f'tl.set("#g{i}", {{opacity:1, visibility:"visible"}}, {max(ws[0][1]-0.05, G[i-1][1]-0.02):.3f});')
    if fim < DUR: js.append(f'tl.set("#g{i}", {{opacity:0, visibility:"hidden"}}, {fim-0.02:.3f});')

# câmera: gancho (zoom rápido que assenta) + empurrão lento em cada trecho, alternando o enquadramento
js.append('tl.fromTo("#quadro", {scale:1.24}, {scale:1.0, duration:0.55, ease:"expo.out"}, 0);')
pts = [0.55] + CORTES + [DUR]
z = 1.0
for a, b in zip(pts, pts[1:]):
    js.append(f'tl.fromTo("#quadro", {{scale:{z}}}, {{scale:{z+0.045:.3f}, duration:{b-a:.3f}, ease:"none", immediateRender:false}}, {a:.3f});')
    z = 1.08 if z == 1.0 else 1.0
# clarão no "Glow" e nas trocas de cena
for t, o in [(1.97, .32), (CENA2, .22), (CENA3, .22), (16.04, .25), (CENA4, .22), (22.33, .2)]:
    js.append(f'tl.fromTo("#clarao", {{opacity:{o}}}, {{opacity:0, duration:0.3, ease:"power2.out", immediateRender:false}}, {t:.3f});')
# janela: pulinho nas emendas, troca de título, muda de lugar na cena do braço
js.append('tl.fromTo("#janela", {scale:0.94}, {scale:1, duration:0.25, ease:"back.out(2.5)"}, 0);')
for c in CORTES: js.append(f'tl.fromTo("#janela", {{y:-10}}, {{y:0, duration:0.22, ease:"back.out(3)", immediateRender:false}}, {c:.3f});')
js.append(f'tl.set("#janela", {{left:230, top:1040, width:658}}, {CENA3:.3f});')
js.append(f'tl.set("#janela", {{left:150, top:296, width:728}}, {CENA4:.3f});')
for k, (t, nome) in enumerate(TITULOS):
    if k > 0:
        js.append(f'tl.set("#tit{k-1}", {{opacity:0}}, {t:.3f});')
        js.append(f'tl.fromTo("#tit{k}", {{opacity:0, x:-14}}, {{opacity:1, x:0, duration:0.2, ease:"steps(4)"}}, {t:.3f});')
tit_html = "".join(f'<span class="tit" id="tit{k}"{"" if k==0 else " style=\"opacity:0\""}>{nome}</span>' for k, (t, nome) in enumerate(TITULOS))
# selo "novo" (gancho) e etiquetas de passo
js.append('tl.fromTo("#selo", {scale:1.25, rotation:-16}, {scale:1, rotation:-8, duration:0.3, ease:"back.out(3)"}, 0);')
js.append('tl.fromTo("#selo", {scale:1.3}, {scale:1, duration:0.25, ease:"back.out(4)", immediateRender:false}, 0.46);')
js.append('tl.to("#selo", {rotation:-4, duration:1.4, ease:"sine.inOut", yoyo:true, repeat:1}, 0.75);')
js.append(f'tl.set("#selo", {{opacity:0, visibility:"hidden"}}, {CENA2:.3f});')
for n, (ini, fim) in enumerate([(CENA2, CENA3), (CENA3, CENA4)], 1):
    js.append(f'tl.set("#passo{n}", {{opacity:1, visibility:"visible"}}, {ini:.3f});')
    js.append(f'tl.fromTo("#passo{n}", {{x:-40}}, {{x:0, duration:0.25, ease:"steps(5)"}}, {ini:.3f});')
    if fim < DUR: js.append(f'tl.set("#passo{n}", {{opacity:0, visibility:"hidden"}}, {fim:.3f});')
# estrelas
STAR = 'M4 0h1v3h1v1h3v1H6v1H5v3H4V6H3V5H0V4h3V3h1z'
POS = [(70, 236, 120, "#e8a0c8"), (880, 262, 92, "#f4eedc"), (120, 560, 76, "#f4eedc"), (850, 820, 124, "#e8a0c8"), (60, 900, 70, "#e8a0c8"), (930, 520, 76, "#f4eedc")]
stars_html = "".join(f'<svg class="star" id="s{n}" style="left:{x}px;top:{y}px;width:{s}px;height:{s}px" viewBox="0 0 9 9" shape-rendering="crispEdges"><path fill="{c}" stroke="#120c14" stroke-width="0.35" d="{STAR}"/></svg>' for n, (x, y, s, c) in enumerate(POS))
for b in BRILHOS:
    for n in range(len(POS)):
        t0 = b + n * 0.06
        if b == 0:   # no quadro 0 as estrelas já estão na tela
            js.append(f'tl.fromTo("#s{n}", {{scale:1.15, rotation:0}}, {{scale:1, rotation:90, duration:0.3, ease:"steps(4)"}}, 0);')
        else:
            js.append(f'tl.fromTo("#s{n}", {{scale:0, rotation:0}}, {{scale:1, rotation:90, duration:0.18, ease:"steps(3)", immediateRender:false}}, {t0:.3f});')
        if t0 + 0.8 < DUR: js.append(f'tl.to("#s{n}", {{scale:0, rotation:180, duration:0.24, ease:"steps(3)"}}, {t0+0.55:.3f});')
sons_html = "\n      ".join(f'<audio id="sfx{n}" class="clip" data-start="{t}" data-track-index="{10+n}" data-volume="{v}" src="assets/sfx/{f}.mp3"></audio>' for n, (f, t, v) in enumerate(SONS))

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
      #quadro {{ position:absolute; inset:0; transform-origin:50% 50%; }}
      #base {{ position:absolute; inset:0; width:1080px; height:1920px; object-fit:cover; }}
      #sobre {{ position:absolute; inset:0; z-index:5; }}
      #clarao {{ position:absolute; inset:0; background:var(--baunilha); opacity:0; }}
      #janela {{ position:absolute; left:150px; top:296px; width:728px; background:var(--obsidiana); border:5px solid var(--gloss); box-shadow:12px 12px 0 var(--cereja); transform-origin:50% 0; }}
      #barra {{ position:relative; height:58px; background:var(--cereja); border-bottom:5px solid var(--gloss); display:flex; align-items:center; justify-content:flex-end; padding:0 16px; }}
      .tit {{ position:absolute; left:18px; top:9px; font-family:"Pixelify Sans",sans-serif; font-weight:700; font-size:32px; color:var(--baunilha); font-variant-ligatures:none; font-feature-settings:"liga" 0; }}
      #ass {{ font-family:"Bodoni Moda",serif; font-style:italic; font-weight:600; font-size:34px; color:var(--baunilha); margin-right:16px; }}
      #barra i {{ display:block; width:30px; height:30px; background:var(--baunilha); border:4px solid var(--obsidiana); margin-left:8px; }}
      #corpo {{ position:relative; height:128px; }}
      .g {{ position:absolute; inset:0; display:flex; align-items:center; justify-content:center; gap:16px; white-space:nowrap; font-family:"DM Sans",sans-serif; font-weight:700; font-size:54px; color:var(--baunilha); }}
      .g.peq {{ font-size:44px; gap:12px; }}
      .w {{ display:inline-block; }}
      .w.k {{ font-size:1.3em; color:var(--gloss); }}
      .w.cromo {{ font-family:"Bodoni Moda",serif; font-style:italic; font-weight:700; font-size:1.6em; }}
      .w.cromo .t {{ background:linear-gradient(180deg,#ffffff 0%,#d5d9e6 38%,#8d94a8 52%,#f6f6fb 64%,#c4c9d8 100%); -webkit-background-clip:text; background-clip:text; color:transparent; padding:0 8px; }}
      .chk {{ font-family:"Pixelify Sans",sans-serif; font-size:50px; color:var(--gloss); }}
      .star {{ position:absolute; }}
      #selo {{ position:absolute; left:590px; top:600px; padding:6px 26px 10px; background:var(--gloss); border:5px solid var(--obsidiana); box-shadow:8px 8px 0 var(--cereja); font-family:"Pixelify Sans",sans-serif; font-weight:700; font-size:64px; color:var(--obsidiana); transform:rotate(-8deg); }}
      .passo {{ position:absolute; padding:4px 18px 8px; background:var(--baunilha); border:4px solid var(--obsidiana); box-shadow:6px 6px 0 var(--cereja); font-family:"Pixelify Sans",sans-serif; font-weight:700; font-size:34px; color:var(--obsidiana); opacity:0; visibility:hidden; }}
      .passo b {{ font-family:"DM Sans",sans-serif; font-weight:700; }}
      #passo1 {{ left:150px; top:520px; }}
      #passo2 {{ left:230px; top:960px; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{DUR}" data-width="1080" data-height="1920" data-fps="30">
      <div id="quadro">
        <video id="base" class="clip" data-start="0" data-duration="{DUR}" data-track-index="0" src="assets/base.mp4" playsinline data-has-audio="true"></video>
      </div>
      <div id="sobre" class="clip" data-start="0" data-duration="{DUR}" data-track-index="1" data-track-kind="captions">
        <div id="clarao"></div>
        {stars_html}
        <div id="selo">novo ✦</div>
        <div class="passo" id="passo1">passo <b>1</b> · máscara</div>
        <div class="passo" id="passo2">passo <b>2</b> · leave-in</div>
        <div id="janela">
          <div id="barra">{tit_html}<span id="ass">raquel lopes</span><i></i><i></i></div>
          <div id="corpo">
            {chr(10).join("            " + g for g in grupos_html).strip()}
          </div>
        </div>
      </div>
      {sons_html}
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
open("edicoes/2026-12-19b/pantene/index.html", "w").write(doc)
print("ok", len(G), "grupos", len(SONS), "sons")
