/* Provador: closet cápsula pessoal.
   Tudo o que a pessoa cadastra (peças, fotos, looks, calendário) fica guardado só no aparelho (IndexedDB).
   O arquivo pacote.json, quando existe no site, traz as fotos-base do espelho, peças e looks já prontos. */
(function(){
"use strict";
const $=(s,e=document)=>e.querySelector(s), $$=(s,e=document)=>Array.from(e.querySelectorAll(s));
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const CATS=[["cima","Parte de cima"],["baixo","Parte de baixo"],["unica","Peça única"],["terceira","Terceira peça"],["sapato","Sapato"],["bolsa","Bolsa"],["acessorio","Acessório"]];
const CAT=Object.fromEntries(CATS);
const CORES=[["preto","#1b1b1f"],["branco","#ffffff"],["cinza","#9a9aa2"],["bege","#d9c4a5"],["marrom","#6b4630"],["vinho","#6d1230"],["vermelho","#d0202f"],["rosa","#ff7fb4"],["laranja","#f08a2b"],["amarelo","#f2cf3a"],["verde","#3f8a55"],["azul","#3366cc"],["jeans","#5a7396"],["roxo","#7b4ab8"],["estampado",null]];
const HEX=Object.fromEntries(CORES);
const OCAS=["Dia a dia","Trabalho","Sair","Especial","Casa"];
const CLIMAS=[["calor","Calor"],["meia","Meia-estação"],["frio","Frio"]];
const MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
const SEM=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];

/* ---------- datas ---------- */
const p2=n=>(n<10?"0":"")+n;
const str=d=>d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate());
const dt=s=>{const a=s.split("-");return new Date(+a[0],+a[1]-1,+a[2],12);};
const demo=(new URLSearchParams(location.search).get("hoje")||"").match(/^\d{4}-\d\d-\d\d$/);
const hojeStr=()=>demo?demo[0]:str(new Date());
const soma=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return str(d);};
const entre=(a,b)=>Math.round((dt(b)-dt(a))/864e5);
const curta=s=>{const d=dt(s);return p2(d.getDate())+"/"+p2(d.getMonth()+1);};

/* ---------- banco ---------- */
let db;
function abre(){return new Promise((ok,er)=>{const r=indexedDB.open("provador",1);
  r.onupgradeneeded=()=>{const d=r.result;[["pecas","id"],["looks","id"],["dias","data"],["cfg","k"]].forEach(x=>{if(!d.objectStoreNames.contains(x[0]))d.createObjectStore(x[0],{keyPath:x[1]});});};
  r.onsuccess=()=>{db=r.result;ok();};r.onerror=()=>er(r.error);});}
const tx=(st,modo,fn)=>new Promise((ok,er)=>{const t=db.transaction(st,modo);const r=fn(t.objectStore(st));t.oncomplete=()=>ok(r&&r.result);t.onerror=()=>er(t.error);t.onabort=()=>er(t.error);});
const todos=st=>tx(st,"readonly",s=>s.getAll());
const grava=(st,v)=>tx(st,"readwrite",s=>s.put(v));
const apaga=(st,k)=>tx(st,"readwrite",s=>s.delete(k));
const limpa=st=>tx(st,"readwrite",s=>s.clear());

const E={pecas:[],looks:[],dias:{},cfg:{},eu:[]};       // o que está guardado
const S={tela:"hoje",sugI:0,fCat:"",fCor:"",fOca:"",fLook:"",mes:hojeStr().slice(0,7),sel:{},ang:null,folha:null}; // o que está na tela
const cfg=(k,v)=>{if(v===undefined)return E.cfg[k];E.cfg[k]=v;return grava("cfg",{k:k,v:v});};
const id=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

const urls=new WeakMap();
function src(x){if(!x)return "";if(typeof x==="string")return x;let u=urls.get(x);if(!u){u=URL.createObjectURL(x);urls.set(x,u);}return u;}
const peca=i=>E.pecas.find(p=>p.id===i);
const look=i=>E.looks.find(l=>l.id===i);
const pecasDe=l=>(l.pecas||[]).map(peca).filter(Boolean);

async function carrega(){
  await abre();
  E.pecas=await todos("pecas"); E.looks=await todos("looks");
  (await todos("dias")).forEach(d=>{E.dias[d.data]=d;});
  (await todos("cfg")).forEach(c=>{E.cfg[c.k]=c.v;});
  await pacote();
  ordena();
}
function ordena(){E.pecas.sort((a,b)=>(a.criado||0)-(b.criado||0));E.looks.sort((a,b)=>(a.criado||0)-(b.criado||0));}

/* o pacote do site: fotos-base do espelho, peças e looks que já vêm prontos. O que a pessoa apagou não volta. */
async function pacote(){
  let pk;try{const r=await fetch("pacote.json",{cache:"no-cache"});if(!r.ok)return;pk=await r.json();}catch(e){return;}
  E.eu=(pk.eu||[]).filter(v=>v&&v.id&&v.src);
  const fora=new Set(E.cfg.removidos||[]);
  for(const p of pk.pecas||[]){
    if(!p.id||fora.has(p.id))continue;
    const ja=peca(p.id);
    if(!ja){const n={id:p.id,nome:p.nome||"Peça",cat:CAT[p.cat]?p.cat:"cima",cor:p.cor||"",ocasioes:p.ocasioes||[],clima:p.clima||[],img:p.img,origem:"pacote",criado:p.ordem||Date.now()};E.pecas.push(n);await grava("pecas",n);}
    else if(typeof ja.img==="string"&&ja.img!==p.img){ja.img=p.img;await grava("pecas",ja);}
  }
  for(const l of pk.looks||[]){
    if(!l.id||fora.has(l.id))continue;
    const ja=look(l.id);
    if(!ja){const n={id:l.id,nome:l.nome||"Look",pecas:l.pecas||[],ocasiao:l.ocasiao||"",clima:l.clima||[],foto:l.foto||"",origem:"pacote",criado:l.ordem||Date.now()};E.looks.push(n);await grava("looks",n);}
    else if(l.foto&&(!ja.foto||typeof ja.foto==="string")&&ja.foto!==l.foto){ja.foto=l.foto;await grava("looks",ja);}
  }
}

