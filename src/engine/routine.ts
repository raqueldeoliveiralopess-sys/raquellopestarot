import type { RoutineBlock } from '../domain/schemas';

// Leitura da rotina. Funções puras: recebem os blocos, o dia da semana (0 = domingo) e os minutos desde a meia-noite.

export const toMinutes = (clock: string): number => {
  const [h, m] = clock.split(':').map(Number) as [number, number];
  return h * 60 + m;
};

/** Blocos que valem para um dia da semana, em ordem de horário. */
export function blocksForDay(blocks: RoutineBlock[], dow: number): RoutineBlock[] {
  return blocks
    .filter((b) => b.days.length === 0 || b.days.includes(dow))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
}

const endOf = (b: RoutineBlock, next?: RoutineBlock): number => 
  b.end ? toMinutes(b.end) : Math.min(next ? toMinutes(next.start) : 1440, toMinutes(b.start) + 60);

export interface RoutineNow {
  current?: RoutineBlock;
  next?: RoutineBlock;
  /** Próximo momento de cuidado do dia (o atual, se já for um). */
  care?: RoutineBlock;
}

export function routineNow(blocks: RoutineBlock[], dow: number, minutes: number): RoutineNow {
  const day = blocksForDay(blocks, dow);
  const current = [...day].reverse().find((b, i, arr) => toMinutes(b.start) <= minutes && minutes < endOf(b, arr[i - 1]));
  const next = day.find((b) => toMinutes(b.start) > minutes);
  const care = current?.kind === 'cuidado' ? current : day.find((b) => b.kind === 'cuidado' && toMinutes(b.start) > minutes);
  return { current, next, care };
}

/**
 * Tempo que a rotina sugere para uma prática agora. No meio de um bloco de trabalho, casa ou família, só cabe
 * a versão de 2 minutos; num bloco de cuidado, cabe o que restar dele. Sem bloco atual, não opina.
 */
export function routineMinutes(now: RoutineNow, minutes: number): 2 | 5 | 10 | 20 | undefined {
  const b = now.current;
  if (!b) return undefined;
  if (b.kind === 'trabalho' || b.kind === 'casa' || b.kind === 'familia') return 2;
  if (b.kind !== 'cuidado') return undefined;
  const left = endOf(b, now.next) - minutes;
  return left >= 20 ? 20 : left >= 10 ? 10 : left >= 5 ? 5 : 2;
}
