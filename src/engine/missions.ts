import { MISSIONS } from '../content/missions';
import type { Level, LiveLetter, MissionInstance, MissionTemplate } from '../domain/schemas';
import { addDays, diffDays, type LocalDate } from '../lib/dates';
import { hash } from '../lib/ids';

// Motor determinístico e local: mesma entrada → mesma sugestão. Nenhuma IA, nenhuma rede.
// Prioriza variedade e continuidade, nunca produtividade.

export interface EngineInput {
  date: LocalDate;
  energy?: Level;
  emotionIntensity?: Level;
  /** Limite de duração escolhido pela usuária (check-in do dia ou preferência). */
  availableMinutes: number;
  interests: string[];
  excludedMissionIds: string[];
  excludedTags: string[];
  history: Pick<MissionInstance, 'localDate' | 'templateId' | 'status'>[];
  firstUseDate?: LocalDate;
}

export interface EngineOutput {
  main?: MissionTemplate;
  secondary: MissionTemplate[];
  /** true quando energia baixa ou intensidade emocional alta reduziram as exigências. */
  gentle: boolean;
}

export const FIRST_DAY_MISSION = 'l-musica-2min';
const LIVE_ORDER: LiveLetter[] = ['L', 'I', 'V', 'E'];
const ENGAGED = new Set(['iniciada', 'concluida']);

/** Letra do ciclo sugerido de quatro semanas. É só um empurrão leve na pontuação; nada é bloqueado. */
export function cycleLetter(firstUseDate: LocalDate | undefined, date: LocalDate): LiveLetter {
  if (!firstUseDate) return 'L';
  const weeks = Math.floor(Math.max(0, diffDays(firstUseDate, date)) / 7);
  return LIVE_ORDER[weeks % 4] ?? 'L';
}

export function isGentle(energy?: Level, emotionIntensity?: Level): boolean {
  return energy === 'baixa' || emotionIntensity === 'alta';
}

export function eligible(m: MissionTemplate, input: EngineInput): boolean {
  if (input.excludedMissionIds.includes(m.id)) return false;
  if (m.tags.some((t) => input.excludedTags.includes(t))) return false;
  if (isGentle(input.energy, input.emotionIntensity)) {
    // Pouca energia ou sofrimento intenso: 1–5 minutos e nenhuma exigência emocional.
    return m.minutes <= Math.min(5, input.availableMinutes) && m.demand === 'nenhuma' && m.energy.includes('baixa');
  }
  // Energia alta NÃO amplia nada: o limite de duração escolhido continua valendo.
  if (m.minutes > input.availableMinutes) return false;
  if (input.energy) return m.energy.includes(input.energy);
  // Sem check-in não presumimos disposição: só missões sem exigência emocional.
  return m.demand === 'nenhuma' && m.energy.includes('media');
}

function score(m: MissionTemplate, input: EngineInput, salt: string): number {
  let s = 0;
  if (m.live === cycleLetter(input.firstUseDate, input.date)) s += 3;
  if (m.interest && input.interests.includes(m.interest)) s += 2;

  const weekAgo = addDays(input.date, -7);
  const yesterday = addDays(input.date, -1);
  for (const h of input.history) {
    if (h.localDate >= input.date || h.localDate < weekAgo) continue;
    if (h.templateId === m.id) s -= ENGAGED.has(h.status) ? 6 : 3; // variedade: evitar repetição recente
    if (h.localDate === yesterday) {
      const prev = MISSIONS.find((x) => x.id === h.templateId);
      if (prev && prev.id !== m.id && prev.virtue === m.virtue) s -= 1;
    }
  }
  // Desempate estável por dia.
  return s + hash(`${input.date}:${salt}:${m.id}`) / 0xffffffff;
}

export function selectMissions(input: EngineInput, library: MissionTemplate[] = MISSIONS): EngineOutput {
  const gentle = isGentle(input.energy, input.emotionIntensity);
  const shownToday = new Set(input.history.filter((h) => h.localDate === input.date).map((h) => h.templateId));
  const base = library.filter((m) => eligible(m, input));
  let pool = base.filter((m) => !shownToday.has(m.id));
  // Se tudo já foi mostrado hoje, o ciclo recomeça em vez de ficar sem sugestão.
  if (pool.length === 0) pool = base;
  if (pool.length === 0) return { main: undefined, secondary: [], gentle };

  const salt = String(shownToday.size);
  const ranked = [...pool].sort((a, b) => score(b, input, salt) - score(a, input, salt));

  // Primeiro dia possível: sem nenhum histórico, começar pela missão mais simples da biblioteca.
  let main = ranked[0];
  if (input.history.length === 0) {
    const first = pool.find((m) => m.id === FIRST_DAY_MISSION);
    if (first) main = first;
  }
  if (!main) return { main: undefined, secondary: [], gentle };

  const secondary: MissionTemplate[] = [];
  const usedLetters = new Set<LiveLetter>([main.live]);
  for (const m of ranked) {
    if (secondary.length === 2) break;
    if (m.id === main.id || usedLetters.has(m.live)) continue;
    secondary.push(m);
    usedLetters.add(m.live);
  }
  for (const m of ranked) {
    if (secondary.length === 2) break;
    if (m.id !== main.id && !secondary.includes(m)) secondary.push(m);
  }
  return { main, secondary, gentle };
}
