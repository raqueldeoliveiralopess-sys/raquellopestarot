import { TRAIL, type TrailWeek } from '../content/trail';
import { diffDays, type LocalDate } from '../lib/dates';

/** Semana da trilha em uma data: conta a partir de `start` e recomeça depois da última semana. */
export function trailWeek(start: LocalDate | undefined, today: LocalDate, trail: TrailWeek[] = TRAIL): TrailWeek {
  const days = start && start <= today ? diffDays(start, today) : 0;
  return trail[Math.floor(days / 7) % trail.length]!;
}

/** Habilidade do dia: as habilidades da semana se alternam, uma por dia. Determinístico. */
export function skillOfDay(start: LocalDate | undefined, today: LocalDate, trail: TrailWeek[] = TRAIL): { week: TrailWeek; skillId: string } {
  const week = trailWeek(start, today, trail);
  const days = start && start <= today ? diffDays(start, today) : 0;
  return { week, skillId: week.skills[(days % 7) % week.skills.length]! };
}

/** Habilidade do dia quando a terapia indicou o que treinar: as habilidades em treino se alternam, uma por dia. */
export function focusSkillOfDay(focus: readonly string[] | undefined, known: (id: string) => boolean, dayNumber: number): string | undefined {
  const list = (focus ?? []).filter(known);
  if (list.length === 0) return undefined;
  return list[((dayNumber % list.length) + list.length) % list.length];
}

/** Data de início que faz `week` ser a semana atual em `today`. */
export function startForWeek(week: number, today: LocalDate, addDays: (d: LocalDate, n: number) => LocalDate): LocalDate {
  return addDays(today, -7 * (week - 1));
}
