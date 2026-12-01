// COB — trilhas de leitura: caminhos pelos livros da Estante, em etapas, cada uma fechada por uma prática.
//
// Cada livro da trilha é ligado ao livro da Estante pelo TÍTULO, sem depender do número dele no banco:
//   achar: alternativas; cada alternativa é uma lista de trechos que precisam aparecer todos no título (sem acento, minúsculas)
//   fora:  trechos que NÃO podem aparecer (para não pegar outro livro de nome parecido)
//   prefere: se houver mais de um título que serve, ganha o que tiver um destes trechos (em geral o sobrenome de quem escreveu)
//   requer:  id de outra trilha; esta só abre para quem concluiu aquela (a admin vê sempre)
//   leque:   ids dos três livros cujas capas aparecem no topo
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
  },
  {
    id:'deuses-gregos',
    selo:'Segunda trilha',
    requer:'bruxaria-natural',     // só abre para quem concluiu a trilha inicial (livros e práticas)
    leque:['mitologia-grega','teogonia','circle-hekate'],
    titulo:'Deuses gregos: do mito à devoção',
    resumo:'Nove leituras em três etapas: os mitos nas fontes gregas, os Mistérios e a filosofia que cresceram com eles e, por fim, o estudo de uma divindade com constância e respeito.',
    porque:'É o caminho para quem já tem a prática em casa e quer conhecer os deuses pelo que os gregos deixaram escrito. Hécate atravessa a trilha inteira: repare onde ela aparece.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Conhecer os deuses, as gerações divinas e os heróis, lendo as fontes gregas com o apoio de um bom estudo.',
        livros:[
          {id:'mitologia-grega', titulo:'Mitologia Grega, volume 1', autor:'Junito de Souza Brandão',
            nota:'O grande estudo brasileiro sobre o tema. Começa pelo que é mito e rito, passa pela Grécia antes dos gregos, por Homero e Hesíodo, e chega às gerações divinas, sempre explicando a origem dos nomes. Deixe à mão durante toda a trilha, como livro de consulta.',
            achar:[['mitologia grega']], fora:['vol. 2','vol. 3','vol 2','vol 3','volume 2','volume 3','vol. ii','volume ii'], prefere:['junito','brandao','vol. 1','volume 1']},
          {id:'teogonia', titulo:'Teogonia: a origem dos deuses', autor:'Hesíodo, com estudo e tradução de Jaa Torrano',
            nota:'O poema mais antigo sobre o nascimento do mundo e dos deuses, do Caos ao reinado de Zeus. O estudo que abre o livro ajuda a ler o poema como pensamento religioso. No meio dele está o hino a Hécate, a fonte mais antiga sobre a Deusa.',
            achar:[['teogonia']], prefere:['hesiodo','torrano']},
          {id:'iliada', titulo:'Ilíada', autor:'Homero, na tradução de Odorico Mendes',
            nota:'Os deuses em ação: tomam partido, atendem preces, cobram o que lhes é devido. A tradução é do século XIX, em verso e em português antigo. Leia um canto por vez, reparando em como se reza, se jura e se oferece.',
            achar:[['iliada']], fora:['odisseia'], prefere:['homero','odorico']}
        ],
        pratica:{id:'p1',
          texto:'Abra duas páginas do grimório. Na primeira, desenhe as três gerações divinas da Teogonia: a de Urano, a de Crono e a de Zeus, com quem nasce de quem. Na segunda, copie com as suas palavras as honras que o hino a Hécate dá à Deusa na terra, no mar e no céu.',
          dica:'O hino fica perto da metade do poema, entre os versos 404 e 453. O estudo de Torrano comenta esse trecho.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Entender como os gregos viviam o sagrado nos Mistérios, na magia e na filosofia, e não só nas histórias.',
        livros:[
          {id:'mitologia-dos-gregos', titulo:'A Mitologia dos Gregos, volume 1', autor:'Karl Kerényi',
            nota:'Kerényi reconta as histórias dos deuses como um contador que conhece todas as versões, sempre indicando a fonte antiga de cada uma. Leia depois de Junito: os mesmos mitos voltam com variantes que mudam o sentido.',
            achar:[['mitologia dos gregos']], prefere:['kerenyi']},
          {id:'homero-tempo-mito-magia', titulo:'Homero: tempo, mito e magia', autor:'Maria Regina Candido',
            nota:'Artigo curto de uma historiadora brasileira, publicado na revista Phoînix. Mostra como mito e magia andam juntos nos poemas de Homero e por que conhecer esses mitos vem antes de estudar a magia grega antiga.',
            achar:[['tempo','mito','magia']], prefere:['candido','homero']},
          {id:'misterios-eleusianos', titulo:'Mistérios Eleusianos: o mito de Deméter e Perséfone', autor:'Tradição Imortais da Terra',
            nota:'Texto breve de um grupo religioso de hoje, que reconta o mito central de Elêusis. Leia como a voz de uma tradição contemporânea, e não como estudo histórico. Vale para ter o mito inteiro diante dos olhos antes da prática desta etapa.',
            achar:[['misterios eleusianos'],['demeter','persefone']], prefere:['imortais']},
          {id:'vidas-de-pitagoras', titulo:'Vidas de Pitágoras', autor:'David Hernández de la Fuente',
            nota:'Em espanhol. Reúne e comenta os relatos antigos sobre Pitágoras, escritos séculos depois dele e cheios de lenda. Mostra uma Grécia em que filosofia, regra de vida e culto eram uma coisa só. Não precisa ler de uma vez: comece pelo estudo de abertura.',
            achar:[['vidas de pitagoras'],['vida de pitagoras']], prefere:['hernandez','fuente']}
        ],
        pratica:{id:'p2',
          texto:'Releia o mito de Deméter e Perséfone e marque os três momentos de Hécate: quando ela ouve o rapto, quando procura Deméter com as tochas e quando passa a acompanhar Perséfone. Escreva o que cada gesto ensina sobre atravessar uma perda. Guarde a página e volte a ela na próxima Lua nova.',
          dica:'Esses momentos estão no Hino Homérico a Deméter, que Junito e Kerényi resumem. A data da Lua nova está na aba Lua.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Escolher uma divindade, estudá-la a fundo e manter uma devoção simples, feita de estudo, oferenda e constância.',
        livros:[
          {id:'deusas-e-a-mulher', titulo:'As Deusas e a Mulher', autor:'Jean Shinoda Bolen',
            nota:'Uma psiquiatra junguiana lê sete deusas gregas como padrões da vida interior. É psicologia moderna, e não religião grega: ajuda a perceber que deusa fala mais alto em você, mas não substitui as fontes antigas.',
            achar:[['deusas e a mulher']], prefere:['bolen']},
          {id:'circle-hekate', titulo:'Circle for Hekate, volume 1', autor:'Sorita d\'Este',
            nota:'Em inglês. Reúne a história e a mitologia de Hécate a partir das fontes antigas: ancestrais, nomes, lugares de culto e símbolos. É o exemplo de como se estuda uma divindade antes de cultuá-la.',
            achar:[['circle for hekate']], prefere:['sorita','este']}
        ],
        pratica:{id:'p3',
          texto:'Escolha uma divindade e faça a ficha dela no grimório: nomes e epítetos, símbolos, oferendas tradicionais e as fontes em que aparece. Depois, durante um ciclo inteiro da Lua, reserve um momento por semana para ler um trecho sobre ela, deixar uma oferenda simples (água, pão, uma flor) e anotar o que percebeu.',
          dica:'Se acender vela, use um pires firme e fique por perto até ela apagar. Para Hécate, a Biblioteca tem o grupo Jardim de Hekate, com as plantas e os epítetos.'}
      }
    ],
    fim:'Você chegou ao fim da segunda trilha. A devoção continua depois do último livro: mantenha a ficha da sua divindade viva, volte às fontes sempre que surgir uma dúvida e conte no Covil de Estudos o que encontrou.'
  }
];
