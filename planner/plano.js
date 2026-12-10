// Planner pessoal: blocos do dia. Carregado pelo navegador (index.html) e pelo node (build-ics.js).
var DIAS_SEM=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
var PERGUNTAS=[
 'O que funcionou em 2026 e eu quero levar comigo?',
 'O que me desestabilizou este ano, e o que aprendi sobre os meus sinais?',
 'Como eu quero me sentir na maior parte dos dias de 2027?',
 'O que eu vou parar de fazer em 2027?',
 'Quais são as minhas três prioridades do ano?',
 'Quanto eu quero ganhar por mês e de onde vem cada parte?',
 'Como eu protejo sono, medicação e terapia quando a rotina apertar?'
];
function toMin(h){var p=h.split(':');return +p[0]*60+ +p[1]}
function toH(m){m=((m%1440)+1440)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}
function perguntaDe(dt){var i=Math.floor((Date.UTC(dt.getFullYear(),dt.getMonth(),dt.getDate())-Date.UTC(dt.getFullYear(),0,1))/864e5);return i%PERGUNTAS.length}

// opt: {ov:{id:{h,off}}, gen:true (títulos genéricos, para o calendário)}
function blocos(dt,opt){
  opt=opt||{};var dow=dt.getDay(),util=dow>=1&&dow<=5,qua=dow===3,antes=dt.getFullYear()<2027,L=[];
  function B(id,h,f,t,o){o=o||{};o.id=id;o.h=h;o.f=f;o.t=t;L.push(o)}

  B('acordar','07:00','07:15','Acordar no horário',{k:'ancora',al:1,p:['Levantar e beber água','Abrir a janela e pegar luz do dia'],lv:{}});
  B('medm','07:15','07:20','Medicação da manhã',{k:'ancora',al:1,pl:'medm',d:'Conforme a orientação da sua equipe. Deixe a caixa ao lado do copo de água.',lv:{}});

  if(dow!==0)B('treino','07:30','08:15','Treinar',{k:'corpo',al:1,pl:'treino',tm:45,
    p:['Roupa de treino e garrafa de água','Aquecer 5 min','Treino do dia','Alongar 5 min'],
    lv:{t:'Movimento leve, 10 min',tm:10,p:['Caminhar ou alongar por dez minutos']}});
  else B('treino','07:30','08:00','Caminhada ou alongamento',{k:'corpo',pl:'treino',op:1,tm:30,d:'Domingo é dia de recuperar. Vale só caminhar.'});

  B('arrumar','08:15','09:00','Banho, me arrumar e café',{k:'cuidado',p:['Banho','Roupa de quem vai trabalhar','Maquiagem','Arrumar o cabelo','Café da manhã sentada'],
    lv:{t:'Banho e café da manhã',p:['Banho','Comer alguma coisa']}});

  if(util){
    B('foco1','09:00','10:30','Trabalhar: foco 1',{k:'trabalho',al:1,pl:'trabalho',tm:90,
      p:['Escolher uma entrega só para este bloco','Celular no silencioso e longe','Criar o conteúdo do dia','Parar quando o timer tocar'],
      d:'A parte que pede mais cabeça vem primeiro: carrossel, roteiro ou projeto.',
      lv:{t:'Trabalhar: o mínimo do dia',tm:45,p:['Responder o que tem prazo hoje','Uma entrega pequena']}});
    B('pausa1','10:30','10:45','Pausa e lanche',{k:'cuidado',p:['Levantar da cadeira','Comer e beber água'],lv:{}});
    B('foco2','10:45','11:45','Trabalhar: foco 2',{k:'trabalho',tm:60,
      p:['Mensagens, DMs e e-mails','Agendar e confirmar atendimentos','Fechar o que ficou do foco 1']});
    if(qua){
      B('almoco','11:45','12:30','Almoço',{k:'ancora',al:1,p:['Comer sentada, sem tela'],lv:{}});
      B('terapia','12:30','14:00','Terapia às 13h',{k:'ancora',al:1,
        p:['Sair de casa às 12h30','Abrir a lista “Para a terapia”','Sessão às 13h'],d:'Toda quarta. É a âncora da semana: o resto do dia se organiza em volta dela.',lv:{}});
      B('volta','14:00','14:30','Voltar e respirar',{k:'cuidado',p:['Anotar em uma frase o que ficou da sessão','Água e um lanche'],lv:{}});
      B('atender','14:30','16:00','Atender',{k:'atender',al:1,pl:'atender',
        p:['Conferir a agenda do dia','Preparar o espaço e os materiais','Atendimentos','Anotar pagamento e próximo passo de cada pessoa'],
        d:'Quarta tem menos horário por causa da terapia. Sem cliente marcado, use para divulgar a agenda.',lv:{d:'Só os atendimentos já marcados.'}});
    }else{
      B('almoco','12:00','13:00','Almoço e descanso',{k:'ancora',al:1,p:['Comer sentada, sem tela','Dez minutos de pausa de verdade'],lv:{}});
      B('atender','14:00','16:00','Atender',{k:'atender',al:1,pl:'atender',
        p:['Conferir a agenda do dia','Preparar o espaço e os materiais','Atendimentos','Anotar pagamento e próximo passo de cada pessoa'],
        d:'Sem cliente marcado, use o bloco para divulgar a agenda e responder interessadas.',lv:{d:'Só os atendimentos já marcados.'}});
    }
    B('lanche','16:00','16:30','Lanche e pausa',{k:'cuidado',lv:{}});
    B('estudar','16:30','17:30','Estudar',{k:'estudo',al:1,pl:'estudo',tm:50,
      p:['Abrir só o material de hoje','Ler ou assistir por 25 min','Pausa de 5 min','Mais 20 min e anotar três pontos'],
      lv:{t:'Estudar: 15 minutos',tm:15,p:['Ler um trecho curto','Anotar um ponto']}});
    if(antes)B('plano','17:30','17:50',opt.gen?'Planejamento 2027: a pergunta do dia':'Planejamento 2027: a pergunta do dia',{k:'plano',tm:20,q:perguntaDe(dt),
      d:opt.gen?'':PERGUNTAS[perguntaDe(dt)],p:['Abrir a aba 2027','Responder sem editar, do jeito que vier']});
  }else if(dow===6){
    B('plano','09:30','10:15',antes?'Planejamento 2027':'Revisar o plano de 2027',{k:'plano',al:1,tm:45,
      p:antes?['Abrir a aba 2027','Preencher uma área da vida: meta e primeiro passo','Escolher o foco de um mês']
            :['Abrir a aba 2027','Olhar o foco deste mês','Ajustar o que mudou','Escolher os três passos da semana que vem'],
      d:antes?'Um pedaço por sábado. Em janeiro o plano já está pronto.':'O plano acompanha o ano: revisar toda semana é o que faz ele valer.'});
    B('estudar','10:30','11:30','Estudar',{k:'estudo',pl:'estudo',op:1,tm:50,p:['Revisar o que estudou na semana','Adiantar um tema']});
    B('almoco','12:00','13:00','Almoço e descanso',{k:'ancora',al:1,lv:{}});
    B('atender','14:00','16:00','Atender, se houver agenda',{k:'atender',pl:'atender',op:1,p:['Só atendimentos já marcados','Sem agenda: tarde livre']});
    B('livre','16:00','18:30','Tarde livre',{k:'cuidado',d:'Sair, ver alguém, fazer algo com as mãos. Descanso planejado também regula o humor.',lv:{}});
  }else{
    B('semana','10:00','10:30','Revisar a semana e montar a próxima',{k:'plano',al:1,tm:30,
      p:['Olhar a aba Humor: sono, humor e energia da semana','O que funcionou e o que pesou','Conferir a agenda de atendimentos','Separar o que levar para a terapia de quarta']});
    B('almoco','12:00','13:00','Almoço e descanso',{k:'ancora',al:1,lv:{}});
    B('livre','13:00','18:30','Dia livre',{k:'cuidado',d:'Sem trabalho e sem atendimento. É o dia que recarrega os outros seis.',lv:{}});
  }

  B('jantar','18:30','19:00','Jantar',{k:'ancora',al:1,p:['Comer sentada, sem tela'],lv:{}});
  if(dow!==0)B('post','19:00','19:30','Postar o conteúdo do dia',{k:'trabalho',pl:'trabalho',tm:30,
    p:['Abrir o que ficou pronto de manhã','Conferir texto e links','Publicar e responder os primeiros comentários','Fechar o aplicativo'],
    d:'Trinta minutos e fecha. O que não saiu hoje entra amanhã.'});
  B('livre2','19:30','21:15','Noite livre',{k:'cuidado',op:1,d:'Nada de trabalho daqui para a frente.'});
  B('fechar','21:15','21:30','Preparar amanhã',{k:'cuidado',tm:15,p:['Separar a roupa de treino','Olhar a agenda de amanhã','Deixar água e remédios da manhã à vista'],lv:{p:['Deixar água e remédios da manhã à vista']}});
  B('medn','21:30','21:35','Medicação da noite',{k:'ancora',al:1,pl:'medn',d:'Conforme a orientação da sua equipe.',lv:{}});
  B('desacelerar','21:35','22:15','Desacelerar',{k:'cuidado',p:['Telas e luzes baixas','Higiene e rotina de pele','Leitura leve ou silêncio'],lv:{}});
  B('sono','22:15','22:30','Estar dormindo',{k:'ancora',d:'Dormir e acordar no mesmo horário é o que mais segura o humor.',lv:{}});

  var ov=opt.ov||{};
  L=L.filter(function(b){var o=ov[b.id];if(!o)return true;if(o.off)return false;
    if(o.h){var dur=toMin(b.f)-toMin(b.h);b.h=o.h;b.f=toH(toMin(o.h)+dur)}return true});
  L.sort(function(a,b){return toMin(a.h)-toMin(b.h)});
  return L;
}

