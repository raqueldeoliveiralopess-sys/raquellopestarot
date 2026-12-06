import type { Level } from '../domain/schemas';

export interface Activity {
  id: string;
  title: string;
  description: string;
  minutes: 2 | 5 | 10 | 20;
  energy: Level[];
  interest: string;
  place: 'casa' | 'fora' | 'qualquer';
  company: 'sozinha' | 'acompanhada' | 'qualquer';
}

type Row = [string, string, string, Activity['minutes'], Level[], string, Activity['place']?, Activity['company']?];
const ALL: Level[] = ['baixa', 'media', 'alta'];
const MID: Level[] = ['media', 'alta'];

// Catálogo de experimentos gratuitos e simples (aba Descobrir). Conteúdo autoral.
const rows: Row[] = [
  ['a-musica-nova', 'Ouvir uma música que você não conhece', 'Deixe tocar até o fim e note se combina com você hoje.', 5, ALL, 'música'],
  ['a-musica-antiga', 'Reouvir uma música antiga', 'Uma de que você gostava há anos. Ainda agrada?', 5, ALL, 'música'],
  ['a-cantarolar', 'Cantarolar', 'Baixinho, enquanto faz outra coisa.', 2, ALL, 'música'],
  ['a-poema', 'Ler um poema', 'Um só. Reler se quiser.', 2, ALL, 'literatura/estudos'],
  ['a-capitulo', 'Ler um capítulo', 'De um livro que já está em casa.', 20, MID, 'literatura/estudos'],
  ['a-verbete', 'Ler um verbete', 'Sobre algo que sempre te deu curiosidade.', 5, ALL, 'literatura/estudos'],
  ['a-aula-curta', 'Assistir a uma aula curta', 'Sem anotar e sem meta.', 10, MID, 'literatura/estudos'],
  ['a-combinar-cores', 'Combinar duas cores', 'Em roupas, objetos ou lápis. Só para ver.', 5, ALL, 'estética/maquiagem/moda', 'casa'],
  ['a-testar-maquiagem', 'Testar um detalhe de maquiagem', 'Para você, sem precisar sair nem fotografar.', 10, MID, 'estética/maquiagem/moda', 'casa'],
  ['a-montar-roupa', 'Montar uma roupa por gosto', 'Com o que já existe no armário.', 10, MID, 'estética/maquiagem/moda', 'casa'],
  ['a-cuidar-maos', 'Cuidar das mãos', 'Creme, unhas ou só uma massagem rápida.', 5, ALL, 'estética/maquiagem/moda', 'casa'],
  ['a-curta', 'Ver um curta-metragem', 'Escolha pelo título ou pela imagem.', 20, ALL, 'cinema'],
  ['a-cena-favorita', 'Rever uma cena favorita', 'Só a cena.', 5, ALL, 'cinema'],
  ['a-trailers', 'Ver dois trailers', 'E notar qual dá mais vontade.', 5, ALL, 'cinema'],
  ['a-ceu', 'Olhar o céu', 'Por dois minutos, da janela.', 2, ALL, 'natureza'],
  ['a-planta', 'Cuidar de uma planta', 'Regar, tirar uma folha seca, mudar de lugar.', 5, ALL, 'natureza', 'casa'],
  ['a-sol', 'Tomar um pouco de sol', 'Num lugar seguro e confortável.', 5, ALL, 'natureza', 'qualquer'],
  ['a-volta-quarteirao', 'Dar uma volta no quarteirão', 'Num horário e trajeto em que você se sinta segura.', 10, MID, 'natureza', 'fora'],
  ['a-praca', 'Sentar numa praça', 'Sem fone, por alguns minutos.', 20, MID, 'natureza', 'fora'],
  ['a-desenho-objeto', 'Desenhar um objeto', 'O que estiver na sua frente, sem apagar.', 10, MID, 'arte'],
  ['a-colorir', 'Colorir', 'Qualquer coisa, com o material que houver.', 10, ALL, 'arte'],
  ['a-colagem', 'Fazer uma colagem pequena', 'Com papéis e revistas velhas.', 20, MID, 'arte', 'casa'],
  ['a-foto-detalhe', 'Fotografar um detalhe', 'Só para você; não precisa enviar.', 2, ALL, 'arte'],
  ['a-alongar', 'Alongar com música', 'Devagar, do jeito que o corpo pedir.', 5, ALL, 'dança', 'casa'],
  ['a-dancar-sala', 'Dançar na sala', 'Duas músicas, sem espelho.', 10, MID, 'dança', 'casa'],
  ['a-ritmo-pes', 'Marcar o ritmo com os pés', 'Sentada mesmo.', 2, ALL, 'dança'],
  ['a-cha', 'Preparar um chá ou café', 'E tomar sem fazer outra coisa ao mesmo tempo.', 10, ALL, 'outros', 'casa'],
  ['a-banho-atencao', 'Banho com atenção', 'Notando a temperatura e o cheiro.', 10, ALL, 'outros', 'casa'],
  ['a-receita-simples', 'Preparar algo simples para comer', 'Algo de que você gosta.', 20, MID, 'outros', 'casa'],
  ['a-filme-com-alguem', 'Ver algo com alguém', 'Se houver companhia agradável disponível. Opcional.', 20, MID, 'cinema', 'qualquer', 'acompanhada'],
  ['a-cafe-com-alguem', 'Um café com alguém respeitoso', 'Só se fizer sentido hoje.', 20, MID, 'outros', 'qualquer', 'acompanhada'],
];

export const ACTIVITIES: Activity[] = rows.map(([id, title, description, minutes, energy, interest, place, company]) => ({
  id, title, description, minutes, energy, interest, place: place ?? 'qualquer', company: company ?? 'sozinha',
}));

export const ACTIVITY_BY_ID = new Map(ACTIVITIES.map((a) => [a.id, a]));
export const ACTIVITY_INTERESTS = [...new Set(ACTIVITIES.map((a) => a.interest))];
