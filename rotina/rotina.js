// Rotina da casa: blocos do dia montados a partir do planner do Notion + cardápio do Freezer da Família.
// Carregado pelo navegador (index.html) e pelo node (build-ics.js).
var FREEZER='https://freezer-da-familia.netlify.app/';

// Segunda = 0. Mesmo cardápio do app do freezer.
var COMIDA=[
 {cafe:'Ovos, queijo e mamão',tarde:'Smoothie de morango',a:'Frango ao pomodoro',ac:'Arroz e feijão para as crianças, batata-doce para os adultos, legumes na manteiga',j:'Iscas de carne à moda oriental',jc:'Arroz ou batata-doce, alface e pepino',
  v:['Pote “Frango pomodoro”','Pote “Iscas orientais”','2 saquinhos “Arroz”','Saco “Legumes”']},
 {cafe:'Tapiovo',tarde:'Bolinho de micro-ondas',a:'Carne moída com tomate e vagem',ac:'Arroz e feijão ou batata-doce, salada de folhas e tomate',j:'Crepioca recheada de frango',jc:'Feita na hora, 10 min. Salada à vontade',
  v:['Pote “Carne moída”','Saquinho “Arroz”','Pote “Frango desfiado (crepioca)”']},
 {cafe:'Mini panqueca doce',tarde:'Wrap de carne moída',a:'Escondidinho de frango',ac:'Salada de folhas, pepino e tomate',j:'Almôndegas ao pomodoro',jc:'Purê de batata com cenoura, legumes',
  v:['Pote “Molho pomodoro”','Pote “Purê”','Saco “Legumes”','Pote “Carne moída (wrap)”']},
 {cafe:'Ovos, queijo e mamão',tarde:'Smoothie de morango',a:'Strogonoff saudável de frango',ac:'Arroz e feijão ou batata-doce, legumes',j:'Carne moída com tomate e vagem',jc:'Purê de batata com cenoura, salada',
  v:['Pote “Frango pomodoro”','Saquinho “Arroz”','Saco “Legumes”','Pote “Carne moída”','Pote “Purê”','Assar 900 g de batata-doce na air fryer (adultos, quinta e sexta)']},
 {cafe:'Tapiovo',tarde:'Brigadeiro de colher',a:'Iscas de carne à moda oriental',ac:'Arroz e feijão ou batata-doce, salada',j:'Almôndegas na air fryer',jc:'Arroz ou batata-doce, salada grande',
  v:['Pote “Iscas orientais”','2 saquinhos “Arroz”']},
 {cafe:'Mini panqueca doce',tarde:'Smoothie de morango',a:'Macarrão integral à bolonhesa',ac:'Salada de folhas e tomate',j:'Frango ao pomodoro com batata-doce',jc:'Batata-doce na air fryer, salada',
  v:['Pote “Carne moída”','Pote “Frango pomodoro”']},
 {cafe:'Ovos, queijo e mamão',tarde:'Bolinho de micro-ondas',a:'Tilápia grelhada',ac:'Arroz e feijão ou batata-doce, salada',j:'Crepioca recheada de carne moída',jc:'Feita na hora. Salada à vontade',
  v:['Filé de tilápia, se estiver congelado','Carnes do preparo de domingo, se estiverem congeladas']}
];

