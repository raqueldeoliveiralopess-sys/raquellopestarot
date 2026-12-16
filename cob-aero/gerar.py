#!/usr/bin/env python3
# Gera cob-aero/index.html: uma cópia do app do COB (cob/index.html) com o tema Frutiger Aero de tema.css por cima.
# A cópia usa os mesmos dados do COB (roteiros em ../cob/, mesmo login e mesmo banco); só o visual muda.
# Rode de novo sempre que o cob/index.html mudar:   python3 cob-aero/gerar.py
import re, os
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
s = open(os.path.join(RAIZ, 'cob', 'index.html'), encoding='utf-8').read()
tema = open(os.path.join(AQUI, 'tema.css'), encoding='utf-8').read()

def tr(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), n, a[:90])
    s = s.replace(a, b)

# 1. dados e bibliotecas continuam sendo os do COB
for arq in ['lua.js', 'biblioteca.js', 'aulas.js', 'trilhas.js', 'termos.js']:
    m = re.findall(r'<script src="' + re.escape(arq) + r'(\?v=\d+)"></script>', s); assert len(m) == 1, arq
    tr(f'<script src="{arq}{m[0]}"></script>', f'<script src="../cob/{arq}{m[0]}"></script>')
tr('<script src="config.js"></script>', '<script src="../cob/config.js"></script>')
tr('fonts/Garet-Heavy.woff2', '../cob/fonts/Garet-Heavy.woff2')
n = len(re.findall(r"(?<![./\w])vendor/pdfjs-", s)); assert n >= 1, n
s = re.sub(r"(?<![./\w])vendor/pdfjs-", "../cob/vendor/pdfjs-", s)

# 2. cabeçalho: nome de teste, cor do navegador e fontes do tema
t = re.search(r'<title>([^<]*)</title>', s).group(1)
tr(f'<title>{t}</title>', f'<title>{t} · teste Frutiger Aero</title>')
tr('<meta name="theme-color" content="#17101D">', '<meta name="theme-color" content="#77C8FB">\n<meta name="robots" content="noindex,nofollow">')
f = re.search(r'<link rel="stylesheet" href="https://fonts\.googleapis\.com/css2\?[^"]+">', s).group(0)
tr(f, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@1,600;1,700&family=Open+Sans:ital,wght@0,400;0,600;0,700;1,400&display=swap">')

# 3. o tema entra no fim da folha de estilo principal, depois do tema Y2K; a lista de janelas vem do próprio Y2K
m = re.search(r'\n(\.card,\.row,[^{\n]+,nav)\{--ink:', s); assert m, 'não achei a lista de janelas do tema Y2K'
tema = tema.replace('%JANELAS%', m.group(1)); assert '%' + 'JANELAS' not in tema
i = s.index('</style>'); assert 'TEMA Y2K' in s[:i]
s = s[:i] + tema + s[i:]

open(os.path.join(AQUI, 'index.html'), 'w', encoding='utf-8').write(s)
print('cob-aero/index.html gerado:', len(s), 'caracteres')
