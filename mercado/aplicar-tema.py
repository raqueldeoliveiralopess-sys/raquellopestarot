# Mercado Holístico na estética Y2K rosa. Mexe só no visual (cores, molduras, fontes dos títulos) dentro do modelo do pacote.
import re, json
B='/tmp/claude-0/-home-user-raquellopestarot/809a91c2-7bf2-52bf-92a3-b62e4f743c7c/scratchpad/mercado/'
s=open(B+'orig/index.html',encoding='utf-8').read()
m=re.search(r'<script type="__bundler/template"[^>]*>',s); f=s.find('</script>',m.end()); bruto=s[m.end():f]
t=json.loads(bruto)
enc=lambda x: json.dumps(x,ensure_ascii=False).replace('</','<\\u002F')
assert enc(t)==bruto.strip(), 'a codificação do modelo não bate'
def tr(a,b,n=None):
    global t
    c=t.count(a); assert c>=1 and (n is None or c==n),(c,n,a[:90]); t=t.replace(a,b)
BARRA="linear-gradient(180deg,#FFA6DA 0%,#F06AB4 12%,#D94FA4 46%,#A848B4 82%,#8A4BC4 100%)"
BOTAO="linear-gradient(180deg,#F58CC6 0%,#D74FA2 45%,#BD3A90 55%,#A52E82 100%)"
CROMO="background:linear-gradient(180deg,#FFFFFF 0%,#F8ECF6 30%,#D9C4E4 50%,#FFFFFF 58%,#F0DAEC 100%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:#F6E6F3;filter:drop-shadow(0 1px 0 rgba(20,5,25,.9)) drop-shadow(0 0 14px rgba(255,120,200,.35))"
def bt(g,cor='#B45CC8'): return f'<span style="width:18px;height:18px;border-radius:3px;border:1px solid rgba(255,255,255,.85);background:{cor};display:flex;align-items:center;justify-content:center;font-size:12px;line-height:1;color:#fff;font-weight:700;font-family:\'Poppins\',sans-serif">{g}</span>'
def barra(nome,extra=''): return f'<div style="{extra}height:28px;display:flex;align-items:center;gap:8px;padding:0 6px 0 10px;background:{BARRA};box-shadow:inset 0 1px 0 rgba(255,255,255,.6),inset 0 -1px 0 rgba(60,10,70,.45);color:#fff;font-size:12.5px;font-weight:600;letter-spacing:.04em;text-shadow:0 1px 0 rgba(90,15,95,.85);white-space:nowrap;overflow:hidden"><span aria-hidden="true">✦</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">{nome}</span><span aria-hidden="true" style="display:flex;gap:4px">{bt("–")}{bt("□")}{bt("×","#E8457F")}</span></div>'
# fontes dos títulos (cromado em itálico) e dos rótulos (pixel)
tr('<title>','<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@1,500;1,600&family=Pixelify+Sans:wght@400;500;600&display=swap">\n<title>',1)
# base
tr("body { background: #F1E5D2; color: #17121A; font-family: 'Poppins', sans-serif; margin: 0; }","html { background: #170C1A; }\n  body { background: #170C1A; color: #FFEAF6; font-family: 'Poppins', sans-serif; margin: 0; }",1)
tr("a { color: #7A3FA8; }","a { color: #FF8ACB; }",1); tr("a:hover { color: #F0561F; }","a:hover { color: #FFC2E4; }",1)
tr("background:#F1E5D2;background-image:radial-gradient(#DCCBB2 1px, transparent 1px);background-size:22px 22px;","background:#170C1A;background-image:radial-gradient(90% 30% at 100% 38%,rgba(52,21,94,.55) 0%,rgba(52,21,94,0) 70%),radial-gradient(80% 26% at 0% 70%,rgba(74,23,64,.6) 0%,rgba(74,23,64,0) 70%),radial-gradient(110% 40% at 50% -6%,#5A2362 0%,rgba(90,35,98,0) 62%);",1)
# janela da imagem de abertura
a='<div style="position:relative;border:3px solid #17121A;box-shadow:7px 7px 0 #4E2A7E;background:#2E1A47;transform:rotate(-1deg);overflow:hidden">'
tr(a,'<div style="position:relative;border:2px solid #9C3F97;border-radius:10px 10px 6px 6px;box-shadow:0 0 0 1px #2B0F33,0 0 30px rgba(232,90,180,.3),0 14px 30px rgba(0,0,0,.5);background:#2E1A47;transform:rotate(-1deg);overflow:hidden">'+barra('mercado-holistico.exe'),1)
tr('<div style="position:absolute;top:8px;right:26px;transform:rotate(12deg);','<div style="position:absolute;top:44px;right:10px;transform:rotate(12deg);',1)
tr("<div style=\"position:absolute;top:34px;left:4px;font-family:'Caveat',cursive;font-size:20px;font-weight:700;color:#4E2A7E;transform:rotate(-9deg);animation:balanca 2.6s ease-in-out infinite;background:#FFF6E8;border:2px solid #17121A;padding:3px 10px\">",
   "<div style=\"position:absolute;top:60px;left:4px;font-family:'Caveat',cursive;font-size:20px;font-weight:700;color:#5B1F5E;transform:rotate(-9deg);animation:balanca 2.6s ease-in-out infinite;background:#FFF5FA;border:2px solid #9C3F97;border-radius:6px;padding:3px 10px\">",1)