function ics(opt){
  opt=opt||{};var BY=['SU','MO','TU','WE','TH','FR','SA'];
  function esc(s){return s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}
  function len(s){return unescape(encodeURIComponent(s)).length}
  function fold(l){var out=[];while(len(l)>73){var n=73;while(len(l.slice(0,n))>73)n--;out.push(l.slice(0,n));l=' '+l.slice(n)}out.push(l);return out.join('\r\n')}
  var out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Meu Planner//PT','CALSCALE:GREGORIAN','X-WR-CALNAME:Meu Planner'];
  for(var d=0;d<7;d++){
    var dt=new Date(2026,11,6+d);                        // 6/12/2026 é domingo
    var ymd=''+dt.getFullYear()+('0'+(dt.getMonth()+1)).slice(-2)+('0'+dt.getDate()).slice(-2);
    blocos(dt,{ov:opt.ov,gen:true}).forEach(function(b){
      if(!b.al)return;
      var desc=(b.p||[]).map(function(x){return '• '+x}).join('\n');
      out.push('BEGIN:VEVENT','UID:planner-'+b.id+'-'+d+'@meu-planner','DTSTAMP:20261210T000000Z',
        'DTSTART:'+ymd+'T'+b.h.replace(':','')+'00','DTEND:'+ymd+'T'+b.f.replace(':','')+'00','RRULE:FREQ=WEEKLY;BYDAY='+BY[d],
        'SUMMARY:'+esc(b.t),'DESCRIPTION:'+esc(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(b.t),'TRIGGER:-PT'+(b.pre||0)+'M','END:VALARM','END:VEVENT');
    });
  }
  out.push('END:VCALENDAR');
  return out.map(fold).join('\r\n')+'\r\n';
}
if(typeof module!=='undefined')module.exports={blocos:blocos,ics:ics};
