// COB — trilhas de leitura: caminhos pelos livros da Estante, em etapas, cada uma fechada por uma prática.
//
// Cada livro da trilha é ligado ao livro da Estante pelo TÍTULO, sem depender do número dele no banco:
//   achar: alternativas; cada alternativa é uma lista de trechos que precisam aparecer todos no título (sem acento, minúsculas)
//   fora:  trechos que NÃO podem aparecer (para não pegar outro livro de nome parecido)
//   prefere: se houver mais de um título que serve, ganha o que tiver um destes trechos (em geral o sobrenome de quem escreveu)
// Se a admin trocar o arquivo de um livro na Estante, a trilha continua achando pelo título.
// Ao mudar este arquivo, suba o ?v= no index.html e o CACHE no sw.js.
window.TRILHAS=[
  {
    id:'bruxaria-natural',
    selo:'Trilha inicial',
    titulo:'Bruxaria natural com ervas, Lua e velas',
    resumo:'Oito livros da Estante, em três etapas, para começar a praticar em casa com ervas, fases da Lua e velas. Cada etapa termina com uma prática simples para o seu grimório.',
    porque:'É o caminho que o Coven indica para quem está chegando. Siga na ordem e no seu tempo: não há prazo.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Entender o que é bruxaria natural e aprender a olhar para o lugar onde você vive.',
        livros:[
          {id:'bruxa-natural', titulo:'Bruxa Natural', autor:'Arin Murphy-Hiscock',
            nota:'A porta de entrada. A autora mostra a bruxaria verde a partir da casa, do quintal e da rua, sem exigir religião nem ferramentas caras. Leia sem pressa: é a base de tudo o que vem depois.',
            achar:[['bruxa natural']], fora:['casa da bruxa','bem-estar','bem estar'], prefere:['guia completo','hiscock']},
          {id:'elementos-magia-natural', titulo:'Elementos da Magia Natural', autor:'Marian Green',
            nota:'Terra, água, fogo e ar como alicerce da prática. Enquanto lê, repare onde cada elemento já aparece no seu dia: o banho, o fogão, a janela aberta, os vasos.',
            achar:[['elementos','magia natural']], prefere:['marian','green']}
        ],
        pratica:{id:'p1',
          texto:'Durante sete dias, anote no grimório a fase da Lua, o tempo lá fora e uma planta que cruzou o seu caminho: na rua, no quintal ou na cozinha. Ainda não é hora de interpretar. É hora de olhar.',
          dica:'A fase da Lua de cada dia está na aba Lua.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Conhecer as ervas mais comuns e os ciclos da Lua e das estações, que dão ritmo à prática.',
        livros:[
          {id:'enciclopedia-ervas', titulo:'Enciclopédia de Ervas Mágicas', autor:'Scott Cunningham',
            nota:'Livro de consulta, para ter sempre à mão. Reúne o uso mágico tradicional de centenas de plantas. É uso ritual, e não indicação de saúde: várias ervas citadas são tóxicas e não devem ser ingeridas.',
            achar:[['enciclopedia','ervas']], prefere:['cunningham']},
          {id:'livro-magico-lua', titulo:'Livro Mágico da Lua', autor:'D. J. Conway',
            nota:'Mitos, tradições e rituais ligados à Lua ao longo do ano. Ajuda a entender o que cada fase pede e o que ela favorece.',
            achar:[['magico da lua'],['magia da lua']], prefere:['conway']},
          {id:'roda-do-ano', titulo:'Guia Prático para Celebrar a Roda do Ano', autor:'',
            nota:'Os oito sabás celebrados com gestos simples. Atenção ao calendário: muitos livros seguem o hemisfério norte. No Brasil a Roda gira ao contrário, e a aba Lua já mostra as datas daqui.',
            achar:[['celebrar','roda do ano'],['roda do ano']]}
        ],
        pratica:{id:'p2',
          texto:'Escolha três ervas que você já tem em casa e conhece bem, como alecrim, manjericão e louro. Faça uma ficha de cada uma: uso tradicional, cuidados e a fase da Lua que combina com ela. Use só plantas que você identifica com certeza.',
          dica:'As Fichas para o grimório, no kit de boas-vindas, servem para isso. Na Biblioteca, cada erva traz os cuidados e a toxicidade.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Preparar banhos simples, receitas e um trabalho com vela, anotando o que fez e o que percebeu.',
        livros:[
          {id:'manual-magia-ervas', titulo:'Manual de Magia com as Ervas', autor:'Bruno Gimenes e Patrícia Cândido',
            nota:'Banhos, defumações e sachês com plantas fáceis de encontrar no Brasil. Compare as receitas com as fichas que você fez na etapa anterior.',
            achar:[['manual','magia','ervas']], prefere:['gimenes','candido']},
          {id:'cozinha-bruxa-moderna', titulo:'A Cozinha da Bruxa Moderna', autor:'Eddie Van Feu',
            nota:'A autora brasileira leva a prática para o fogão: temperos, receitas e intenção no preparo. Um jeito discreto de praticar todos os dias.',
            achar:[['cozinha','bruxa']], prefere:['van feu','eddie']},
          {id:'magia-das-velas', titulo:'A Magia das Velas', autor:'Gerina Dunwich',
            nota:'Velas, cores e óleos. É aqui que as fichas de ervas e o calendário da Lua se encontram em um rito curto.',
            achar:[['magia das velas']], prefere:['dunwich']}
        ],
        pratica:{id:'p3',
          texto:'Na Lua cheia, prepare um banho com uma erva das suas fichas, do pescoço para baixo, depois de testar em um pedacinho da pele. Se quiser, acenda uma vela em um pires firme e fique por perto até ela apagar. Depois anote o que fez e como se sentiu.',
          dica:'Prefere sem fogo? Troque a vela por uma tigela com água. Gestantes, lactantes e quem usa medicação contínua conversam antes com um profissional de saúde.'}
      }
    ],
    fim:'Você percorreu a trilha inteira. Releia o seu grimório do primeiro dia até hoje e, se quiser, conte no Covil de Estudos o que descobriu pelo caminho.'
  }
];