# rótulo, título e texto de abertura (ficam sobre o fundo escuro)
tr("font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:#FFF6E8;background:#4E2A7E;padding:6px 12px;transform:rotate(-1.5deg);",
   f"font-family:'Pixelify Sans','Poppins',sans-serif;font-size:11.5px;font-weight:500;letter-spacing:0.12em;text-transform:uppercase;color:#fff;background:{BOTAO};border:1px solid #7E1F6A;border-radius:5px;text-shadow:0 1px 0 rgba(95,15,85,.8);padding:6px 12px;transform:rotate(-1.5deg);",1)
tr("<h1 style=\"font-family:'Poppins',sans-serif;font-size:clamp(30px,8.6vw,42px);font-weight:800;line-height:1.02;letter-spacing:-0.03em;margin:0;color:#17121A;text-transform:uppercase;",
   f"<h1 style=\"font-family:'Playfair Display',Georgia,serif;font-style:italic;font-size:clamp(36px,10.4vw,50px);font-weight:500;line-height:1.06;letter-spacing:0;margin:0;padding:.04em .08em .14em 0;{CROMO};",1)
tr('<span style="display:inline-block;color:#F0741F;-webkit-text-stroke:1.5px #17121A;transform:rotate(-2deg)">','<span style="-webkit-text-fill-color:#FF8ACB;color:#FF8ACB">',1)
tr('<p style="font-size:15px;line-height:1.6;color:#3B3038;margin:0;max-width:34ch;','<p style="font-size:15px;line-height:1.6;color:#F3CFE5;margin:0;max-width:34ch;',1)
tr('<span style="background:linear-gradient(transparent 55%, #FBBBD6 55%)">','<span style="background:linear-gradient(transparent 62%, rgba(255,138,203,.5) 62%);color:#fff">',1)
# janela do status
tr('<div style="position:relative;background:#FFFCF5;border:3px solid #17121A;box-shadow:6px 6px 0 #F368A0;padding:22px 20px;transform:rotate(.8deg);',
   '<div style="position:relative;background:#FDE7F2;border:2px solid #9C3F97;border-radius:10px 10px 6px 6px;box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 0 0 1px #2B0F33,0 12px 30px rgba(0,0,0,.5);padding:50px 20px 22px;transform:rotate(.8deg);',1)
a='<div style="position:absolute;top:-12px;right:18px"><svg sc-camel-view-box="0 0 24 24" width="26" height="26" aria-hidden="true" style="display:block"><path d="M12 0c1.1 7 4 9.9 12 12-8 2.1-10.9 5-12 12-1.1-7-4-9.9-12-12C8 9.9 10.9 7 12 0Z" fill="#4E2A7E"></path></svg></div>'
tr(a,barra('acesso-ao-grupo.exe','position:absolute;left:-2px;right:-2px;top:-2px;border-radius:9px 9px 0 0;'),1)
tr('border-bottom:1px dashed #C4B49C','border-bottom:1px dashed #D9A4C6',3)
tr('color:#6B5F68;font-weight:500','color:#7A5878;font-weight:500',4)
tr('font-weight:800;font-size:17px;color:#F0741F;font-variant-numeric:tabular-nums','font-weight:800;font-size:17px;color:#C2418F;font-variant-numeric:tabular-nums',1)
tr('color:#F368A0;background:#FFF6E8;text-decoration:none;min-height:60px','color:#D94FA4;background:#FFFFFF;text-decoration:none;min-height:60px',1)
tr('<a href="https://ofertas.raquellopestarot.com.br/r/entrar?de=site" target="_blank" rel="noopener" style="display:block;border:3px solid #F368A0;','<a href="https://ofertas.raquellopestarot.com.br/r/entrar?de=site" target="_blank" rel="noopener" style="display:block;border:3px solid #D94FA4;',1)
tr('margin-top:2px;color:#4E2A7E">Acesso liberado','margin-top:2px;color:#5B1F5E">Acesso liberado',1)
# título dos exemplos
tr('<h2 style="font-size:26px;font-weight:800;letter-spacing:-0.02em;margin:0;color:#17121A;text-transform:uppercase">O que circula <span style="color:#4E2A7E">lá dentro</span></h2>',
   f'<h2 style="font-family:\'Playfair Display\',Georgia,serif;font-style:italic;font-size:31px;font-weight:500;line-height:1.1;letter-spacing:0;margin:0;padding:.04em .08em .14em 0;{CROMO}">O que circula <span style="-webkit-text-fill-color:#FF8ACB;color:#FF8ACB">lá dentro</span></h2>',1)
