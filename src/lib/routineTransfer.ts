import { z } from 'zod';
import { routineKind, type RoutineBlock } from '../domain/schemas';
import { hash } from './ids';

// Ponte com o planner pessoal. Os dois apps ficam em endereços diferentes e não compartilham armazenamento,
// e este app não faz requisições de rede. Por isso a rotina chega pelas mãos da usuária, de dois jeitos:
//  1. o arquivo de calendário (.ics) que o planner já exporta; ou
//  2. um código de texto no formato `ancora-rotina` (JSON, base64url ou link com `rotina=<código>`).
// Nada é buscado automaticamente, e tudo é validado antes de entrar.

export const ROUTINE_FORMAT = 'ancora-rotina';
const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

export const routineFileSchema = z.object({
  format: z.literal(ROUTINE_FORMAT),
  v: z.literal(1),
  blocks: z.array(z.object({
    s: clock,
    e: clock.optional(),
    t: z.string().trim().min(1).max(120),
    k: routineKind.catch('outro'),
    d: z.array(z.number().int().min(0).max(6)).max(7).optional(),
  })).min(1).max(400),
});
export type RoutineFile = z.infer<typeof routineFileSchema>;

const fromBase64Url = (s: string): string => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
};
export const toBase64Url = (s: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export type RoutineParse = { ok: true; blocks: Omit<RoutineBlock, 'createdAt'>[] } | { ok: false; error: string };

// Palavras comuns de rotina, só para dar um tipo inicial a blocos vindos de calendário (que não trazem tipo).
// É um palpite pelo título; a usuária pode trocar o tipo de cada bloco.
const KIND_WORDS: [RoutineBlock['kind'], RegExp][] = [
  ['cuidado', /descans|desaceler|passei|caminhad|trein|biciclet|exerc[ií]c|alonga|leitura|medita|autocuidado|pausa|terapia/i],
  ['ancora', /acordar|caf[eé]|almo[cç]o|jantar|lanche|banho|dormir|medica|rem[eé]dio/i],
  ['trabalho', /trabalh|computador|aula|estud|faculdade|reuni[aã]o|postar|carrossel/i],
  ['familia', /crian[cç]a|fam[ií]lia|filh|mochila|escola/i],
  ['casa', /casa|roupa|lou[cç]a|limp|compras|cozinha|preparo|zona|arrumar/i],
];
export const guessKind = (title: string): RoutineBlock['kind'] => KIND_WORDS.find(([, re]) => re.test(title))?.[0] ?? 'outro';

const ICS_DAYS = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
const icsText = (s: string) => s.replace(/\\n/gi, ' ').replace(/\\([\\;,])/g, '$1').trim();

/** Lê um calendário .ics: eventos com horário viram blocos; o mesmo bloco em vários dias vira um só, com os dias somados. */
function parseIcs(text: string): RoutineParse {
  const lines = text.replace(/\r\n[ \t]/g, '').replace(/\n[ \t]/g, '').split(/\r?\n/);
  const merged = new Map<string, Omit<RoutineBlock, 'createdAt'>>();
  let ev: Record<string, string> | undefined;
  let nested = 0;
  let count = 0;
  for (const line of lines) {
    if (line === 'BEGIN:VEVENT') { ev = {}; nested = 0; continue; }
    if (!ev) continue;
    if (line.startsWith('BEGIN:')) { nested++; continue; }
    if (line.startsWith('END:') && line !== 'END:VEVENT') { nested = Math.max(0, nested - 1); continue; }
    if (line !== 'END:VEVENT') {
      const i = line.indexOf(':');
      if (nested === 0 && i > 0) ev[line.slice(0, i).split(';')[0]!.toUpperCase()] = line.slice(i + 1);
      continue;
    }
    const start = /^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})/.exec(ev.DTSTART ?? '');
    const end = /^\d{8}T(\d{2})(\d{2})/.exec(ev.DTEND ?? '');
    const title = icsText(ev.SUMMARY ?? '').slice(0, 120);
    const by = /BYDAY=([A-Z,]+)/.exec(ev.RRULE ?? '');
    ev = undefined;
    if (!start || !title) continue;
    if (++count > 400) return { ok: false, error: 'O calendário tem eventos demais para ser uma rotina semanal.' };
    const s = `${start[4]}:${start[5]}`;
    const e = end ? `${end[1]}:${end[2]}` : undefined;
    if (!clock.safeParse(s).success || (e !== undefined && !clock.safeParse(e).success)) continue;
    const days = by
      ? by[1]!.split(',').map((d) => ICS_DAYS.indexOf(d)).filter((d) => d >= 0)
      : [new Date(Number(start[1]), Number(start[2]) - 1, Number(start[3])).getDay()];
    const key = `${s}|${e ?? ''}|${title}`;
    const prev = merged.get(key);
    if (prev) prev.days = [...new Set([...prev.days, ...days])].sort();
    else merged.set(key, { id: `pl-${hash(key)}`, start: s, end: e && e > s ? e : undefined, title, kind: guessKind(title), days: [...new Set(days)].sort(), source: 'planner' });
  }
  if (merged.size === 0) return { ok: false, error: 'Não encontrei eventos com horário neste calendário.' };
  // Bloco presente nos sete dias vale para todos os dias.
  return { ok: true, blocks: [...merged.values()].map((b) => (b.days.length === 7 ? { ...b, days: [] } : b)) };
}

/** Aceita um calendário .ics, o JSON direto, o código em base64url ou um link que traga `rotina=<código>`. */
export function parseRoutine(input: string): RoutineParse {
  let text = input.trim();
  if (!text) return { ok: false, error: 'Cole o código ou escolha o arquivo de calendário do planner.' };
  if (text.length > 1_000_000) return { ok: false, error: 'O conteúdo é grande demais para ser uma rotina.' };
  if (text.includes('BEGIN:VCALENDAR')) return parseIcs(text);
  const inLink = /[?&#]rotina=([A-Za-z0-9_-]+)/.exec(text);
  if (inLink) text = inLink[1]!;
  let raw: unknown;
  try {
    raw = JSON.parse(text.startsWith('{') ? text : fromBase64Url(text));
  } catch {
    return { ok: false, error: 'Não foi possível ler o código. Copie de novo no planner e cole aqui.' };
  }
  const parsed = routineFileSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: 'O código não tem o formato de rotina esperado.' };
  const seen = new Set<string>();
  const blocks: Omit<RoutineBlock, 'createdAt'>[] = [];
  for (const b of parsed.data.blocks) {
    const days = [...new Set(b.d ?? [])].sort();
    const id = `pl-${hash(`${b.s}|${b.t}|${days.join('')}`)}`;
    if (seen.has(id)) continue;
    seen.add(id);
    blocks.push({ id, start: b.s, end: b.e, title: b.t, kind: b.k, days, source: 'planner' });
  }
  return { ok: true, blocks };
}