// Missão de 15 min por zona (linhas) e dia útil (seg..sex).
var ZONAS=[
 {n:'Entrada e varanda',m:['Liberar a passagem','Calçados e objetos da entrada','Potes e rações da antessala','Limpar um trecho da varanda','Superfície onde vocês comem']},
 {n:'Cozinha',m:['Um trecho da bancada','Frente do fogão','Micro-ondas e apoios','Uma parte dos mantimentos','Uma gaveta dos utensílios']},
 {n:'Banheiro social e cômodo extra',m:['Chuveiro e box','Um ponto do cômodo extra','Pia, espelho e reposições','Outro ponto do cômodo extra','Vaso e um trecho do piso']},
 {n:'Suíte',m:['Cômoda','Cabideiro','Roupas acumuladas','Um ponto perto da cama','Voltar objetos e preparar o espaço de descanso']},
 {n:'Sala',m:['Sofá e cesto de retorno','TV e controles','Uma superfície','Brinquedos e itens sem lugar','Um trecho do piso']}
];
var DIAS_SEM=['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];

// Zonas FlyLady: semana começa no domingo; zona 1 vai do dia 1 até o primeiro sábado.
function zonaDe(dt){
  var dia=dt.getDate(),dow1=new Date(dt.getFullYear(),dt.getMonth(),1).getDay();
  var z=dow1===0?Math.floor((dia-1)/7)+1:(dia<=7-dow1?1:Math.floor((dia-(8-dow1))/7)+2);
  return Math.min(z,5);
}
function toMin(h){var p=h.split(':');return +p[0]*60+ +p[1]}
function toH(m){m=((m%1440)+1440)%1440;return ('0'+Math.floor(m/60)).slice(-2)+':'+('0'+m%60).slice(-2)}

// Lista de blocos de um dia. opt: {ov:{id:{h,off}}, med:['08:00'], gen:true (títulos sem zona, para o calendário)}
function blocos(dt,opt){
  opt=opt||{};var dow=dt.getDay(),mi=(dow+6)%7,C=COMIDA[mi],AM=COMIDA[(mi+1)%7],util=dow>=1&&dow<=5,seg=dow===1,L=[];
  function B(id,h,f,t,o){o=o||{};o.id=id;o.h=h;o.f=f;o.t=t;L.push(o)}

  var rep=!!opt.repouso;   // Black em repouso pós-cirurgia: sem passeio, só cuidados
  if(rep){
    B('acordar','07:15','07:30','Acordar e cuidar do Black',{k:'ancora',al:1,
      p:['Levantar e beber água','Abrir a casa e pegar luz do dia','Black: saída curta na guia, só para as necessidades','Black: remédio da manhã e olhar a cirurgia, como o veterinário orientou','Black de volta ao cantinho de repouso'],
      lv:{t:'Acordar no horário',p:['Levantar e beber água','Abrir a janela e pegar luz do dia','Black: saída curta na guia e remédio da manhã']}});
    B('bike','07:30','07:55','Treino e bicicleta',{k:'cuidado',al:1,xp:'cuidado',tm:25,
      p:['Roupa de treino e garrafa de água','Treino, 10 min','Bicicleta, 15 min'],
      d:'Entra no lugar do passeio com o Black enquanto ele está de repouso.',
      lv:{t:'Bicicleta leve, 10 min',tm:10,p:['Pedalar devagar por 10 minutos, ou só alongar']}});
  }else{
  B('acordar','07:15','07:40','Acordar e passear com o Black',{k:'ancora',al:1,xp:'cuidado',
    p:['Levantar e beber água','Abrir a casa e pegar luz do dia','Primeira caminhada com o Black'],
    lv:{t:'Acordar no horário',p:['Levantar e beber água','Abrir a janela e pegar luz do dia']}});
  B('bike','07:40','07:55','Bicicleta por 15 min',{k:'cuidado',xp:'cuidado',tm:15,op:1,d:'Só quando couber. Pular não desmonta o dia.'});
  }
  B('cafe','07:55','08:35','Banho, roupa e café: '+C.cafe,{k:'ancora',
    p:['Separar a roupa e tomar banho','Vestir roupa e calçado','Café da manhã em família: '+C.cafe],
    d:'Sem fome? 200 ml de leite ou iogurte com 1 dose de whey.',
    lv:{t:'Café da manhã: '+C.cafe,p:['Comer alguma coisa, nem que seja o leite com whey','Banho quando der']}});
  B('casa','08:35','08:55','Manhã da casa',{k:'casa',al:1,xp:'casa',tm:20,
    p:['Arrumar a cama','Passada rápida na pia e no vaso do banheiro social','Colocar uma carga de roupa, se houver','Água e potes dos animais'],
    d:'A casa entra aqui porque é a hora mais fresca. Quando o timer tocar, siga adiante.',
    lv:{t:'Casa em 5 minutos',tm:5,p:['Escolher um só: a pia ou o banheiro social','Água dos animais']}});

  var au=!!opt.aulas&&util;
  if(util){
    if(seg)B('bencao','08:55','09:55','Bênção semanal da casa',{k:'casa',tm:60,
      p:['Recolher os lixos','Trocar roupas de cama e berços, conforme a necessidade','Tirar o pó','Limpar marcas em espelhos e portas','Separar papéis que podem sair','Varrer ou aspirar o meio dos pisos','Pano rápido na cozinha e no banheiro social'],
      d:'Até uma hora, com timer. O que não couber pode ser dividido pelos outros dias. A missão da zona fica para quando couber.'});
    else{
      var z=zonaDe(dt),Z=ZONAS[z-1];
      B('zona','08:55','09:10',opt.gen?'Missão da zona, 15 min':'Zona '+z+': '+Z.m[dow-1].toLowerCase(),{k:'casa',tm:15,
        d:opt.gen?'':'Esta semana: '+Z.n+'. Destralhe um ponto pequeno primeiro; se sobrar tempo, limpe.'});
    }
    var rp=['Passar a roupa para secar, dobrar ou guardar','Um ponto de bagunça em 2 min: cômoda, bancada ou sala'],rt='Roupa e um ponto de bagunça';
    if(dow===5){rt='Roupa, contas e carro';rp.push('Conferir as contas e as comissões','Dar uma olhada no carro, se for o caso')}
    var COMPRAS={k:'casa',al:1,lnk:'c',p:['Abrir a lista do app do freezer','Resolver tudo numa saída só, ou pedir entrega','Guardar as compras na volta'],d:'Cedo por causa do calor.'};
    if(!au){
      // Férias: o horário que era do estudo vira uma tarefa maior da casa, ainda no fresco, e um tempo com as crianças.
      var T={2:['Roupas acumuladas: dobrar e guardar',['Juntar tudo num lugar só','Dobrar por pessoa','Guardar antes de o timer tocar']],
             3:['Geladeira, freezer e lista de compras',['Tirar o que venceu','Olhar o que falta para o preparo de domingo','Anotar a lista','Resolver uma pendência de 10 min']],
             5:['Quarto das crianças e brinquedos',['Brinquedos de volta ao cesto','Roupas que não servem mais numa sacola','Um trecho do piso']]}[dow],c0=seg?'09:55':'09:15';
      if(dow===4){B('tarefa','09:15','10:15','Compras da semana e recados',COMPRAS);c0='10:15'}
      else if(T){B('tarefa','09:15','09:55','Tarefa da manhã: '+T[0].toLowerCase(),{k:'casa',tm:40,p:T[1],d:'Uma tarefa maior por dia, enquanto está fresco. Quando o timer tocar, pare.'});c0='09:55'}
      if(dow!==4)B('criancas',c0,'10:30','Tempo com as crianças',{k:'familia',xp:'estudo',
        p:['Uma atividade só: leitura, desenho, massinha, quintal ou água','Celular longe por esse tempo'],d:'Elas estão de férias. Meia hora de atenção inteira rende uma tarde mais calma.',
        lv:{t:'Uma história ou brincadeira curta',tm:15,p:['Dez a quinze minutos de atenção inteira']}});
      B('lanche1','10:30','10:45','Lanche da manhã: iogurte com kiwi e fibras',{k:'ancora',
        d:'Adultos: iogurte, kiwi, psyllium, chia e aveia. Crianças: iogurte, fruta picada e aveia.',lv:{}});
      B('roupa','10:45','11:00',rt,{k:'casa',tm:15,p:rp});
    }else{
      // Aulas à tarde: a manhã resolve casa, comida e mochilas; almoço mais cedo; saída às 12h15.
      var r0=seg?'09:55':'09:15';
      B('roupa',r0,toH(toMin(r0)+15),rt,{k:'casa',tm:15,p:rp});
      if(dow===4)B('tarefa','09:30','10:15','Compras da semana e recados',COMPRAS);
      else if(!seg)B('pc','09:30','10:10',dow===5?'Computador: artes do fim de semana':'Computador: adiantar o carrossel',{k:'trabalho',op:1,tm:40,
        p:dow===5?['Deixar prontas as artes de sábado e domingo','Conferir cliques, pedidos e comissões']:['Separar tema, produtos e links do carrossel de hoje','Se der, já gerar a arte'],
        d:'Opcional. O que adiantar aqui encurta o bloco da noite.'});
      B('lanche1','10:15','10:30','Lanche da manhã: iogurte com kiwi e fibras',{k:'ancora',
        d:'Adultos: iogurte, kiwi, psyllium, chia e aveia. Crianças: iogurte, fruta picada e aveia.',lv:{}});
      B('mochila','10:30','10:50','Mochilas, uniforme e lanche da tarde',{k:'familia',al:1,tm:20,
        p:['Uniforme e mochila da escola','Sua bolsa: livro, caderno, carregador e água','Lanche da tarde das duas para levar','Deixar o jantar na geladeira, pronto para aquecer'],
        lv:{p:['Mochila da escola e a sua bolsa','Lanche para levar']}});
    }
  }else if(dow===6){
    B('vespera','09:00','09:40','Véspera do preparo: tempero e freezer',{k:'casa',al:1,tm:40,
      p:['Abrir espaço no freezer','Conferir potes, tampas, sacos e etiquetas','Encher as formas de gelo','Bater alho com cheiro-verde e congelar','Carnes e tilápia na geladeira'],
      d:'O passo a passo completo está no app do freezer, aba Preparo.',lnk:'p',lv:{t:'Véspera mínima',p:['Carnes e tilápia na geladeira','Conferir os potes']}});
    B('lanche1','10:00','10:15','Lanche da manhã: iogurte com kiwi e fibras',{k:'ancora',lv:{}});
    B('livre','10:15','11:30','Manhã livre em família',{k:'familia',xp:'estudo',d:'Leitura compartilhada ou brincadeira. Sem tarefa doméstica semanal hoje.',lv:{}});
  }else{
    B('preparo','08:55','11:30','Preparo da semana na cozinha',{k:'casa',al:1,
      p:['Abrir o passo a passo no app do freezer','Cozinhar, porcionar e etiquetar','Resfriar e congelar','Deixar na geladeira o que é de amanhã'],
      d:'Cerca de 3 horas, feito de manhã enquanto está fresco. Ative “manter a tela ligada” no app do freezer.',lnk:'p',
      lv:{t:'Preparo curto',p:['Fazer só uma proteína e o arroz','Usar as porções reserva nos outros dias']}});
    B('lanche1','10:00','10:15','Lanche da manhã: iogurte com kiwi e fibras',{k:'ancora',lv:{}});
  }

  if(au){
    B('almoco','11:00','12:00','Almoço: '+C.a,{k:'ancora',al:1,xp:'almoco',
      p:['11h00: aquecer os potes','11h15: mesa em família','Chá de cavalinha e castanhas depois'],d:C.ac,lv:{d:C.ac}});
    B('sair','12:00','12:15','Arrumar-se e sair de casa',{k:'ancora',al:1,p:['Escovar os dentes, uniforme e calçado','Conferir mochila, bolsa, lanche e chaves','Sair às 12h15'],
      d:'Carona do seu marido: trinta minutos até a faculdade; depois ele segue para a escola, que abre às 13h.',lv:{}});
    B('estudo','12:45','13:50','Leitura e estudo na faculdade',{k:'cuidado',al:1,xp:'estudo',tm:60,
      p:['Escolher um lugar fixo: biblioteca ou sala vazia','Ler a matéria da aula de hoje','Últimos dez minutos: anotar dúvidas e ir para a sala'],
      d:'Pouco mais de uma hora livre antes da aula das 14h. Estudar aqui tira o estudo da noite.',
      lv:{t:'Leitura leve na faculdade',tm:30,p:['Ler um trecho da matéria de hoje','Descansar o resto do tempo']}});
    B('aula','14:00','17:00','Aula na faculdade',{k:'trabalho',d:'Lanche da tarde no intervalo: o que veio de casa.',lv:{}});
    B('volta','17:00',opt.chegada||'17:45','Volta para casa',{k:'familia',p:['Enquanto espera a carona: guardar o material','Anotar em uma linha o que ler amanhã','No carro: desligar da faculdade'],d:'A escola e a faculdade terminam às 17h. Ele busca a pequena primeiro e passa na faculdade em seguida.',lv:{}});
  }else{
  B('almoco','11:30','12:30','Almoço: '+C.a,{k:'ancora',al:1,xp:'almoco',
    p:['11h30: aquecer os potes','11h45: mesa em família','Chá de cavalinha e castanhas depois','Conferir se o jantar já está na geladeira'],d:C.ac,lv:{d:C.ac+'. Em dia leve vale a porção reserva.'}});
  B('pc','13:00','13:45',dow===5?'Computador: artes do fim de semana':'Computador, se couber',{k:'trabalho',op:1,tm:45,
    p:dow===5?['Deixar prontas as artes de sábado e domingo','Conferir cliques, pedidos e comissões']
      :(dow===2||dow===4)?['Separar tema, produtos e links do carrossel de hoje','Avançar um cartão de projeto por 15 a 20 min']
      :['Separar tema, produtos e links do carrossel de hoje'],
    d:'Opcional. Adiantar aqui deixa o bloco das 19h mais curto.'});
  B('descanso','13:45','15:30','Descanso e tarde em família',{k:'cuidado',xp:'cuidado',
    d:'Hora mais quente do dia: nada de limpeza. Descansar de propósito conta como cuidado.',lv:{}});
  B('lanche2','15:30','15:50','Lanche da tarde: '+C.tarde,{k:'ancora',al:1,lv:{}});
  B('extra','16:15','16:30','Um extra de 15 min',{k:'cuidado',op:1,en:1,tm:15,p:['Escolher um só: organizar a cômoda, separar um briefing ou adiantar uma porção','Parar quando o timer tocar'],d:'Só em dia com energia. Um extra, não três.'});
  if(rep)B('passeio','16:45','17:00','Cuidados da tarde do Black',{k:'cuidado',al:1,
    p:['Saída curta na guia, só para as necessidades','Remédio da tarde, se houver','Olhar a cirurgia: inchaço, secreção ou lambedura','Deixar toalhas e roupas das crianças à mão'],
    d:'Repouso é o tratamento: sem correr, pular ou subir em móveis. Qualquer mudança na cirurgia, avise o veterinário.',lv:{}});
  else B('passeio','16:45','17:00','Passeio da tarde com o Black',{k:'cuidado',al:1,xp:'cuidado',
    p:['Antes de sair: deixar toalhas e roupas das crianças à mão','Caminhada curta antes do pôr do sol'],lv:{}});
  }
  // Noite: com aula, tudo parte da hora em que você chega em casa.
  var A=au?toMin(opt.chegada||'17:45'):0,tarde=au&&A>17*60;
  var jh=tarde?A+10:17*60+10,bh=tarde?jh+45:18*60,ch=bh+30,kh=tarde?ch+30:19*60,kd=tarde?45:60,fh=kh+kd;
  B('jantar',toH(jh),toH(jh+45),'Jantar: '+C.j,{k:'ancora',al:1,xp:'jantar',p:(dow===3?['Ligar a air fryer com 900 g de batata-doce (adultos, quinta e sexta)']:[]).concat(['Aquecer ou finalizar','Mesa em família']),d:C.jc,lv:{d:C.jc}});
  B('banho',toH(bh),toH(bh+30),'Banho das crianças',{k:'ancora',al:1,xp:'banho',
    p:['Toalhas, roupas e itens à mão','Banho','Pijama'],lv:{}});
  B('dormir-c',toH(ch),toH(ch+30),'Crianças na cama',{k:'familia',p:['Higiene','Uma história ou conversa breve','Luz baixa'],lv:{}});
  var fds=dow===0||dow===6,VA=AM.v.filter(function(x){return !/^Assar/.test(x)});
  B('carrossel',toH(kh),toH(fh),fds?'Postar o carrossel':'Criar e postar o carrossel',{k:'trabalho',al:1,tm:fds?20:kd-10,
    p:fds?['Abrir a arte que ficou pronta na sexta','Conferir os links','Publicar pelo celular','Ativar a DM do post e testar a palavra-chave']
      :['Abrir o calendário editorial e escolher o tema','Passar produtos e pauta ao Claude e gerar o carrossel','Revisar capa, ordem, texto, links e cupons','Publicar pelo celular','Ativar a DM do post e testar a palavra-chave','Marcar como publicado'].concat(dow===5?['Conferir cliques e comissões da semana']:[]),
    d:'Às '+toH(fh).replace(':','h')+' o computador fecha, mesmo que falte algo. O que faltar entra amanhã.',
    lv:{t:'Postar um carrossel de reserva',tm:20,p:['Pegar um carrossel de reserva já revisado','Conferir os links e publicar','Testar a DM'],d:'Se não couber hoje, fica para amanhã.'}});
  B('fechar',toH(fh),toH(fh+20),'Fechar a casa e preparar amanhã',{k:'casa',al:1,tm:20,
    p:['Freezer para a geladeira: '+VA.join(', ')].concat((rep?['Black: última saída na guia e remédio da noite, se houver']:[]).concat(['Lavar a pia e deixá-la livre','Guardar o que saiu do lugar por 2 min',
      opt.aulas&&(dow<5)?'Separar roupas, uniforme e material de amanhã':'Separar as roupas de amanhã'])),
    d:'Amanhã: almoço '+AM.a+'; jantar '+AM.j+'. Depois deste bloco as tarefas do dia acabam.',
    lv:{t:'Freezer para a geladeira',tm:5,p:['Freezer para a geladeira: '+VA.join(', '),'Pia encaminhada'].concat(rep?['Black: última saída na guia e remédio da noite']:[])}});
  B('desacelerar','21:30','22:15','Desacelerar',{k:'ancora',al:1,
    p:['Telas e luzes baixas','Sua rotina pessoal','Probiótico','Medicação no horário orientado pela sua equipe'],lv:{}});
  B('sono','22:15','22:30','Estar dormindo',{k:'ancora',d:'Nove horas até as 07h15. O sono é a âncora mais importante da rotina.',lv:{}});

  (opt.med||[]).forEach(function(h,i){if(/^\d\d:\d\d$/.test(h))B('med'+i,h,toH(toMin(h)+5),'Medicação',{k:'ancora',al:1,med:1,d:'Conforme a orientação da sua equipe.',lv:{}})});

  var ES={acordar:1,almoco:1,jantar:1,banho:1,carrossel:1,fechar:1,desacelerar:1};L.forEach(function(b){if(ES[b.id]||b.med)b.es=1});
  var ov=opt.ov||{};
  L=L.filter(function(b){var o=ov[b.id];if(!o)return true;if(o.off)return false;
    if(o.h){var dur=toMin(b.f)-toMin(b.h);b.h=o.h;b.f=toH(toMin(o.h)+dur)}return true});
  L.sort(function(a,b){return toMin(a.h)-toMin(b.h)});
  return L;
}

// Calendário com um lembrete semanal por bloco importante.
function ics(opt){
  opt=opt||{};var o={ov:opt.ov,med:opt.med,gen:true,aulas:opt.aulas,chegada:opt.chegada,repouso:opt.repouso},BY=['SU','MO','TU','WE','TH','FR','SA'];
  function esc(s){return s.replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\n/g,'\\n')}
  function len(s){return unescape(encodeURIComponent(s)).length}
  function fold(l){var out=[];while(len(l)>73){var n=73;while(len(l.slice(0,n))>73)n--;out.push(l.slice(0,n));l=' '+l.slice(n)}out.push(l);return out.join('\r\n')}
  var out=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Ritmo da Casa//PT','CALSCALE:GREGORIAN','X-WR-CALNAME:Ritmo da Casa'];
  for(var d=0;d<7;d++){
    var dt=new Date(2026,10,29+d);                       // 29/11/2026 é domingo
    var ymd=''+dt.getFullYear()+('0'+(dt.getMonth()+1)).slice(-2)+('0'+dt.getDate()).slice(-2);
    blocos(dt,o).forEach(function(b){
      if(!(opt.todos?b.al:b.es))return;
      var desc=(b.p||[]).map(function(x){return '• '+x}).join('\n')+(b.d?(b.p?'\n\n':'')+b.d:'');
      out.push('BEGIN:VEVENT','UID:ritmo-'+b.id+'-'+d+'@ritmo-da-casa','DTSTAMP:20261202T000000Z',
        'DTSTART:'+ymd+'T'+b.h.replace(':','')+'00','DTEND:'+ymd+'T'+b.f.replace(':','')+'00','RRULE:FREQ=WEEKLY;BYDAY='+BY[d],
        'SUMMARY:'+esc(b.t),'DESCRIPTION:'+esc(desc),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(b.t),'TRIGGER:PT0M','END:VALARM','END:VEVENT');
    });
  }
  out.push('END:VCALENDAR');
  return out.map(fold).join('\r\n')+'\r\n';
}
if(typeof module!=='undefined')module.exports={blocos:blocos,ics:ics,zonaDe:zonaDe};
