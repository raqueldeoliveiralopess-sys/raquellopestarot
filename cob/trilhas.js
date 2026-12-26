// COB — trilhas de leitura: caminhos pelos livros da Estante, em etapas, cada uma fechada por uma prática.
//
// Cada livro da trilha é ligado ao livro da Estante pelo TÍTULO, sem depender do número dele no banco:
//   achar: alternativas; cada alternativa é uma lista de trechos que precisam aparecer todos no título (sem acento, minúsculas)
//   fora:  trechos que NÃO podem aparecer (para não pegar outro livro de nome parecido)
//   prefere: se houver mais de um título que serve, ganha o que tiver um destes trechos (em geral o sobrenome de quem escreveu)
//   requer:  id de outra trilha, ou lista de ids; esta só abre para quem concluiu todas (a admin vê sempre).
//            Hoje nenhuma trilha usa: a pedido da dona, todas ficam abertas e a ordem é só sugestão.
//   convite: texto do cartão enquanto a trilha não foi começada (padrão: "Comece por aqui")
//   leque:   ids dos três livros cujas capas aparecem no topo
//   opcional: true nos estudos que ficam fora do programa do Coven (outras tradições). Aparecem depois, em "Estudos opcionais",
//            e não são sugeridos na tela Hoje enquanto houver trilha do programa por fazer.
// Desde 12/2026 o Coven se chama Coven Physis e não cultua divindades: o programa são as três primeiras trilhas
// (bruxaria natural, pharmakeia, filosofia clássica e teurgia). Deuses gregos, Hekate e Wicca ficaram como estudo opcional.
// Em 17/12/2026 entrou um quarto estudo opcional: Umbanda e Candomblé (leitura para conhecer; a prática é das casas).
// Se a admin trocar o arquivo de um livro na Estante, a trilha continua achando pelo título.
// Ao mudar este arquivo, suba o ?v= no index.html e o CACHE no sw.js.
window.TRILHAS=[
  {
    id:'bruxaria-natural',
    selo:'Trilha inicial',
    titulo:'Bruxaria natural com ervas, Lua e velas',
    resumo:'Oito livros da Estante, em três etapas, para começar a praticar em casa com ervas, fases da Lua e velas. Cada etapa termina com uma prática simples para o seu grimório.',
    porque:'É o caminho que o Coven Physis indica para quem está chegando. Siga na ordem e no seu tempo: não há prazo.',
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
    id:'pharmakeia',
    selo:'Segunda trilha',
    convite:'Aberta: sugerida depois da trilha inicial',
    leque:['ervas-que-curam','floriografia','garrafa-da-bruxa'],
    titulo:'Pharmakeia: a erva entre o remédio, o veneno e o encanto',
    resumo:'Seis leituras em três etapas para conhecer as plantas de perto: primeiro observar, depois preparar, e só então trabalhar com elas. Em grego, phármakon quer dizer remédio, veneno e encanto ao mesmo tempo; a trilha ensina a respeitar os três.',
    porque:'É o ofício mais antigo da bruxaria natural, e o que mais pede cuidado. Aqui se estuda para conhecer, e não para se medicar: nenhuma leitura substitui profissional de saúde, e planta venenosa fica só no papel.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Aprender a olhar a planta viva e a ler uma ficha de erva: nome, parte usada, uso tradicional e cuidados.',
        livros:[
          {id:'banho-de-floresta', titulo:'Seu Guia para Banho de Floresta', autor:'M. Amos Clifford',
            nota:'Antes de colher, sentar. O autor ensina o shinrin-yoku, a prática japonesa de caminhar devagar entre as árvores com os sentidos abertos. Serve em praça, quintal ou trilha. A edição da Estante é tradução automática: releve os tropeços e fique com os convites de cada capítulo.',
            achar:[['banho de floresta']], prefere:['clifford','amos']},
          {id:'ervas-que-curam', titulo:'Ervas que Curam', autor:'Colleen Codekas',
            nota:'Um repertório de ervas comuns, com fotos, e o passo a passo de infusões, óleos e pomadas. Leia para conhecer cada planta e os tipos de preparo. O livro traz receitas para beber: no Coven, uso interno só com orientação de profissional de saúde, e nunca no lugar de um tratamento.',
            achar:[['ervas que curam']], prefere:['codekas','colleen']}
        ],
        pratica:{id:'p1',
          texto:'Escolha uma planta viva perto de você: no vaso, no quintal ou na calçada. Visite-a por sete dias, mais ou menos na mesma hora. Desenhe a folha, anote o cheiro, a textura, quem a visita e como ela responde ao sol e à água. Descubra o nome popular e o nome científico. Não colha e não prove nada: esta semana é só de olhar.',
          dica:'O nome científico evita confusão: duas plantas diferentes podem ter o mesmo nome popular, e uma delas pode ser tóxica.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Conhecer os preparos de uso externo e a linguagem simbólica das plantas.',
        livros:[
          {id:'magia-banhos-ervas', titulo:'A Magia dos Banhos de Ervas', autor:'Amanda Celli',
            nota:'Autora brasileira, com ervas fáceis de achar por aqui. Explica como escolher, combinar e preparar banhos, do escalda-pés ao banho de corpo inteiro. Ela fala em Mãe Terra e em energia das plantas; fique com a técnica e com as tabelas, e adapte o resto ao seu jeito de praticar.',
            achar:[['magia dos banhos']], prefere:['celli','amanda']},
          {id:'floriografia', titulo:'Floriografia: a linguagem das flores', autor:'Jessica Roux',
            nota:'Um guia ilustrado da linguagem vitoriana das flores: o que cada uma dizia em um buquê e de onde veio esse sentido. Mostra que planta também é símbolo, e que o símbolo tem história. A edição da Estante é tradução automática e o arquivo é pesado.',
            achar:[['floriografia']], prefere:['roux','jessica']}
        ],
        pratica:{id:'p2',
          texto:'Faça a ficha de phármakon de três plantas da sua cozinha, como alecrim, hortelã e camomila. Em cada uma, anote: nome popular e científico, parte usada, uso tradicional, o lado remédio, o lado veneno (a partir de quando faz mal, e para quem) e o lado encanto (o que ela simboliza). Depois prepare um banho com uma delas, do pescoço para baixo, testando antes em um pedacinho da pele.',
          dica:'Gestantes, lactantes, crianças, quem tem alergias e quem usa medicação contínua conversam antes com um profissional de saúde. Banho é uso externo: não beba o preparo.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Trabalhar com ervas secas por correspondência e estudar, só no papel, as plantas de veneno da tradição.',
        livros:[
          {id:'planilha-ervas-magicas', titulo:'Planilha de Ervas Mágicas', autor:'',
            nota:'Duas páginas de consulta: cada erva com o seu planeta, o seu elemento e o seu atributo tradicional. É a porta de entrada para as correspondências, que a trilha de filosofia explica de onde vêm. A lista inclui plantas venenosas, como a beladona: estar na tabela não é convite ao uso.',
            achar:[['planilha','ervas']]},
          {id:'garrafa-da-bruxa', titulo:'Garrafa da Bruxa', autor:'Minerva Siegel',
            nota:'A história das garrafas de bruxa, do século XVI para cá, e o modo de montar potes de intenção com ervas secas, sal e pequenos objetos. A edição da Estante é tradução automática. Onde a autora sugerir queimar algo ou lacrar com cera, vale o cuidado de sempre com o fogo.',
            achar:[['garrafa da bruxa']], prefere:['siegel','minerva']}
        ],
        pratica:{id:'p3',
          texto:'Monte uma garrafa de intenção com três ervas secas das suas fichas, escolhidas pela correspondência, e cole uma etiqueta com a data e a fase da Lua. Depois, só no papel, faça a ficha de uma planta de veneno da tradição, como a beladona, o meimendro, a mandrágora ou a datura: onde aparece na história, o que faz dela perigosa e por que as antigas a respeitavam.',
          dica:'Planta venenosa não se colhe, não se cultiva sem preparo e não se manipula: nesta trilha ela é assunto de estudo. Mantenha as suas garrafas longe de crianças e de animais.'}
      }
    ],
    fim:'Você percorreu a trilha da pharmakeia. As suas fichas são o começo de um herbário para a vida toda: continue acrescentando uma planta por vez, sempre com o nome certo e o cuidado ao lado. Leve as dúvidas ao Covil de Estudos.'
  },
  {
    id:'filosofia-teurgia',
    selo:'Terceira trilha',
    convite:'Aberta: sugerida depois da pharmakeia',
    leque:['teogonia','vidas-de-pitagoras','o-magus'],
    titulo:'Filosofia clássica e teurgia: a natureza pensada',
    resumo:'Quatro leituras em três etapas para entender de onde vêm as ideias que sustentam a prática: a pergunta dos gregos pela natureza, a filosofia como modo de vida e a simpatia que liga erva, pedra, astro e alma.',
    porque:'O Coven Physis não cultua divindades. Aqui os deuses dos poemas são lidos como os filósofos os leram, como forças e imagens da natureza, e a teurgia é estudada em chave filosófica: o trabalho da alma sobre si mesma, com a natureza por escada. A trilha é curta porque a Estante ainda não tem Platão, Plotino nem Jâmblico; ela cresce quando eles chegarem.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Ver como os gregos pensaram o nascimento do mundo antes da filosofia, e o que a magia já era em Homero.',
        livros:[
          {id:'teogonia', titulo:'Teogonia: a origem dos deuses', autor:'Hesíodo, com estudo e tradução de Jaa Torrano',
            nota:'O poema mais antigo dos gregos sobre o nascimento do mundo. Leia o começo como uma primeira física: antes de serem personagens, Caos, Terra e Eros são o vazio, o chão e a atração. Foi dessa pergunta, de onde tudo nasce, que partiram os primeiros filósofos, e a palavra deles para o que nasce e cresce por força própria era phýsis.',
            achar:[['teogonia']], prefere:['hesiodo','torrano']},
          {id:'homero-tempo-mito-magia', titulo:'Homero: tempo, mito e magia', autor:'Maria Regina Candido',
            nota:'Artigo curto de uma historiadora brasileira, publicado na revista Phoînix. Mostra como mito e magia andam juntos nos poemas de Homero. Ao ler, lembre dos phármaka da Odisseia: as ervas e misturas que curam, enfeitiçam ou envenenam. É por ali que a pharmakeia entra na literatura.',
            achar:[['tempo','mito','magia']], prefere:['candido','homero']}
        ],
        pratica:{id:'p1',
          texto:'Abra duas páginas do grimório. Na primeira, desenhe o começo da Teogonia como um mapa de forças, sem rostos: o Caos, a Terra, o Tártaro e Eros; depois a Noite e o Dia; depois o Céu, as Montanhas e o Mar que a Terra gera. Na segunda, desenhe os quatro elementos, que o filósofo Empédocles chamou de raízes de todas as coisas, e escreva onde cada um aparece na sua casa.',
          dica:'O trecho fica no começo do poema, mais ou menos entre os versos 116 e 132. O estudo de Torrano ajuda a ler.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Conhecer a filosofia como modo de vida: regra, medida e cuidado da alma.',
        livros:[
          {id:'vidas-de-pitagoras', titulo:'Vidas de Pitágoras', autor:'David Hernández de la Fuente',
            nota:'Em espanhol. Reúne e comenta os relatos antigos sobre Pitágoras, escritos séculos depois dele e cheios de lenda. Mostra uma escola em que filosofia era regra de vida: silêncio, medida, música, número e purificação dos hábitos. Leia com senso crítico e comece pelo estudo de abertura.',
            achar:[['vidas de pitagoras'],['vida de pitagoras']], prefere:['hernandez','fuente']}
        ],
        pratica:{id:'p2',
          texto:'Por sete noites, antes de dormir, faça o exame que a tradição atribui aos pitagóricos. Repasse o dia do começo ao fim e responda, no grimório, a três perguntas: em que eu errei? O que eu fiz? O que eu deixei de fazer? Sem se castigar e sem se elogiar: só ver. No oitavo dia, escolha uma única regra pequena para a semana seguinte.',
          dica:'As três perguntas vêm dos Versos de Ouro, um poema antigo de conselhos atribuído à escola de Pitágoras.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Entender a simpatia, a ideia de que as coisas da natureza se correspondem, e experimentar a contemplação.',
        livros:[
          {id:'o-magus', titulo:'O Magus', autor:'Francis Barrett',
            nota:'Publicado em 1801, reúne o que a Renascença herdou dos antigos sobre magia natural, em boa parte tirado de Agrippa. Leia só a primeira parte do Livro I, a de magia natural: simpatias e antipatias, e as virtudes atribuídas a ervas, pedras e metais. O restante traz magia cerimonial, cabala e conjurações, que não fazem parte do programa do Coven. É leitura de história das ideias, e não um manual: não reproduza as receitas. A tradução da Estante é automática e tropeça bastante.',
            achar:[['magus']], prefere:['barrett','francis']}
        ],
        pratica:{id:'p3',
          texto:'Monte no grimório a sua escada do Sol: uma planta (girassol, calêndula ou louro), uma pedra, um metal ou uma cor, um dia da semana, uma hora do dia e uma virtude que você liga a ele. Depois, em uma manhã, sente-se ao lado da planta ao nascer do Sol e fique dez minutos em silêncio, reparando como ela e você respondem à luz. Não peça nada: contemplar já é a prática.',
          dica:'Não olhe direto para o Sol. Proclo, filósofo do século V, usou o heliotrópio, a flor que se vira para o Sol, como imagem de que cada coisa se volta para a sua fonte do jeito que pode.'}
      }
    ],
    fim:'Você percorreu a trilha da filosofia. O que os antigos chamavam de teurgia começa onde esta trilha termina: na atenção, na medida e na escada de correspondências que você mesma(o) montou. Volte às perguntas sempre que a prática ficar automática, e leve ao Covil de Estudos o que encontrou.'
  },
  {
    id:'deuses-gregos',
    selo:'Estudo opcional',
    opcional:true,
    convite:'Estudo opcional: os deuses gregos pelas fontes',     // sem "requer": todas as trilhas ficam abertas
    leque:['mitologia-grega','teogonia','circle-hekate'],
    titulo:'Deuses gregos: do mito à devoção',
    resumo:'Nove leituras em três etapas: os mitos nas fontes gregas, os Mistérios e a filosofia que cresceram com eles e, por fim, o estudo de uma divindade com constância e respeito.',
    porque:'Estudo opcional, fora do programa do Coven Physis, que não cultua divindades. Fica aqui para quem quer conhecer os deuses pelo que os gregos deixaram escrito. Hekate atravessa a trilha inteira: repare onde ela aparece.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Conhecer os deuses, as gerações divinas e os heróis, lendo as fontes gregas com o apoio de um bom estudo.',
        livros:[
          {id:'mitologia-grega', titulo:'Mitologia Grega, volume 1', autor:'Junito de Souza Brandão',
            nota:'O grande estudo brasileiro sobre o tema. Começa pelo que é mito e rito, passa pela Grécia antes dos gregos, por Homero e Hesíodo, e chega às gerações divinas, sempre explicando a origem dos nomes. Deixe à mão durante toda a trilha, como livro de consulta.',
            achar:[['mitologia grega']], fora:['vol. 2','vol. 3','vol 2','vol 3','volume 2','volume 3','vol. ii','volume ii'], prefere:['junito','brandao','vol. 1','volume 1']},
          {id:'teogonia', titulo:'Teogonia: a origem dos deuses', autor:'Hesíodo, com estudo e tradução de Jaa Torrano',
            nota:'O poema mais antigo sobre o nascimento do mundo e dos deuses, do Caos ao reinado de Zeus. O estudo que abre o livro ajuda a ler o poema como pensamento religioso. No meio dele está o hino a Hekate, a fonte mais antiga sobre a Deusa.',
            achar:[['teogonia']], prefere:['hesiodo','torrano']},
          {id:'iliada', titulo:'Ilíada', autor:'Homero, na tradução de Odorico Mendes',
            nota:'Os deuses em ação: tomam partido, atendem preces, cobram o que lhes é devido. A tradução é do século XIX, em verso e em português antigo. Leia um canto por vez, reparando em como se reza, se jura e se oferece.',
            achar:[['iliada']], fora:['odisseia'], prefere:['homero','odorico']}
        ],
        pratica:{id:'p1',
          texto:'Abra duas páginas do grimório. Na primeira, desenhe as três gerações divinas da Teogonia: a de Urano, a de Crono e a de Zeus, com quem nasce de quem. Na segunda, copie com as suas palavras as honras que o hino a Hekate dá à Deusa na terra, no mar e no céu.',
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
          texto:'Releia o mito de Deméter e Perséfone e marque os três momentos de Hekate: quando ela ouve o rapto, quando procura Deméter com as tochas e quando passa a acompanhar Perséfone. Escreva o que cada gesto ensina sobre atravessar uma perda. Guarde a página e volte a ela na próxima Lua nova.',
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
            nota:'Em inglês. Reúne a história e a mitologia de Hekate a partir das fontes antigas: ancestrais, nomes, lugares de culto e símbolos. É o exemplo de como se estuda uma divindade antes de cultuá-la.',
            achar:[['circle for hekate']], prefere:['sorita','este']}
        ],
        pratica:{id:'p3',
          texto:'Escolha uma divindade e faça a ficha dela no grimório: nomes e epítetos, símbolos, oferendas tradicionais e as fontes em que aparece. Depois, durante um ciclo inteiro da Lua, reserve um momento por semana para ler um trecho sobre ela, deixar uma oferenda simples (água, pão, uma flor) e anotar o que percebeu.',
          dica:'Se acender vela, use um pires firme e fique por perto até ela apagar. Para Hekate, a Biblioteca tem o grupo Jardim de Hekate, com as plantas e os epítetos.'}
      }
    ],
    fim:'Você chegou ao fim deste estudo. A devoção, para quem a escolhe, continua depois do último livro: mantenha a ficha da sua divindade viva, volte às fontes sempre que surgir uma dúvida e conte no Covil de Estudos o que encontrou.'
  },
  {
    id:'hekate',
    selo:'Estudo opcional',
    opcional:true,
    convite:'Estudo opcional: o culto de Hekate pelas fontes',
    leque:['hekate-ctonica','caverna-de-hecate','hekates-cauldron'],
    titulo:'Hekate: a tocha, a chave e a encruzilhada',
    resumo:'Oito leituras sobre a Deusa, em português e em inglês, em três etapas: quem ela é pela história, o que ela ensina na escuridão e como se cultua no dia a dia.',
    porque:'Estudo opcional, fora do programa do Coven Physis, que não cultua divindades. Esta trilha parte do Circle for Hekate, de Sorita d\'Este, que está na trilha dos deuses gregos: se você ainda não leu, vale começar por ele. Aqui a ordem importa: primeiro a história, depois a sombra, e só então o rito.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Saber quem é Hekate pelas fontes e pela história, antes de qualquer rito.',
        livros:[
          {id:'hekate-ctonica', titulo:'Hekate, de deusa ctônica à deusa da feitiçaria', autor:'Tricia Magalhães Carnevale',
            nota:'Dissertação de mestrado em História, defendida na UERJ sob orientação de Maria Regina Candido, a autora do artigo sobre Homero da segunda trilha. Reúne os mitos, a arqueologia, os lugares de culto e o vocabulário da magia grega, e mostra como a Deusa dos atenienses virou a deusa da feitiçaria no imaginário do Ocidente. É leitura de estudo: vá por capítulos.',
            achar:[['hekate','ctonica']], prefere:['carnevale']},
          {id:'hecate-deusa-das-bruxas', titulo:'Hécate: a Deusa das Bruxas', autor:'Courtney Weber',
            nota:'Uma bruxa de hoje percorre a história, a família e os símbolos da Deusa e conta a própria caminhada com ela. É a ponte entre o estudo e a prática: traz ritos simples para o primeiro encontro. Compare o que ela afirma com o que você leu na dissertação.',
            achar:[['hecate','deusa das bruxas']], prefere:['weber']}
        ],
        pratica:{id:'p1',
          texto:'Faça a sua página de Hekate no grimório. Anote três fontes antigas em que ela aparece, cinco epítetos com o sentido de cada um e os símbolos que a acompanham: as tochas, a chave, o cão e a encruzilhada. Ao lado de cada informação, escreva de que livro ela veio.',
          dica:'O hino da Teogonia e o mito de Deméter e Perséfone, da segunda trilha, já são duas das fontes. Na Biblioteca, o grupo Jardim de Hekate mostra epítetos ligados às plantas.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Entrar na parte escura do ciclo: a Lua negra, a descida e o que precisa ser visto para poder sair.',
        livros:[
          {id:'misterios-da-lua-negra', titulo:'Mistérios da Lua Negra', autor:'Demetra George',
            nota:'A fase escura da Lua como tempo de recolhimento, fim e renovação, e as deusas ligadas a ela. O capítulo sobre Deméter e Perséfone retoma o mito da segunda trilha por outro ângulo. A leitura é de uma astróloga e pensadora de hoje, e não de uma historiadora: leia como interpretação.',
            achar:[['misterios da lua negra']], prefere:['demetra','george']},
          {id:'caverna-de-hecate', titulo:'Entrando na Caverna de Hécate', autor:'Cyndi Brannen',
            nota:'Um caminho de trabalho com a sombra em quinze passos, cada um sob um epíteto da Deusa, da encruzilhada à descida e ao retorno. A edição da Estante é uma tradução automática, e o texto tropeça em alguns trechos. O livro mexe fundo: leia devagar, um capítulo por vez.',
            achar:[['caverna de hecate'],['caverna','hekate']], prefere:['brannen']}
        ],
        pratica:{id:'p2',
          texto:'Na próxima Lua nova, faça a noite de Hekate. Limpe a casa e separe o que precisa sair da sua vida. Escreva em um papel o que você deixa para trás. Ponha uma oferenda simples no altar ou na soleira (alho, ovo, pão ou mel) e fique um tempo em silêncio, com uma única chama acesa. No dia seguinte, devolva a oferenda à terra e anote o que percebeu.',
          dica:'A data da Lua nova está na aba Lua. A vela fica em um pires firme, com você por perto. Se a leitura da Caverna tocar em dores antigas, respeite o seu ritmo e procure o apoio de um profissional.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Levar o culto para o dia a dia: o altar, as plantas, os ritos e a constância.',
        livros:[
          {id:'bruxaria-hekatina', titulo:'Bruxaria Hekatina', autor:'Marcia C. Silva',
            nota:'O guia brasileiro para começar: quem é a Deusa, os símbolos e as correspondências, como montar o altar, a devoção diária, as oferendas e as datas do mês e do ano. É o mais direto dos livros da trilha. Use como roteiro e ajuste ao que você aprendeu nas etapas anteriores.',
            achar:[['bruxaria hekatina']], prefere:['marcia']},
          {id:'hekates-garden', titulo:'Entering Hekate\'s Garden', autor:'Cyndi Brannen',
            nota:'Em inglês. A bruxaria das plantas sob Hekate, Circe e Medeia, com trinta e nove plantas, cada uma ligada a um epíteto. Várias são venenosas, e o livro descreve preparos com elas: fique no estudo e consulte a ficha de cada planta na Biblioteca antes de qualquer uso.',
            achar:[['hekates garden'],['hekate','garden']], prefere:['brannen']},
          {id:'hekates-cauldron', titulo:'Entering Hekate\'s Cauldron', autor:'Cyndi Brannen',
            nota:'Em inglês. O livro mais prático da autora: o altar e a chama, a Lua negra, a história e os títulos da Deusa, a feitura de feitiços e sigilos, os espíritos e a iniciação. Traz muitos ritos. Escolha um e fique nele até fazer sentido, em vez de tentar todos.',
            achar:[['cauldron','hekate']], prefere:['brannen']},
          {id:'banimento-de-hecate', titulo:'Banimento de Hécate e Pó de Sumiço', autor:'',
            nota:'Duas páginas, sem autoria: uma receita popular de origem italiana e uma oração de banimento. Leia como exemplo de magia de tradição oral, e repare no que ela tem em comum com o que os livros ensinam e no que não tem. Se for queimar papel, use um recipiente firme e fique por perto.',
            achar:[['banimento','hecate']]}
        ],
        pratica:{id:'p3',
          texto:'Escreva a sua própria prece a Hekate, com três epítetos escolhidos por você e um pedido simples. Monte um altar pequeno: uma chama, uma chave e uma planta segura do Jardim de Hekate, como alecrim, louro ou lavanda. Mantenha a prece por um ciclo inteiro da Lua, sempre na mesma hora, e anote o que acontecer.',
          dica:'Comece e termine na Lua nova. Ao fim do ciclo, releia no grimório as páginas das três trilhas.'}
      }
    ],
    fim:'Você chegou ao fim deste estudo sobre Hekate. Daqui em diante o caminho é seu: volte às fontes sempre que surgir uma dúvida e leve ao Covil de Estudos o que encontrou.'
  },
  {
    id:'wicca',
    selo:'Estudo opcional',
    opcional:true,
    convite:'Estudo opcional: comece quando quiser',     // sem "requer": não depende das outras trilhas
    leque:['misterios-wiccanos','wicca-para-todos','bruxa-solitaria'],
    titulo:'Wicca: do zero ao primeiro ritual',
    resumo:'Oito leituras para entender no que a Wicca acredita, como ela celebra a Deusa, o Deus e a Roda do Ano, e como montar o altar e os primeiros ritos por conta própria.',
    porque:'A Wicca é uma das religiões da bruxaria moderna, e não a única. É um estudo opcional, fora do programa do Coven Physis, aberto para quem quiser conhecê-la em qualquer ponto do caminho.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Entender o que é a Wicca, no que ela acredita e como se pratica sem coven.',
        livros:[
          {id:'wicca-para-todos', titulo:'Wicca para Todos', autor:'Claudiney Prieto',
            nota:'Um dos autores mais conhecidos da Wicca no Brasil apresenta a religião desde o começo: a Deusa e o Deus, o altar, o círculo, os sabás e os esbás. O livro é longo. Nesta etapa, leia os primeiros capítulos e deixe o compêndio de rituais do fim para consultar depois.',
            achar:[['wicca para todos']], prefere:['prieto']},
          {id:'guia-essencial-bruxa-solitaria', titulo:'Guia Essencial da Bruxa Solitária', autor:'Scott Cunningham',
            nota:'O clássico de quem pratica sem grupo: a teoria em linguagem direta, os instrumentos, o círculo e um ritual de base. A última parte é um livro das sombras pronto, o das Pedras Erguidas. Você volta a ele na etapa de prática.',
            achar:[['guia essencial','bruxa solitaria']], prefere:['cunningham']}
        ],
        pratica:{id:'p1',
          texto:'No seu grimório, explique com as suas palavras quem são a Deusa e o Deus para a Wicca, o que guarda cada um dos quatro elementos e o que diz a Rede Wiccana. Depois escreva uma frase sobre o que faz sentido para você e o que ainda não faz.',
          dica:'Não é prova. Escrever sem consultar mostra o que você já entendeu e o que vale reler.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Conhecer a teologia, as tradições e o simbolismo da Wicca, com senso crítico sobre a história que ela conta de si mesma.',
        livros:[
          {id:'wicca-religiao-da-deusa', titulo:'Wicca: a Religião da Deusa', autor:'Claudiney Prieto',
            nota:'O lado religioso da Wicca, com a Deusa no centro: os mitos, as faces e o culto. Ajuda a separar a religião da simples prática de feitiços. A edição da Estante é escaneada: aumente o zoom do leitor se a letra ficar pequena.',
            achar:[['religiao da deusa']], prefere:['prieto']},
          {id:'wicca-crencas-e-praticas', titulo:'Wicca: Crenças e Práticas', autor:'Gary Cantrell',
            nota:'As tradições da Wicca lado a lado, a ética (a Rede e a Regra de Três), a iniciação e a vida em coven, com ritos para quem pratica só e em grupo. Mostra como a religião funciona além da prática solitária.',
            achar:[['wicca','crencas'],['cantrell']], prefere:['cantrell']},
          {id:'misterios-wiccanos', titulo:'Os Mistérios Wiccanos', autor:'Raven Grimassi',
            nota:'O sentido simbólico dos sabás, dos instrumentos e dos mitos, e uma versão das origens antigas da Wicca. Essa parte histórica é contestada por quem pesquisa o assunto: leia como a tradição conta a própria história, e não como fato comprovado. Edição escaneada.',
            achar:[['misterios wiccanos']], prefere:['grimassi']}
        ],
        pratica:{id:'p2',
          texto:'Faça a sua tabela da Roda do Ano no hemisfério sul: os oito sabás, a data de cada um por aqui e o que se celebra. Compare com as datas dos livros, escritos para o hemisfério norte, e anote onde a história contada por eles pede cautela.',
          dica:'As datas do sul estão na Biblioteca, em Roda do Ano, e no Planner.'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Montar o altar, trabalhar com os elementos e conduzir um rito simples por conta própria.',
        livros:[
          {id:'magia-natural-cunningham', titulo:'Magia Natural', autor:'Scott Cunningham',
            nota:'Magia com o que a natureza oferece: terra, ar, fogo e água, pedras, árvores, nós, velas e espelhos. É material concreto para o altar e para os primeiros ritos. Com fogo e vela, vale o cuidado de sempre: base firme e você por perto.',
            achar:[['magia natural']], fora:['elementos','grimorio'], prefere:['cunningham']},
          {id:'bruxa-solitaria', titulo:'A Bruxa Solitária', autor:'Rae Beth',
            nota:'Cartas de uma bruxa a dois aprendizes, com ritos de sabás e de esbás para adaptar. Boa companhia para quem pratica sem grupo. Os ritos seguem as estações do hemisfério norte: troque as datas pelas daqui.',
            achar:[['bruxa solitaria']], fora:['guia essencial'], prefere:['rae beth']},
          {id:'livro-das-sombras-cunningham', titulo:'Wicca: o Livro das Sombras', autor:'Compilação, sem autoria definida',
            nota:'Uma compilação em português, com textos reunidos de sites sobre a Wicca: o neopaganismo, a caça às bruxas, incensos, as Luas do ano e tabelas dos planetas e dos dias. Costuma circular com o nome de Scott Cunningham, mas não é o livro dele. Use como caderno de consulta e como exemplo de organização. O seu livro das sombras é escrito por você.',
            achar:[['livro das sombras'],['book of shadows']], prefere:['cunningham']}
        ],
        pratica:{id:'p3',
          texto:'Monte um altar pequeno, com um objeto para cada elemento, e escreva um rito curto para o próximo esbá: abrir, dizer a que veio, agradecer e fechar. Faça o rito e registre no grimório o que planejou, o que aconteceu e o que mudaria.',
          dica:'A data da próxima Lua cheia está na aba Lua. Vela sempre em base firme e com você por perto. No Planner, cada dia tem um registro de ritual para isso.'}
      }
    ],
    fim:'Você conheceu a Wicca por dentro: no que ela acredita, como celebra e como se pratica. Fique com o que conversa com o seu caminho e leve as dúvidas ao Covil de Estudos.'
  },
  {
    id:'umbanda',
    selo:'Estudo opcional',
    opcional:true,
    convite:'Estudo opcional: comece quando quiser',
    leque:['lendas-africanas-orixas','livro-essencial-umbanda','candomble-bem-explicado'],
    titulo:'Umbanda e Candomblé: conhecer antes de visitar',
    resumo:'Nove leituras para entender a história da Umbanda, os orixás e o Candomblé, e chegar a um terreiro sabendo o que acontece ali e como se portar.',
    porque:'A Umbanda e o Candomblé são religiões brasileiras de matriz africana, com casas, sacerdócio e iniciação próprios. É um estudo opcional, fora do programa do Coven Physis: aqui se lê para conhecer e respeitar. Fundamento, mediunidade e iniciação se aprendem dentro de uma casa, com quem a dirige.',
    etapas:[
      {
        id:'e1', nome:'Fundamentos',
        objetivo:'Conhecer a história que a Umbanda conta de si, o vocabulário de um terreiro e os mitos dos orixás.',
        livros:[
          {id:'livro-essencial-umbanda', titulo:'O Livro Essencial de Umbanda', autor:'Ademir Barbosa Júnior',
            nota:'Um panorama didático: orixás, guias, linhas de trabalho, rituais e o vocabulário do terreiro. São mais de quinhentas páginas, feitas para consulta. Nesta etapa, leia as partes sobre a história, os orixás e os guias, e volte ao resto quando precisar.',
            achar:[['livro essencial','umbanda']], prefere:['barbosa']},
          {id:'historia-da-umbanda', titulo:'História da Umbanda', autor:'Apostila da Sociedade Espiritualista Mata Virgem',
            nota:'Cinco páginas de um curso de Umbanda, com a narrativa mais contada da fundação: Zélio de Moraes e o Caboclo das Sete Encruzilhadas, em 1908. Leia como o relato que muitas casas adotam, e não como a única história: pesquisadores apontam práticas parecidas antes dessa data.',
            achar:[['historia da umbanda']]},
          {id:'lendas-africanas-orixas', titulo:'Lendas Africanas dos Orixás', autor:'Pierre Fatumbi Verger',
            nota:'Mitos curtos dos orixás, recolhidos por Verger na tradição iorubá, com desenhos de Carybé. É a leitura mais leve da trilha e ajuda a entender por que cada orixá tem as suas cores, as suas comidas e os seus cantos.',
            achar:[['lendas africanas','orixas']], prefere:['verger']}
        ],
        pratica:{id:'p1',
          texto:'No seu grimório, faça um glossário com dez palavras que apareceram nas leituras (por exemplo: orixá, guia, gira, médium, terreiro, linha). Depois escolha três orixás e anote, para cada um, um mito que você leu e em qual livro ele está. Onde dois autores disserem coisas diferentes, registre as duas versões.',
          dica:'Cores, dias e comidas mudam de uma casa para outra. Divergência entre as fontes é dado de estudo, e não erro seu.'}
      },
      {
        id:'e2', nome:'Aprofundamento',
        objetivo:'Entender o culto aos orixás na África e na Bahia, o Candomblé e em que ele difere da Umbanda.',
        livros:[
          {id:'orixas-verger', titulo:'Orixás', autor:'Pierre Fatumbi Verger',
            nota:'O estudo clássico de Verger sobre o culto aos orixás na África e no Brasil: de onde vem cada um e como é cultuado lá e cá. O arquivo da Estante traz só o texto; as fotografias de campo estão na edição impressa. Liga os mitos da etapa anterior à religião como ela é vivida.',
            achar:[['verger','orixas']], fora:['lendas']},
          {id:'candomble-bem-explicado', titulo:'O Candomblé Bem Explicado', autor:'George Maurício (Odé Kileuy) e Vera de Oxaguiã',
            nota:'Dois sacerdotes explicam o Candomblé por dentro: as nações Bantu, Iorubá e Fon, a hierarquia da casa, a iniciação e as festas. É longo e serve de consulta. Leia para entender onde o Candomblé e a Umbanda se encontram e onde se separam.',
            achar:[['candomble bem explicado']]},
          {id:'umbanda-pe-no-chao', titulo:'Umbanda Pé no Chão', autor:'Norberto Peixoto',
            nota:'O dia a dia de um terreiro e a mediunidade, em um guia de estudos que o autor apresenta como orientado pelo espírito Ramatís. É uma vertente da Umbanda entre várias, próxima do espiritismo. Leia sabendo disso e compare com o que os outros livros dizem.',
            achar:[['umbanda pe no chao']]}
        ],
        pratica:{id:'p2',
          texto:'Em duas colunas, compare a Umbanda e o Candomblé: origem, quem dirige a casa, como se entra, a língua dos cantos e quem se manifesta no rito. Ao lado de cada linha, anote de qual livro veio a informação. Feche com três perguntas que as leituras ainda não responderam.',
          dica:'Não existe uma Umbanda só nem um Candomblé só. Se uma comparação não fechar, escreva "depende da casa".'}
      },
      {
        id:'e3', nome:'Prática',
        objetivo:'Ver de perto a rotina de quem se desenvolve como médium, o lugar das ervas e a conduta que uma casa espera de quem chega.',
        livros:[
          {id:'diario-medium-iniciante', titulo:'Diário de um Médium Iniciante', autor:'Leonardo Montes',
            nota:'O autor conta em primeira pessoa o próprio desenvolvimento mediúnico na Umbanda, com dúvidas e tropeços. Vale como relato de uma pessoa em uma casa, e mostra que esse caminho é acompanhado, e não solitário.',
            achar:[['diario','medium iniciante']]},
          {id:'magia-sete-ervas', titulo:'A Magia Divina das Sete Ervas Sagradas', autor:'Rubens Saraceni',
            nota:'As ervas segundo a Umbanda Sagrada, a escola de Rubens Saraceni. Outras casas usam as ervas de outro modo. Leia como estudo: banho de ervas é de uso externo, com teste na pele antes, e erva nenhuma substitui cuidado médico.',
            achar:[['magia divina','ervas sagradas']]},
          {id:'manual-doutrinario-umbandista', titulo:'Manual Doutrinário, Ritualístico e Comportamental Umbandista', autor:'Supervisão de Rubens Saraceni; coordenação de Lurdes de Campos Vieira',
            nota:'Doutrina, rito e conduta dentro do terreiro, em textos de vários autores da mesma escola de Saraceni. É longo: nesta trilha, leia as partes sobre comportamento e sobre o que se espera de quem frequenta. Cada casa tem as suas regras, e a regra da casa vale mais do que a do livro.',
            achar:[['manual doutrinario']]}
        ],
        pratica:{id:'p3',
          texto:'Escreva o seu roteiro de visita: como se informar sobre a casa antes de ir, o que vestir, o que não fazer e a quem perguntar na chegada. Se você quiser e houver uma casa de confiança por perto, vá a uma gira aberta ao público só para assistir, seguindo as regras de lá. Em casa, anote o que reconheceu das leituras e o que foi diferente.',
          dica:'Visitar não é compromisso, e ninguém precisa ir. Fotografar, filmar ou tocar em objetos do rito, só com a permissão da casa.'}
      }
    ],
    fim:'Você conheceu a Umbanda e o Candomblé pelos livros: a história, os orixás e a vida de um terreiro. O passo seguinte, se você quiser dar, é dentro de uma casa, com quem a dirige. Leve as dúvidas ao Covil de Estudos.'
  }
];
