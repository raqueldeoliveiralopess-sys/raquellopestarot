// Cartões de uso imediato, organizados pelos módulos do treinamento de habilidades em DBT. Textos autorais que descrevem como praticar cada habilidade;
// não reproduzem fichas dos manuais. `origin` distingue técnica descrita na fonte de adaptação deste app.

export interface SkillStep {
  label: string;
  text: string;
  /** Campo de escrita opcional. Nunca é obrigatório preencher. */
  field?: string;
  example?: string;
}

export interface Skill {
  id: string;
  title: string;
  summary: string;
  origin: 'original' | 'adaptacao';
  originNote: string;
  quick: boolean;
  /** Módulo do treinamento de habilidades a que a ferramenta pertence. */
  module: SkillModule;
  /** Só aparece quando a usuária procura: fica fora da trilha e nunca é sugerida como habilidade do dia. */
  onDemand?: boolean;
  /** Cuidado de segurança mostrado antes dos passos. */
  caution?: string;
  steps: SkillStep[];
}

export type SkillModule = 'mindfulness' | 'tolerancia' | 'regulacao' | 'interpessoal' | 'geral';

export const MODULE_LABEL: Record<SkillModule, { name: string; about: string }> = {
  mindfulness: { name: 'Mindfulness', about: 'Estar presente, de propósito e sem julgar.' },
  tolerancia: { name: 'Tolerância ao mal-estar', about: 'Atravessar um momento difícil sem piorar a situação, e aceitar o que não dá para mudar agora.' },
  regulacao: { name: 'Regulação emocional', about: 'Entender as emoções, mudar as que não ajudam e cuidar da base.' },
  interpessoal: { name: 'Efetividade interpessoal', about: 'Pedir, recusar e cuidar das relações mantendo o autorrespeito.' },
  geral: { name: 'Habilidades gerais', about: 'Olhar um episódio com calma e escolher um caminho.' },
};
export const MODULE_ORDER: SkillModule[] = ['mindfulness', 'tolerancia', 'regulacao', 'interpessoal', 'geral'];

const EX = 'Exemplo genérico — não é um fato sobre você: ';

