import type { SkillModule } from './skills';

// Trilha de 24 semanas. A ordem dos módulos e a duração de cada um seguem o ciclo básico descrito no
// manual de treinamento de habilidades (mindfulness por 2 semanas antes de cada módulo; efetividade
// interpessoal, 5; regulação emocional, 7; tolerância ao mal-estar, 6). A escolha das habilidades de cada
// semana e o texto das práticas são deste app. É um roteiro de estudo, não um tratamento.

export interface TrailWeek {
  week: number;
  module: SkillModule;
  title: string;
  skills: string[];
  practice: string;
}

const W = (week: number, module: SkillModule, title: string, skills: string[], practice: string): TrailWeek => ({ week, module, title, skills, practice });

export const TRAIL: TrailWeek[] = [
  W(1, 'mindfulness', 'Mente sábia e o que fazer', ['mente-sabia', 'observar', 'descrever'], 'Uma vez por dia, por um minuto, observar algo simples e depois descrever em uma frase.'),
  W(2, 'mindfulness', 'Como fazer', ['participar', 'sem-julgar', 'uma-coisa', 'ser-efetiva'], 'Escolher uma tarefa do dia para fazer com a atenção inteira, do começo ao fim.'),
  W(3, 'interpessoal', 'Saber o que eu quero e pedir', ['prioridades-conversa', 'dear-man'], 'Preparar por escrito um pedido pequeno. Fazer o pedido é opcional.'),
  W(4, 'interpessoal', 'Cuidar da relação', ['give', 'validar-outro', 'atencao-aos-outros'], 'Em uma conversa do dia, ouvir até o fim e devolver com as suas palavras o que entendeu.'),
  W(5, 'interpessoal', 'Cuidar do autorrespeito', ['fast', 'intensidade-pedido', 'mitos-interpessoais'], 'Notar um momento em que caberia um “não” curto, ou um pedido de desculpas a menos.'),
  W(6, 'interpessoal', 'Caminho do meio', ['dialetica', 'autovalidacao', 'mudar-comportamento'], 'Reescrever uma frase do dia trocando “mas” por “e”.'),
  W(7, 'interpessoal', 'Juntando as três', ['dear-man', 'give', 'fast', 'fazer-amizades'], 'Antes de uma conversa que importa, escolher o que vem primeiro: objetivo, relação ou autorrespeito.'),
  W(8, 'mindfulness', 'Voltar ao presente', ['mente-sabia', 'observar', 'bondade-amorosa'], 'Três respirações com atenção em três momentos do dia que já existem na rotina.'),
  W(9, 'mindfulness', 'Descrever sem julgar', ['descrever', 'sem-julgar', 'fazer-e-ser'], 'Quando notar um julgamento, trocar por uma descrição do fato.'),
  W(10, 'regulacao', 'Dar nome às emoções', ['nomear-emocao', 'mitos-emocoes'], 'Uma vez por dia, dar nome a uma emoção — inclusive as agradáveis.'),
  W(11, 'regulacao', 'Verificar os fatos', ['verificar-fatos'], 'Diante de algo que incomodou, separar em uma linha o que aconteceu e o que eu concluí.'),
  W(12, 'regulacao', 'Ação oposta', ['acao-oposta'], 'Escolher uma situação leve do dia e agir um pouco ao contrário do impulso.'),
  W(13, 'regulacao', 'Resolver problemas', ['solucao-problemas', 'opcoes-problema'], 'Escolher um problema pequeno e dar só o primeiro passo.'),
  W(14, 'regulacao', 'Acumular o que é bom', ['pequenos-prazeres', 'acao-valores'], 'Uma coisa agradável por dia, com atenção nela enquanto acontece.'),
  W(15, 'regulacao', 'Maestria e antecipação', ['maestria', 'cope-ahead'], 'Uma tarefa um pouco difícil, no tamanho que cabe; e um plano para o obstáculo mais provável.'),
  W(16, 'regulacao', 'Cuidar da base e deixar a onda passar', ['saber', 'sono', 'emocao-atual'], 'Escolher um único cuidado com o corpo para a semana.'),
  W(17, 'mindfulness', 'Participar', ['mente-sabia', 'participar', 'uma-coisa'], 'Entrar por inteiro em uma atividade curta: cantar, dançar, brincar, cozinhar.'),
  W(18, 'mindfulness', 'Fazer o que funciona', ['ser-efetiva', 'observar', 'bondade-amorosa'], 'Em uma situação do dia, perguntar: o que funciona aqui?'),
  W(19, 'tolerancia', 'Pausar antes de agir', ['stop', 'pros-contras'], 'Num dia calmo, escrever os prós e contras de agir num impulso que costuma aparecer.'),
  W(20, 'tolerancia', 'Acalmar pelo corpo', ['tip', 'relaxamento-muscular'], 'Treinar a respiração compassada por dois minutos, sem estar em crise.'),
  W(21, 'tolerancia', 'Distrair, acalmar, melhorar o momento', ['distrair', 'autoconforto', 'improve', 'escaneamento-corporal', 'consciencia-sensorial'], 'Montar uma lista curta do que ajuda você, para ter à mão.'),
  W(22, 'tolerancia', 'Aceitação radical', ['aceitacao-radical', 'redirecionar-mente'], 'Praticar com algo pequeno: o trânsito, a chuva, um atraso.'),
  W(23, 'tolerancia', 'Disposição com o corpo e com a mente', ['disposicao', 'meio-sorriso', 'pensamentos-atuais'], 'Meio sorriso e mãos abertas por três respirações, uma vez por dia.'),
  W(24, 'geral', 'Olhar para trás com calma', ['analise-cadeia', 'elos-perdidos', 'opcoes-problema', 'plano-de-pratica'], 'Escolher uma habilidade que serviu e uma que você quer rever na próxima volta.'),
];

export const TRAIL_WEEKS = TRAIL.length;
