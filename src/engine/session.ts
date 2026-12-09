import type { CheckIn, SkillSession, SkillUse } from '../domain/schemas';
import { addDays, type LocalDate } from '../lib/dates';

export interface SessionDay {
  date: LocalDate;
  /** Habilidades marcadas no cartão ou usadas com registro naquele dia, sem repetir. */
  skillIds: string[];
  emotion?: CheckIn['emotionIntensity'];
  energy?: CheckIn['energy'];
  sleepHours?: number;
}

/**
 * Resumo dos últimos `days` dias para levar à sessão: só o que a usuária registrou, dia a dia.
 * Não conta dias seguidos, não compara com outras semanas e não interpreta.
 */
export function sessionSummary(data: { skillUses: SkillUse[]; skillSessions: SkillSession[]; checkIns: CheckIn[] }, today: LocalDate, days = 7): SessionDay[] {
  return Array.from({ length: days }, (_, i) => {
    const date = addDays(today, i - (days - 1));
    const ids = [...data.skillUses.filter((u) => u.date === date).map((u) => u.skillId), ...data.skillSessions.filter((s) => s.date === date).map((s) => s.skillId)];
    const check = data.checkIns.find((c) => c.date === date);
    return { date, skillIds: [...new Set(ids)], emotion: check?.emotionIntensity, energy: check?.energy, sleepHours: check?.sleepHours };
  });
}

/** Dias até a próxima sessão (0 = hoje). Sem dia definido, não há o que dizer. */
export function daysToSession(sessionWeekday: number | undefined, todayWeekday: number): number | undefined {
  if (sessionWeekday === undefined) return undefined;
  return (sessionWeekday - todayWeekday + 7) % 7;
}
