import data from './exercises.json';

// Exercícios de prática por habilidade. A lista foi levantada na leitura integral do manual do terapeuta
// (Linehan, Treinamento de habilidades em DBT) e reescrita com palavras próprias, adaptada para a prática
// individual: nenhum trecho do livro é transcrito. Ver docs/AUDITORIA_DBT.md.

export interface Exercise {
  id: string;
  /** id da ferramenta a que o exercício pertence */
  skill: string;
  title: string;
  how: string;
  minutes: number;
  caution?: string;
}

export const EXERCISES: Exercise[] = data as Exercise[];

export const exercisesFor = (skillId: string): Exercise[] => EXERCISES.filter((e) => e.skill === skillId);

/** Exercício sugerido para uma habilidade em uma data: muda a cada dia e é sempre o mesmo no mesmo dia. */
export function exerciseOfDay(skillId: string, dayNumber: number, list: Exercise[] = EXERCISES): Exercise | undefined {
  const own = list.filter((e) => e.skill === skillId);
  return own.length ? own[((dayNumber % own.length) + own.length) % own.length] : undefined;
}