export const SKILLS: Skill[] = [
  {
    id: 'stop', title: 'STOP', summary: 'Uma pausa entre o impulso e a ação.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Habilidade de tolerância ao mal-estar da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Pare', text: 'Não faça nada por um instante. Não envie, não responda, não decida.' },
      { label: 'Dê um passo atrás', text: 'Afaste-se um pouco da situação. Respire. Se ajudar, deixe o celular de lado.' },
      { label: 'Observe', text: 'O que está acontecendo fora e dentro de você, sem julgar?', field: 'observo' },
      { label: 'Prossiga com atenção', text: 'Qual passo combina com os seus valores — e não só com o impulso?', field: 'proximo-passo' },
    ],
  },
  {
    id: 'autovalidacao', title: 'Autovalidação', summary: 'Reconhecer o que sente, sem se julgar.', origin: 'original', quick: true, module: 'interpessoal',
    originNote: 'Validação é um princípio central da DBT (Linehan, 2015). Frases próprias deste app.',
    steps: [
      { label: 'Nomear', text: '“Estou sentindo…” — uma palavra basta.', field: 'sinto' },
      { label: 'Reconhecer', text: 'Posso reconhecer isso sem me julgar. Sentir não é o mesmo que estar certa sobre os fatos, e também não é um erro.' },
      { label: 'Escolher', text: 'Posso escolher o próximo passo. Validar a emoção não obriga a seguir o impulso.' },
    ],
  },
  {
    id: 'mente-sabia', title: 'Mente Sábia', summary: 'Juntar o que sinto e o que sei.', origin: 'original', quick: true, module: 'mindfulness',
    originNote: 'Conceito de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Emoção', text: 'O que a emoção está dizendo agora?', field: 'emocao' },
      { label: 'Razão', text: 'O que os fatos dizem?', field: 'razao' },
      { label: 'As duas juntas', text: 'Respire devagar. Considerando as duas coisas, o que parece sensato?', field: 'sensato' },
    ],
  },
  {
    id: 'verificar-fatos', title: 'Verificar os fatos', summary: 'Separar o que aconteceu do que eu concluí.', origin: 'original', quick: true, module: 'regulacao',
    originNote: 'Habilidade de regulação emocional da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O que aconteceu?', text: 'Só o que uma câmera registraria.', field: 'fato', example: EX + '“a mensagem ainda não foi respondida”.' },
      { label: 'O que eu concluí?', text: 'A interpretação que veio junto.', field: 'interpretacao' },
      { label: 'Outras explicações', text: 'Existe pelo menos uma outra explicação possível?', field: 'alternativas' },
      { label: 'E agora?', text: 'A intensidade do que sinto combina com os fatos? O que faz sentido fazer?', field: 'proximo-passo' },
    ],
  },
  {
    id: 'fast', title: 'FAST', summary: 'Manter o autorrespeito numa conversa.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Habilidade de efetividade interpessoal da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Justa', text: 'Ser justa com a outra pessoa e com você.' },
      { label: 'Sem desculpas em excesso', text: 'Não pedir desculpas por sentir, por discordar ou por existir. Reparar quando houver erro de fato.' },
      { label: 'Fiel aos valores', text: 'Que valor seu está em jogo aqui?', field: 'valor' },
      { label: 'Verdadeira', text: 'Dizer a verdade, sem jogos, exageros ou testes.', field: 'o-que-direi' },
    ],
  },
  {
    id: 'acao-valores', title: 'Ação coerente com valores', summary: 'Um passo pequeno na direção do que importa.', origin: 'adaptacao', quick: false, module: 'regulacao',
    originNote: 'Adaptação autoral inspirada no trabalho com valores da DBT e na etapa I do LIVE.',
    steps: [
      { label: 'Um valor', text: 'Escolha um valor seu que importa hoje.', field: 'valor' },
      { label: 'Um passo', text: 'Qual é o menor passo possível nessa direção?', field: 'passo' },
      { label: 'Feito é feito', text: 'Se fizer, vale. Se não fizer, o valor continua sendo seu.' },
    ],
  },
  {
    id: 'cope-ahead', title: 'Plano para obstáculos', summary: 'Combinar antes o que fazer se algo atrapalhar.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Habilidade “Cope Ahead” da DBT (Linehan, 2015); corresponde à etapa E do LIVE. Texto próprio.',
    steps: [
      { label: 'Se acontecer…', text: 'Qual situação costuma atrapalhar?', field: 'trigger', example: EX + '“se eu estiver cansada”.' },
      { label: '…então eu…', text: 'Qual resposta simples você quer ter pronta?', field: 'action', example: EX + '“faço a versão de 2 minutos”.' },
      { label: '…ou então…', text: 'Uma alternativa, caso a primeira não dê.', field: 'alternative', example: EX + '“descanso”.' },
    ],
  },
  {
    id: 'autoconforto', title: 'Autoconforto sensorial', summary: 'Acalmar-se pelos cinco sentidos.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Habilidade de tolerância ao mal-estar da DBT (Linehan, 2015). Sugestões próprias.',
    steps: [
      { label: 'Escolha um sentido', text: 'Visão: uma imagem bonita ou a luz mais baixa. Audição: um som calmo. Olfato: um cheiro bom. Paladar: algo gostoso, devagar. Tato: uma coberta, água morna.' },
      { label: 'Fique um pouco', text: 'Um ou dois minutos só com essa sensação. Não precisa resolver nada agora.' },
    ],
  },
  {
    id: 'pequenos-prazeres', title: 'Pequenos prazeres', summary: 'Uma coisa agradável e curta, agora.', origin: 'adaptacao', quick: true, module: 'regulacao',
    originNote: 'Adaptação autoral de “acumular experiências positivas” (DBT) e da etapa L do LIVE.',
    steps: [
      { label: 'Escolha uma', text: 'Uma música. Um gole de algo gostoso. Olhar pela janela. Um cheiro bom. Esticar o corpo.' },
      { label: 'Só notar', text: 'Foi agradável, neutro, ou não deu para perceber? Qualquer resposta serve.', field: 'notei' },
    ],
  },
  {
    id: 'analise-cadeia', title: 'Análise em cadeia (curta)', summary: 'Olhar um episódio elo por elo. Opcional.', origin: 'original', quick: false, module: 'geral',
    originNote: 'Versão curta e opcional da análise em cadeia da DBT (Linehan, 2015). Todos os campos podem ficar em branco.',
    steps: [
      { label: 'Vulnerabilidades (opcional)', text: 'Algo deixava você mais sensível? Sono, fome, cansaço, dor.', field: 'vulnerabilidades' },
      { label: 'Evento observável', text: 'O que aconteceu, do jeito que uma câmera veria.', field: 'evento' },
      { label: 'Interpretação', text: 'O que você pensou que aquilo significava.', field: 'interpretacao' },
      { label: 'Emoção', text: 'O que você sentiu.', field: 'emocao' },
      { label: 'Impulso', text: 'O que deu vontade de fazer. Vontade não é ação.', field: 'impulso' },
      { label: 'Comportamento (se ocorreu)', text: 'O que você de fato fez — se fez algo.', field: 'comportamento' },
      { label: 'Consequência', text: 'O que aconteceu depois, ou o que poderia acontecer.', field: 'consequencia' },
      { label: 'Alternativa', text: 'Em que elo caberia outra resposta? Qual?', field: 'alternativa' },
      { label: 'Reparação (opcional)', text: 'Há algo a reparar — com você ou com alguém — sem humilhação?', field: 'reparacao' },
    ],
  },
  // ───────── Habilidades gerais ─────────
  {
    id: 'opcoes-problema', title: 'Quatro caminhos diante de um problema', summary: 'Resolver, mudar o que sinto, tolerar — ou ficar como está.', origin: 'original', quick: false, module: 'geral',
    originNote: 'Baseado nas opções para lidar com qualquer problema, das habilidades gerais da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O problema, em uma linha', text: 'O que está incomodando, do jeito mais simples possível.', field: 'problema' },
      { label: 'Dá para resolver?', text: 'Se a situação pode mudar, o caminho é agir sobre ela: uma conversa, um pedido, um passo prático. Veja “Solução de problemas” e “DEAR MAN”.' },
      { label: 'Dá para sentir de outro jeito?', text: 'Se a situação fica, às vezes a resposta emocional pode mudar. Veja “Verificar os fatos” e “Ação oposta”.' },
      { label: 'Dá para tolerar?', text: 'Se nem a situação nem a emoção mudam agora, resta atravessar sem piorar. Veja “Aceitação radical” e as ferramentas de crise.' },
      { label: 'Qual caminho hoje?', text: 'Não escolher também é um caminho — só que costuma manter tudo igual. Qual deles cabe hoje?', field: 'caminho' },
    ],
  },
  {
    id: 'elos-perdidos', title: 'O que faltou? (elos perdidos)', summary: 'Quando eu queria ter feito algo e não fiz.', origin: 'original', quick: false, module: 'geral',
    originNote: 'Versão curta da análise de elos perdidos (missing links) da DBT (Linehan, 2015). Texto próprio. Serve para entender, não para se cobrar.',
    steps: [
      { label: 'Eu sabia?', text: 'Eu sabia o que era esperado ou o que eu queria fazer? Se não, o que atrapalhou saber?', field: 'sabia' },
      { label: 'Eu queria?', text: 'Na hora, eu estava disposta a fazer? Se não, o que pesou contra?', field: 'queria' },
      { label: 'Eu lembrei?', text: 'A ideia me veio à cabeça no momento certo? Se não, o que ajudaria a lembrar?', field: 'lembrei' },
      { label: 'O que entrou no meio?', text: 'Se eu sabia, queria e lembrei: o que atrapalhou na prática?', field: 'obstaculo' },
      { label: 'Um ajuste', text: 'Um ajuste pequeno para a próxima vez. Só um.', field: 'ajuste', example: EX + '“deixar o material separado na véspera”.' },
    ],
  },

  {
    id: 'plano-de-pratica', title: 'Planejar e rever a prática', summary: 'Escolher o que treinar na semana e olhar depois como foi.', origin: 'adaptacao', quick: false, module: 'geral',
    originNote: 'Adaptação autoral da orientação, revisão de tarefas e compromisso com a prática descritos no treinamento de habilidades em DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Uma ou duas habilidades', text: 'Escolha uma ou duas habilidades para a semana. Poucas, para dar tempo de treinar de verdade.', field: 'habilidades' },
      { label: 'Onde e quando', text: 'Em que momento do dia e em que lugar a prática cabe? Quanto mais específico, mais fácil lembrar.', field: 'quando', example: EX + '“depois do café, dois minutos, na varanda”.' },
      { label: 'O que pode atrapalhar', text: 'Pense em um obstáculo provável e em um jeito simples de contornar.', field: 'obstaculo' },
      { label: 'Olhar depois', text: 'No fim da semana, veja o que funcionou e o que você quer ajustar. Não praticar também é uma informação, não uma falha.', field: 'revisao' },
    ],
  },

  // ───────── Mindfulness ─────────
  {
    id: 'observar', title: 'Observar', summary: 'Só notar, sem colocar palavras.', origin: 'original', quick: true, module: 'mindfulness',
    originNote: 'Habilidade “o que fazer” de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Escolha um ponto', text: 'A respiração, um som do ambiente, a sensação dos pés no chão ou um objeto à sua frente.' },
      { label: 'Só note', text: 'Por um minuto, perceba o que chega pelos sentidos. Sem descrever, sem avaliar, sem tentar mudar.' },
      { label: 'A mente saiu? Volte', text: 'Distrair-se faz parte. Notar que saiu e voltar já é a prática.' },
    ],
  },
  {
    id: 'descrever', title: 'Descrever', summary: 'Colocar em palavras só o que foi observado.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Habilidade “o que fazer” de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O quê', text: 'Escolha algo que você está percebendo agora: uma sensação, um pensamento ou algo do ambiente.' },
      { label: 'Em palavras', text: 'Descreva como quem faz uma legenda: quem, o quê, onde, quando. “Notei que…”, “Veio o pensamento de que…”.', field: 'descricao', example: EX + '“notei um aperto no peito”, e não “estou péssima”.' },
      { label: 'Fato não é opinião', text: 'Um pensamento é um pensamento; uma sensação é uma sensação. Nenhum dos dois é, por si só, um fato sobre o mundo.' },
    ],
  },
  {
    id: 'participar', title: 'Participar', summary: 'Entrar por inteiro no que estou fazendo.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Habilidade “o que fazer” de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Uma atividade', text: 'Escolha algo simples que você já ia fazer: lavar a louça, cantar, caminhar, brincar, dançar.' },
      { label: 'Por inteiro', text: 'Faça só isso, com o corpo todo, sem se assistir de fora e sem narrar.' },
      { label: 'Volte quando sair', text: 'Quando a cabeça for para outro lugar, volte para a atividade. Quantas vezes for preciso.' },
    ],
  },
  {
    id: 'sem-julgar', title: 'Sem julgar', summary: 'Trocar a avaliação pela descrição.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Habilidade “como fazer” de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Notar o julgamento', text: 'Perceba uma avaliação que apareceu: “bom”, “ruim”, “ridícula”, “tinha que”. Só notar que é um julgamento já conta.', field: 'julgamento' },
      { label: 'Trocar por fatos', text: 'O que aconteceu, o que eu senti, que consequência teve — sem os adjetivos.', field: 'fatos', example: EX + 'em vez de “fui horrível”, “falei alto e depois me senti mal”.' },
      { label: 'Sem julgar o julgar', text: 'Julgar é hábito de todo mundo. Não precisa se criticar por ter julgado.' },
    ],
  },
  {
    id: 'uma-coisa', title: 'Uma coisa de cada vez', summary: 'A atenção inteira em uma tarefa só.', origin: 'original', quick: true, module: 'mindfulness',
    originNote: 'Habilidade “como fazer” de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Escolha a coisa', text: 'O que você está fazendo agora? Só isso, pelos próximos dois minutos.' },
      { label: 'O resto espera', text: 'Se vier outra tarefa à cabeça, anote ou deixe passar. Ela continua existindo daqui a dois minutos.' },
      { label: 'Voltar', text: 'Distraiu? Volte. Sem bronca.' },
    ],
  },
  {
    id: 'ser-efetiva', title: 'Fazer o que funciona', summary: 'Focar no objetivo, não em ter razão.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Habilidade “como fazer” de mindfulness da DBT (ser efetivo; Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O objetivo', text: 'O que eu quero que aconteça nesta situação?', field: 'objetivo' },
      { label: 'O que funciona aqui', text: 'Pensando na situação como ela é — e não como eu queria que fosse —, o que me aproxima do objetivo?', field: 'o-que-funciona' },
      { label: 'Soltar a disputa', text: 'Às vezes ter razão e conseguir o que importa são caminhos diferentes. Qual deles eu escolho agora?' },
    ],
  },
  {
    id: 'bondade-amorosa', title: 'Bondade amorosa', summary: 'Desejar o bem — a mim e a alguém.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Prática de bondade amorosa descrita entre as habilidades de mindfulness da DBT (Linehan, 2015). Frases próprias; adapte as palavras ao seu jeito.',
    steps: [
      { label: 'Para mim', text: 'Respire devagar e diga por dentro: “Que eu fique bem. Que eu fique em paz. Que eu esteja segura.”' },
      { label: 'Para alguém querido', text: 'Pense em uma pessoa ou animal de quem você gosta e deseje o mesmo.' },
      { label: 'Se não vier nada', text: 'Não precisa sentir algo especial. Repetir as frases com atenção já é a prática.' },
    ],
  },
  {
    id: 'fazer-e-ser', title: 'Fazer e estar', summary: 'Equilibrar a lista de tarefas com o momento presente.', origin: 'original', quick: false, module: 'mindfulness',
    originNote: 'Baseado no equilíbrio entre “mente do fazer” e “mente do ser”, das habilidades de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Onde estou agora?', text: 'Mais no modo de resolver e produzir, ou mais no modo de só estar? Nenhum dos dois é errado.' },
      { label: 'O que está faltando', text: 'Se o dia foi só de tarefas, um minuto parada. Se o dia ficou parado, um passo pequeno e concreto.', field: 'falta' },
      { label: 'As duas coisas', text: 'Dá para fazer o que precisa ser feito prestando atenção em como é fazê-lo.' },
    ],
  },

  // ───────── Tolerância ao mal-estar ─────────
  {
    id: 'tip', title: 'TIP: acalmar pelo corpo', summary: 'Quando a emoção está alta demais para pensar.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Habilidades TIP de tolerância ao mal-estar da DBT (Linehan, 2015). Texto próprio.',
    caution: 'Água muito fria e exercício intenso mexem com os batimentos do coração. Se você tem algum problema cardíaco ou de saúde, usa remédio que controla os batimentos ou tem dúvida, converse antes com quem cuida da sua saúde e fique só com a respiração e o relaxamento.',
    steps: [
      { label: 'Temperatura', text: 'Água fria no rosto ou uma compressa fria sobre os olhos e as bochechas, por uns 30 segundos, prendendo a respiração por um instante.' },
      { label: 'Movimento intenso', text: 'Gaste a energia do corpo por pouco tempo: subir escadas, polichinelos, caminhar rápido.' },
      { label: 'Respiração compassada', text: 'Respire pela barriga, devagar, soltando o ar por mais tempo do que puxa. Por exemplo: 4 segundos para dentro, 6 para fora.' },
      { label: 'Relaxar os músculos', text: 'Ao puxar o ar, contraia um grupo de músculos sem exagerar. Ao soltar, diga por dentro “relaxa” e solte. Note a diferença.' },
    ],
  },
  {
    id: 'pros-contras', title: 'Prós e contras', summary: 'Antes de agir no impulso, olhar os dois lados.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Habilidade de sobrevivência a crises da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O impulso', text: 'O que está dando vontade de fazer?', field: 'impulso' },
      { label: 'Se eu agir no impulso', text: 'O que isso me traz de bom agora? E o que me custa depois?', field: 'agir' },
      { label: 'Se eu resistir', text: 'O que resistir me custa agora? E o que me traz depois?', field: 'resistir' },
      { label: 'Olhando tudo', text: 'Considerando o agora e o depois, o que combina com a vida que eu quero?', field: 'escolha' },
      { label: 'Guardar para depois', text: 'Vale fazer esta lista num dia calmo e reler na hora do aperto.' },
    ],
  },
  {
    id: 'distrair', title: 'Distrair-se de propósito', summary: 'Tirar a atenção da crise por um tempo.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Baseado nas habilidades de distração (ACCEPTS) da DBT (Linehan, 2015). Sugestões próprias. É uma pausa, não uma solução: depois dela, dá para voltar ao assunto com mais calma.',
    steps: [
      { label: 'Uma atividade', text: 'Algo que ocupe as mãos ou a cabeça: arrumar uma gaveta, um jogo rápido, caminhar, uma série.' },
      { label: 'Ou algo por alguém', text: 'Uma gentileza pequena: uma mensagem carinhosa, ajudar em uma tarefa.' },
      { label: 'Ou outra emoção', text: 'Uma música animada, um vídeo engraçado, algo que puxe um sentimento diferente.' },
      { label: 'Ou uma sensação forte', text: 'Segurar gelo, um banho, um sabor marcante, apertar uma bolinha.' },
      { label: 'Ou ocupar a mente', text: 'Contar de trás para frente, listar cores do ambiente, fazer uma palavra-cruzada.' },
    ],
  },
  {
    id: 'improve', title: 'Melhorar o momento', summary: 'Tornar um momento difícil um pouco mais suportável.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Baseado nas habilidades IMPROVE de tolerância ao mal-estar da DBT (Linehan, 2015). Sugestões próprias; escolha só o que fizer sentido para você.',
    steps: [
      { label: 'Imaginar', text: 'Um lugar calmo e seguro, com detalhes: a luz, os sons, a temperatura.' },
      { label: 'Sentido', text: 'Existe algo que importa para você e que ajuda a atravessar isto?', field: 'sentido' },
      { label: 'Fé ou mente sábia', text: 'Se fizer parte da sua vida, uma oração. Se não, uma conversa silenciosa com a sua parte mais sensata.' },
      { label: 'Relaxar', text: 'Soltar os ombros, alongar o pescoço, respirar fundo, um banho morno.' },
      { label: 'Só este momento', text: 'Toda a atenção no que está acontecendo agora. O resto do dia fica para depois.' },
      { label: 'Uma pausa curta', text: 'Um intervalo de verdade, pequeno e com hora para acabar: dez minutos deitada, um café na janela.' },
      { label: 'Uma frase de apoio', text: 'Fale com você como falaria com alguém querido: “Isto é difícil e vai passar.” “Estou fazendo o que dá.”', field: 'frase' },
    ],
  },
  {
    id: 'aceitacao-radical', title: 'Aceitação radical', summary: 'Parar de brigar com o que já aconteceu.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Habilidade de aceitação da realidade da DBT (Linehan, 2015). Texto próprio. Aceitar não é aprovar, gostar, desistir nem deixar de se proteger.',
    steps: [
      { label: 'O que eu estou combatendo', text: 'Qual fato eu queria que não fosse verdade? “Não era para ser assim” costuma ser a pista.', field: 'fato' },
      { label: 'É assim', text: 'Lembre: isto aconteceu, e teve causas — mesmo que eu não conheça todas, e mesmo que tenha sido injusto.' },
      { label: 'Com o corpo também', text: 'Solte os ombros e as mãos, respire. Deixe o corpo acompanhar a ideia de que é assim.' },
      { label: 'Deixar vir', text: 'Tristeza ou decepção podem aparecer. Fazem parte, e passam mais fácil quando não são empurradas.' },
      { label: 'E agora?', text: 'Aceitar o fato abre espaço para escolher o próximo passo. Qual seria, se eu já tivesse aceitado?', field: 'proximo-passo' },
    ],
  },
  {
    id: 'redirecionar-mente', title: 'Redirecionar a mente', summary: 'Escolher aceitar de novo, quantas vezes for preciso.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Habilidade de aceitação da realidade da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Notar a bifurcação', text: 'Percebi que voltei a brigar com a realidade: raiva, “por que comigo?”, vontade de largar tudo.' },
      { label: 'Escolher o caminho', text: 'Por dentro, decidir de novo pelo caminho de aceitar. É uma escolha, não um sentimento.' },
      { label: 'De novo', text: 'A mente volta para a recusa muitas vezes. Redirecionar outra vez não é falha: é exatamente a prática.' },
    ],
  },
  {
    id: 'disposicao', title: 'Disposição', summary: 'Fazer o que a situação pede, mesmo sem vontade.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Baseado em “estar disposto”, das habilidades de aceitação da realidade da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Notar a teimosia', text: 'Estou recusando, cruzando os braços por dentro, querendo controlar tudo ou não fazer nada?' },
      { label: 'Sem briga', text: 'Dá para reconhecer isso sem se criticar. A recusa geralmente está protegendo de alguma coisa.', field: 'do-que-protege' },
      { label: 'O que a situação pede', text: 'Qual seria o passo de quem aceita participar — só o necessário, nem mais nem menos?', field: 'passo' },
    ],
  },
  {
    id: 'meio-sorriso', title: 'Meio sorriso e mãos abertas', summary: 'Aceitar com o corpo.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Habilidades de aceitação da realidade da DBT (meio sorriso e mãos dispostas; Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O rosto', text: 'Relaxe a testa, os olhos e o queixo. Deixe os cantos da boca subirem só um pouquinho — é para você sentir, não para os outros verem.' },
      { label: 'As mãos', text: 'Abra as mãos e vire as palmas para cima, apoiadas no colo ou ao lado do corpo.' },
      { label: 'Ficar um pouco', text: 'Três respirações assim. O corpo manda para a cabeça o recado de que dá para soltar.' },
    ],
  },
  {
    id: 'pensamentos-atuais', title: 'Observar os pensamentos', summary: 'Deixar o pensamento passar sem segui-lo.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Baseado em mindfulness dos pensamentos atuais, da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Notar', text: '“Está passando pela minha cabeça o pensamento de que…”. Notar é diferente de concordar.', field: 'pensamento' },
      { label: 'Não empurrar', text: 'Não precisa expulsar nem analisar. Deixe vir e ir, como onda na praia ou nuvem no céu.' },
      { label: 'Pensamento não é fato', text: 'Eu não sou o que penso, e não preciso agir por causa de um pensamento.' },
      { label: 'Voltar ao agora', text: 'Traga a atenção para algo concreto: os pés no chão, um som, a respiração.' },
    ],
  },

  // ───────── Regulação emocional ─────────
  {
    id: 'nomear-emocao', title: 'Nomear a emoção', summary: 'Dar nome ao que estou sentindo.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Baseado em observar e descrever emoções, da regulação emocional da DBT (Linehan, 2015). Versão curta e própria; todos os campos são opcionais.',
    steps: [
      { label: 'O que aconteceu', text: 'O que veio logo antes da emoção? Só o fato.', field: 'evento' },
      { label: 'No corpo', text: 'Onde aparece? Aperto, calor, peso, tremor, vontade de chorar, energia.', field: 'corpo' },
      { label: 'A vontade', text: 'O que dá vontade de fazer: fugir, atacar, esconder, chegar perto, parar tudo?', field: 'impulso' },
      { label: 'O nome', text: 'Qual palavra chega mais perto: medo, raiva, tristeza, vergonha, culpa, inveja, ciúme, nojo, alegria, amor? Pode ser mais de uma.', field: 'nome' },
    ],
  },
  {
    id: 'acao-oposta', title: 'Ação oposta', summary: 'Quando a emoção não ajuda, fazer o contrário do impulso.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Habilidade de regulação emocional da DBT (Linehan, 2015). Texto próprio. Use quando a emoção não combina com os fatos ou quando seguir o impulso não ajuda — não para ignorar um perigo real.',
    steps: [
      { label: 'Emoção e impulso', text: 'Qual é a emoção, e o que ela está pedindo que eu faça?', field: 'impulso' },
      { label: 'Combina com os fatos?', text: 'A emoção, e o tamanho dela, correspondem ao que de fato aconteceu? Seguir o impulso me ajuda? Se sim, o caminho é outro: resolver o problema.' },
      { label: 'O contrário', text: 'Medo sem perigo real: aproximar-se aos poucos. Tristeza que isola: mexer o corpo e fazer algo. Raiva que não ajuda: afastar-se com gentileza. Vergonha sem ter ferido ninguém: não se esconder.', field: 'acao-oposta' },
      { label: 'Por inteiro', text: 'Postura, rosto, voz e pensamento também na direção oposta. Repita até a emoção mudar um pouco.' },
    ],
  },
  {
    id: 'solucao-problemas', title: 'Solução de problemas', summary: 'Quando a emoção combina com os fatos e a situação pode mudar.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Habilidade de regulação emocional da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Descrever', text: 'Qual é a situação, só com fatos?', field: 'situacao' },
      { label: 'O objetivo', text: 'O que precisaria acontecer para eu achar que melhorou? Algo simples e possível.', field: 'objetivo' },
      { label: 'Ideias', text: 'Liste várias saídas sem avaliar ainda — inclusive as que parecem bobas.', field: 'ideias' },
      { label: 'Escolher uma', text: 'Qual tem mais chance de funcionar e cabe na minha vida de hoje?', field: 'escolhida' },
      { label: 'Primeiro passo', text: 'Qual é o primeiro passo, bem pequeno? Depois de tentar, vale olhar o que aconteceu e ajustar.', field: 'primeiro-passo' },
    ],
  },
  {
    id: 'maestria', title: 'Construir maestria', summary: 'Uma coisa um pouco difícil, mas possível.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Habilidade de regulação emocional da DBT (construir maestria; Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Escolher', text: 'Algo que dê sensação de capacidade: uma tarefa adiada, um trecho de estudo, uma receita, organizar um canto.', field: 'atividade' },
      { label: 'No tamanho certo', text: 'Difícil o bastante para ter algum desafio, pequeno o bastante para caber hoje. Se ficou grande, corte pela metade.' },
      { label: 'Depois', text: 'Feito? Note como é ter feito. Não deu? A medida estava grande — isso é informação, não é sobre o seu valor.' },
    ],
  },
  {
    id: 'saber', title: 'Cuidar do corpo (SABER)', summary: 'A base que deixa as emoções menos à flor da pele.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Baseado nas habilidades de cuidado com o corpo (SABER) da regulação emocional da DBT (Linehan, 2015). Texto próprio. Não substitui orientação de profissionais de saúde.',
    steps: [
      { label: 'Saúde', text: 'Há alguma dor ou doença pedindo cuidado? Seguir o que foi combinado com quem acompanha a sua saúde entra aqui.' },
      { label: 'Alimentação', text: 'Comi hoje em horários razoáveis, nem de menos nem demais?' },
      { label: 'Sono', text: 'Tenho dormido o bastante para me sentir bem, em horários parecidos?' },
      { label: 'Movimento', text: 'O corpo se mexeu um pouco hoje? Uma caminhada curta já conta.' },
      { label: 'O que altera o humor', text: 'Álcool e outras substâncias costumam deixar as emoções mais instáveis.' },
      { label: 'Um cuidado para hoje', text: 'Escolha só um destes pontos e um passo pequeno.', field: 'cuidado' },
    ],
  },
  {
    id: 'sono', title: 'Preparar o sono', summary: 'Pequenos ajustes para a noite.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Baseado nas orientações de higiene do sono incluídas na regulação emocional da DBT (Linehan, 2015). Texto próprio. Se dormir mal for frequente, vale conversar com um profissional de saúde.',
    steps: [
      { label: 'Horário', text: 'Deitar e levantar em horários parecidos, inclusive no fim de semana, ajuda o corpo a se organizar.' },
      { label: 'Antes de deitar', text: 'Luz baixa, tela longe, nada de café à noite. Um ritual curto: banho, chá, leitura leve.' },
      { label: 'Se a cabeça não parar', text: 'Anote a preocupação num papel para olhar amanhã. Respire devagar ou relaxe os músculos, um grupo de cada vez.' },
      { label: 'Se o sono não vier', text: 'Levante por uns minutos e faça algo calmo com pouca luz. Brigar com a insônia costuma acordar mais.' },
    ],
  },
  {
    id: 'emocao-atual', title: 'Deixar a emoção passar', summary: 'Sentir a onda sem aumentar nem empurrar.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Baseado em mindfulness das emoções atuais, da regulação emocional da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Dar um passo atrás', text: 'Só perceba que a emoção está aí. Não precisa bloquear, segurar nem aumentar.' },
      { label: 'Como uma onda', text: 'Ela sobe, chega a um ponto e desce. Acompanhe onde aparece no corpo e como muda.' },
      { label: 'Eu não sou a emoção', text: 'Não preciso agir por causa dela. Já senti de outro jeito antes e vou sentir de outro jeito depois.' },
      { label: 'Sem julgar', text: 'Não é uma emoção errada. É só a emoção de agora.' },
    ],
  },

  // ───────── Efetividade interpessoal ─────────
  {
    id: 'prioridades-conversa', title: 'O que mais importa nesta conversa', summary: 'Objetivo, relação ou autorrespeito?', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado em esclarecer prioridades em situações interpessoais, da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O objetivo', text: 'Que resultado concreto eu quero ao final?', field: 'objetivo' },
      { label: 'A relação', text: 'Como eu quero que a outra pessoa se sinta em relação a mim depois?', field: 'relacao' },
      { label: 'O autorrespeito', text: 'Como eu quero me sentir comigo depois?', field: 'autorrespeito' },
      { label: 'A ordem de hoje', text: 'Se não der para ter os três, qual vem primeiro nesta situação? Objetivo: DEAR MAN. Relação: GIVE. Autorrespeito: FAST.' },
    ],
  },
  {
    id: 'dear-man', title: 'DEAR MAN', summary: 'Pedir algo ou dizer não com clareza.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Habilidade de efetividade interpessoal da DBT (Linehan, 2015). Texto próprio. Serve para preparar a conversa; a decisão sobre tê-la é sua.',
    steps: [
      { label: 'Descrever', text: 'A situação, só com fatos, sem acusação.', field: 'descrever', example: EX + '“nas últimas três noites a louça ficou na pia”.' },
      { label: 'Expressar', text: 'Como eu me sinto ou o que penso sobre isso, começando por “eu”.', field: 'expressar' },
      { label: 'Afirmar o pedido', text: 'Pedir com todas as letras, ou dizer não com todas as letras. A outra pessoa não adivinha.', field: 'pedido' },
      { label: 'Reforçar', text: 'O que fica melhor para os dois se o pedido for atendido?', field: 'reforcar' },
      { label: 'Manter o foco', text: 'Se a conversa desviar, voltar ao pedido com calma — como um disco que repete.' },
      { label: 'Aparentar segurança', text: 'Voz firme, olhar presente, postura aberta. Não precisa sentir segurança para aparentar.' },
      { label: 'Negociar', text: 'O que eu aceito ceder? Vale também perguntar: “como você acha que dá para resolver?”', field: 'negociar' },
    ],
  },
  {
    id: 'give', title: 'GIVE', summary: 'Cuidar da relação durante a conversa.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Habilidade de efetividade interpessoal da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Gentil', text: 'Sem ataque, ameaça ou julgamento. Dá para ser firme e gentil ao mesmo tempo.' },
      { label: 'Interessada', text: 'Ouvir até o fim, sem interromper e sem preparar a resposta enquanto a pessoa fala.' },
      { label: 'Validar', text: 'Mostrar que entendeu o lado da outra pessoa, mesmo discordando.', field: 'validacao', example: EX + '“faz sentido você ter ficado chateada com isso”.' },
      { label: 'Com leveza', text: 'Um tom tranquilo, um sorriso quando couber. Leveza não é fingir que está tudo bem.' },
    ],
  },
  {
    id: 'intensidade-pedido', title: 'Com que firmeza pedir ou recusar', summary: 'Calibrar antes de falar.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado nos fatores para avaliar a intensidade de um pedido ou de uma recusa, da DBT (Linehan, 2015). Perguntas resumidas e próprias.',
    steps: [
      { label: 'Capacidade', text: 'A pessoa tem como dar o que eu vou pedir? Eu tenho o que ela está me pedindo?' },
      { label: 'Momento', text: 'É uma boa hora para ela ouvir? E para mim?' },
      { label: 'Clareza', text: 'Eu sei os fatos e sei exatamente o que quero?' },
      { label: 'Equilíbrio', text: 'Como anda o dar e receber entre nós? O pedido cabe nessa relação?' },
      { label: 'Respeito por mim', text: 'Pedir — ou dizer não — combina com meus valores e com o respeito que tenho por mim?' },
      { label: 'Decisão', text: 'Quanto mais respostas “sim”, mais firme dá para ser. Como eu vou falar?', field: 'como-falar' },
    ],
  },
  {
    id: 'validar-outro', title: 'Validar alguém', summary: 'Mostrar que o que a pessoa sente faz sentido.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado nas orientações de validação da DBT (Linehan, 2015). Texto próprio. Validar não é concordar nem ceder.',
    steps: [
      { label: 'Prestar atenção', text: 'Parar o que estou fazendo e ouvir de verdade.' },
      { label: 'Devolver', text: 'Repetir com as minhas palavras o que entendi, sem julgar: “então você ficou…”.' },
      { label: 'Achar o que faz sentido', text: 'Pela história da pessoa ou pela situação, o que ela sente é compreensível em quê?', field: 'faz-sentido' },
      { label: 'De igual para igual', text: 'Sem tratar a pessoa como frágil nem como incapaz.' },
    ],
  },
  {
    id: 'dialetica', title: 'Os dois lados', summary: 'Trocar “ou” por “e”.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado em pensar e agir dialeticamente (“caminho do meio”), da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Um lado', text: 'O que parece verdade para mim agora?', field: 'lado-a' },
      { label: 'O outro lado', text: 'O que pode ser verdade do outro ponto de vista — o de outra pessoa ou o de outra parte de mim?', field: 'lado-b' },
      { label: 'As duas coisas', text: 'Junte com “e”, não com “mas”.', field: 'sintese', example: EX + '“estou fazendo o melhor que posso e quero aprender a fazer diferente”.' },
      { label: 'Sem absolutos', text: 'Repare em “sempre”, “nunca”, “tudo”, “nada”. Quase sempre existe um meio.' },
    ],
  },
  // ───────── Pendências da auditoria: roteiros longos, mitos, amizades, atenção aos outros, mudança de comportamento ─────────
  {
    id: 'relaxamento-muscular', title: 'Relaxamento muscular, passo a passo', summary: 'Contrair e soltar o corpo por partes.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Baseado no relaxamento muscular progressivo das habilidades TIP da DBT (Linehan, 2015). Roteiro resumido e próprio.',
    caution: 'Contraia sem exagero, para não dar cãibra, e pule qualquer parte do corpo que esteja machucada ou dolorida.',
    steps: [
      { label: 'Preparar', text: 'Sente ou deite de um jeito confortável, com as roupas folgadas e sem cruzar pernas ou braços. Respire pela barriga.' },
      { label: 'Como fazer em cada parte', text: 'Contraia enquanto puxa o ar por uns cinco segundos, reparando na tensão. Solte ao expirar, dizendo por dentro “relaxa”. Fique uns dez segundos notando a diferença.' },
      { label: 'Mãos e braços', text: 'Feche os punhos; depois dobre os braços; depois encolha os ombros até as orelhas. Um de cada vez, contraindo e soltando.' },
      { label: 'Rosto e pescoço', text: 'Franza a testa; aperte os olhos; aperte os lábios e os dentes; leve o queixo em direção ao peito. Contraia e solte cada um.' },
      { label: 'Tronco', text: 'Estufe o peito segurando o ar; contraia a barriga; arqueie levemente as costas. Contraia e solte.' },
      { label: 'Pernas e pés', text: 'Aperte as coxas e o bumbum; estique as pernas apontando os pés para você; depois curve os dedos dos pés. Contraia e solte.' },
      { label: 'O corpo todo', text: 'Com a prática, dá para juntar partes e, por fim, contrair tudo de uma vez — dura como um robô — e soltar tudo — mole como boneca de pano.' },
      { label: 'Se a ansiedade subir', text: 'Pare e volte à respiração compassada até acalmar. Treinar em dias tranquilos facilita usar quando for preciso.' },
    ],
  },
  {
    id: 'escaneamento-corporal', title: 'Escaneamento corporal', summary: 'Passear a atenção pelo corpo, dos pés à cabeça.', origin: 'original', quick: false, module: 'tolerancia',
    originNote: 'Baseado na meditação de escaneamento corporal das habilidades de autoacalmar-se da DBT (Linehan, 2015). Roteiro resumido e próprio.',
    steps: [
      { label: 'Posição', text: 'Sentada, ou deitada de costas com os braços soltos. Olhos semiabertos, para não cochilar. Algumas respirações fundas.' },
      { label: 'Pés', text: 'Leve a atenção aos dedos de um pé. O que há ali: calor, frio, peso, formigamento, nada? Imagine o ar chegando até eles. Depois a sola, o calcanhar, o tornozelo.' },
      { label: 'Pernas', text: 'Suba devagar: panturrilha, joelho, coxa. Depois faça o mesmo caminho na outra perna. Curiosidade, sem tentar mudar o que sente.' },
      { label: 'Tronco', text: 'Quadril, barriga, peito, costas de baixo para cima. Note a respiração movendo cada região.' },
      { label: 'Braços', text: 'Dedos das mãos, palmas, punhos, antebraços, cotovelos, ombros — um lado e depois o outro.' },
      { label: 'Pescoço e cabeça', text: 'Pescoço, queixo, boca, nariz, olhos, testa, alto da cabeça.' },
      { label: 'O corpo inteiro', text: 'Por um minuto, sinta o corpo todo respirando. A mente foi embora no meio? Volte para a parte em que estava. Isso é o exercício.' },
    ],
  },
  {
    id: 'consciencia-sensorial', title: 'Consciência dos sentidos', summary: 'Perguntas rápidas para voltar ao corpo e ao agora.', origin: 'original', quick: true, module: 'tolerancia',
    originNote: 'Baseado no exercício de consciência sensorial ligado a “uma coisa no momento”, das habilidades IMPROVE da DBT (Linehan, 2015). Perguntas próprias.',
    steps: [
      { label: 'Como funciona', text: 'Faça cada pergunta a você mesma, espere uns segundos pela resposta e passe para a próxima. Não há resposta certa.' },
      { label: 'Contato', text: 'Consigo sentir meus pés no chão? As costas no encosto? O tecido da roupa na pele? O ar entrando pelo nariz?' },
      { label: 'Detalhes', text: 'Consigo sentir a língua dentro da boca? O espaço entre os dedos? O peso das mãos? A temperatura do rosto?' },
      { label: 'Em volta', text: 'Qual é o som mais distante? E o mais próximo? Que cores estão à minha frente? Há algum cheiro?' },
    ],
  },
  {
    id: 'mitos-emocoes', title: 'Ideias sobre emoções que atrapalham', summary: 'Trocar uma crença dura por uma frase mais justa.', origin: 'original', quick: false, module: 'regulacao',
    originNote: 'Baseado na contestação de mitos sobre emoções, da regulação emocional da DBT (Linehan, 2015). Exemplos e respostas próprios.',
    steps: [
      { label: 'Reconhecer uma', text: 'Alguma destas já pareceu verdade? “Existe um jeito certo de sentir.” “Mostrar que estou mal é fraqueza.” “Emoção forte é perder o controle.” “Se não aprovam o que sinto, estou errada em sentir.” “Tentar mudar uma emoção é ser falsa.”', field: 'ideia' },
      { label: 'De onde vem', text: 'Essas frases costumam ser aprendidas, não descobertas. Não precisa lembrar onde; basta notar que é uma ideia, não um fato.' },
      { label: 'Uma resposta mais justa', text: 'Escreva a sua, com as suas palavras.', field: 'resposta', example: EX + '“cada pessoa sente de um jeito, e o meu jeito também conta”.' },
      { label: 'Guardar por perto', text: 'Quando a ideia antiga voltar — ela volta —, releia a resposta. Repetir faz parte.' },
    ],
  },
  {
    id: 'mitos-interpessoais', title: 'Ideias que travam pedir ou recusar', summary: 'O que me impede de falar — e o que dá para responder.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado nos mitos que interferem na efetividade interpessoal, da DBT (Linehan, 2015). Exemplos e respostas próprios.',
    steps: [
      { label: 'Reconhecer uma', text: 'Alguma destas costuma aparecer? “Não mereço conseguir o que quero.” “Pedir é ser fraca.” “Preciso ter certeza do sim antes de pedir.” “Se eu disser não, vão deixar de gostar de mim.” “Quem gosta de mim adivinha do que eu preciso.”', field: 'ideia' },
      { label: 'O que ela me custa', text: 'O que deixo de pedir ou de recusar por causa dela?', field: 'custo' },
      { label: 'Uma resposta mais justa', text: 'Escreva a sua.', field: 'resposta', example: EX + '“posso pedir mesmo sem saber a resposta; ouvir um não é suportável”.' },
      { label: 'Um teste pequeno', text: 'Se quiser, experimente com um pedido de pouco risco e veja o que acontece de fato.' },
    ],
  },
  {
    id: 'fazer-amizades', title: 'Conhecer pessoas e fazer amizades', summary: 'Passos pequenos para chegar perto.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado nas habilidades para encontrar pessoas e construir amizades, da efetividade interpessoal da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Onde há gente parecida', text: 'Amizade costuma nascer de proximidade e de algo em comum: um curso, um grupo, um lugar aonde você volta sempre.', field: 'onde' },
      { label: 'Puxar conversa', text: 'Um comentário sobre o que as duas estão vendo, uma pergunta simples, um elogio sincero. Conversa miúda é a porta, não perda de tempo.' },
      { label: 'Abrir aos poucos', text: 'Conte algo de você no mesmo tamanho do que a pessoa contou. Nem tudo de uma vez, nem nada.' },
      { label: 'Entrar numa conversa', text: 'Em grupo, espere uma pausa e pergunte algo sobre o assunto. Rodas abertas, com espaço entre as pessoas, costumam aceitar mais gente.' },
      { label: 'Um passo para esta semana', text: 'Qual é o menor passo possível?', field: 'passo' },
    ],
  },
  {
    id: 'atencao-aos-outros', title: 'Atenção inteira a alguém', summary: 'Observar, descrever e participar numa conversa.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado em mindfulness direcionada aos outros, da efetividade interpessoal da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Observar', text: 'Largue o celular e as outras tarefas. Preste atenção na pessoa com curiosidade, sem ensaiar a sua resposta enquanto ela fala.' },
      { label: 'Descrever', text: 'Fique no que foi dito e feito. Ninguém vê o pensamento ou a intenção de outra pessoa; na dúvida, pergunte em vez de supor.' },
      { label: 'Participar', text: 'Entre na conversa ou na atividade por inteiro, seguindo o ritmo do encontro em vez de tentar conduzi-lo.' },
      { label: 'Depois', text: 'Se quiser, anote o que você percebeu de novo sobre a pessoa.', field: 'percebi' },
    ],
  },
  {
    id: 'mudar-comportamento', title: 'Incentivar um comportamento', summary: 'Recompensar passos pequenos — em mim ou numa relação.', origin: 'original', quick: false, module: 'interpessoal',
    originNote: 'Baseado nas estratégias de modificação de comportamento do “caminho do meio”, da DBT (Linehan, 2015). Texto próprio. Serve para hábitos seus e para o dia a dia das relações; não é um jeito de controlar ninguém.',
    steps: [
      { label: 'O que eu quero ver mais', text: 'Descreva o comportamento de forma concreta: o que, quando, quanto.', field: 'comportamento' },
      { label: 'Recompensar logo', text: 'O que vem logo depois de um comportamento faz ele voltar. Escolha algo de que a pessoa — ou você — realmente goste: um agradecimento, uma pausa, algo gostoso.', field: 'recompensa' },
      { label: 'Passos pequenos', text: 'Reconheça cada aproximação, não só o resultado final. Conforme firmar, peça um pouco mais.' },
      { label: 'O que eu quero ver menos', text: 'Às vezes o que mantém um comportamento é a atenção que ele recebe. Parar de responder a ele costuma piorar um pouco antes de melhorar; firmeza e calma ajudam.' },
      { label: 'Consequência, se for preciso', text: 'Específica, curta, proporcional e sem tom de castigo. E sempre junto com o incentivo ao comportamento que você quer no lugar.' },
    ],
  },

  // ───────── Sob demanda: só aparecem quando a usuária procura (fora da trilha e da habilidade do dia) ─────────
  {
    id: 'teoria-biossocial', title: 'Por que as emoções pesam tanto', summary: 'A explicação da DBT: sensibilidade e ambiente, sem culpa.', origin: 'original', quick: false, module: 'geral', onDemand: true,
    originNote: 'Resumo próprio da teoria biossocial apresentada na orientação do treinamento de habilidades (Linehan, 2015). É uma explicação geral do manual, não uma leitura sobre a sua história: o aplicativo não sabe e não supõe o que você viveu.',
    steps: [
      { label: 'A parte do corpo', text: 'Segundo o manual, algumas pessoas nascem mais sensíveis: percebem mais, sentem mais forte e demoram mais para voltar à calma. Isso é um jeito de funcionar, não um defeito de caráter.' },
      { label: 'A parte do ambiente', text: 'Emoções ficam mais difíceis de regular quando, ao longo da vida, elas foram ignoradas, corrigidas ou tratadas como exagero — muitas vezes por pessoas que faziam o melhor que sabiam.' },
      { label: 'As duas juntas', text: 'O que pesa é a combinação: a pessoa influencia o ambiente, o ambiente influencia a pessoa, e assim por diante. Ninguém escolheu esse ponto de partida.' },
      { label: 'O que dá para fazer', text: 'Ninguém aprende a regular emoções só por ouvir “se controle”. São habilidades, e habilidades se treinam. É para isso que servem as ferramentas daqui.' },
      { label: 'Se quiser anotar', text: 'Alguma parte fez sentido para você? Pode ser que nenhuma faça, e tudo bem.', field: 'anotacao' },
    ],
  },
  {
    id: 'pesadelos', title: 'Pesadelos que se repetem', summary: 'Reescrever o sonho acordada e ensaiar o novo final.', origin: 'original', quick: false, module: 'regulacao', onDemand: true,
    originNote: 'Baseado no protocolo para lidar com pesadelos incluído na regulação emocional da DBT (Linehan, 2015). Resumo próprio.',
    caution: 'Comece por um pesadelo que você consegue olhar agora. Se ele repete algo muito doloroso que aconteceu de verdade, o próprio manual orienta deixar para quando houver preparo — de preferência com quem acompanha você. Dá para parar a qualquer passo.',
    steps: [
      { label: 'Primeiro, acalmar', text: 'Antes de mexer no sonho, pratique algo que acalma: respiração compassada, relaxar os músculos, uma imagem agradável. Só siga se estiver bem.' },
      { label: 'Escolher um', text: 'Um pesadelo que se repete e que você consegue encarar hoje. Não precisa ser o pior.' },
      { label: 'Escrever como ele é (opcional)', text: 'O que você vê, ouve e sente, e o que pensa de si no sonho. Se o pesadelo for sobre algo muito doloroso, pule este passo.', field: 'pesadelo' },
      { label: 'Mudar antes da parte ruim', text: 'Invente uma mudança que aconteça antes de o pior ocorrer e que leve a um final de paz. Vale qualquer coisa, inclusive o impossível: asas, uma porta nova, alguém que chega.', field: 'mudanca' },
      { label: 'Escrever a nova versão', text: 'O sonho inteiro, já com a mudança e o novo final.', field: 'nova-versao' },
      { label: 'Ensaiar toda noite', text: 'Antes de dormir, imagine a nova versão do começo ao fim e depois faça o relaxamento. Durante o dia, também vale repassar e relaxar em seguida.' },
    ],
  },
  {
    id: 'encerrar-relacao', title: 'Pensar em encerrar uma relação', summary: 'Organizar o pensamento com calma. A decisão é sua.', origin: 'original', quick: false, module: 'interpessoal', onDemand: true,
    originNote: 'Baseado nas orientações sobre terminar relacionamentos, da efetividade interpessoal da DBT (Linehan, 2015). Texto próprio. Vale para qualquer relação — amizade, família, trabalho, namoro. O aplicativo não sugere ficar nem sair: ajuda a pensar.',
    caution: 'Se existe violência, ameaça ou medo, a segurança vem antes de qualquer conversa. Não avise sobre a saída sem apoio. Central de Atendimento à Mulher: 180 (gratuito, 24 horas). Perigo imediato: 190.',
    steps: [
      { label: 'Em que estado estou?', text: 'O manual é direto: esta decisão se toma em mente sábia, nunca no auge da emoção. Se a emoção está alta agora, a decisão pode esperar um dia.' },
      { label: 'O que a relação faz comigo', text: 'Ela fere algo importante — segurança, respeito por mim, paz? Ou atrapalha o que eu quero viver e as minhas outras relações? Só fatos.', field: 'efeitos' },
      { label: 'Dá para melhorar?', text: 'Se a relação é importante, não fere e há motivo para esperar mudança, o caminho pode ser tentar resolver antes. Veja “Solução de problemas” e “DEAR MAN”.', field: 'melhorar' },
      { label: 'Se for sair: preparar', text: 'Pense no que pode atrapalhar e ensaie antes o que vai dizer. Veja “Plano para obstáculos”.', field: 'preparo' },
      { label: 'Falar com clareza', text: 'Direta, gentil e sem abrir mão do respeito por você: DEAR MAN, GIVE e FAST juntas.' },
      { label: 'Se o afeto continuar', text: 'Gostar de alguém e precisar se afastar podem existir ao mesmo tempo. A ação oposta ajuda: não procurar, não reler mensagens, ocupar o tempo com a sua vida.' },
    ],
  },
  {
    id: 'abstinencia-dialetica', title: 'Parar e ter um plano para o tropeço', summary: 'Para um hábito que eu quero largar.', origin: 'original', quick: false, module: 'tolerancia', onDemand: true,
    originNote: 'Baseado na abstinência dialética, das habilidades da DBT para quando a crise é um comportamento aditivo (Linehan, 2015). Texto próprio. Serve para qualquer hábito difícil de largar: substâncias, compras, jogos, telas, comida, uma pessoa.',
    caution: 'Parar de uma vez o álcool ou certas substâncias e remédios pode fazer mal ao corpo. Nesses casos, procure antes um serviço de saúde. Esta ferramenta não substitui tratamento.',
    steps: [
      { label: 'O hábito', text: 'Qual comportamento eu quero largar?', field: 'habito' },
      { label: 'O alvo: parar por inteiro', text: 'Quem se compromete a parar de vez costuma ficar mais tempo longe. Então o alvo é esse, sem “só um pouquinho”.' },
      { label: 'E um plano para o tropeço', text: 'Se acontecer, não é “perdi tudo”: é diminuir o estrago e voltar o quanto antes. As duas ideias valem juntas.' },
      { label: 'Para me manter longe', text: 'Pessoas e atividades que ajudam, o que eu preciso tirar de perto, a quem vou contar.', field: 'plano-manter' },
      { label: 'Se eu tropeçar', text: 'Quem eu procuro, o que tiro de perto na hora, qual ferramenta abro. A culpa costuma puxar de volta para o hábito; voltar ao plano funciona melhor.', field: 'plano-tropeco' },
    ],
  },
  {
    id: 'mente-limpida', title: 'Mente límpida', summary: 'Longe do hábito e atenta aos riscos.', origin: 'original', quick: false, module: 'tolerancia', onDemand: true,
    originNote: 'Baseado em “mente límpida”, das habilidades da DBT para comportamentos aditivos (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Um extremo', text: 'Quando o hábito manda: o impulso decide os pensamentos e as ações, e qualquer motivo serve.' },
      { label: 'O outro extremo', text: 'Quando já parei e acho que estou imune: “agora eu consigo chegar perto, comigo não acontece mais”.' },
      { label: 'O meio', text: 'Mente límpida é estar longe do hábito sabendo que a vontade pode voltar — e por isso manter os cuidados.' },
      { label: 'Onde estou hoje?', text: 'E qual cuidado pequeno combina com isso?', field: 'cuidado' },
    ],
  },
  {
    id: 'reforco-comunidade', title: 'Uma vida que compense', summary: 'Trocar o que o hábito dava por coisas que valem mais.', origin: 'original', quick: false, module: 'tolerancia', onDemand: true,
    originNote: 'Baseado no reforço da comunidade, das habilidades da DBT para comportamentos aditivos (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Força de vontade não basta', text: 'O manual diz isso com todas as letras. O que sustenta é a vida sem o hábito ficar mais gostosa do que a vida com ele.' },
      { label: 'O que o hábito me dava', text: 'Alívio, companhia, descanso, emoção, pertencimento? Saber isso mostra o que precisa ser substituído.', field: 'o-que-dava' },
      { label: 'Pessoas e atividades', text: 'Com quem, e fazendo o quê, eu fico bem sem ele? Se não souber, vale experimentar grupos e atividades diferentes. A aba Descobrir pode ajudar.', field: 'substitutos' },
      { label: 'Reparar a diferença', text: 'Por alguns dias, note o que acontece de bom quando o hábito não está. Isso também se treina.' },
    ],
  },
  {
    id: 'queimar-pontes', title: 'Fechar caminhos e abrir outros', summary: 'Dificultar o hábito e ter uma imagem para a hora da vontade.', origin: 'original', quick: false, module: 'tolerancia', onDemand: true,
    originNote: 'Baseado em “queimando pontes e construindo novas”, das habilidades da DBT para comportamentos aditivos (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O que facilita', text: 'Liste o que torna o hábito possível: lugares, horários, aplicativos, contatos, dinheiro à mão.', field: 'facilita' },
      { label: 'Fechar o caminho', text: 'Tire de perto o que der: apagar, bloquear, devolver, jogar fora, mudar o trajeto.', field: 'fechar' },
      { label: 'Contar para alguém', text: 'Dizer a uma pessoa de confiança que você parou torna a volta mais difícil — e o apoio mais fácil.' },
      { label: 'Uma imagem no lugar', text: 'A vontade vem com imagens e cheiros. Prepare outra cena bem viva — uma praia, um cheiro de que gosta — para chamar quando ela aparecer.', field: 'imagem' },
      { label: 'Surfar a vontade', text: 'Ela sobe, chega ao topo e desce, como onda. Dá para observar sem obedecer.' },
    ],
  },
  {
    id: 'rebeliao-alternativa', title: 'Rebeldia que não me prejudica', summary: 'Quando o hábito é também um jeito de dizer “ninguém manda em mim”.', origin: 'original', quick: false, module: 'tolerancia', onDemand: true,
    originNote: 'Baseado em rebelião alternativa e negação adaptativa, das habilidades da DBT para comportamentos aditivos (Linehan, 2015). Exemplos próprios.',
    steps: [
      { label: 'A parte rebelde', text: 'Às vezes o hábito é a forma de escapar de regras, do tédio ou de expectativas. Essa vontade é legítima; dá para atendê-la de outro jeito.' },
      { label: 'Outra rebeldia', text: 'Algo fora do esperado que não custe caro depois: uma cor no cabelo, uma roupa diferente, dizer uma opinião impopular, uma gentileza anônima, uma carta dizendo exatamente o que você pensa.', field: 'rebeldia' },
      { label: 'Trocar o pedido', text: 'Na hora da vontade, sem discutir com você mesma, diga que o que quer é outra coisa — um chá, um doce, uma volta no quarteirão — e vá atrás dela.', field: 'troca' },
    ],
  },
];

export const SKILL_BY_ID = new Map(SKILLS.map((s) => [s.id, s]));
export const QUICK_SKILLS = SKILLS.filter((s) => s.quick);
