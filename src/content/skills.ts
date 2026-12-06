// Cartões de uso imediato. Textos autorais que descrevem como praticar cada habilidade;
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
  steps: SkillStep[];
}

const EX = 'Exemplo genérico — não é um fato sobre você: ';

export const SKILLS: Skill[] = [
  {
    id: 'stop', title: 'STOP', summary: 'Uma pausa entre o impulso e a ação.', origin: 'original', quick: true,
    originNote: 'Habilidade de tolerância ao mal-estar da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Pare', text: 'Não faça nada por um instante. Não envie, não responda, não decida.' },
      { label: 'Dê um passo atrás', text: 'Afaste-se um pouco da situação. Respire. Se ajudar, deixe o celular de lado.' },
      { label: 'Observe', text: 'O que está acontecendo fora e dentro de você, sem julgar?', field: 'observo' },
      { label: 'Prossiga com atenção', text: 'Qual passo combina com os seus valores — e não só com o impulso?', field: 'proximo-passo' },
    ],
  },
  {
    id: 'autovalidacao', title: 'Autovalidação', summary: 'Reconhecer o que sente, sem se julgar.', origin: 'original', quick: true,
    originNote: 'Validação é um princípio central da DBT (Linehan, 2015). Frases próprias deste app.',
    steps: [
      { label: 'Nomear', text: '“Estou sentindo…” — uma palavra basta.', field: 'sinto' },
      { label: 'Reconhecer', text: 'Posso reconhecer isso sem me julgar. Sentir não é o mesmo que estar certa sobre os fatos, e também não é um erro.' },
      { label: 'Escolher', text: 'Posso escolher o próximo passo. Validar a emoção não obriga a seguir o impulso.' },
    ],
  },
  {
    id: 'mente-sabia', title: 'Mente Sábia', summary: 'Juntar o que sinto e o que sei.', origin: 'original', quick: true,
    originNote: 'Conceito de mindfulness da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Emoção', text: 'O que a emoção está dizendo agora?', field: 'emocao' },
      { label: 'Razão', text: 'O que os fatos dizem?', field: 'razao' },
      { label: 'As duas juntas', text: 'Respire devagar. Considerando as duas coisas, o que parece sensato?', field: 'sensato' },
    ],
  },
  {
    id: 'verificar-fatos', title: 'Verificar os fatos', summary: 'Separar o que aconteceu do que eu concluí.', origin: 'original', quick: true,
    originNote: 'Habilidade de regulação emocional da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'O que aconteceu?', text: 'Só o que uma câmera registraria.', field: 'fato', example: EX + '“a mensagem ainda não foi respondida”.' },
      { label: 'O que eu concluí?', text: 'A interpretação que veio junto.', field: 'interpretacao' },
      { label: 'Outras explicações', text: 'Existe pelo menos uma outra explicação possível?', field: 'alternativas' },
      { label: 'E agora?', text: 'A intensidade do que sinto combina com os fatos? O que faz sentido fazer?', field: 'proximo-passo' },
    ],
  },
  {
    id: 'fast', title: 'FAST', summary: 'Manter o autorrespeito numa conversa.', origin: 'original', quick: false,
    originNote: 'Habilidade de efetividade interpessoal da DBT (Linehan, 2015). Texto próprio.',
    steps: [
      { label: 'Justa', text: 'Ser justa com a outra pessoa e com você.' },
      { label: 'Sem desculpas em excesso', text: 'Não pedir desculpas por sentir, por discordar ou por existir. Reparar quando houver erro de fato.' },
      { label: 'Fiel aos valores', text: 'Que valor seu está em jogo aqui?', field: 'valor' },
      { label: 'Verdadeira', text: 'Dizer a verdade, sem jogos, exageros ou testes.', field: 'o-que-direi' },
    ],
  },
  {
    id: 'acao-valores', title: 'Ação coerente com valores', summary: 'Um passo pequeno na direção do que importa.', origin: 'adaptacao', quick: false,
    originNote: 'Adaptação autoral inspirada no trabalho com valores da DBT e na etapa I do LIVE.',
    steps: [
      { label: 'Um valor', text: 'Escolha um valor seu que importa hoje.', field: 'valor' },
      { label: 'Um passo', text: 'Qual é o menor passo possível nessa direção?', field: 'passo' },
      { label: 'Feito é feito', text: 'Se fizer, vale. Se não fizer, o valor continua sendo seu.' },
    ],
  },
  {
    id: 'cope-ahead', title: 'Plano para obstáculos', summary: 'Combinar antes o que fazer se algo atrapalhar.', origin: 'original', quick: false,
    originNote: 'Habilidade “Cope Ahead” da DBT (Linehan, 2015); corresponde à etapa E do LIVE. Texto próprio.',
    steps: [
      { label: 'Se acontecer…', text: 'Qual situação costuma atrapalhar?', field: 'trigger', example: EX + '“se eu estiver cansada”.' },
      { label: '…então eu…', text: 'Qual resposta simples você quer ter pronta?', field: 'action', example: EX + '“faço a versão de 2 minutos”.' },
      { label: '…ou então…', text: 'Uma alternativa, caso a primeira não dê.', field: 'alternative', example: EX + '“descanso”.' },
    ],
  },
  {
    id: 'autoconforto', title: 'Autoconforto sensorial', summary: 'Acalmar-se pelos cinco sentidos.', origin: 'original', quick: true,
    originNote: 'Habilidade de tolerância ao mal-estar da DBT (Linehan, 2015). Sugestões próprias.',
    steps: [
      { label: 'Escolha um sentido', text: 'Visão: uma imagem bonita ou a luz mais baixa. Audição: um som calmo. Olfato: um cheiro bom. Paladar: algo gostoso, devagar. Tato: uma coberta, água morna.' },
      { label: 'Fique um pouco', text: 'Um ou dois minutos só com essa sensação. Não precisa resolver nada agora.' },
    ],
  },
  {
    id: 'pequenos-prazeres', title: 'Pequenos prazeres', summary: 'Uma coisa agradável e curta, agora.', origin: 'adaptacao', quick: true,
    originNote: 'Adaptação autoral de “acumular experiências positivas” (DBT) e da etapa L do LIVE.',
    steps: [
      { label: 'Escolha uma', text: 'Uma música. Um gole de algo gostoso. Olhar pela janela. Um cheiro bom. Esticar o corpo.' },
      { label: 'Só notar', text: 'Foi agradável, neutro, ou não deu para perceber? Qualquer resposta serve.', field: 'notei' },
    ],
  },
  {
    id: 'analise-cadeia', title: 'Análise em cadeia (curta)', summary: 'Olhar um episódio elo por elo. Opcional.', origin: 'original', quick: false,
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
];

export const SKILL_BY_ID = new Map(SKILLS.map((s) => [s.id, s]));
export const QUICK_SKILLS = SKILLS.filter((s) => s.quick);