/* ---------- tempo ---------- */
const CEU={0:"céu limpo",1:"quase limpo",2:"parcialmente nublado",3:"nublado",45:"neblina",48:"neblina",51:"garoa",53:"garoa",55:"garoa",61:"chuva fraca",63:"chuva",65:"chuva forte",80:"pancadas de chuva",81:"pancadas de chuva",82:"temporal",95:"trovoada",96:"trovoada",99:"trovoada"};
async function tempo(forca){
  const c=E.cfg.cidade;if(!c)return;
  const t=E.cfg.tempo;
  if(!forca&&t&&t.cid===c.nome&&Date.now()-t.em<45*6e4)return;
  try{
    const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+c.lat+"&longitude="+c.lon+"&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&forecast_days=1&timezone=auto");
    if(!r.ok)return;const j=await r.json();
    await cfg("tempo",{cid:c.nome,em:Date.now(),t:Math.round(j.current.temperature_2m),cod:j.current.weather_code,max:Math.round(j.daily.temperature_2m_max[0]),min:Math.round(j.daily.temperature_2m_min[0])});
    if(S.tela==="hoje"&&!S.folha)desenha();
  }catch(e){}
}
function climaHoje(){const t=E.cfg.tempo,c=E.cfg.cidade;if(!t||!c||t.cid!==c.nome)return null;return t.t>=26?"calor":t.t>=18?"meia":"frio";}

/* ---------- looks: usos e sugestões ---------- */
function ultimoUso(lid,ate){let u=null;for(const d in E.dias){if(E.dias[d].look===lid&&d<=ate&&(!u||d>u))u=d;}return u;}
const serve=(x,cl)=>!cl||!x.clima||!x.clima.length||x.clima.indexOf(cl)>=0;
function semente(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return()=>{h^=h<<13;h^=h>>>17;h^=h<<5;return((h>>>0)%10000)/10000;};}
function embaralha(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));const t=a[i];a[i]=a[j];a[j]=t;}return a;}
function combinacoes(){const n=c=>E.pecas.filter(p=>p.cat===c).length;return n("cima")*n("baixo")+n("unica");}
function automaticos(cl,chave){
  const r=semente(chave),de=c=>embaralha(E.pecas.filter(p=>p.cat===c&&serve(p,cl)),r);
  const cima=de("cima"),baixo=de("baixo"),unica=de("unica"),sap=de("sapato"),ter=de("terceira");
  const bases=[];cima.forEach(c=>baixo.forEach(b=>bases.push([c.id,b.id])));unica.forEach(u=>bases.push([u.id]));
  const salvos=new Set(E.looks.map(l=>(l.pecas||[]).slice().sort().join("+")));
  return embaralha(bases,r).slice(0,8).map((b,i)=>{const ps=b.slice();if(sap.length)ps.push(sap[i%sap.length].id);if(ter.length&&(cl==="frio"||(cl!=="calor"&&i%3===0)))ps.push(ter[i%ter.length].id);return{id:"auto-"+ps.join("+"),nome:"Sugestão do dia",pecas:ps,auto:true};})
    .filter(l=>!salvos.has(l.pecas.slice().sort().join("+")));
}
function sugestoes(){
  const h=hojeStr(),cl=climaHoje();
  let ls=E.looks.filter(l=>serve(l,cl)&&pecasDe(l).length).map(l=>({l:l,u:ultimoUso(l.id,soma(h,-1))}));
  const descansados=ls.filter(x=>!x.u||entre(x.u,h)>6);
  if(descansados.length)ls=descansados;
  const r=semente(h);
  ls=embaralha(ls,r).sort((a,b)=>(a.u||"")<(b.u||"")?-1:(a.u||"")>(b.u||"")?1:0).map(x=>x.l);
  return ls.concat(automaticos(cl,h));
}
const mesmo=(a,b)=>a.slice().sort().join("+")===b.slice().sort().join("+");

/* ---------- pedaços de tela ---------- */
function prancha(ps){ps=ps.slice(0,6);if(!ps.length)return '<div class="prancha n1"><i></i></div>';return '<div class="prancha n'+ps.length+'">'+ps.map(p=>'<img src="'+esc(src(p.img))+'" alt="'+esc(p.nome)+'" loading="lazy">').join("")+"</div>";}
function fig(l){return l.foto?'<img src="'+esc(src(l.foto))+'" alt="Você vestindo o look '+esc(l.nome)+'" loading="lazy">':prancha(pecasDe(l));}
function mini(l){if(!l)return "";if(l.foto)return '<img src="'+esc(src(l.foto))+'" alt="">';const p=pecasDe(l)[0];return p?'<img src="'+esc(src(p.img))+'" alt="">':"";}
const chips=(lista,atual,acao,extra)=>lista.map(x=>{const v=Array.isArray(x)?x[0]:x,r=Array.isArray(x)?x[1]:x;const on=Array.isArray(atual)?atual.indexOf(v)>=0:atual===v;return '<button type="button" class="chip" data-a="'+acao+'" data-v="'+esc(v)+'" aria-pressed="'+on+'"'+(extra||"")+">"+esc(r)+"</button>";}).join("");
const cores=(atual,acao)=>CORES.map(c=>'<button type="button" class="cor'+(c[1]?"":" estampa")+'" data-a="'+acao+'" data-v="'+c[0]+'" aria-pressed="'+(atual===c[0])+'" aria-label="'+c[0]+'" title="'+c[0]+'"'+(c[1]?' style="background:'+c[1]+'"':"")+"></button>").join("");
function aviso(t){const v=document.createElement("div");v.className="aviso-topo";v.setAttribute("role","status");v.textContent=t;document.body.appendChild(v);setTimeout(()=>v.remove(),2600);}