tr("font-size:20px;font-weight:700;color:#F0741F;transform:rotate(-4deg);display:inline-block","font-size:20px;font-weight:700;color:#FF9FD3;transform:rotate(-4deg);display:inline-block",1)
# cartões de exemplo
n=t.count('background:#FFFCF5;border:2px solid #17121A;border-radius:4px;padding:12px;box-shadow:5px 5px 0 #17121A;')
tr('background:#FFFCF5;border:2px solid #17121A;border-radius:4px;padding:12px;box-shadow:5px 5px 0 #17121A;','background:linear-gradient(180deg,#FFFFFF 0%,#FBE3F0 55%,#F3CFE5 100%);border:1px solid #C77DB6;border-radius:8px;padding:12px;box-shadow:inset 0 1px 0 #fff,0 4px 0 rgba(0,0,0,.35),0 10px 22px rgba(0,0,0,.35);'); print('cartões de exemplo:',n)
tr('object-fit:cover;border:2px solid #17121A;background:#F1E5D2','object-fit:cover;border:1px solid #A14A94;border-radius:5px;background:#F6D3E6')
tr('background:#F6B26B;opacity:.85','background:#FF9FD3;opacity:.85')
tr('font-size:11.5px;color:#7A6E76;text-decoration:line-through','font-size:11.5px;color:#7A5878;text-decoration:line-through')
tr('background:#4E2A7E;color:#FFF6E8;border-radius:99px;padding:5px 11px','background:#7B2F8E;color:#FFF0F8;border-radius:5px;padding:5px 11px')
# botão principal e nota
tr("background:#F0741F;border:3px solid #17121A;box-shadow:6px 6px 0 #4E2A7E;color:#17121A;font-family:'Poppins',sans-serif;",
   f"background:{BOTAO};border:1px solid #7E1F6A;box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -2px 0 rgba(110,15,95,.35),0 5px 0 #3C0F3D,0 14px 28px rgba(0,0,0,.4);color:#fff;text-shadow:0 1px 0 rgba(95,15,85,.9);font-family:'Poppins',sans-serif;",1)
tr('padding:20px 16px;min-height:60px;border-radius:6px;transform:rotate(-1deg);','padding:20px 16px;min-height:60px;border-radius:10px;transform:rotate(-1deg);',1)
tr('style-hover="background:#F368A0;box-shadow:3px 3px 0 #4E2A7E">Liberar meu acesso','style-hover="filter:brightness(1.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.75),0 3px 0 #3C0F3D,0 0 22px rgba(255,120,200,.55)">Liberar meu acesso',1)
tr("font-size:20px;font-weight:700;color:#4E2A7E;margin:14px 0 0;line-height:1.3","font-size:20px;font-weight:700;color:#FFC2E4;margin:14px 0 0;line-height:1.3",1)
# rodapé
tr('fill="#4E2A7E"></path></svg><svg','fill="#FFFFFF"></path></svg><svg',1)
tr('font-size:13px;font-weight:700;letter-spacing:0.04em;color:#4E2A7E','font-size:13px;font-weight:700;letter-spacing:0.04em;color:#FF9FD3',1)
tr('text-transform:uppercase;color:#7A6E76">Grupo gratuito','text-transform:uppercase;color:#D3ACCB">Grupo gratuito',1)
# aviso flutuante
tr('max-width:340px;background:#FFFCF5;border:2px solid #17121A;box-shadow:4px 4px 0 #4E2A7E;border-radius:99px;','max-width:340px;background:#FFF5FA;border:2px solid #9C3F97;box-shadow:0 8px 20px rgba(0,0,0,.55);border-radius:10px;',1)
# o que sobrou das cores antigas
corpo_i=t.index('</helmet>')
cab,corpo=t[:corpo_i],t[corpo_i:]
for a,b in [('#F0741F','#FF8ACB'),('#17121A','#1E0F21'),('#FFF6E8','#FFF5FA'),('#4E2A7E','#7B2F8E'),('#F1E5D2','#F6D3E6'),('#FFFCF5','#FDE7F2')]:
    print(' resto',a,corpo.count(a)); corpo=corpo.replace(a,b)
t=cab+corpo
open(B+'template-novo.html','w',encoding='utf-8').write(t)
novo=s[:m.end()]+'\n'+enc(t)+'\n  '+s[f:]
open(B+'novo/index.html','w',encoding='utf-8').write(novo); print('ok',len(novo))
