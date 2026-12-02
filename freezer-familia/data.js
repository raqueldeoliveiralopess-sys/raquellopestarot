/* Dados do Freezer da Família — usados pela página e pelo gerador de alertas (build-ics.js) */
var PESSOAS=[
 {n:'Lucas',tag:'adulto',ad:1,bd:140,prot:150,carb:110,fei:100,obs:'Mesmo prato da Raquel, porção maior, com batata-doce no lugar do arroz e sem feijão. É estimativa minha, não prescrição.'},
 {n:'Raquel',tag:'plano da nutri',ad:1,bd:100,prot:110,carb:80,fei:80,obs:'Quantidades do “Meu cardápio” dela, com batata-doce no lugar do arroz e sem feijão.'},
 {n:'Sigrid',tag:'7 anos',prot:70,carb:80,fei:60,obs:'Mesma comida e mesmo tempero. O apetite dela decide repetir ou parar.'},
 {n:'Francisco',tag:'2 anos · BLW',prot:40,carb:50,fei:40,obs:'Mesma comida e mesmo tempero, em tiras ou pedaços pequenos.'},
 {n:'José',tag:'1 ano · BLW',prot:30,carb:40,fei:30,obs:'Mesma comida e mesmo tempero, em palitos macios.'}
];

/* Cafés da manhã (as opções do plano da Raquel, distribuídas na semana) */
var CAFES={
 ovos:{t:'Ovos, queijo e mamão',
  q:[['Raquel','2 ovos · 1 fatia de queijo (cottage, ricota ou muçarela) · 150 g de mamão com canela · café preto'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid','1 a 2 ovos · 1 fatia de queijo · mamão'],
     ['Francisco e José','1 ovo mexido cada · queijo em tiras · mamão em pedaços']],
  p:'Uma frigideira só: 7 ovos mexidos em fogo baixo. Mamão cortado e canela por cima.'},
 tapiovo:{t:'Tapiovo',
  q:[['Raquel','30 g de tapioca · 2 ovos · 2 fatias de muçarela · cebolinha (opcional) · café preto'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid','20 g de tapioca · 1 ovo · 1 fatia de muçarela'],
     ['Francisco e José','Meio tapiovo cada, cortado em tiras']],
  p:'Misture os ovos com a tapioca (e a cebolinha). Frigideira antiaderente, fogo baixo, tampada. Quando firmar, vire, recheie com o queijo e dobre ao meio.'},
 panqueca:{t:'Mini panqueca doce',
  q:[['Raquel','1 ovo · 15 g de whey · 20 g de tapioca · 50 g de banana · 15 g de pasta de amendoim sabor chocolate por cima · café preto'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid, Francisco e José','1 ovo · 20 g de tapioca · 50 g de banana, sem whey · um fio de pasta de amendoim']],
  p:'Quebre o ovo, junte tapioca, whey e banana, misture bem. Frigideira antiaderente, fogo baixo, tampada. Quando virar uma massinha, pasta de amendoim por cima. A banana pode ir na massa, por cima ou dividida.'}
};
var CAFE_RESERVA='Zero fome? 200 ml de leite desnatado (ou iogurte zero, ou água) + 1 dose de whey.';

var LANCHE_MANHA={t:'Iogurte com kiwi e fibras',
 q:[['Raquel','170 ml de iogurte Batavo Pense Zero ou natural desnatado · 1 kiwi · 5 g de psyllium · 15 g de chia · 15 g de aveia em flocos finos'],
    ['Lucas','O mesmo da Raquel'],
    ['Sigrid, Francisco e José','Iogurte natural · fruta picada · 1 colher de aveia. Sem psyllium']],
 p:'Iogurte no pote, kiwi fatiado, psyllium, chia e aveia por cima. Para a Raquel esta é a refeição que não pode faltar.'};

var POS_ALMOCO={t:'Chá de cavalinha e castanhas',
 q:[['Raquel','1 xícara de chá de cavalinha · 15 g de castanhas'],['Lucas','Castanhas, se quiser']],p:''};

var TARDES={
 smoothie:{t:'Smoothie de morango',fz:'Kit smoothie (adultos + crianças)',
  q:[['Raquel','200 ml de leite desnatado · 30 g de whey · morangos congelados · 15 g de chia'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid, Francisco e José','Leite · morango · banana, sem whey']],
  p:'Direto do freezer para o liquidificador. Bata primeiro o saco dos adultos com leite e whey; depois o das crianças com leite.'},
 bolinho:{t:'Bolinho de micro-ondas',
  q:[['Raquel','15 g de aveia · 20 g de cacau 100% · 50 ml de leite desnatado · 1 colher (café) de fermento. Calda: 1 dose de whey + leite até virar caldinha'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid, Francisco e José','O mesmo bolinho, com banana amassada por cima no lugar da calda de whey']],
  p:'Misture aveia, cacau, leite e fermento numa caneca até ficar homogêneo. Micro-ondas ≈1min30 em potência alta. Cubra com a calda.'},
 wrap:{t:'Wrap de carne moída',fz:'Pote 370 ml “Carne moída (wrap)”',
  q:[['Raquel','1 Rap10 integral (ou 2 fatias de pão integral) · 20 g de queijo cottage · 70 g de carne moída · alface e tomate'],
     ['Lucas','O mesmo, com 100 g de carne'],
     ['Sigrid','1 wrap com 50 g de carne'],
     ['Francisco e José','Meio wrap cada, cortado em rolinhos']],
  p:'Aqueça a carne moída, espalhe o cottage no wrap, recheie e enrole.'},
 brigadeiro:{t:'Brigadeiro de pudim',
  q:[['Raquel','200 ml de leite semidesnatado · 30 g de whey sabor chocolate · 1 caixinha de pudim diet de chocolate (Dr. Oetker ou Lowçúcar)'],
     ['Lucas','O mesmo da Raquel'],
     ['Sigrid, Francisco e José','Banana com pasta de amendoim ou iogurte com fruta']],
  p:'Prepare o pudim com o leite conforme a caixinha, misture o whey e leve à geladeira.'}
};

var NOITE={t:'Probiótico',q:[['Raquel','1 dose antes de dormir (opção: Simfort Plus)']],p:''};

/* Dias: v = o que passar do freezer para a geladeira NA NOITE ANTERIOR */
var DIAS=[
 {d:'Segunda',c:'seg',cafe:'ovos',tarde:'smoothie',
  v:['Pote “Frango pomodoro”','Pote “Iscas orientais”','2 saquinhos “Arroz”','Saco “Legumes”'],
  a:{t:'Frango ao pomodoro',ac:'Arroz e feijão (crianças) · batata-doce (adultos) · legumes branqueados na manteiga',
     fin:'Micro-ondas 5–7 min cada pote (10–12 se ainda congelado). Legumes: frigideira tampada 5 min com 1 colher (chá) de manteiga, azeite e sal.'},
  j:{t:'Iscas de carne à moda oriental',ac:'Arroz (crianças) · batata-doce (adultos) · alface e pepino',
     fin:'Micro-ondas 5–7 min, ou panela com 2 colheres de água. Para Francisco e José, pique as tiras de carne em pedaços pequenos.'}},
 {d:'Terça',c:'ter',cafe:'tapiovo',tarde:'bolinho',
  v:['Pote “Carne moída”','Saquinho “Arroz”','Pote “Frango desfiado (crepioca)”'],
  a:{t:'Carne moída com tomate e vagem',ac:'Arroz e feijão (crianças) · batata-doce (adultos) · salada de folhas e tomate',
     fin:'Micro-ondas 5–7 min ou panela com um pouco de água.'},
  j:{t:'Crepioca recheada de frango',ac:'Salada à vontade',
     fin:'Feita na hora, 10 min. Por adulto: 2 ovos + 20 g de tapioca + 1 pitada de sal, batidos com garfo. Frigideira antiaderente, fogo baixo, tampada. Vire e recheie com 80 g de frango desfiado + 1 fatia de muçarela. Crianças: 1 ovo + 10 g de tapioca, em tiras.'}},
 {d:'Quarta',c:'qua',cafe:'panqueca',tarde:'wrap',
  v:['Pote “Molho pomodoro”','Pote “Purê”','Saco “Legumes”','Pote “Carne moída (wrap)”'],
  a:{t:'Escondidinho de frango',ac:'Salada de folhas, pepino e tomate',
     fin:'Sai do freezer na hora, sem descongelar: forno 200 °C por 35–40 min (ligue o forno só depois de colocar a travessa) ou air fryer 180 °C por 20–30 min, até gratinar. Sem tampa. Sem feijão hoje: o purê já é o carboidrato.'},
  j:{t:'Almôndegas ao pomodoro',ac:'Purê de batata com cenoura · legumes branqueados',
     fin:'Almôndegas cruas direto do freezer (saco 1): air fryer 180 °C por 25 min. Aqueça o molho e junte. Purê: micro-ondas 5–7 min, mexendo na metade.'}},
 {d:'Quinta',c:'qui',cafe:'ovos',tarde:'smoothie',
  v:['Pote “Frango pomodoro”','Saquinho “Arroz”','Saco “Legumes”','Pote “Carne moída”','Pote “Purê”','Extra: assar 900 g de batata-doce na air fryer (adultos, quinta e sexta)'],
  a:{t:'Strogonoff saudável de frango',ac:'Arroz e feijão (crianças) · batata-doce (adultos) · legumes branqueados',
     fin:'Aqueça o frango ao pomodoro e misture 3 colheres (sopa) de creme de ricota light: vira strogonoff sem fazer outra receita.'},
  j:{t:'Carne moída com tomate e vagem',ac:'Purê de batata com cenoura · salada',
     fin:'Micro-ondas 5–7 min cada pote.'}},
 {d:'Sexta',c:'sex',cafe:'tapiovo',tarde:'brigadeiro',
  v:['Pote “Iscas orientais”','2 saquinhos “Arroz”'],
  a:{t:'Iscas de carne à moda oriental',ac:'Arroz e feijão (crianças) · batata-doce (adultos) · salada',
     fin:'Micro-ondas 5–7 min ou panela.'},
  j:{t:'Almôndegas na air fryer',ac:'Arroz (crianças) · batata-doce (adultos) · salada grande',
     fin:'Almôndegas direto do freezer (saco 2): air fryer 180 °C por 25 min.'}},
 {d:'Sábado',c:'sab',cafe:'panqueca',tarde:'smoothie',
  v:['Pote “Carne moída”','Pote “Frango pomodoro”'],
  a:{t:'Macarrão integral à bolonhesa',ac:'Salada de folhas e tomate',
     fin:'Cozinhe 150 g de macarrão integral (rende ≈360 g). Aqueça a carne moída com tomate e vagem e misture: é a bolonhesa pronta.'},
  j:{t:'Frango ao pomodoro com batata-doce',ac:'Batata-doce na air fryer · salada',
     fin:'500 g de batata-doce em cubos com azeite e sal: air fryer 200 °C por 20 min, mexendo na metade. Frango: micro-ondas 5–7 min.'}},
 {d:'Domingo',c:'dom',cafe:'ovos',tarde:'bolinho',
  v:['Filé de tilápia (se estiver congelado)','Tempero verde e o resto da véspera: aba Preparo'],
  a:{t:'Tilápia grelhada',ac:'Arroz e feijão (crianças) · batata-doce (adultos) · salada',
     fin:'Dia de preparo. O arroz das crianças sai da panela direto para a mesa; o feijão é o enlatado, aquecido. Tilápia (600 g) temperada com sal, limão e pimenta: frigideira antiaderente com um fio de azeite, 3–4 min de cada lado. Confira espinhas antes de servir aos pequenos.'},
  j:{t:'Crepioca recheada de carne moída',ac:'Salada à vontade',
     fin:'Mesma crepioca de terça, com a carne moída separada no preparo de hoje (270 g, na geladeira) + 1 fatia de muçarela.'}}
];

var COMPRAS=[
 {s:'Açougue e peixaria',i:[
  ['Filé de frango em tiras','2,8 kg','Pomodoro ×3, escondidinho, crepioca'],
  ['Patinho moído','2,5 kg','1,5 kg carne moída com tomate + 1 kg almôndegas'],
  ['Alcatra ou coxão mole em tiras','1,2 kg','Iscas orientais ×2'],
  ['Filé de tilápia','600 g','Almoço de domingo']]},
 {s:'Hortifruti',i:[
  ['Batata inglesa','1,2 kg','Purê'],
  ['Batata-doce','2,6 kg','Adultos no lugar do arroz (1,2 kg no domingo + 900 g na quarta) e jantar de sábado (500 g)'],
  ['Cenoura','1,4 kg (≈9 un.)','Purê, iscas, branqueamento'],
  ['Brócolis ninja','3 un.','2 para branquear, 1 nas iscas'],
  ['Vagem','800 g','300 g na carne moída, 500 g para branquear'],
  ['Cebola','8 un.','Frango 2, iscas 2, almôndegas 2, carne moída 2'],
  ['Alho descascado','500 g','Tabletes de tempero verde (rende ≈20)'],
  ['Cheiro-verde','2 maços','Tabletes, carne moída, almôndegas, tapiovo'],
  ['Tomate','7 un.','Saladas e wrap'],
  ['Alface crespa','4 pés','Saladas (não congela)'],
  ['Pepino','4 un.','Saladas (não congela)'],
  ['Limão','2 un.','Tilápia'],
  ['Kiwi','14 un.','Lanche da manhã de Raquel e Lucas'],
  ['Frutas da estação','2 kg','Lanche da manhã das crianças'],
  ['Morango','1,2 kg','6 sacos de smoothie (3 dias)'],
  ['Mamão','2 un.','Café da manhã de segunda, quinta e domingo'],
  ['Banana','2 dúzias','Panqueca, smoothie das crianças, lanches']]},
 {s:'Mercearia',i:[
  ['Arroz branco','1 kg','Usa 500 g → ≈1,3 kg cozido, 7 refeições das crianças'],
  ['Feijão pronto enlatado','3 latas','5 almoços das crianças (≈130 g por almoço). Lata aberta: pote fechado na geladeira, até 3 dias'],
  ['Macarrão integral','500 g','Usa 150 g no sábado'],
  ['Tomate pelado','5 latas','Frango 2, carne moída 2, molho das almôndegas 1'],
  ['Azeite de oliva extravirgem','500 ml',''],
  ['Shoyu light','150 ml','Iscas (usa 120 ml)'],
  ['Óleo de gergelim','1 frasco pequeno','Iscas'],
  ['Amido de milho','1 caixinha','Iscas'],
  ['Gergelim','1 potinho','Iscas'],
  ['Farelo de aveia','1 pacote','Almôndegas'],
  ['Tapioca (goma)','1 kg','Tapiovo ×2, panqueca ×2, crepioca ×2'],
  ['Rap10 integral','1 pacote','Wrap de quarta'],
  ['Aveia em flocos finos','500 g','Lanche da manhã e bolinho'],
  ['Chia em grãos','300 g','Lanche da manhã e smoothies'],
  ['Psyllium','1 pote','Lanche da manhã (5 g por adulto por dia)'],
  ['Castanhas','150 g','Pós-almoço da Raquel (15 g/dia)'],
  ['Chá de cavalinha','1 caixa','Pós-almoço da Raquel'],
  ['Cacau em pó 100%','1 pote','Bolinho de micro-ondas'],
  ['Fermento químico em pó','1 pote','Bolinho de micro-ondas'],
  ['Pasta de amendoim sabor chocolate','1 pote','Mini panqueca'],
  ['Pudim diet de chocolate','2 caixinhas','Brigadeiro de pudim de sexta'],
  ['Whey protein (um de chocolate)','conferir o pote','Usa ≈450 g na semana para dois adultos'],
  ['Café','conferir','']]},
 {s:'Temperos',i:[
  ['Sal','1 kg',''],['Pimenta-do-reino','1 pacotinho',''],['Alho em pó','1 pote','Carne moída'],
  ['Cebola em pó (sem aditivos)','1 pote','Almôndegas'],['Chimichurri','1 pote','Carne moída'],['Canela em pó','1 pote','Mamão']]},
 {s:'Laticínios e ovos',i:[
  ['Ovos','66 un. (2 bandejas + ½ dúzia)','Cafés ≈45, crepiocas ≈16, almôndegas 2'],
  ['Muçarela fatiada','900 g (≈45 fatias)','Cafés ≈29, crepiocas 10, escondidinho 6'],
  ['Queijo cottage','1 pote','Wrap'],
  ['Creme de leite','1 caixinha 200 g','Purê (usa 150 g)'],
  ['Creme de ricota light','1 pote','Strogonoff de quinta'],
  ['Manteiga','1 pote 200 g','Purê e legumes'],
  ['Iogurte natural desnatado 170 ml','14 un.','Lanche da manhã de Raquel e Lucas'],
  ['Iogurte natural','2 kg','Lanche da manhã das crianças'],
  ['Leite desnatado','3 L','Smoothies, bolinho, panqueca'],
  ['Leite das crianças','3 L','Smoothies e café da manhã'],
  ['Leite semidesnatado','1 L','Brigadeiro de pudim'],
  ['Probiótico','conferir','Raquel, antes de dormir']]},
 {s:'Embalagens e limpeza',i:[
  ['Potes herméticos 640 ml','10 un.','Vidro de preferência. Veja a aba Itens'],
  ['Potes herméticos 370 ml','3 un.',''],
  ['Sacos zip 26×27 cm para freezer','20 un.',''],
  ['Saco plástico 30×40 cm','1 un.','Placa de tempero verde'],
  ['Embalagem de alumínio ≈2 L com tampa','1 un.','Escondidinho (ou use travessa de vidro)'],
  ['Filme plástico','1 rolo',''],
  ['Etiquetas + caneta marcadora','1 kit',''],
  ['Hipoclorito para vegetais','1 frasco',''],
  ['Gelo','4 formas cheias','Choque térmico do branqueamento']]}
];

var VESPERA=[
 ['Abrir espaço no freezer e deixar uma prateleira livre','Uma assadeira ou tampa plana precisa caber para congelar as almôndegas uma a uma.'],
 ['Conferir potes, tampas, sacos zip e etiquetas','Contagem completa na aba Itens.'],
 ['Encher 4 formas de gelo',''],
 ['Higienizar o cheiro-verde','15 min em água com hipoclorito, enxaguar e secar muito bem.'],
 ['Bater 500 g de alho + 1 maço de cheiro-verde no processador','Pasta grossa. Pode precisar bater em duas levas.'],
 ['Separar 7 colheres (sopa) da pasta num potinho na geladeira','1 colher = 1 tablete. São as que você usa amanhã.'],
 ['Espalhar o resto no saco 30×40, marcar com régua e levar ao freezer','No mínimo 12 h. Amanhã é só quebrar e guardar em saco zip.'],
 ['Carnes e tilápia na geladeira','Se estiverem congeladas, descongele na geladeira, nunca na bancada.'],
 ['Preencher as etiquetas','Nome, data e validade (3 meses).']
];

var DIAD=[
 {h:'0:00',t:'Arrancada',s:[
  ['Lavar as mãos, limpar a bancada, pôr uma tigela de descarte na pia',''],
  ['Vegetais de molho no hipoclorito por 15 min','Brócolis, vagem, cenouras do branqueamento, alface.'],
  ['Chaleira no fogo e panela grande com água para ferver','']]},
 {h:'0:05',t:'Três bocas acesas',s:[
  ['Panela grande: 1,2 kg de batata + 300 g de cenoura, descascadas','Cenoura sai aos 15 min; batata aos 25–30.'],
  ['Pressão: frango ao pomodoro','Picar 2 cebolas, refogar com 1 colher da pasta, selar 2,8 kg de frango em tiras por 5 min, 2 latas de tomate pelado, 2 colheres (sopa) de sal, pimenta. 10 min após pegar pressão.'],
  ['Panela média: arroz branco das crianças','500 g de arroz + 1 colher da pasta no azeite, 1 L de água fervente, 1 colher (chá) de sal. ≈15 min, fogo baixo, semi-tampado.'],
  ['Forno: batata-doce dos adultos','1,2 kg em cubos de 2 cm, azeite, sal e páprica numa assadeira. 200 °C por 30–35 min, mexendo na metade. Esfriar e guardar em pote na geladeira: é a de domingo, segunda e terça. Não congele.']]},
 {h:'0:15',t:'Enquanto cozinham: cortes e almôndegas',s:[
  ['Picar as cebolas','4 em cubinhos (almôndegas 2, carne moída 2) e 2 em pétalas (iscas).'],
  ['Cortar cenouras','2 em meia-lua fina (iscas), 4 em fatias de 1 cm (branquear).'],
  ['Brócolis em floretes, vagem sem pontas','300 g da vagem em cubinhos para a carne moída.'],
  ['Massa das almôndegas','1 kg de patinho, 2 ovos, 2 cebolas em cubinhos, 2 colheres (sopa) de cebola em pó, 6 colheres (sopa) de farelo de aveia, 8 colheres (sopa) de cheiro-verde, 2 colheres (chá) de sal, pimenta.'],
  ['Modelar ≈28 almôndegas e levar ao freezer na assadeira, sem tampa','6 h ou até firmar. Depois, 2 sacos zip com 14 cada.']]},
 {h:'0:45',t:'Purê, carne moída e arroz',s:[
  ['Arroz pronto: separar o do almoço e espalhar o resto em travessa rasa',''],
  ['Purê: na panela vazia, refogar 2 colheres da pasta na manteiga, amassar batata e cenoura, juntar 150 g de creme de leite e 1 colher (chá) de sal',''],
  ['Frigideira grande: carne moída','Refogar 2 cebolas + 1 colher da pasta, dourar bem 1,5 kg de patinho (em duas levas, se precisar), 2 latas de tomate pelado, 200 ml de água, vagem em cubinhos, 1 colher (sopa) rasa de sal, alho em pó, chimichurri, pimenta. 10 min. Cheiro-verde no fim.']]},
 {h:'1:15',t:'Frango: multiplica',s:[
  ['Abrir a pressão, juntar cebolinha e porcionar 3 potes de 640 ml de frango em tiras (≈500 g cada)',''],
  ['Desfiar o resto com o fuê na própria panela','260 g vão para o pote da crepioca (370 ml); ≈400 g para o escondidinho.'],
  ['Montar o escondidinho na travessa','Purê (≈400 g) → frango desfiado (≈400 g) → purê (≈400 g) → 6 fatias de muçarela.'],
  ['Molho rápido das almôndegas','1 lata de tomate pelado + 1 colher da pasta refogada + ½ lata de água + sal, 8 min. Pote de 370 ml.']]},
 {h:'1:50',t:'Iscas orientais',s:[
  ['Dissolver 120 ml de shoyu + 80 ml de água + 1 colher (sopa) rasa de amido',''],
  ['Selar 1,2 kg de carne em levas, fogo alto, sem amontoar. Reservar',''],
  ['Na mesma frigideira: 1 colher (sopa) rasa de óleo de gergelim, cebola em pétalas, 1 colher da pasta, 1 brócolis, 2 cenouras','Metade do molho, tampar 3–4 min.'],
  ['Voltar a carne, resto do molho, 2 min. Gergelim por cima','Divide em 2 potes de 640 ml.']]},
 {h:'2:20',t:'Branqueamento',s:[
  ['Panela grande com água fervendo + bacia de água com gelo ao lado',''],
  ['Cenoura: 5 min na água, 5 min no gelo',''],
  ['Vagem: 3 min na água, 3 min no gelo',''],
  ['Brócolis: 3 min na água, 3 min no gelo',''],
  ['Secar tudo muito bem com pano limpo','Água sobrando vira cristal de gelo. Para Francisco e José, na hora de aquecer deixe a porção deles uns minutos a mais na frigideira tampada, até amassar fácil.']]},
 {h:'2:40',t:'Porcionar, resfriar e congelar',s:[
  ['Arroz: 6 saquinhos de ≈170 g (porção das três crianças), achatados, sem ar',''],
  ['Purê: 2 potes de 640 ml (≈360 g)',''],
  ['Carne moída: 3 potes de 640 ml (≈400 g) + 1 pote de 370 ml (270 g, wrap)','Os 270 g da crepioca de hoje à noite ficam na geladeira.'],
  ['Legumes: 3 sacos zip',''],
  ['Tudo sem tampa na geladeira por ≈1 h','Nunca tampe nem congele quente.'],
  ['Tampar, etiquetar e levar ao freezer com espaço entre os potes','O que é de segunda pode ficar direto na geladeira.'],
  ['Quebrar a placa de tempero verde em tabletes → saco zip',''],
  ['Almôndegas firmes → 2 sacos de 14','']]},
 {h:'+20 min',t:'Kits de smoothie',s:[
  ['3 sacos “adultos”','Em cada: 200 g de morango + 2 colheres (sopa) de chia (30 g).'],
  ['3 sacos “crianças”','Em cada: 200 g de morango + 1 banana em rodelas.'],
  ['Banana madura que sobrou: em cubos, no freezer','']]}
];

var RECEITAS=[
 {n:'Tablete de tempero verde',f:'Semana Resolvida',r:'≈20 tabletes',ing:['500 g de alho descascado','1 maço pequeno de cheiro-verde'],
  p:'Bata até virar pasta grossa. Espalhe num saco 30×40, marque quadrados com régua, congele 12 h, quebre e guarde em saco zip. Vai do freezer direto para a panela.'},
 {n:'Arroz das crianças',f:'Livro, p. 43',r:'≈1,3 kg',ing:['500 g de arroz branco','1 L de água fervente','2 colheres (sopa) de azeite','1 colher da pasta de alho','1 colher (chá) de sal'],
  p:'Refogue a pasta no azeite, junte o arroz por 2 min, água fervente, fogo baixo semi-tampado, ≈15 min.'},
 {n:'Batata-doce assada dos adultos',f:'Carboidrato do plano da Raquel',r:'≈950 g por fornada',ing:['1,2 kg de batata-doce em cubos de 2 cm (domingo) · 900 g (quarta à noite)','2 colheres (sopa) de azeite','Sal e páprica'],
  p:'Forno 200 °C por 30–35 min ou air fryer 200 °C por 20 min, mexendo na metade. Fica na geladeira por até 3 dias; por isso são duas fornadas na semana. Batata cozida pura não congela bem.'},
 {n:'Frango em tiras ao pomodoro',f:'Semana Resolvida',r:'≈2,1 kg',ing:['2,8 kg de filé de frango em tiras','2 cebolas','1–2 tabletes de tempero','2 latas de tomate pelado','2 colheres (sopa) de azeite','2 colheres (sopa) de sal','Pimenta-do-reino, cebolinha'],
  p:'Na pressão: refogue, sele o frango 5 min, tomate, 10 min após pegar pressão. Técnica multiplica: 3 potes em tiras, o resto desfiado vira escondidinho e recheio de crepioca. Com 3 colheres de creme de ricota vira strogonoff.'},
 {n:'Purê de batata vitaminado com cenoura',f:'Semana Resolvida (meia receita)',r:'≈1,6 kg',ing:['1,2 kg de batata','300 g de cenoura','150 g de creme de leite','1 colher (sopa) rasa de manteiga','2 tabletes de tempero','1 colher (chá) de sal'],
  p:'A gordura do creme de leite é o que impede o purê de cristalizar no freezer: não corte.'},
 {n:'Carne moída com tomate e vagem',f:'Livro, p. 44 + Marmitinhas (×1,5)',r:'≈1,75 kg',ing:['1,5 kg de patinho moído','2 cebolas','1 colher da pasta de alho','2 latas de tomate pelado','200 ml de água','300 g de vagem em cubinhos','1 colher (sopa) rasa de sal, alho em pó, chimichurri, pimenta, cheiro-verde'],
  p:'Quanto mais dourada a carne antes do tomate, mais sabor. Vira bolonhesa no sábado e recheio de wrap e crepioca.'},
 {n:'Almôndegas',f:'Livro, p. 67 (×2)',r:'≈28 unidades',ing:['1 kg de patinho moído','2 ovos','2 cebolas em cubinhos','2 colheres (sopa) de cebola em pó','6 colheres (sopa) de farelo de aveia','8 colheres (sopa) de cheiro-verde','2 colheres (chá) de sal, pimenta'],
  p:'Congele cruas, uma a uma, e só então ensaque. Air fryer 180 °C por 25 min direto do freezer.'},
 {n:'Iscas de carne à moda oriental',f:'Semana Resolvida (×0,8)',r:'2 potes de 640 ml',ing:['1,2 kg de alcatra ou coxão mole em tiras','2 cebolas em pétalas','1 brócolis ninja','2 cenouras em lâminas','120 ml de shoyu light','80 ml de água','1 colher (sopa) rasa de amido','1 colher (sopa) rasa de óleo de gergelim','1–2 tabletes de tempero','Gergelim'],
  p:'Sele a carne em levas, fogo alto. Legumes al dente.'},
 {n:'Legumes branqueados',f:'Semana Resolvida + Livro, p. 58',r:'3 sacos',ing:['2 brócolis ninja','4 cenouras em fatias de 1 cm','500 g de vagem','Água com gelo'],
  p:'Cenoura 5 + 5 min; vagem e brócolis 3 + 3 min. Secar bem. Finalizar na frigideira com manteiga, azeite e sal.'},
 {n:'Escondidinho de frango',f:'Semana Resolvida',r:'1 travessa família',ing:['≈800 g de purê','≈400 g de frango desfiado','6 fatias de muçarela'],
  p:'Purê, frango, purê, queijo. Gratina no forno ou air fryer na hora de comer.'}
];

var REGRAS=[
 ['Nunca congele quente','Porções rasas, sem tampa, ≈1 h na geladeira. Depois tampa e freezer.'],
 ['Sem ar','Sacos bem achatados; potes cheios quase até a tampa. Líquidos (molho): deixe 3 dedos livres no vidro.'],
 ['Etiqueta sempre','Nome, data e validade. No freezer a −18 °C: 3 meses. Na geladeira: 3 dias.'],
 ['Descongelar devagar','Do freezer para a geladeira na véspera. Fora da geladeira, no máximo 2 h.'],
 ['Não recongele','O que descongelou e não foi comido não volta ao freezer.'],
 ['Micro-ondas do jeito certo','Passe do plástico para um prato de vidro, 2–3 colheres de água por cima, mexa na metade.'],
 ['Forno','Travessa de vidro congelada entra no forno frio; ligue depois.'],
 ['O que não vai ao freezer','Alface, rúcula, pepino, rabanete, batata cozida pura, ricota, minas frescal, ovo inteiro.']
];

var ITENS=[
 {s:'Potes e embalagens deste cardápio',k:'e',i:[
  ['10 potes herméticos de 640 ml','Frango 3 · carne moída 3 · iscas 2 · purê 2'],
  ['3 potes herméticos de 370 ml','Frango da crepioca 1 · carne do wrap 1 · molho 1'],
  ['1 travessa de vidro ou embalagem de alumínio ≈2 L','Escondidinho. Alumínio vai ao forno sem a tampa'],
  ['≈20 sacos zip 26×27 cm','Arroz 6 (pequenos) · smoothie 6 · legumes 3 · almôndegas 2 · tabletes 1'],
  ['1 saco plástico 30×40 cm','Placa de tempero verde'],
  ['1 pote grande com tampa (≈1,5 L)','Batata-doce dos adultos, na geladeira'],
  ['Filme plástico, etiquetas e caneta marcadora','']]},
 {s:'Indispensáveis no dia do preparo',k:'u',i:[
  ['Panela de pressão 4,5 L','Frango ao pomodoro'],
  ['Panela grande','Batata e cenoura, purê, branqueamento'],
  ['Panela média','Arroz'],
  ['Frigideira grande ou wok','Carne moída e iscas'],
  ['Processador de alimentos','Tempero verde'],
  ['Fuê de silicone','Desfiar o frango na própria panela'],
  ['Escumadeira e peneira grande','Branqueamento'],
  ['2 bacias ou tigelas grandes','Hipoclorito e água com gelo'],
  ['Assadeira ou tampa plana que caiba no freezer','Congelar almôndegas uma a uma'],
  ['1 travessa rasa','Esfriar o arroz rápido'],
  ['Balança digital de cozinha','Porcionar'],
  ['Descascador de legumes, tábua grande, faca afiada',''],
  ['Régua','Marcar os tabletes'],
  ['4 formas de gelo',''],
  ['Panos de prato limpos','']]},
 {s:'Para o dia a dia',k:'f',i:[
  ['Micro-ondas',''],['Air fryer','Almôndegas, escondidinho, batata-doce'],['Forno','Batata-doce e alternativa para o escondidinho'],
  ['Frigideira antiaderente com tampa','Crepioca, tapiovo, panqueca, legumes'],['Liquidificador','Smoothies'],['Caneca grande para micro-ondas','Bolinho']]},
 {s:'Vale investir aos poucos (guia de utensílios)',k:'v',i:[
  ['Amolador de facas',''],['Centrífuga de folhas','Salada seca dura mais'],['Cesto para cozimento a vapor','Legumes macios para os pequenos'],
  ['Copo medidor de vidro',''],['Espremedor de limão',''],['Mandolin',''],['Mini processador manual',''],
  ['Ralador 4 faces',''],['Formas de gelo de silicone','Molho e caldo em cubos; uma forma por tipo de alimento'],
  ['Jogo de assadeiras antiaderentes','']]}
];
if(typeof module!=='undefined')module.exports={DIAS:DIAS};
