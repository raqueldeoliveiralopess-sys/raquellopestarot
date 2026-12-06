// "Qual habilidade usar agora?" — mapa fixo de situações para ferramentas. Não há análise de texto nem IA:
// a usuária escolhe a situação e o app mostra as ferramentas correspondentes, na ordem sugerida.
// A lógica segue as opções para lidar com um problema (resolver, mudar a emoção, tolerar) das habilidades gerais.

export interface Situation {
  id: string;
  title: string;
  hint: string;
  skills: string[];
}

export const SITUATIONS: Situation[] = [
  { id: 'crise', title: 'A emoção está alta demais para pensar', hint: 'Primeiro o corpo. Pensar fica para depois.', skills: ['tip', 'stop', 'autoconforto', 'distrair', 'improve'] },
  { id: 'impulso', title: 'Estou com um impulso de que posso me arrepender', hint: 'Ganhar tempo entre a vontade e a ação.', skills: ['stop', 'pros-contras', 'tip', 'distrair'] },
  { id: 'emocao-fatos', title: 'Quero entender ou mudar o que estou sentindo', hint: 'Olhar os fatos e, se fizer sentido, agir ao contrário do impulso.', skills: ['nomear-emocao', 'verificar-fatos', 'acao-oposta', 'emocao-atual'] },
  { id: 'problema', title: 'Tenho um problema concreto para resolver', hint: 'Quando a situação pode mudar.', skills: ['opcoes-problema', 'solucao-problemas', 'cope-ahead'] },
  { id: 'conversa', title: 'Preciso pedir algo, dizer não ou ter uma conversa difícil', hint: 'Saber o que importa mais e preparar as palavras.', skills: ['prioridades-conversa', 'dear-man', 'give', 'fast', 'intensidade-pedido'] },
  { id: 'nao-muda', title: 'É algo que eu não posso mudar agora', hint: 'Parar de brigar com a realidade para sofrer menos.', skills: ['aceitacao-radical', 'redirecionar-mente', 'disposicao', 'meio-sorriso'] },
  { id: 'pensamentos', title: 'Os pensamentos não param', hint: 'Notar o pensamento sem ir atrás dele.', skills: ['pensamentos-atuais', 'observar', 'uma-coisa', 'mente-sabia'] },
  { id: 'critica', title: 'Estou me criticando ou me senti desconsiderada', hint: 'Reconhecer o que sinto sem me atacar.', skills: ['autovalidacao', 'sem-julgar', 'dialetica', 'bondade-amorosa', 'teoria-biossocial'] },
  { id: 'base', title: 'Quero cuidar da base: corpo, sono, coisas boas', hint: 'O que deixa os dias menos à flor da pele.', skills: ['saber', 'sono', 'pesadelos', 'pequenos-prazeres', 'maestria', 'acao-valores'] },
  { id: 'habito', title: 'Tenho um hábito que quero largar', hint: 'Substâncias, compras, jogos, telas, comida ou outro comportamento difícil de parar.', skills: ['abstinencia-dialetica', 'mente-limpida', 'reforco-comunidade', 'queimar-pontes', 'rebeliao-alternativa', 'pros-contras'] },
  { id: 'relacao', title: 'Estou pensando em me afastar de alguém', hint: 'Organizar o pensamento com calma. O aplicativo não sugere ficar nem sair.', skills: ['mente-sabia', 'prioridades-conversa', 'encerrar-relacao'] },
  { id: 'depois', title: 'Quero entender algo que já aconteceu', hint: 'Com calma, e só se fizer sentido hoje.', skills: ['analise-cadeia', 'elos-perdidos'] },
];
