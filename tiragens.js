// Grimório Arcano — Tiragens de tarot divinatório
// Cada posição responde um pedaço da pergunta: o que já aconteceu, como está, o que ajuda, o que atrapalha e para onde vai.
// O futuro que a carta mostra é a tendência do momento da leitura: se a atitude muda, o rumo muda. Nenhuma tiragem garante resultado.
window.TAROT_SPREADS=[
{
  id:'tres', name:'Três cartas', short:'3 cartas', cards:3, area:'geral',
  tagline:'A tiragem mais usada do tarot: passado, presente e futuro de uma pergunta.',
  quando:'Quando a pergunta é direta e você quer uma resposta rápida: como isso começou, como está e para onde vai. Serve para o estudo diário, para as perguntas do dia a dia e para abrir uma consulta.',
  intro:'Três cartas em linha contam uma história com começo, meio e fim. A primeira mostra o que já aconteceu e ainda pesa na situação, a segunda mostra como as coisas estão agora e a terceira mostra o desfecho mais provável se nada mudar no caminho. É a base da leitura divinatória: quem lê bem três cartas lê qualquer tiragem maior.',
  grid:{cols:3,rows:1},
  positions:[
    {n:1,label:'Passado',col:1,row:1,sentido:'O que já aconteceu e trouxe a situação até aqui. A causa, a origem ou o fato que ainda influencia a pergunta.',dica:'Carta de origem: explica por que a situação está assim',perguntas:['Que fato do passado esta carta descreve?','Isso já terminou ou ainda influencia a situação?']},
    {n:2,label:'Presente',col:2,row:1,sentido:'Como a situação está agora: as forças em jogo, o clima e o que a consulente tem nas mãos neste momento.',dica:'Carta do momento: mostra o que está em jogo hoje',perguntas:['O que está acontecendo agora, segundo esta carta?','Ela confirma o que foi contado ou mostra outra coisa?']},
    {n:3,label:'Futuro',col:3,row:1,sentido:'O desfecho mais provável se as coisas seguirem como estão. Tendência, não sentença: mudou a atitude, muda o rumo.',dica:'Carta de desfecho: é a que responde a pergunta',perguntas:['Qual é a resposta desta carta para a pergunta?','O que dá para fazer para confirmar ou mudar esse rumo?']}
  ],
  metodo:[
    'Formule uma pergunta clara, com assunto e prazo: "como fica meu trabalho nos próximos três meses?" rende mais do que "e o trabalho?".',
    'Embaralhe pensando na pergunta e tire três cartas, da esquerda para a direita.',
    'Leia primeiro a imagem: o que os personagens estão fazendo, para onde olham, o que está no chão. Para onde a figura do meio olha, a história pende.',
    'Leia cada carta no lugar dela, direita ou invertida, usando a ficha: o sentido geral e a área da pergunta (amor, dinheiro ou espiritualidade).',
    'Junte as três numa frase só: "Veio de (1), está em (2) e caminha para (3)".',
    'Dê a resposta em uma frase. Se ainda não couber, dê mais tempo à leitura.',
    'Registre a tiragem e volte depois para conferir o que se confirmou. É assim que se ganha segurança para prever.'
  ],
  relacoes:['Posições 1 e 3: cartas muito parecidas indicam situação que se repete. O futuro tende a reprisar o passado.','Posições 2 e 3: quando o naipe muda (de Copas para Espadas, de Ouros para Paus), o assunto muda de terreno no caminho: o que era sentimento vira conversa difícil, o que era dinheiro vira ação.','Arcano Maior na posição 3: desfecho forte, que não depende só da vontade de quem perguntou. Arcano Menor: desfecho do dia a dia, mais fácil de ajustar.'],
  exemplo:'Pergunta: "como fica a conversa que preciso ter com a minha sócia?". Passado: Cinco de Espadas (uma briga antiga que deixou mágoa). Presente: Dois de Espadas (as duas evitando o assunto, decisão travada). Futuro: A Justiça (a conversa acontece e termina em acordo justo, com tudo às claras). A resposta em uma frase: "a conversa sai e termina em acordo, desde que seja objetiva".'
},
{
  id:'peladan', name:'Tiragem de Péladan', short:'Péladan', cards:5, area:'geral',
  tagline:'Cinco cartas em cruz: o que ajuda, o que atrapalha, o caminho, o resultado e a síntese.',
  quando:'Quando existe uma pergunta objetiva ou uma decisão a tomar e você quer a resposta com os prós e os contras. É a tiragem clássica para perguntas do tipo "vai dar certo?".',
  intro:'A tiragem de Péladan (ou tiragem em cruz) é uma das mais tradicionais do tarot francês. Ela responde a uma pergunta mostrando o que joga a favor, o que joga contra, o caminho que a situação toma e o resultado. A quinta carta, no centro, é a síntese: resume a resposta e mostra o que está de fato em jogo. O resultado é a tendência do momento da leitura, e o caminho mostra o que ainda dá para ajustar.',
  grid:{cols:3,rows:3},
  positions:[
    {n:1,label:'A favor',col:1,row:2,sentido:'O que ajuda: pessoas, circunstâncias e forças que empurram a situação para dar certo.',dica:'Afirmação: o lado do sim',perguntas:['O que ou quem esta carta mostra ajudando?','Essa ajuda já está em uso ou ainda precisa ser acionada?']},
    {n:2,label:'Contra',col:3,row:2,sentido:'O que atrapalha: obstáculos, atrasos, pessoas ou atitudes que jogam contra o que foi perguntado.',dica:'Negação: o lado do não',perguntas:['Qual é o obstáculo que esta carta mostra?','Ele vem de fora ou de quem perguntou?']},
    {n:3,label:'Caminho',col:2,row:1,sentido:'Como a situação se desenrola e o que fazer. É o conselho das cartas para chegar ao melhor resultado.',dica:'Discussão: o desenrolar e o conselho',perguntas:['Que atitude esta carta aconselha?','Ela pede ação, espera ou cautela?']},
    {n:4,label:'Resultado',col:2,row:3,sentido:'A resposta: para onde a situação caminha se o conselho for seguido e nada de novo entrar na história.',dica:'Sentença: a resposta da pergunta',perguntas:['A carta responde sim, não ou depende?','O que da posição 3 muda esse resultado?']},
    {n:5,label:'Síntese',col:2,row:2,sentido:'O resumo da leitura e o que está de fato em jogo. Pode ser sorteada ou calculada: some os números das quatro cartas (se forem Arcanos Maiores) e reduza até 22 ou menos; 22 é O Louco.',dica:'Síntese: o tom geral da resposta',perguntas:['Esta carta confirma o resultado ou pede cautela?','O que ela acrescenta que as outras quatro não disseram?']}
  ],
  metodo:[
    'Escreva uma pergunta objetiva, com assunto e prazo: "a proposta de emprego dá certo até o meio do ano?".',
    'Tire as cartas 1 a 4 em cruz: esquerda, direita, cima, baixo.',
    'A síntese (5) pode ser a quinta carta sorteada ou a soma das quatro, quando forem Arcanos Maiores. Some os números, reduza até chegar a 22 ou menos (22 vale O Louco). No app, ao praticar, a quinta é sorteada e a soma aparece como curiosidade.',
    'Leia o eixo horizontal (1 e 2) como a balança: o que pesa a favor contra o que pesa contra.',
    'Leia o eixo vertical (3 e 4) como o caminho e a chegada: o conselho e o resultado.',
    'Só então leia a síntese e confira: ela reforça o resultado ou pede cautela?',
    'Feche com a resposta em uma frase: "sim, desde que…", "agora não, porque…", "depende de…".'
  ],
  relacoes:['Posições 1 e 2: quando a carta a favor é mais forte (um Arcano Maior contra um Menor), a balança pende para o sim. O inverso pende para o não.','Posições 3 e 4: caminho ativo (Cavaleiros, Paus, Mago) com resultado parado (Quatros, Enforcado, Lua) indica demora, mesmo com esforço.','Síntese do mesmo naipe das outras: a resposta é mesmo sobre aquela área. Síntese de naipe ausente: existe outro assunto por trás da pergunta.'],
  exemplo:'Pergunta: "abrir o meu próprio espaço de atendimento dá certo este ano?". A favor: Rainha de Paus (experiência e clientela que já confia). Contra: Nove de Espadas (medo e noites mal dormidas, mais do que obstáculo real). Caminho: A Temperança (transição aos poucos, sem largar tudo de uma vez). Resultado: Oito de Paus (movimento rápido assim que começar). Síntese: O Eremita (um caminho próprio, trilhado com calma). A resposta em uma frase: "sim, dá certo, se a mudança for gradual".'
},
{
  id:'celta', name:'Cruz Celta', short:'Cruz Celta', cards:10, area:'geral',
  tagline:'Dez posições para ler uma situação inteira: presente, obstáculo, passado, futuro, ambiente e resultado.',
  quando:'Quando o assunto é grande e você quer a leitura completa: o que está acontecendo, o que trava, de onde vem, para onde vai, quem influencia e como termina. Não é tiragem de rotina: é tiragem de consulta.',
  intro:'A Cruz Celta é a tiragem mais conhecida do Ocidente. A cruz da esquerda mostra a situação: o presente no centro, o obstáculo que o atravessa, a base, o passado recente, o que pode acontecer e o futuro próximo. O bastão da direita mostra quem pergunta e o que está em volta: a atitude da consulente, o ambiente, as esperanças e os medos e, no topo, o resultado. Lida na ordem, ela conta a história inteira de uma pergunta.',
  grid:{cols:4,rows:4},
  positions:[
    {n:1,label:'Situação',col:2,row:2,sentido:'O presente. Como a questão está neste momento e o que está no centro dela.',dica:'Carta central: o assunto da leitura',perguntas:['O que esta carta mostra sobre o momento atual?']},
    {n:2,label:'Obstáculo',col:2,row:2,cross:true,sentido:'O que cruza o caminho: o desafio, o atraso ou a força contrária. Lida sempre na posição normal.',dica:'Carta cruzada: o que precisa ser vencido',perguntas:['Qual é o obstáculo imediato?','Ele vem de uma pessoa, de uma circunstância ou de quem perguntou?']},
    {n:3,label:'Base',col:2,row:3,sentido:'O fundamento da situação. A causa mais antiga, o que sustenta tudo por baixo e nem sempre é dito.',dica:'Raiz da questão: a causa',perguntas:['O que está na origem dessa história?']},
    {n:4,label:'Passado recente',col:1,row:2,sentido:'O que acabou de acontecer e ainda pesa. O fato anterior a esta leitura, que já está indo embora.',dica:'O que está saindo de cena',perguntas:['Que acontecimento recente esta carta descreve?']},
    {n:5,label:'O que pode acontecer',col:2,row:1,sentido:'O melhor que a situação pode alcançar: a possibilidade aberta, o objetivo, o que está ao alcance sem estar garantido.',dica:'Coroa: o possível',perguntas:['O que esta carta mostra como possibilidade?','O que falta para ela se realizar?']},
    {n:6,label:'Futuro próximo',col:3,row:2,sentido:'O que vem a seguir, nas próximas semanas. A próxima etapa da história, não o fim dela.',dica:'O que está entrando em cena',perguntas:['Que acontecimento esta carta anuncia para breve?']},
    {n:7,label:'A consulente',col:4,row:4,sentido:'Como quem pergunta está dentro da situação: a atitude, a postura e o que ela mesma traz para a história.',dica:'A atitude de quem pergunta',perguntas:['Essa postura ajuda ou atrapalha o resultado?']},
    {n:8,label:'O ambiente',col:4,row:3,sentido:'As pessoas e as circunstâncias em volta: família, trabalho, a outra parte. Como o entorno influencia a questão.',dica:'As influências de fora',perguntas:['Quem ou o que em volta pesa nessa história?','Essa influência é a favor ou contra?']},
    {n:9,label:'Esperanças e medos',col:4,row:2,sentido:'O que a consulente mais deseja e mais teme no assunto. Muitas vezes é a mesma coisa vista de dois lados.',dica:'O que ela espera e teme',perguntas:['Qual é a esperança desta carta? E qual é o medo?']},
    {n:10,label:'Resultado',col:4,row:1,sentido:'O desfecho. Para onde a situação inteira caminha se tudo seguir como as outras nove cartas mostram.',dica:'A resposta final da leitura',perguntas:['Qual é a resposta da tiragem?','Que carta do mapa pode mudar esse desfecho?']}
  ],
  metodo:[
    'Formule um assunto amplo e um prazo: "minha vida profissional nos próximos seis meses", "o rumo desse relacionamento".',
    'Tire as cartas 1 a 6 em cruz: centro, a que atravessa (deitada sobre a primeira), base, esquerda, topo, direita.',
    'Tire as cartas 7 a 10 em coluna à direita, de baixo para cima.',
    'Leia o centro primeiro (1 e 2): o que está acontecendo e o que trava.',
    'Leia o eixo vertical da cruz (3 e 5): a causa embaixo e a possibilidade em cima. É o tamanho do caminho a percorrer.',
    'Leia o eixo horizontal (4 e 6) como a linha do tempo: o que sai de cena e o que entra.',
    'Leia o bastão (7 a 10) de baixo para cima: quem pergunta, quem está em volta, o que se espera e como termina.',
    'Compare 5 com 10 e 6 com 10. Ali está a resposta.',
    'Dê a resposta em uma frase e registre.'
  ],
  relacoes:['Posições 5 e 10: quando o possível e o resultado combinam, o melhor cenário se realiza. Quando chocam, a possibilidade existe, mas o rumo atual não leva até ela.','Posições 6 e 10: futuro próximo e resultado. Se divergem, o que vem agora é só uma etapa, e a história ainda vira.','Posições 7 e 8: a consulente e o ambiente. Cartas em conflito mostram alguém remando contra o entorno; cartas em acordo mostram apoio.','Posições 2 e 9: quando o obstáculo e o medo se parecem, o que trava a situação é o próprio receio.','Muitos Arcanos Maiores na tiragem: fase importante, com acontecimentos que não dependem só de quem pergunta.'],
  exemplo:'Assunto: "o rumo do meu relacionamento neste ano". Situação: Rainha de Copas atravessada por Oito de Espadas (muito afeto, mas uma das partes se sente presa). Base: Cinco de Copas (uma perda antiga que nunca foi conversada). Passado recente: Quatro de Copas (fase de desânimo). O que pode acontecer: Dez de Copas (vida em família, se houver acordo). Futuro próximo: Cavaleiro de Copas (um gesto de aproximação). A consulente: Força. O ambiente: Sete de Espadas (alguém em volta fala demais). Esperanças e medos: Os Enamorados. Resultado: A Estrela. A resposta em uma frase: "a relação se renova, depois de uma conversa que vem sendo adiada".'
},
{
  id:'ferradura', name:'Ferradura Financeira', short:'Ferradura', cards:7, area:'financeiro',
  tagline:'Sete cartas em arco para ler dinheiro, trabalho e negócios: de onde vem, o que trava e como termina.',
  quando:'Quando a pergunta é sobre dinheiro, emprego, negócio, compra ou dívida e você quer ver o caminho inteiro. O resultado é tendência, não extrato bancário: nenhuma carta garante dinheiro na conta, cara.',
  intro:'A ferradura é um arco de sete cartas que vai do passado ao resultado. Lida para a vida financeira, ela mostra como a situação chegou até aqui, como está, o que corre por baixo sem ninguém ver, o que trava, quem influencia, o que as cartas aconselham e para onde o dinheiro caminha. A sexta carta é a mais importante depois do resultado: é ela que diz o que fazer para o desfecho ser o melhor possível.',
  grid:{cols:5,rows:3},
  positions:[
    {n:1,label:'Passado financeiro',col:1,row:1,sentido:'Como a situação chegou até aqui: decisões, ganhos, perdas e hábitos que explicam o momento atual.',dica:'A origem da situação',perguntas:['Que fato ou decisão do passado esta carta descreve?','Isso ainda pesa no bolso de hoje?']},
    {n:2,label:'Situação atual',col:1,row:2,sentido:'Como o dinheiro e o trabalho estão agora: entradas, saídas, estabilidade ou aperto.',dica:'O retrato de hoje',perguntas:['O que esta carta mostra sobre o momento financeiro?']},
    {n:3,label:'O que está oculto',col:2,row:3,sentido:'O que corre por baixo e ainda não apareceu: uma oportunidade que não foi vista, um gasto escondido, uma informação que falta.',dica:'O que ainda não foi visto',perguntas:['O que esta carta revela que não estava na conta?','É oportunidade ou é risco?']},
    {n:4,label:'Obstáculo',col:3,row:3,sentido:'O que trava: uma dívida, um atraso, uma concorrência, uma habilidade que falta, uma conversa não feita.',dica:'O que trava o dinheiro',perguntas:['Qual é o obstáculo concreto?','Ele se resolve com ação, com tempo ou com ajuda?']},
    {n:5,label:'Pessoas e ambiente',col:4,row:3,sentido:'Quem influencia a situação: sócio, cliente, chefe, família, mercado. Mostra se o entorno ajuda ou atrapalha.',dica:'Quem pesa na história',perguntas:['Que pessoa ou circunstância esta carta descreve?','Dá para contar com ela?']},
    {n:6,label:'Conselho',col:5,row:2,sentido:'O que fazer. A atitude que as cartas indicam para o melhor resultado: organizar, cobrar, esperar, investir, cortar, pedir ajuda.',dica:'O que as cartas aconselham',perguntas:['Qual é a ação mais concreta que esta carta pede?']},
    {n:7,label:'Resultado',col:5,row:1,sentido:'Para onde a situação financeira caminha se o conselho for seguido. Tendência, não extrato bancário.',dica:'A resposta da pergunta',perguntas:['A carta mostra ganho, perda, demora ou estabilidade?','O que da posição 6 confirma ou muda esse rumo?']}
  ],
  metodo:[
    'Faça uma pergunta com assunto e prazo: "como ficam as minhas finanças até o fim do ano?", "esse negócio vale a pena?".',
    'Disponha as sete cartas em U: duas descendo à esquerda (1 e 2), três na base (3, 4 e 5), duas subindo à direita (6 e 7).',
    'Leia a descida (1 e 2) como a história: de onde vem e como está.',
    'Leia a base (3, 4 e 5) como o que precisa ser enfrentado: o que está oculto, o obstáculo e as pessoas envolvidas.',
    'Leia a subida (6 e 7) como a saída: o conselho e o resultado.',
    'Compare 1 com 7: se o resultado repete o passado, a situação ainda não mudou de rumo.',
    'Feche com a resposta em uma frase e uma ação concreta tirada da posição 6.'
  ],
  relacoes:['Posições 3 e 4: o oculto e o obstáculo. Quando combinam, o que trava ainda nem foi percebido.','Posições 4 e 6: obstáculo e conselho. Se o conselho não encosta no obstáculo, releia: o problema pode ser outro.','Posições 5 e 7: quando as pessoas em volta e o resultado são do mesmo naipe, o desfecho depende de alguém.','Muitos Ouros: o assunto é mesmo dinheiro e trabalho. Ouros ausentes numa tiragem financeira: a questão por trás é outra (Copas, afeto; Espadas, conflito; Paus, vontade).'],
  exemplo:'Pergunta: "consigo aumentar o preço do meu atendimento sem perder clientes?". Passado: Seis de Ouros (sempre deu desconto e fez favor). Atual: Valete de Ouros (ainda cobrando como iniciante). Oculto: Rainha de Copas invertida (medo de desagradar pesa mais que a conta). Obstáculo: Quatro de Ouros (receio de perder quem já paga pouco). Pessoas: Oito de Espadas (clientes acostumados ao preço antigo). Conselho: O Imperador (tabela, contrato e limite). Resultado: Nove de Ouros (renda mais estável). A resposta em uma frase: "sim, com tabela clara; alguns clientes saem e os que ficam sustentam o novo preço".'
},
{
  id:'afrodite', name:'Templo de Afrodite', short:'Afrodite', cards:7, area:'amor',
  tagline:'Sete cartas em forma de templo para ler uma relação: o que cada um pensa, sente e quer, e para onde ela vai.',
  quando:'Quando a pergunta é sobre amor: uma relação em andamento, um começo, um afastamento ou uma volta. É a tiragem clássica para ver os dois lados da história.',
  intro:'O Templo de Afrodite coloca os dois lados de uma relação frente a frente. A coluna da esquerda é de quem pergunta e a da direita é da outra pessoa. Cada linha lê um plano: o pensamento, o sentimento e o desejo. No topo, a sétima carta mostra para onde a relação caminha. A leitura mostra como cada um está na relação hoje. Ela orienta, mas não substitui a conversa entre os dois.',
  grid:{cols:3,rows:4},
  positions:[
    {n:7,label:'Futuro: para onde a relação vai',col:2,row:1,sentido:'O frontão do templo. O rumo da relação se os dois seguirem como as seis cartas mostram.',dica:'A resposta da leitura',perguntas:['A carta mostra união, afastamento, espera ou recomeço?','Que carta de baixo explica esse rumo?']},
    {n:1,label:'O que você pensa',col:1,row:2,sentido:'O plano mental de quem pergunta: o que ela acha da relação, o que planeja e o que diz para si mesma.',dica:'Você, no plano da razão',perguntas:['O que esta carta mostra sobre as suas ideias a respeito da relação?']},
    {n:2,label:'O que a pessoa pensa',col:3,row:2,sentido:'O plano mental da outra pessoa: como ela vê a relação, o que planeja e o que a preocupa.',dica:'A outra pessoa, no plano da razão',perguntas:['Como a outra pessoa está pensando nessa relação?','Combina com o que ela diz?']},
    {n:3,label:'O que você sente',col:1,row:3,sentido:'O plano do coração de quem pergunta: o sentimento verdadeiro, mesmo quando é diferente do que ela pensa.',dica:'Você, no plano do sentimento',perguntas:['O que você sente de fato, segundo esta carta?']},
    {n:4,label:'O que a pessoa sente',col:3,row:3,sentido:'O plano do coração da outra pessoa: o sentimento que ela tem hoje, declarado ou não.',dica:'A outra pessoa, no plano do sentimento',perguntas:['Que sentimento esta carta mostra?','Ele está sendo demonstrado ou guardado?']},
    {n:5,label:'O que você quer',col:1,row:4,sentido:'O plano do desejo de quem pergunta: a atração, o que ela busca na prática e o que está disposta a fazer.',dica:'Você, no plano do desejo e da ação',perguntas:['O que você quer dessa relação, de verdade?']},
    {n:6,label:'O que a pessoa quer',col:3,row:4,sentido:'O plano do desejo da outra pessoa: a atração e o que ela pretende fazer com a relação.',dica:'A outra pessoa, no plano do desejo e da ação',perguntas:['O que a outra pessoa quer e está disposta a fazer?']}
  ],
  metodo:[
    'Faça a pergunta pensando na relação e na pessoa: "como está a minha relação com ele?", "essa história tem futuro?".',
    'Monte o templo: o futuro (7) no topo, depois duas colunas de cima para baixo: 1 e 2, 3 e 4, 5 e 6.',
    'Leia a coluna da esquerda (1, 3, 5): o que você pensa, sente e quer.',
    'Leia a coluna da direita (2, 4, 6): o que a outra pessoa pensa, sente e quer.',
    'Leia cada linha como um par: 1 e 2 (as ideias), 3 e 4 (os sentimentos), 5 e 6 (os desejos). Onde as cartas combinam, há sintonia; onde chocam, está o nó da relação.',
    'Só no fim leia o frontão (7): para onde a relação vai.',
    'Dê a resposta em uma frase e registre para conferir depois.'
  ],
  relacoes:['Posições 3 e 4: os sentimentos. Cartas de Copas dos dois lados indicam afeto correspondido; Copas de um lado e Espadas do outro indicam um que sente e outro que se defende.','Posições 2 e 4: quando o que a pessoa pensa e o que ela sente são opostos, ela mesma está dividida, e a resposta demora.','Posições 5 e 6: desejos parecidos sustentam a relação mesmo com ideias diferentes; desejos opostos pesam mais que o sentimento.','Cartas da corte na coluna da direita: descrevem o jeito da pessoa ou apontam uma terceira pessoa na história. Confira com as cartas vizinhas.','Arcano Maior no frontão (7): rumo forte, que marca a vida dos dois. Arcano Menor: fase da relação, que ainda pode mudar.'],
  exemplo:'Pergunta: "ele e eu temos futuro depois desse afastamento?". Você pensa: A Imperatriz (quer construir e cuidar). Ele pensa: Cavaleiro de Paus (cabeça em viagem, trabalho e liberdade). Você sente: Dois de Copas (afeto verdadeiro). Ele sente: Quatro de Copas (carinho, mas desanimado e fechado). Você quer: Dez de Copas (vida a dois). Ele quer: O Louco (leveza, sem plano fechado). Futuro: A Estrela. A resposta em uma frase: "há sentimento dos dois lados e a relação pode se renovar, mas no ritmo dele, sem cobrança de plano agora".'
},
{
  id:'mandala', name:'Mandala Astrológica', short:'Mandala', cards:13, area:'geral', layout:'wheel',
  tagline:'Doze casas em círculo e uma carta no centro: a previsão de cada área da vida num período.',
  quando:'Em virada de ano, de semestre ou de mês, ou no aniversário, quando você quer a previsão de todas as áreas de uma vez: amor, dinheiro, trabalho, família, saúde do dia a dia e espiritualidade.',
  intro:'A mandala usa as doze casas da astrologia como doze áreas da vida e coloca uma décima terceira carta no centro. Cada casa mostra o que o período escolhido traz para aquela área, e o centro dá o tom do período inteiro. É a tiragem tradicional de previsão para o ano, o semestre ou o mês. Leia como tendência: a carta mostra o clima de cada área, e você escolhe onde agir.',
  grid:{cols:5,rows:5},
  variantes:[
    {id:'anual',label:'Anual',texto:'Previsão de um ciclo inteiro. Cada casa mostra o tema que acompanha aquela área ao longo do ano. Leia o centro como a carta do ano. Boa para fazer na virada do ano ou no aniversário, e para voltar a cada três meses e conferir o que se confirmou.'},
    {id:'semestral',label:'Semestral',texto:'Previsão de seis meses. O foco passa a ser o movimento: em que áreas as coisas andam e em quais ficam paradas. Compare com a mandala anual, se tiver: a casa que mudou de naipe é onde a situação andou.'},
    {id:'mensal',label:'Mensal',texto:'Previsão curta. As doze casas mostram o clima do mês em cada área. Dê atenção às duas ou três casas com Arcanos Maiores ou cartas da corte: é ali que o mês se decide. O centro é o conselho do mês.'}
  ],
  positions:[
    {n:1,label:'Casa 1 · Você',sentido:'Como você entra no período: disposição, aparência, o jeito de se colocar no mundo.',dica:'A sua energia no período',perguntas:['Com que disposição você atravessa esse período?']},
    {n:2,label:'Casa 2 · Dinheiro',sentido:'Ganhos, gastos e bens. Como o dinheiro se comporta no período.',dica:'O que entra e o que sai',perguntas:['A carta mostra ganho, aperto ou estabilidade?']},
    {n:3,label:'Casa 3 · Comunicação',sentido:'Conversas, estudos, notícias, irmãos, vizinhos e pequenas viagens.',dica:'Notícias, contatos e estudos',perguntas:['Que notícia ou conversa esta carta anuncia?']},
    {n:4,label:'Casa 4 · Lar e família',sentido:'A casa, a família, as raízes e as questões de moradia.',dica:'A vida em casa',perguntas:['O que muda ou pede cuidado dentro de casa?']},
    {n:5,label:'Casa 5 · Romance e prazer',sentido:'Namoro, paixão, filhos, criatividade, diversão e tudo o que dá alegria.',dica:'Amor leve e alegria',perguntas:['O que esta carta traz para o coração e para o lazer?']},
    {n:6,label:'Casa 6 · Rotina e trabalho diário',sentido:'O dia a dia, as tarefas, o emprego, os hábitos e os cuidados com o corpo. Tarot não dá diagnóstico: questão de saúde é com profissional de saúde.',dica:'O ritmo do dia a dia',perguntas:['Como fica a rotina de trabalho e de cuidados no período?']},
    {n:7,label:'Casa 7 · Relacionamentos',sentido:'Casamento, namoro firme, sociedades e contratos. A outra parte nas suas relações.',dica:'Parcerias e compromissos',perguntas:['O que o período traz para as suas parcerias?']},
    {n:8,label:'Casa 8 · Crises e transformação',sentido:'O que termina e recomeça, heranças, dinheiro partilhado, intimidade e mudanças profundas.',dica:'O que acaba para algo começar',perguntas:['O que precisa terminar nesse período?']},
    {n:9,label:'Casa 9 · Viagens e fé',sentido:'Viagens longas, estudos superiores, espiritualidade, justiça e novos horizontes.',dica:'Expansão e espiritualidade',perguntas:['Que horizonte esta carta abre?']},
    {n:10,label:'Casa 10 · Carreira',sentido:'Profissão, reconhecimento, reputação e o lugar que você ocupa no mundo.',dica:'O rumo da vida profissional',perguntas:['A carta mostra avanço, mudança ou espera na carreira?']},
    {n:11,label:'Casa 11 · Amizades e projetos',sentido:'Amigos, grupos, apoios e os planos para o futuro.',dica:'Apoios e planos',perguntas:['Com quem você pode contar no período?']},
    {n:12,label:'Casa 12 · O que está oculto',sentido:'O que corre nos bastidores: segredos, provas, cansaço, inimigos discretos e o que pede recolhimento.',dica:'Bastidores e provas',perguntas:['O que esta carta avisa que está escondido?']},
    {n:13,label:'Centro · Síntese',center:true,sentido:'A carta do período. O tom geral e o conselho que vale para as doze áreas.',dica:'A carta do período',perguntas:['Se o período inteiro tivesse um só tema, qual seria?']}
  ],
  metodo:[
    'Escolha o período: anual, semestral ou mensal. O desenho é o mesmo, muda o prazo da previsão.',
    'Disponha as doze cartas em círculo, em sentido anti-horário a partir da esquerda (casa 1 às nove horas do relógio), como no mapa astral.',
    'Coloque a décima terceira no centro.',
    'Leia primeiro o centro: ele dá o tom do período.',
    'Depois leia casa por casa, usando a área certa da ficha: amor nas casas 5 e 7, dinheiro nas casas 2, 6 e 10, espiritualidade nas casas 9 e 12.',
    'Leia os eixos: 1 e 7 (você e o outro), 4 e 10 (casa e carreira), 2 e 8 (o seu dinheiro e o dinheiro partilhado), 3 e 9 (o perto e o longe), 5 e 11 (romance e amizades), 6 e 12 (rotina e bastidores).',
    'Marque as casas com Arcanos Maiores ou cartas da corte: são as áreas com os acontecimentos mais fortes do período.',
    'Registre e volte à mandala no meio do período para conferir o que se confirmou.'
  ],
  relacoes:['Eixo 1 e 7: você e as parcerias. Cartas opostas indicam um período de ajuste entre o que você quer e o que a relação pede.','Eixo 4 e 10: casa e carreira. Carta forte numa e fraca na outra mostra para que lado o período puxa.','Eixo 2 e 8: quando as duas casas trazem Ouros, o assunto do período é dinheiro.','Centro repetindo o naipe de uma casa: aquela área é o eixo do período.','Arcanos Maiores concentrados numa região da roda: é ali que estão os acontecimentos mais importantes.'],
  exemplo:'Mandala mensal com centro em A Lua: mês de coisas pouco claras, que pede cautela com promessas. Casa 2 com Seis de Ouros (entra uma ajuda ou um pagamento atrasado). Casa 7 com Dois de Copas (aproximação na vida a dois). Casa 10 com Oito de Paus (notícia rápida no trabalho). Casa 12 com Sete de Espadas (alguém não está dizendo tudo). A resposta em uma frase: "mês bom para o amor e para o bolso, com atenção a conversa atravessada no trabalho".'
}
];