/* ---------- HOJE ---------- */
function telaHoje(){
  const h=hojeStr(),d=dt(h),t=E.cfg.tempo,c=E.cfg.cidade,reg=E.dias[h];
  let o='<p class="olho">'+SEM[d.getDay()]+", "+d.getDate()+" de "+MESES[d.getMonth()]+"</p><h1>O que eu visto hoje? <em>Já está escolhido.</em></h1>";
  o+='<div class="pilha">';
  if(c&&t&&t.cid===c.nome)o+='<div class="card tempo"><div class="grau">'+t.t+'°</div><div class="det cresce"><b>'+esc(c.nome)+"</b><br>"+esc(CEU[t.cod]||"agora")+" · máx "+t.max+"° · mín "+t.min+'°</div><button class="btn pq" data-a="ajustes">trocar</button></div>';
  else o+='<div class="card tempo"><div class="det cresce"><b>'+(c?esc(c.nome):"Qual é a sua cidade?")+"</b><br>"+(c?"Sem internet agora: a sugestão não está olhando a temperatura.":"Com a cidade, o look do dia olha a temperatura lá fora.")+'</div><button class="btn pq" data-a="ajustes">'+(c?"trocar":"escolher")+"</button></div>";
  if(!E.pecas.length){
    o+='<div class="vazio"><div><b>Seu closet está vazio</b>Fotografe a primeira peça e o provador começa a montar os looks.<div class="acoes" style="justify-content:center"><button class="btn p" data-a="nova-peca">Fotografar uma peça</button></div></div></div>';
  }else{
    const sug=sugestoes();
    const l=reg&&reg.look&&look(reg.look)?look(reg.look):sug.length?sug[S.sugI%sug.length]:null;
    if(!l)o+='<div class="vazio"><div><b>Ainda não dá pra montar um look</b>Cadastre pelo menos uma parte de cima e uma de baixo, ou uma peça única.</div></div>';
    else{
      const ps=pecasDe(l),marcado=reg&&reg.look===l.id,u=l.auto?null:ultimoUso(l.id,soma(h,-1));
      o+='<article class="card lookdia"><div class="fig">'+fig(l)+'<span class="selo"><small>look de hoje'+(t&&c&&t.cid===c.nome?" · "+t.t+"°":"")+"</small><b>"+esc(l.nome)+'</b></span></div><div class="txt">'+
        '<p class="sub" style="margin-top:0">'+ps.map(p=>esc(p.nome)).join(" + ")+"</p>"+
        '<p class="nota">'+(marcado?"Marcado no calendário de hoje.":u?"Você usou este look pela última vez em "+curta(u)+".":l.auto?"Combinação montada com as peças do seu closet.":"Ainda não usado.")+"</p>"+
        '<div class="acoes">'+(marcado?'<button class="btn" data-a="desmarca-hoje">Desmarcar</button>':'<button class="btn p" data-a="usar-hoje" data-l="'+esc(l.id)+'">Vou usar hoje</button><button class="btn" data-a="outra">Outra sugestão</button>')+
        '<button class="btn" data-a="abre-espelho" data-l="'+esc(l.id)+'">Ver no espelho</button></div></div></article>';
    }
  }
  const seg=soma(h,-((d.getDay()+6)%7));
  o+='<div><h2>Esta semana</h2><div class="semana" style="margin-top:10px">';
  for(let i=0;i<7;i++){const ds=soma(seg,i),dd=dt(ds),rg=E.dias[ds],lk=rg&&look(rg.look);o+='<button data-a="dia" data-d="'+ds+'" class="'+(ds===h?"hoje":"")+'" aria-label="'+SEM[dd.getDay()]+" "+dd.getDate()+(lk?", "+esc(lk.nome):"")+'"><span class="d">'+SEM[dd.getDay()].slice(0,3)+'</span><span class="n">'+dd.getDate()+'</span><span class="mini">'+mini(lk)+"</span></button>";}
  o+="</div></div>";
  o+='<div class="card numeros"><div><b>'+E.pecas.length+"</b><span>peças</span></div><div><b>"+E.looks.length+"</b><span>looks salvos</span></div><div><b>"+combinacoes()+"</b><span>combinações</span></div></div>";
  o+="</div>";
  return o;
}

/* ---------- CLOSET ---------- */
function telaCloset(){
  const usadas=CORES.filter(c=>E.pecas.some(p=>p.cor===c[0]));
  let ps=E.pecas.filter(p=>(!S.fCat||p.cat===S.fCat)&&(!S.fCor||p.cor===S.fCor)&&(!S.fOca||(p.ocasioes||[]).indexOf(S.fOca)>=0));
  let o='<p class="olho">Guarda-roupa</p><h1>Meu closet, <em>por categoria, cor e ocasião</em></h1>';
  if(!E.pecas.length)return o+'<div class="pilha"><div class="vazio"><div><b>Nenhuma peça ainda</b>Fotografe a peça esticada, num fundo claro, com boa luz. Uma foto por peça.<div class="acoes" style="justify-content:center"><button class="btn p" data-a="nova-peca">Fotografar uma peça</button></div></div></div></div>';
  o+='<div class="chips" style="margin-top:14px">'+chips([["","Tudo"]].concat(CATS.filter(c=>E.pecas.some(p=>p.cat===c[0]))),S.fCat,"f-cat")+"</div>";
  if(usadas.length>1)o+='<div class="cores" style="margin-top:8px"><button type="button" class="chip" data-a="f-cor" data-v="" aria-pressed="'+(!S.fCor)+'">Todas as cores</button>'+usadas.map(c=>'<button type="button" class="cor'+(c[1]?"":" estampa")+'" data-a="f-cor" data-v="'+c[0]+'" aria-pressed="'+(S.fCor===c[0])+'" aria-label="'+c[0]+'"'+(c[1]?' style="background:'+c[1]+'"':"")+"></button>").join("")+"</div>";
  o+='<div class="chips" style="margin-top:8px">'+chips([["","Toda ocasião"]].concat(OCAS.map(x=>[x,x])),S.fOca,"f-oca")+"</div>";
  o+='<p class="nota">'+ps.length+(ps.length===1?" peça":" peças")+(ps.length!==E.pecas.length?" de "+E.pecas.length:"")+"</p>";
  o+=ps.length?'<div class="grade">'+ps.map(p=>'<button class="peca" data-a="peca" data-i="'+esc(p.id)+'"><div class="f"><img src="'+esc(src(p.img))+'" alt="" loading="lazy">'+(p.cor&&HEX[p.cor]?'<i style="background:'+HEX[p.cor]+'"></i>':"")+"</div><span>"+esc(p.nome)+"</span></button>").join("")+"</div>":'<div class="vazio" style="margin-top:14px"><div><b>Nada com esse filtro</b>Tire um dos filtros para ver mais peças.</div></div>';
  o+='<button class="btn p fab" data-a="nova-peca">+ Peça</button>';
  return o;
}

