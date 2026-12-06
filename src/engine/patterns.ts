import type { Experience } from '../domain/schemas';

// Etapa I do LIVE: sugerir padrões só a partir de dados reais, sempre como pergunta à usuária.
// O limiar (3 experiências em 2 datas) é heurística de produto, não critério científico.

export const PATTERN_MIN_COUNT = 3;
export const PATTERN_MIN_DATES = 2;

export interface Pattern {
  key: string;
  label: string;
  count: number;
  dates: string[];
  kind: 'atividade' | 'missao' | 'titulo' | 'interesse';
}

export interface PatternContext {
  /** id da instância de missão → id do modelo */
  templateOfInstance: Map<string, string>;
  labelOf: (kind: Pattern['kind'], id: string) => string | undefined;
}

export function experienceKeys(e: Experience, ctx: PatternContext): { kind: Pattern['kind']; id: string }[] {
  const keys: { kind: Pattern['kind']; id: string }[] = [];
  const template = e.missionId ? ctx.templateOfInstance.get(e.missionId) : undefined;
  if (e.activityId) keys.push({ kind: 'atividade', id: e.activityId });
  else if (template) keys.push({ kind: 'missao', id: template });
  else if (e.title?.trim()) keys.push({ kind: 'titulo', id: e.title.trim().toLowerCase() });
  if (e.interest) keys.push({ kind: 'interesse', id: e.interest });
  return keys;
}

export function detectPatterns(experiences: Experience[], ctx: PatternContext, dismissed: string[] = []): Pattern[] {
  const groups = new Map<string, Pattern>();
  for (const e of experiences) {
    if (e.pleasure !== 'gostei') continue;
    for (const k of experienceKeys(e, ctx)) {
      const key = `${k.kind}:${k.id}`;
      const g = groups.get(key) ?? { key, kind: k.kind, label: ctx.labelOf(k.kind, k.id) ?? k.id, count: 0, dates: [] };
      g.count += 1;
      if (!g.dates.includes(e.date)) g.dates.push(e.date);
      groups.set(key, g);
    }
  }
  return [...groups.values()]
    .filter((g) => g.count >= PATTERN_MIN_COUNT && g.dates.length >= PATTERN_MIN_DATES && !dismissed.includes(g.key))
    .sort((a, b) => (a.kind === 'interesse' ? 1 : 0) - (b.kind === 'interesse' ? 1 : 0) || b.count - a.count || a.key.localeCompare(b.key));
}

export function patternSentence(p: Pattern): string {
  return `Você marcou prazer em “${p.label}” em ${p.count} ocasiões. Quer explorar novamente?`;
}

/** Registros diferentes entre si para o mesmo assunto — mostrados sem julgamento. */
export interface Mixed {
  key: string;
  label: string;
  liked: number;
  disliked: number;
}

export function detectMixed(experiences: Experience[], ctx: PatternContext): Mixed[] {
  const groups = new Map<string, Mixed>();
  for (const e of experiences) {
    if (e.pleasure !== 'gostei' && e.pleasure !== 'nao-gostei') continue;
    const k = experienceKeys(e, ctx).find((x) => x.kind !== 'interesse');
    if (!k) continue;
    const key = `${k.kind}:${k.id}`;
    const g = groups.get(key) ?? { key, label: ctx.labelOf(k.kind, k.id) ?? k.id, liked: 0, disliked: 0 };
    if (e.pleasure === 'gostei') g.liked += 1;
    else g.disliked += 1;
    groups.set(key, g);
  }
  return [...groups.values()].filter((g) => g.liked > 0 && g.disliked > 0);
}

/** Períodos de 7 dias ou mais sem nenhum registro, entre o primeiro e o último dia com dados. */
export function gaps(datesWithRecords: string[], minDays = 7): { from: string; to: string; days: number }[] {
  const sorted = [...new Set(datesWithRecords)].sort();
  const out: { from: string; to: string; days: number }[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const a = new Date(`${sorted[i - 1]}T12:00:00`);
    const b = new Date(`${sorted[i]}T12:00:00`);
    const days = Math.round((b.getTime() - a.getTime()) / 86_400_000) - 1;
    if (days >= minDays) out.push({ from: sorted[i - 1]!, to: sorted[i]!, days });
  }
  return out;
}
