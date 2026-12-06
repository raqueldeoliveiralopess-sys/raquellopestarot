import type { CheckIn, DiaryEntry, Experience, SkillSession, SkillUse } from '../domain/schemas';
import type { LocalDate } from '../lib/dates';

export interface WeekData {
  experiences: Experience[];
  checkIns: CheckIn[];
  skillSessions: SkillSession[];
  diaryEntries: DiaryEntry[];
  skillUses?: SkillUse[];
}

const inRange = (d: string, start: LocalDate, end: LocalDate) => d >= start && d <= end;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** No máximo três observações factuais (contagens), sem interpretação e sem diagnóstico. */
export function weeklyObservations(data: WeekData, start: LocalDate, end: LocalDate, titleOf: (e: Experience) => string, skillTitle: (id: string) => string): string[] {
  const exps = data.experiences.filter((e) => inRange(e.date, start, end));
  const sessions = data.skillSessions.filter((s) => inRange(s.date, start, end));
  const entries = data.diaryEntries.filter((d) => inRange(d.date, start, end));
  const checks = data.checkIns.filter((c) => inRange(c.date, start, end));
  const out: string[] = [];

  if (exps.length > 0) {
    const days = new Set(exps.map((e) => e.date)).size;
    out.push(`Você registrou ${plural(exps.length, 'experiência', 'experiências')} em ${plural(days, 'dia', 'dias')}.`);
    const liked = exps.filter((e) => e.pleasure === 'gostei');
    if (liked.length > 0) {
      const names = [...new Set(liked.map(titleOf))].slice(0, 3).join(', ');
      out.push(`Você marcou “gostei” ${plural(liked.length, 'vez', 'vezes')}: ${names}.`);
    }
  }
  if (sessions.length > 0) {
    const names = [...new Set(sessions.map((s) => skillTitle(s.skillId)))].slice(0, 3).join(', ');
    out.push(`Você usou ferramentas ${plural(sessions.length, 'vez', 'vezes')}: ${names}.`);
  }
  const uses = (data.skillUses ?? []).filter((u) => inRange(u.date, start, end));
  if (uses.length > 0) {
    const names = [...new Set(uses.map((u) => skillTitle(u.skillId)))].slice(0, 3).join(', ');
    out.push(`Você marcou habilidades no cartão em ${plural(new Set(uses.map((u) => u.date)).size, 'dia', 'dias')}: ${names}.`);
  }
  if (entries.length > 0) out.push(`Você escreveu ${plural(entries.length, 'entrada', 'entradas')} no diário.`);
  if (checks.length > 0) out.push(`Você fez check-in em ${plural(new Set(checks.map((c) => c.date)).size, 'dia', 'dias')}.`);
  if (out.length === 0) out.push('Não há registros nesta semana. Dias sem registro são só dias sem registro.');
  return out.slice(0, 3);
}

export const NEXT_STEPS = ['Repetir algo de que gostei', 'Experimentar algo novo', 'Descansar mais', 'Manter como está', 'Sem próximo passo por agora'];