/* ---------- ESPELHO ---------- */
const escolhidas=()=>CATS.map(c=>S.sel[c[0]]).filter(peca);
function vistas(){const v=E.eu.slice();if(E.cfg.minhaFoto)v.unshift({id:"minha",nome:"Minha foto",src:E.cfg.minhaFoto});return v;}
function telaEspelho(){
  const vs=vistas(),ids=escolhidas(),ps=ids.map(peca);
  const salvo=ids.length?E.looks.find(l=>mesmo(l.pecas||[],ids)):null;
  if(!S.ang||!vs.some(v=>v.id===S.ang))S.ang=vs.length?vs[0].id:null;
  const base=vs.find(v=>v.id===S.ang),comFoto=salvo&&salvo.foto&&S.ang===(vs[0]&&vs[0].id);
  let o='<p class="olho">Espelho</p><h1>Monte o look <em>em você</em></h1><div class="pilha"><div class="palco"><div class="espelho">';
  if(comFoto)o+='<img class="troca" style="animation:acende .5s both" src="'+esc(src(salvo.foto))+'" alt="Você vestindo o look '+esc(salvo.nome)+'">';
  else if(base)o+='<img src="'+esc(src(base.src))+'" alt="Sua foto, '+esc(base.nome)+'">';
  else o+='<div class="vazio" style="height:100%;border:0;border-radius:0"><div><b>Falta a sua foto</b>Coloque uma foto de corpo inteiro nos Ajustes.<div class="acoes" style="justify-content:center"><button class="btn" data-a="ajustes">Abrir Ajustes</button></div></div></div>';
  if(ps.length&&!comFoto)o+='<div class="vestindo">'+ps.map(p=>'<button data-a="tira" data-c="'+p.cat+'" aria-label="Tirar '+esc(p.nome)+'"><img src="'+esc(src(p.img))+'" alt=""></button>').join("")+"</div>";
  if(ps.length&&base&&!comFoto)o+='<p class="aviso">'+(salvo?"Este look ainda não tem foto sua vestindo. Abra o look em Looks para pedir ou adicionar.":"As peças escolhidas ficam ao lado. Salve o look para pedir a foto vestindo.")+"</p>";
  o+="</div>";
  if(vs.length>1)o+='<div class="gira"><button class="ic-btn" data-a="gira" data-n="-1" aria-label="Girar para a esquerda">‹</button><span aria-live="polite"><small>girar</small><b>'+esc(base?base.nome:"")+'</b></span><button class="ic-btn" data-a="gira" data-n="1" aria-label="Girar para a direita">›</button></div>';
  o+="</div>";
  o+='<div class="linha"><div class="cresce">'+(salvo?'<span class="tag">look salvo</span> <b>'+esc(salvo.nome)+"</b>":ps.length?"<b>"+ps.length+(ps.length===1?" peça":" peças")+"</b> no look":'<span style="color:var(--muted)">Escolha as peças aqui embaixo.</span>')+"</div>"+
     '<button class="btn pq" data-a="sortear"'+(combinacoes()?"":" disabled")+'>Sortear</button><button class="btn pq" data-a="limpar"'+(ps.length?"":" disabled")+">Limpar</button></div>";
  o+='<div class="acoes" style="margin-top:0"><button class="btn p" data-a="salvar-look"'+(ps.length&&!salvo?"":" disabled")+">"+(salvo?"Look já salvo":"Salvar este look")+"</button>"+(salvo?'<button class="btn" data-a="look" data-i="'+esc(salvo.id)+'">Abrir o look</button>':"")+"</div>";
  if(!E.pecas.length)o+='<div class="vazio"><div><b>Sem peças no closet</b>Cadastre as peças para montar os looks no espelho.<div class="acoes" style="justify-content:center"><button class="btn p" data-a="nova-peca">Fotografar uma peça</button></div></div></div>';
  CATS.forEach(c=>{const l=E.pecas.filter(p=>p.cat===c[0]);if(!l.length)return;o+='<div class="gaveta"><h3>'+c[1]+'</h3><div class="trilho">'+l.map(p=>'<button data-a="veste" data-c="'+c[0]+'" data-i="'+esc(p.id)+'" aria-pressed="'+(S.sel[c[0]]===p.id)+'" aria-label="'+esc(p.nome)+'"><img src="'+esc(src(p.img))+'" alt="" loading="lazy"></button>').join("")+"</div></div>";});
  return o+"</div>";
}

/* ---------- LOOKS ---------- */
function telaLooks(){
  const h=hojeStr();
  let o='<p class="olho">Looks</p><h1>Minhas <em>combinações</em></h1>';
  if(!E.looks.length)return o+'<div class="pilha"><div class="vazio"><div><b>Nenhum look salvo</b>Monte no espelho e salve. Com '+E.pecas.length+" peças, seu closet faz "+combinacoes()+' combinações.<div class="acoes" style="justify-content:center"><button class="btn p" data-a="ir" data-t="espelho">Ir para o espelho</button></div></div></div></div>';
  const tem=OCAS.filter(x=>E.looks.some(l=>l.ocasiao===x));
  if(tem.length)o+='<div class="chips" style="margin-top:14px">'+chips([["","Todos"]].concat(tem.map(x=>[x,x])),S.fLook,"f-look")+"</div>";
  const ls=E.looks.filter(l=>!S.fLook||l.ocasiao===S.fLook);
  o+='<div class="looks">'+ls.map(l=>{const u=ultimoUso(l.id,h);return '<button class="look" data-a="look" data-i="'+esc(l.id)+'"><div class="f">'+fig(l)+(l.ocasiao?'<span class="tag">'+esc(l.ocasiao)+"</span>":"")+"</div><b>"+esc(l.nome)+"</b><small>"+(u?(u===h?"usado hoje":"usado há "+entre(u,h)+(entre(u,h)===1?" dia":" dias")):"ainda não usado")+"</small></button>";}).join("")+"</div>";
  return o;
}

/* ---------- CALENDÁRIO ---------- */
function telaCal(){
  const h=hojeStr(),a=+S.mes.slice(0,4),m=+S.mes.slice(5,7)-1,pri=new Date(a,m,1,12),n=new Date(a,m+1,0).getDate(),vaz=(pri.getDay()+6)%7;
  let o='<p class="olho">Calendário de looks</p><h1>Para <em>não repetir</em> sem querer</h1>';
  o+='<div class="mes-nav"><button class="ic-btn" data-a="mes" data-n="-1" aria-label="Mês anterior">‹</button><b>'+MESES[m]+" de "+a+'</b><button class="ic-btn" data-a="mes" data-n="1" aria-label="Próximo mês">›</button></div><div class="cal">';
  ["seg","ter","qua","qui","sex","sáb","dom"].forEach(x=>{o+='<div class="cab">'+x+"</div>";});
  for(let i=0;i<vaz;i++)o+='<button class="fora" tabindex="-1" aria-hidden="true"></button>';
  for(let i=1;i<=n;i++){const ds=S.mes+"-"+p2(i),rg=E.dias[ds],lk=rg&&look(rg.look);o+='<button data-a="dia" data-d="'+ds+'" class="'+(ds===h?"hoje":"")+'" aria-label="Dia '+i+(lk?", "+esc(lk.nome):"")+'"><span class="n">'+i+'</span><span class="mini">'+(lk?mini(lk):rg&&rg.nota?'<span class="pt"></span>':"")+"</span></button>";}
  o+="</div>";
  const prox=Object.keys(E.dias).filter(d=>d>=h&&(look(E.dias[d].look)||E.dias[d].nota)).sort().slice(0,6);
  o+='<h2 style="margin-top:22px">Próximos dias</h2>';
  o+=prox.length?'<div class="fila">'+prox.map(d=>{const rg=E.dias[d],lk=look(rg.look),dd=dt(d);return '<button data-a="dia" data-d="'+d+'"><span class="mini">'+mini(lk)+"</span><span><small>"+(d===h?"hoje":SEM[dd.getDay()]+", "+curta(d))+"</small><b>"+esc(rg.nota||(lk?lk.nome:""))+"</b>"+(rg.nota&&lk?'<br><span style="color:var(--muted);font-size:.86rem">'+esc(lk.nome)+"</span>":"")+"</span></button>";}).join("")+"</div>":'<p class="nota">Toque em um dia para escolher o look e anotar a ocasião.</p>';
  return o;
}

