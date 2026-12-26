// Grimório Lenormand — tiragens para estudo e prática.
// No Lenormand as cartas se leem em conjunto, como palavras de uma frase: uma dá o assunto, a vizinha diz como ele vem.
//
// desenho: colunas x linhas e a ordem em que as cartas são postas (cada posição: [coluna, linha], a partir de 1).
// posicoes: uma por carta (nome e texto), mostrada embaixo da carta e ao tocar nela.
// grupos:   quando as cartas se leem em grupos, o guia mostra os grupos no lugar das posições (cartas: "1 a 3").
// linhas:   legenda de cada linha do desenho, de cima para baixo (tiragens grandes).
// temas:    a tiragem começa por uma carta-tema, que entra no monte antes do sorteio.
// autoria:  quem criou ou ensina o método. Os métodos de Odete Lopes Mazza estão resumidos aqui com palavras do app;
//           o passo a passo completo, com exemplos, está em "O Livro Completo do Baralho Petit Lenormand" (leitura indicada).
// Ao mudar este arquivo, suba o ?v= no index.html e o CACHE no sw.js.
(function(){
const OLM='Odete Lopes Mazza';
const repete=(n,nome,texto)=>Array.from({length:n},()=>({nome,texto}));
// Método da Vovó: 20 cartas em cinco linhas de quatro. As cartas são postas nesta ordem: 1 a 4 no presente, 5 a 8 no futuro
// próximo, 9 a 12 no passado, 13 a 16 no futuro distante e 17 a 20 nos obstáculos. Na mesa, de cima para baixo:
// passado, presente, obstáculos, futuro próximo, futuro distante.
const VOVO_LINHA=[2,4,1,5,3];
const VOVO_GRUPOS=[
  {nome:'Presente',cartas:'1 a 4',texto:'A situação como está hoje.'},
  {nome:'Futuro próximo',cartas:'5 a 8',texto:'Os próximos acontecimentos.'},
  {nome:'Passado',cartas:'9 a 12',texto:'O que já aconteceu e ainda pesa sobre a situação de agora.'},
  {nome:'Futuro distante',cartas:'13 a 16',texto:'Como a questão estará no fim do prazo combinado para a leitura.'},
  {nome:'Obstáculos',cartas:'17 a 20',texto:'O que dificulta a situação atual. Lê-se junto com o presente.'}
];
window.LENORMAND_TIRAGENS=[
{
  id:'uma', nome:'A carta do dia', curto:'1 carta', cartas:1,
  resumo:'Uma carta só, para dar o tom do dia e treinar o olhar.',
  quando:'Todas as manhãs, ou sempre que você quiser uma palavra direta sobre um assunto pequeno. É a melhor forma de conhecer o baralho carta por carta.',
  desenho:{cols:1,lin:1,pos:[[1,1]]},
  posicoes:[{nome:'O tom do dia',texto:'O assunto que tende a aparecer hoje, ou a qualidade com que o dia chega.'}],
  comoLer:[
    'Olhe a carta antes de pensar nas palavras dela. O que a imagem mostra?',
    'Escolha uma das palavras-chave e leve com você durante o dia.',
    'À noite, anote onde a carta apareceu: uma conversa, uma notícia, um lugar. É assim que cada pessoa constrói o próprio dicionário.'
  ]
},
{
  id:'dia', nome:'A energia do dia', curto:'2 cartas', cartas:2, autoria:'Ensinado por '+OLM,
  resumo:'Duas cartas pela manhã: o que o dia traz e como lidar com isso.',
  quando:'No começo do dia, como hábito. É um passo adiante da carta do dia: a segunda carta transforma a previsão em conselho.',
  desenho:{cols:2,lin:1,pos:[[1,1],[2,1]]},
  posicoes:[
    {nome:'A energia do dia',texto:'Os acontecimentos que marcam o dia. Podem vir de você, de outras pessoas ou de algo fora do seu controle.'},
    {nome:'Como lidar',texto:'O conselho: a melhor forma de conduzir a energia que a primeira carta mostrou.'}
  ],
  comoLer:[
    'Leia a primeira carta sozinha: que tipo de dia ela anuncia?',
    'Leia a segunda como resposta à primeira: o que ela pede que você faça ou evite?',
    'À noite, confira. Anotar o que aconteceu é o que afina a leitura.'
  ]
},
{
  id:'tres', nome:'Método das três cartas', curto:'3 cartas', cartas:3, autoria:'Ensinado por '+OLM,
  resumo:'Três cartas sem posição fixa, lidas pelas combinações. É o melhor treino para aprender a combinar.',
  quando:'Para uma pergunta clara e específica sobre qualquer assunto: amor, trabalho, dinheiro, tempo, um conselho. Não serve para leitura geral. É diferente dos "três tempos": aqui não há casa de passado, presente e futuro.',
  desenho:{cols:3,lin:1,pos:[[1,1],[2,1],[3,1]]},
  posicoes:[
    {nome:'Primeira carta',texto:'Lê-se em combinação com a terceira e com a central.'},
    {nome:'Carta central',texto:'A mais importante das três: dá o foco da resposta.'},
    {nome:'Terceira carta',texto:'Lê-se em combinação com a primeira e com a central.'}
  ],
  comoLer:[
    'Comece pela carta do meio. Ela pesa mais do que as outras e dá o foco da resposta.',
    'Combine a primeira com a terceira.',
    'Combine a primeira com a do meio.',
    'Combine a do meio com a terceira.',
    'Leia cada combinação separadamente e só depois junte tudo em uma resposta, sempre dentro do assunto da pergunta.'
  ]
},
{
  id:'confiar', nome:'Devo confiar?', curto:'5 cartas', cartas:5, autoria:OLM,
  resumo:'Cinco cartas para olhar uma pessoa: o que ela mostra, o que guarda, o que quer e aonde a relação vai.',
  quando:'Quando há dúvida sobre as intenções de alguém: uma amizade nova, uma sociedade, um interesse amoroso. Lembre que as cartas mostram tendências do momento, e não uma sentença sobre a pessoa.',
  // na mesa, da esquerda para a direita: 3, 1, 5, 2, 4
  desenho:{cols:5,lin:1,pos:[[2,1],[4,1],[1,1],[5,1],[3,1]]},
  posicoes:[
    {nome:'O que mostra',texto:'O que a pessoa deixa ver de si: o que diz e como age com você.'},
    {nome:'O que não mostra',texto:'O lado que você não conhece. Pode ser uma barreira, uma intenção guardada ou as dúvidas dela sobre você.'},
    {nome:'O que quer',texto:'O que a pessoa realmente pretende de você: as intenções e os objetivos dela.'},
    {nome:'A evolução',texto:'Como a relação tende a se desenvolver e que qualidade ela terá.'},
    {nome:'A resposta',texto:'A carta do centro responde à pergunta: dá para confiar?'}
  ],
  comoLer:[
    'Vire as cartas na ordem em que foram tiradas, da 1 à 5. Na mesa elas ficam em linha, com a resposta no centro.',
    'Compare a carta 1 com a 2: o que aparece e o que fica guardado combinam ou se contradizem?',
    'Leia a 3 com atenção. É ela que revela a intenção.',
    'A carta 4 mostra o caminho da relação. A carta 5, no centro, fecha a leitura.',
    'A polaridade ajuda na resposta: uma carta positiva no centro inclina para o sim, uma negativa para o não, e uma neutra pede que você olhe as vizinhas.'
  ]
},
{
  id:'cinco', nome:'Linha de cinco', curto:'5 cartas', cartas:5,
  resumo:'Uma frase mais longa, com espaço para o contexto e para o caminho.',
  quando:'Quando três cartas parecem pouco: a situação tem história, envolve outras pessoas ou pede um passo a passo.',
  desenho:{cols:5,lin:1,pos:[[1,1],[2,1],[3,1],[4,1],[5,1]]},
  posicoes:[
    {nome:'O pano de fundo',texto:'O que já estava presente antes da pergunta.'},
    {nome:'O que trouxe até aqui',texto:'O acontecimento ou a atitude mais recente.'},
    {nome:'O centro',texto:'O assunto em si, o ponto de apoio da leitura.'},
    {nome:'O próximo passo',texto:'O que tende a acontecer em seguida.'},
    {nome:'Aonde isso leva',texto:'O desdobramento mais provável da situação.'}
  ],
  comoLer:[
    'A terceira carta é o eixo. Leia primeiro ela, sozinha.',
    'Leia a linha inteira da esquerda para a direita, par por par.',
    'Depois leia em espelho: a primeira com a quinta, a segunda com a quarta. Os espelhos mostram o que está por trás da frase.',
    'Se houver uma carta de pessoa na linha, repare para que lado ela olha e quais cartas estão encostadas nela.'
  ]
},
{
  id:'nove', nome:'Quadrado de nove', curto:'9 cartas', cartas:9,
  resumo:'Três linhas de três, com uma carta no meio. Um retrato completo de uma situação.',
  quando:'Para olhar um assunto por inteiro: o que se pensa, o que acontece e o que sustenta tudo por baixo. É um bom treino antes da Mesa Real.',
  desenho:{cols:3,lin:3,pos:[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]]},
  posicoes:[
    {nome:'Acima, à esquerda',texto:'O que se pensava sobre o assunto.'},
    {nome:'Acima, ao centro',texto:'O que ocupa a cabeça agora: planos, preocupações, expectativas.'},
    {nome:'Acima, à direita',texto:'O que se espera ou se teme adiante.'},
    {nome:'Meio, à esquerda',texto:'O que aconteceu há pouco.'},
    {nome:'O coração',texto:'A carta do centro dá nome à situação. Tudo se lê em relação a ela.'},
    {nome:'Meio, à direita',texto:'O que vem a seguir.'},
    {nome:'Abaixo, à esquerda',texto:'A base antiga: o que já estava firmado.'},
    {nome:'Abaixo, ao centro',texto:'O que sustenta a situação hoje, nem sempre à vista.'},
    {nome:'Abaixo, à direita',texto:'O que fica como resultado concreto.'}
  ],
  comoLer:[
    'Comece pela carta do centro e diga em voz alta o que ela nomeia.',
    'Leia a linha do meio, da esquerda para a direita: é a história acontecendo.',
    'Leia a linha de cima (o que se pensa) e a de baixo (o que é real e sustenta).',
    'Leia as colunas: a da esquerda fala do que passou, a do meio do agora, a da direita do que vem.',
    'Feche com as duas diagonais, que cruzam o centro, e com os quatro cantos, que formam a moldura da leitura.'
  ]
},
{
  id:'relacao', nome:'Método dos Três ampliado: relacionamento', curto:'9 cartas', cartas:9, autoria:OLM,
  resumo:'Nove cartas em três grupos: você, a outra pessoa e a relação. A coluna do meio mostra a evolução.',
  quando:'Para entender como anda qualquer relacionamento: amor, amizade, família, sociedade, rivalidade. Se não há ninguém na sua vida amorosa, o segundo grupo descreve como ela está hoje e o terceiro, como tende a se desenvolver.',
  desenho:{cols:3,lin:3,pos:[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]]},
  linhas:['Grupo 1 · Você','Grupo 2 · A outra pessoa','Grupo 3 · A relação'],
  grupos:[
    {nome:'Grupo 1 · Você',cartas:'1 a 3',texto:'Como você vive a relação: suas atitudes e o que espera dela e da outra pessoa.'},
    {nome:'Grupo 2 · A outra pessoa',cartas:'4 a 6',texto:'Como a outra pessoa vive a relação: as atitudes dela e o que pretende.'},
    {nome:'Grupo 3 · A relação',cartas:'7 a 9',texto:'A situação real entre as duas pessoas.'},
    {nome:'A evolução',cartas:'2, 5 e 8',texto:'A coluna do meio, lida de cima para baixo, mostra para onde a relação caminha.'}
  ],
  posicoes:[].concat(
    repete(3,'Você','Como você vive a relação: suas atitudes e o que espera dela.'),
    repete(3,'A outra pessoa','Como a outra pessoa vive a relação e o que pretende.'),
    repete(3,'A relação','A situação real entre as duas pessoas.')),
  comoLer:[
    'Leia cada linha como um método das três cartas: comece pela carta do meio e depois faça as combinações.',
    'Compare o grupo 1 com o grupo 2. É ali que aparece o que cada pessoa traz para a relação.',
    'Leia o grupo 3 como o retrato da relação hoje.',
    'Para a evolução, leia a coluna do meio de cima para baixo (cartas 2, 5 e 8).',
    'A autora ensina ainda outro caminho para a evolução: somar os números das nove cartas e reduzir a soma até chegar a uma carta entre 1 e 36.'
  ]
},
{
  id:'trabalho9', nome:'Método dos Três ampliado: trabalho ou dinheiro', curto:'9 cartas', cartas:9, autoria:OLM,
  resumo:'Nove cartas em três grupos: você diante do assunto, a situação atual e a evolução.',
  quando:'Para questões profissionais ou financeiras. Escolha um dos dois temas antes de embaralhar e combine um prazo para a leitura, por exemplo os próximos três meses.',
  desenho:{cols:3,lin:3,pos:[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]]},
  linhas:['Grupo 1 · Você diante do assunto','Grupo 2 · A situação atual','Grupo 3 · A evolução'],
  grupos:[
    {nome:'Grupo 1 · Você diante do assunto',cartas:'1 a 3',texto:'Sua atitude e sua realidade diante do trabalho ou do dinheiro.'},
    {nome:'Grupo 2 · A situação atual',cartas:'4 a 6',texto:'A condição profissional ou financeira como ela está hoje.'},
    {nome:'Grupo 3 · A evolução',cartas:'7 a 9',texto:'Como a questão tende a se desenvolver dentro do prazo combinado.'}
  ],
  posicoes:[].concat(
    repete(3,'Você diante do assunto','Sua atitude e sua realidade diante do trabalho ou do dinheiro.'),
    repete(3,'A situação atual','A condição profissional ou financeira como ela está hoje.'),
    repete(3,'A evolução','Como a questão tende a se desenvolver dentro do prazo combinado.')),
  comoLer:[
    'Leia cada linha como um método das três cartas: comece pela carta do meio e depois faça as combinações.',
    'Para o trabalho, repare onde cai a Âncora; para o dinheiro, onde caem os Peixes e o Urso.',
    'As cartas dos cantos e a carta do centro podem acrescentar detalhes à leitura.',
    'Feche com o grupo 3, sem esquecer do prazo que você definiu antes de embaralhar.'
  ]
},
{
  id:'vovo', nome:'Método da Vovó', curto:'20 cartas', cartas:20, autoria:'Ensinado por '+OLM,
  resumo:'Vinte cartas em cinco linhas, a partir de uma carta-tema: passado, presente, obstáculos, futuro próximo e futuro distante.',
  quando:'Para responder com profundidade a uma pergunta de uma área da vida. Pede prática: vale chegar aqui depois de estar à vontade com as combinações e com os métodos de três e de nove cartas.',
  desenho:{cols:4,lin:5,pos:Array.from({length:20},(_,i)=>[i%4+1,VOVO_LINHA[Math.floor(i/4)]])},
  linhas:['Passado','Presente','Obstáculos','Futuro próximo','Futuro distante'],
  temas:[
    {id:'amor',nome:'Amor e relação',cartas:[24,25],texto:'Entram o Coração (o sentimento) e o Anel (a relação, o compromisso).'},
    {id:'trabalho',nome:'Trabalho',cartas:[35],texto:'Entra a Âncora, a carta do trabalho principal.'},
    {id:'dinheiro',nome:'Dinheiro',cartas:[34],texto:'Entram os Peixes, a carta do dinheiro.'}
  ],
  grupos:VOVO_GRUPOS,
  posicoes:VOVO_GRUPOS.flatMap(g=>repete(4,g.nome,g.texto)),
  comoLer:[
    'Defina a área da pergunta e um prazo para a leitura. A carta-tema da área é separada do baralho: ela entra no monte de vinte cartas, que é embaralhado de novo antes de ir para a mesa.',
    'Procure a carta-tema. A linha em que ela caiu mostra em que tempo o assunto está mais vivo.',
    'Leia o passado: ele explica o presente.',
    'Leia o presente junto com os obstáculos. As duas linhas falam do agora.',
    'Leia o futuro próximo e depois o futuro distante, que mostra a questão no fim do prazo.',
    'Em cada linha, combine as cartas duas a duas, como no método das três cartas.'
  ]
},
{
  id:'mesa', nome:'A Mesa Real', curto:'36 cartas', cartas:36,
  resumo:'A Mesa Real, também chamada de Grand Tableau: o baralho inteiro na mesa. A leitura mais completa do Lenormand.',
  quando:'Para um panorama da vida inteira em um período. Pede tempo e calma. Vale chegar aqui depois de estar à vontade com os métodos menores. Aqui a mesa é montada em quatro linhas de nove, a estrutura usada para ler as casas. A outra estrutura tradicional tem quatro linhas de oito e mais quatro cartas embaixo.',
  desenho:{cols:9,lin:4,pos:Array.from({length:36},(_,i)=>[i%9+1,Math.floor(i/9)+1])},
  posicoes:[
    {nome:'As casas',texto:'Cada posição da mesa é a casa de uma carta, na ordem do baralho: a primeira posição é a casa do Cavaleiro, a segunda a do Trevo, até a trigésima sexta, a casa da Cruz. A carta que cai em uma casa responde ao assunto daquela casa.'},
    {nome:'A carta da pessoa',texto:'Encontre a carta que representa quem consulta. Ela é o centro da leitura: tudo se mede a partir dela.'},
    {nome:'Perto e longe',texto:'É o método mais antigo, o da distância. O que está encostado na carta da pessoa pesa mais e está mais presente. O que está longe tem menos força ou ainda demora.'},
    {nome:'A linha do tempo',texto:'O lado para onde a figura da carta olha é o futuro. O que fica atrás dela é o passado.'}
  ],
  comoLer:[
    'Antes de embaralhar, combine o prazo da leitura: três meses para uma consulta geral é uma boa medida.',
    'Localize a carta da pessoa e veja em que casa ela caiu. Isso já diz qual é o assunto principal do momento.',
    'Leia a linha em que ela está: à frente do olhar dela, o que vem; atrás, o que já passou.',
    'Leia a coluna dela: acima, o que ocupa os pensamentos; abaixo, o que ela tem sob controle ou carrega.',
    'Leia as cartas que encostam nela, inclusive pelas diagonais. Repare onde caíram as cartas negativas e o que há em volta delas.',
    'Escolha um assunto por vez e procure a carta-tema: para o amor, o Coração e o Anel; para o trabalho, a Âncora; para o dinheiro, os Peixes; para a casa, a Casa. Leia as cartas ao redor e a casa em que cada uma caiu.',
    'Anote em poucas linhas. A Mesa Real diz muita coisa, e o registro é o que permite conferir depois.'
  ]
}
];
})();
