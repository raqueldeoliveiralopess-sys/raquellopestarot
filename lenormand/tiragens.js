// Grimório Lenormand — tiragens para estudo e prática.
// No Lenormand as cartas se leem em conjunto, como palavras de uma frase: uma dá o assunto, a vizinha diz como ele vem.
// desenho: colunas x linhas e a ordem em que as cartas são postas (cada posição: [coluna, linha], a partir de 1).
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
  id:'tres', nome:'Linha de três', curto:'3 cartas', cartas:3,
  resumo:'A frase mais curta do Lenormand: começo, centro e desdobramento.',
  quando:'Para perguntas objetivas do cotidiano. Três cartas respondem bem quando a pergunta é uma só e está bem formulada.',
  desenho:{cols:3,lin:1,pos:[[1,1],[2,1],[3,1]]},
  posicoes:[
    {nome:'O que abre',texto:'De onde o assunto vem, ou o que está chegando primeiro.'},
    {nome:'O centro',texto:'O coração da resposta. É a carta que dá nome ao assunto.'},
    {nome:'O que segue',texto:'Para onde a situação tende a caminhar se nada mudar.'}
  ],
  comoLer:[
    'Comece pela carta do centro: ela é o assunto.',
    'Leia a primeira com a segunda, e a segunda com a terceira, como pares. A segunda carta de cada par qualifica a primeira.',
    'Junte tudo em uma frase só, em palavras simples. Se a frase ficar comprida, a leitura ainda não está pronta.',
    'Por fim, leia a primeira com a terceira: as pontas costumam resumir o recado.'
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
  quando:'Para olhar um assunto por inteiro: o que se pensa, o que acontece e o que sustenta tudo por baixo. É o melhor treino antes da Mesa Real.',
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
  id:'mesa', nome:'A Mesa Real', curto:'36 cartas', cartas:36,
  resumo:'A Mesa Real, também chamada de Grand Tableau: o baralho inteiro na mesa, em quatro linhas de nove. A leitura mais completa do Lenormand.',
  quando:'Para um panorama da vida inteira em um período. Pede tempo e calma. Vale chegar aqui depois de estar à vontade com o quadrado de nove.',
  desenho:{cols:9,lin:4,pos:Array.from({length:36},(_,i)=>[i%9+1,Math.floor(i/9)+1])},
  posicoes:[
    {nome:'As casas',texto:'Cada posição da mesa é a casa de uma carta, na ordem do baralho: a primeira posição é a casa do Cavaleiro, a segunda a do Trevo, até a trigésima sexta, a casa da Cruz. A carta que cai em uma casa responde ao assunto daquela casa.'},
    {nome:'A carta da pessoa',texto:'Encontre a carta que representa quem consulta. Ela é o centro da leitura: tudo se mede a partir dela.'},
    {nome:'Perto e longe',texto:'O que está encostado na carta da pessoa pesa mais e está mais presente. O que está longe tem menos força ou ainda demora.'}
  ],
  comoLer:[
    'Localize a carta da pessoa e veja em que casa ela caiu. Isso já diz qual é o assunto principal do momento.',
    'Leia a linha em que ela está: o que fica atrás dela já passou, o que fica à frente está por vir.',
    'Leia a coluna dela: acima, o que ocupa os pensamentos; abaixo, o que ela tem sob controle ou carrega.',
    'Leia as cartas que encostam nela, inclusive pelas diagonais.',
    'Escolha um assunto por vez. Para o amor, procure o Coração; para o trabalho, a Âncora; para o dinheiro, os Peixes; para a casa, a Casa. Leia as cartas ao redor e a casa em que cada uma caiu.',
    'Anote em poucas linhas. A Mesa Real diz muita coisa, e o registro é o que permite conferir depois.'
  ]
}
];