/* ---------- folhas (formulários) ---------- */
function folha(html){S.folha=true;$("#folhas").innerHTML='<div class="fundo" data-a="fecha-fundo"><div class="folha" role="dialog" aria-modal="true"><div class="alca"></div>'+html+"</div></div>";const f=$("#folhas .folha");f.scrollTop=0;const pri=$("input[type=text]",f);if(pri&&!pri.value&&matchMedia("(min-width:700px)").matches)pri.focus();}
function fecha(){S.folha=null;F=null;$("#folhas").innerHTML="";}
let F=null; // dados da folha aberta

function folhaPeca(p,novaImg){
  F={tipo:"peca",id:p?p.id:null,img:novaImg||(p&&p.img),cat:p?p.cat:(S.fCat||"cima"),cor:p?p.cor:"",oca:p?(p.ocasioes||[]).slice():[],clima:p?(p.clima||[]).slice():[]};
  desenhaPeca(p?p.nome:"");
}
function desenhaPeca(nome){
  const nm=$("#p-nome")?$("#p-nome").value:nome;
  folha("<h2>"+(F.id?"Editar peça":"Nova peça")+'</h2><div class="linha" style="margin-top:12px;align-items:flex-end"><div class="foto-pre"><img src="'+esc(src(F.img))+'" alt="Foto da peça"></div><button class="btn pq" data-a="troca-foto-peca">Trocar foto</button></div>'+
   '<div class="campo"><label for="p-nome">Nome</label><input type="text" id="p-nome" maxlength="40" placeholder="Ex.: Regata de renda vinho" value="'+esc(nm)+'"></div>'+
   '<div class="campo"><span class="rot">Categoria</span><div class="chips quebra">'+chips(CATS,F.cat,"p-cat")+"</div></div>"+
   '<div class="campo"><span class="rot">Cor</span><div class="cores">'+cores(F.cor,"p-cor")+"</div></div>"+
   '<div class="campo"><span class="rot">Ocasião</span><div class="chips quebra">'+chips(OCAS,F.oca,"p-oca")+"</div></div>"+
   '<div class="campo"><span class="rot">Vai bem com</span><div class="chips quebra">'+chips(CLIMAS,F.clima,"p-clima")+'</div></div><p class="nota">Sem nenhum marcado, a peça entra em qualquer temperatura.</p>'+
   '<div class="acoes"><button class="btn p" data-a="salva-peca">Salvar</button>'+(F.id?'<button class="btn perigo" data-a="apaga-peca">Apagar</button>':"")+'<button class="btn" data-a="fecha">Cancelar</button></div>');
}
function folhaSalvarLook(){
  F={tipo:"novo-look",oca:"",clima:[]};
  folha('<h2>Salvar look</h2><div class="campo"><label for="l-nome">Nome</label><input type="text" id="l-nome" maxlength="40" value="Look '+(E.looks.length+1)+'"></div>'+
   '<div class="campo"><span class="rot">Ocasião</span><div class="chips quebra">'+chips(OCAS,F.oca,"l-oca")+"</div></div>"+
   '<div class="campo"><span class="rot">Vai bem com</span><div class="chips quebra">'+chips(CLIMAS,F.clima,"l-clima")+"</div></div>"+
   '<div class="acoes"><button class="btn p" data-a="grava-look">Salvar</button><button class="btn" data-a="fecha">Cancelar</button></div>');
}
function pedido(l){return 'Provador: quero a foto vestindo do look "'+l.nome+'": '+pecasDe(l).map(p=>p.nome).join(" + ")+".";}
function folhaLook(l){
  F={tipo:"look",id:l.id};
  const h=hojeStr(),u=ultimoUso(l.id,h),ps=pecasDe(l);
  folha('<h2>'+esc(l.nome)+'</h2><p class="sub">'+ps.map(p=>esc(p.nome)).join(" + ")+(l.ocasiao?" · "+esc(l.ocasiao):"")+'</p><div class="look" style="max-width:280px;margin:14px auto 0"><div class="f">'+fig(l)+"</div></div>"+
   '<p class="nota" style="text-align:center">'+(u?"Último uso: "+curta(u)+".":"Ainda não usado.")+(l.foto?"":" Este look ainda não tem foto sua vestindo.")+"</p>"+
   '<div class="acoes"><button class="btn p" data-a="abre-espelho" data-l="'+esc(l.id)+'">Abrir no espelho</button><button class="btn" data-a="usar-hoje" data-l="'+esc(l.id)+'">Usar hoje</button></div>'+
   '<div class="campo"><label for="l-data">Planejar para um dia</label><div class="linha"><input type="date" id="l-data" class="cresce" min="'+h+'" value="'+soma(h,1)+'"><button class="btn" data-a="planeja">Marcar</button></div></div>'+
   '<div class="campo"><span class="rot">Foto vestindo</span><div class="linha"><button class="btn pq" data-a="foto-look">'+(l.foto?"Trocar foto":"Adicionar foto")+'</button><button class="btn pq" data-a="pede-foto">Copiar pedido da foto</button></div><p class="nota">O pedido copiado descreve o look. Cole na conversa com quem monta as suas fotos vestindo.</p></div>'+
   '<div class="campo"><label for="l-nome2">Nome</label><div class="linha"><input type="text" id="l-nome2" class="cresce" maxlength="40" value="'+esc(l.nome)+'"><button class="btn" data-a="renomeia">Salvar</button></div></div>'+
   '<div class="acoes"><button class="btn perigo" data-a="apaga-look">Apagar look</button><button class="btn" data-a="fecha">Fechar</button></div>');
}
function folhaDia(d){
  const rg=E.dias[d]||{},dd=dt(d);
  F={tipo:"dia",data:d,look:rg.look&&look(rg.look)?rg.look:""};
  folha("<h2>"+SEM[dd.getDay()]+", "+dd.getDate()+" de "+MESES[dd.getMonth()]+'</h2><div class="campo"><label for="d-nota">Ocasião</label><input type="text" id="d-nota" maxlength="50" placeholder="Ex.: Jantar com as meninas" value="'+esc(rg.nota||"")+'"></div>'+
   '<div class="campo"><span class="rot">Look</span>'+(E.looks.length?'<div class="lista-looks">'+E.looks.map(l=>'<button class="look" data-a="d-look" data-v="'+esc(l.id)+'" aria-pressed="'+(F.look===l.id)+'" aria-label="'+esc(l.nome)+'"><div class="f" style="border-radius:12px;height:100%">'+fig(l)+"</div></button>").join("")+"</div>":'<p class="nota" style="margin-top:0">Você ainda não salvou nenhum look. Monte um no espelho.</p>')+'</div><p class="nota" id="d-aviso"></p>'+
   '<div class="acoes"><button class="btn p" data-a="salva-dia">Salvar</button>'+(E.dias[d]?'<button class="btn perigo" data-a="limpa-dia">Tirar do dia</button>':"")+'<button class="btn" data-a="fecha">Cancelar</button></div>');
  avisoRepete();
}
function avisoRepete(){const el=$("#d-aviso");if(!el||!F)return;let t="";if(F.look){const perto=Object.keys(E.dias).filter(x=>x!==F.data&&E.dias[x].look===F.look&&Math.abs(entre(x,F.data))<=6).sort();if(perto.length)t="Atenção: este look já está em "+perto.map(curta).join(" e ")+", na mesma semana.";}el.textContent=t;el.style.color=t?"var(--acc-d)":"";}
function folhaAjustes(){
  F={tipo:"ajustes"};const c=E.cfg.cidade;
  folha('<h2>Ajustes</h2><div class="campo"><label for="a-cid">Cidade (para a temperatura do dia)</label><div class="linha"><input type="search" id="a-cid" class="cresce" placeholder="Digite a cidade" value="'+esc(c?c.nome:"")+'"><button class="btn" data-a="busca-cid">Buscar</button></div><div id="a-res" class="chips quebra"></div><p class="nota">A temperatura vem do serviço aberto Open-Meteo. Só o nome ou a posição da cidade é enviado para ele.</p></div>'+
   '<div class="campo"><span class="rot">Minha foto no espelho</span><div class="linha"><button class="btn pq" data-a="foto-eu">'+(E.cfg.minhaFoto?"Trocar foto":"Usar uma foto minha")+"</button>"+(E.cfg.minhaFoto?'<button class="btn pq perigo" data-a="tira-eu">Tirar</button>':"")+'</div><p class="nota">Corpo inteiro, de frente, fundo claro. Fica guardada só neste aparelho.</p></div>'+
   '<div class="campo"><span class="rot">Cópia de segurança</span><div class="linha"><button class="btn pq" data-a="exporta">Exportar meu closet</button><button class="btn pq" data-a="importa">Importar</button></div><p class="nota">Peças, fotos, looks e calendário ficam só neste aparelho. Exporte antes de trocar de celular ou limpar o navegador.</p></div>'+
   '<div class="acoes"><button class="btn perigo" data-a="zera">Apagar tudo</button><button class="btn" data-a="fecha">Fechar</button></div>');
}

/* ---------- imagens ---------- */
function reduz(arq,max){return new Promise((ok,er)=>{const im=new Image(),u=URL.createObjectURL(arq);im.onload=()=>{const k=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*k),h=Math.round(im.naturalHeight*k),c=document.createElement("canvas");c.width=w;c.height=h;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,w,h);x.drawImage(im,0,0,w,h);URL.revokeObjectURL(u);const cor=corDe(x,w,h);c.toBlob(b=>b?ok({blob:b,cor:cor}):er(new Error("foto")),"image/jpeg",.86);};im.onerror=()=>{URL.revokeObjectURL(u);er(new Error("foto"));};im.src=u;});}
function corDe(x,w,h){try{const d=x.getImageData(Math.round(w*.3),Math.round(h*.3),Math.max(1,Math.round(w*.4)),Math.max(1,Math.round(h*.4))).data;let r=0,g=0,b=0,n=0;for(let i=0;i<d.length;i+=16){r+=d[i];g+=d[i+1];b+=d[i+2];n++;}r/=n;g/=n;b/=n;let m=null,md=1e9;CORES.forEach(c=>{if(!c[1])return;const v=parseInt(c[1].slice(1),16),dr=r-(v>>16),dg=g-((v>>8)&255),db_=b-(v&255),dd=dr*dr+dg*dg+db_*db_;if(dd<md){md=dd;m=c[0];}});return m;}catch(e){return "";}}
let aoEscolher=null;
function escolheFoto(fn){aoEscolher=fn;const i=$("#arq-foto");i.value="";i.click();}

/* ---------- cópia de segurança ---------- */
const emTexto=b=>new Promise(ok=>{if(!b||typeof b==="string")return ok(b||"");const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(b);});
const emBlob=async t=>(typeof t==="string"&&t.indexOf("data:")===0)?(await fetch(t)).blob():t;
async function exporta(){
  const o={app:"provador",versao:1,em:new Date().toISOString(),pecas:[],looks:[],dias:Object.keys(E.dias).map(k=>E.dias[k]),cfg:{cidade:E.cfg.cidade||null,removidos:E.cfg.removidos||[],minhaFoto:await emTexto(E.cfg.minhaFoto)}};
  for(const p of E.pecas)o.pecas.push(Object.assign({},p,{img:await emTexto(p.img)}));
  for(const l of E.looks)o.looks.push(Object.assign({},l,{foto:await emTexto(l.foto)}));
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:"application/json"}));a.download="provador-"+hojeStr()+".json";document.body.appendChild(a);a.click();a.remove();aviso("Cópia exportada.");
}
async function importa(arq){
  let o;try{o=JSON.parse(await arq.text());}catch(e){return aviso("Esse arquivo não é uma cópia do Provador.");}
  if(!o||o.app!=="provador"||!Array.isArray(o.pecas))return aviso("Esse arquivo não é uma cópia do Provador.");
  if(!confirm("Importar substitui o closet que está neste aparelho. Continuar?"))return;
  for(const st of ["pecas","looks","dias","cfg"])await limpa(st);
  E.pecas=[];E.looks=[];E.dias={};E.cfg={};
  for(const p of o.pecas){if(!p||!p.id)continue;p.img=await emBlob(p.img);E.pecas.push(p);await grava("pecas",p);}
  for(const l of o.looks||[]){if(!l||!l.id)continue;l.foto=await emBlob(l.foto);E.looks.push(l);await grava("looks",l);}
  for(const d of o.dias||[]){if(!d||!d.data)continue;E.dias[d.data]=d;await grava("dias",d);}
  const c=o.cfg||{};if(c.cidade)await cfg("cidade",c.cidade);if(c.removidos)await cfg("removidos",c.removidos);if(c.minhaFoto)await cfg("minhaFoto",await emBlob(c.minhaFoto));
  await pacote();ordena();fecha();desenha();tempo(true);aviso("Closet importado.");
}

/* ---------- desenho ---------- */
const TELAS={hoje:telaHoje,closet:telaCloset,espelho:telaEspelho,looks:telaLooks,cal:telaCal};
function desenha(){
  $$(".tela").forEach(t=>{const on=t.id==="t-"+S.tela;if(on&&!t.classList.contains("ativa")){t.classList.add("ativa");}else if(!on)t.classList.remove("ativa");if(on)t.innerHTML=TELAS[S.tela]();});
  $$("nav.barra button").forEach(b=>{if(b.dataset.t===S.tela)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
}
function ir(t){S.tela=t;desenha();window.scrollTo(0,0);}
async function marca(d,lid,nota){const rg={data:d,look:lid||"",nota:nota||""};if(!rg.look&&!rg.nota){delete E.dias[d];await apaga("dias",d);}else{E.dias[d]=rg;await grava("dias",rg);}}
async function garanteLook(lid){
  if(lid.indexOf("auto-")!==0)return look(lid);
  const ps=lid.slice(5).split("+").filter(peca);const ja=E.looks.find(l=>mesmo(l.pecas||[],ps));if(ja)return ja;
  const n={id:id(),nome:"Look de "+curta(hojeStr()),pecas:ps,ocasiao:"",clima:[],foto:"",origem:"minha",criado:Date.now()};E.looks.push(n);await grava("looks",n);return n;
}
async function esquece(i){const r=(E.cfg.removidos||[]).slice();if(r.indexOf(i)<0)r.push(i);await cfg("removidos",r);}

/* ---------- ações ---------- */
const A={
  ir:b=>ir(b.dataset.t),
  ajustes:()=>folhaAjustes(),
  fecha:()=>fecha(),
  "fecha-fundo":(b,ev)=>{if(ev.target===b)fecha();},
  outra:()=>{S.sugI++;desenha();},
  "usar-hoje":async b=>{const l=await garanteLook(b.dataset.l);if(!l)return;const rg=E.dias[hojeStr()]||{};await marca(hojeStr(),l.id,rg.nota);fecha();desenha();aviso("Marcado para hoje.");},
  "desmarca-hoje":async()=>{const rg=E.dias[hojeStr()]||{};await marca(hojeStr(),"",rg.nota);desenha();},
  "abre-espelho":b=>{const lid=b.dataset.l,ps=lid.indexOf("auto-")===0?lid.slice(5).split("+").map(peca).filter(Boolean):pecasDe(look(lid)||{});S.sel={};ps.forEach(p=>{S.sel[p.cat]=p.id;});S.ang=null;fecha();ir("espelho");},
  "f-cat":b=>{S.fCat=b.dataset.v;desenha();},"f-cor":b=>{S.fCor=b.dataset.v;desenha();},"f-oca":b=>{S.fOca=b.dataset.v;desenha();},"f-look":b=>{S.fLook=b.dataset.v;desenha();},
  "nova-peca":()=>escolheFoto(async f=>{try{const r=await reduz(f,1100);folhaPeca(null,r.blob);F.cor=r.cor||"";desenhaPeca("");}catch(e){aviso("Não consegui abrir essa foto.");}}),
  peca:b=>{const p=peca(b.dataset.i);if(p)folhaPeca(p);},
  "troca-foto-peca":()=>escolheFoto(async f=>{try{const r=await reduz(f,1100);F.img=r.blob;if(!F.cor)F.cor=r.cor||"";desenhaPeca("");}catch(e){aviso("Não consegui abrir essa foto.");}}),
  "p-cat":b=>{F.cat=b.dataset.v;desenhaPeca("");},
  "p-cor":b=>{F.cor=F.cor===b.dataset.v?"":b.dataset.v;desenhaPeca("");},
  "p-oca":b=>{alterna(F.oca,b.dataset.v);desenhaPeca("");},
  "p-clima":b=>{alterna(F.clima,b.dataset.v);desenhaPeca("");},
  "salva-peca":async()=>{const nome=($("#p-nome").value||"").trim()||CAT[F.cat];let p=F.id&&peca(F.id);
    if(p){p.nome=nome;p.cat=F.cat;p.cor=F.cor;p.ocasioes=F.oca;p.clima=F.clima;p.img=F.img;}else{p={id:id(),nome:nome,cat:F.cat,cor:F.cor,ocasioes:F.oca,clima:F.clima,img:F.img,origem:"minha",criado:Date.now()};E.pecas.push(p);}
    await grava("pecas",p);fecha();desenha();aviso("Peça salva.");},
  "apaga-peca":async()=>{const p=peca(F.id);if(!p)return;const usa=E.looks.filter(l=>(l.pecas||[]).indexOf(p.id)>=0).length;if(!confirm("Apagar “"+p.nome+"”?"+(usa?" Ela sai de "+usa+(usa===1?" look salvo.":" looks salvos."):"")))return;
    E.pecas=E.pecas.filter(x=>x!==p);await apaga("pecas",p.id);if(p.origem==="pacote")await esquece(p.id);
    for(const l of E.looks){if((l.pecas||[]).indexOf(p.id)>=0){l.pecas=l.pecas.filter(x=>x!==p.id);await grava("looks",l);}}
    Object.keys(S.sel).forEach(k=>{if(S.sel[k]===p.id)delete S.sel[k];});fecha();desenha();},
  gira:b=>{const vs=vistas();if(!vs.length)return;const i=Math.max(0,vs.findIndex(v=>v.id===S.ang));S.ang=vs[(i+(+b.dataset.n)+vs.length)%vs.length].id;const y=window.scrollY;desenha();window.scrollTo(0,y);},
  veste:b=>{const c=b.dataset.c;if(S.sel[c]===b.dataset.i)delete S.sel[c];else{S.sel[c]=b.dataset.i;if(c==="unica"){delete S.sel.cima;delete S.sel.baixo;}if(c==="cima"||c==="baixo")delete S.sel.unica;}const y=window.scrollY;desenha();window.scrollTo(0,y);},
  tira:b=>{delete S.sel[b.dataset.c];desenha();},
  limpar:()=>{S.sel={};desenha();},
  sortear:()=>{const ls=automaticos(climaHoje(),String(Math.random()));if(!ls.length){const t=automaticos(null,String(Math.random()));if(!t.length)return aviso("Todas as combinações já estão salvas.");ls.push(t[0]);}S.sel={};ls[0].pecas.map(peca).forEach(p=>{S.sel[p.cat]=p.id;});desenha();},
  "salvar-look":()=>folhaSalvarLook(),
  "l-oca":b=>{F.oca=F.oca===b.dataset.v?"":b.dataset.v;$$('[data-a="l-oca"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===F.oca));},
  "l-clima":b=>{alterna(F.clima,b.dataset.v);b.setAttribute("aria-pressed",F.clima.indexOf(b.dataset.v)>=0);},
  "grava-look":async()=>{const ps=escolhidas();if(!ps.length)return;const n={id:id(),nome:($("#l-nome").value||"").trim()||"Look "+(E.looks.length+1),pecas:ps,ocasiao:F.oca,clima:F.clima,foto:"",origem:"minha",criado:Date.now()};E.looks.push(n);await grava("looks",n);fecha();desenha();aviso("Look salvo.");},
  look:b=>{const l=look(b.dataset.i);if(l)folhaLook(l);},
  planeja:async()=>{const l=look(F.id),d=$("#l-data").value;if(!l||!/^\d{4}-\d\d-\d\d$/.test(d))return aviso("Escolha um dia.");const rg=E.dias[d]||{};await marca(d,l.id,rg.nota);fecha();S.mes=d.slice(0,7);desenha();aviso("Marcado para "+curta(d)+".");},
  "foto-look":()=>{const lid=F.id;escolheFoto(async f=>{try{const r=await reduz(f,1400);const l=look(lid);if(!l)return;l.foto=r.blob;await grava("looks",l);desenha();folhaLook(l);aviso("Foto adicionada.");}catch(e){aviso("Não consegui abrir essa foto.");}});},
  "pede-foto":async()=>{const l=look(F.id);if(!l)return;const t=pedido(l);try{await navigator.clipboard.writeText(t);aviso("Pedido copiado.");}catch(e){prompt("Copie o pedido:",t);}},
  renomeia:async()=>{const l=look(F.id),v=($("#l-nome2").value||"").trim();if(!l||!v)return;l.nome=v;await grava("looks",l);desenha();folhaLook(l);aviso("Nome salvo.");},
  "apaga-look":async()=>{const l=look(F.id);if(!l||!confirm("Apagar o look “"+l.nome+"”? Ele sai também do calendário."))return;E.looks=E.looks.filter(x=>x!==l);await apaga("looks",l.id);if(l.origem==="pacote")await esquece(l.id);
    for(const d of Object.keys(E.dias)){if(E.dias[d].look===l.id)await marca(d,"",E.dias[d].nota);}fecha();desenha();},
  mes:b=>{const d=new Date(+S.mes.slice(0,4),+S.mes.slice(5,7)-1+(+b.dataset.n),1,12);S.mes=d.getFullYear()+"-"+p2(d.getMonth()+1);desenha();},
  dia:b=>folhaDia(b.dataset.d),
  "d-look":b=>{F.look=F.look===b.dataset.v?"":b.dataset.v;$$('[data-a="d-look"]').forEach(x=>x.setAttribute("aria-pressed",x.dataset.v===F.look));avisoRepete();},
  "salva-dia":async()=>{await marca(F.data,F.look,($("#d-nota").value||"").trim());fecha();desenha();},
  "limpa-dia":async()=>{await marca(F.data,"","");fecha();desenha();},
  "busca-cid":async()=>{const q=($("#a-cid").value||"").trim(),res=$("#a-res");if(q.length<2)return;res.innerHTML='<span class="nota" style="margin:0">Buscando…</span>';
    try{const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=6&language=pt&name="+encodeURIComponent(q));const j=await r.json();const l=j.results||[];
      res.innerHTML=l.length?l.map(c=>'<button type="button" class="chip" data-a="escolhe-cid" data-nome="'+esc(c.name+(c.admin1?", "+c.admin1:""))+'" data-lat="'+c.latitude+'" data-lon="'+c.longitude+'">'+esc(c.name+(c.admin1?", "+c.admin1:"")+(c.country_code?" · "+c.country_code:""))+"</button>").join(""):'<span class="nota" style="margin:0">Não achei essa cidade.</span>';
    }catch(e){res.innerHTML='<span class="nota" style="margin:0">Sem internet agora. Tente de novo depois.</span>';}},
  "escolhe-cid":async b=>{await cfg("cidade",{nome:b.dataset.nome,lat:+b.dataset.lat,lon:+b.dataset.lon});fecha();desenha();tempo(true);aviso("Cidade salva.");},
  "foto-eu":()=>escolheFoto(async f=>{try{const r=await reduz(f,1400);await cfg("minhaFoto",r.blob);S.ang="minha";fecha();ir("espelho");aviso("Foto no espelho.");}catch(e){aviso("Não consegui abrir essa foto.");}}),
  "tira-eu":async()=>{delete E.cfg.minhaFoto;await apaga("cfg","minhaFoto");S.ang=null;fecha();desenha();},
  exporta:()=>exporta(),
  importa:()=>{const i=$("#arq-json");i.value="";i.click();},
  zera:async()=>{if(!confirm("Apagar todas as peças, looks e o calendário deste aparelho? Isso não tem volta."))return;for(const st of ["pecas","looks","dias","cfg"])await limpa(st);E.pecas=[];E.looks=[];E.dias={};E.cfg={};S.sel={};await pacote();ordena();fecha();desenha();aviso("Closet apagado.");}
};
function alterna(l,v){const i=l.indexOf(v);if(i>=0)l.splice(i,1);else l.push(v);}

document.addEventListener("click",ev=>{const b=ev.target.closest&&ev.target.closest("[data-a]");if(!b||b.disabled)return;const f=A[b.dataset.a];if(f)Promise.resolve(f(b,ev)).catch(e=>{console.error(e);aviso("Algo deu errado. Tente de novo.");});});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&S.folha)fecha();});
$("#arq-foto").addEventListener("change",ev=>{const f=ev.target.files&&ev.target.files[0];const fn=aoEscolher;aoEscolher=null;if(f&&fn)fn(f);});
$("#arq-json").addEventListener("change",ev=>{const f=ev.target.files&&ev.target.files[0];if(f)importa(f).catch(()=>aviso("Não consegui importar esse arquivo."));});

carrega().then(()=>{desenha();tempo(false);}).catch(e=>{console.error(e);$("#t-hoje").innerHTML='<div class="vazio"><div><b>Não consegui abrir o closet</b>Este navegador está bloqueando o armazenamento (aba anônima?). Abra em uma aba normal.</div></div>';});
if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(()=>{});
window.__provador={E:E,S:S,desenha:desenha}; // para os testes
})();
