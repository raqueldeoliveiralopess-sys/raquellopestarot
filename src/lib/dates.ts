// Datas de "dia" são sempre a data LOCAL em ISO (YYYY-MM-DD); eventos usam timestamp ISO completo.

export type LocalDate = string;

const pad = (n: number) => String(n).padStart(2, '0');

export function toLocalDate(d: Date = new Date()): LocalDate {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowIso(d: Date = new Date()): string {
  return d.toISOString();
}

let lastTick = 0;
/** Timestamp ISO estritamente crescente: duas alterações no mesmo milissegundo mantêm a ordem em que ocorreram. */
export function orderedNowIso(): string {
  lastTick = Math.max(Date.now(), lastTick + 1);
  return new Date(lastTick).toISOString();
}

export function isLocalDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

/** Constrói um Date ao meio-dia local, evitando deslocamentos de fuso/horário de verão. */
export function parseLocalDate(s: LocalDate): Date {
  const [y, m, d] = s.split('-').map(Number) as [number, number, number];
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

export function addDays(s: LocalDate, n: number): LocalDate {
  const d = parseLocalDate(s);
  d.setDate(d.getDate() + n);
  return toLocalDate(d);
}

export function diffDays(a: LocalDate, b: LocalDate): number {
  return Math.round((parseLocalDate(b).getTime() - parseLocalDate(a).getTime()) / 86_400_000);
}

/** Semana de segunda a domingo que contém a data. */
export function weekRange(s: LocalDate): { start: LocalDate; end: LocalDate } {
  const d = parseLocalDate(s);
  const dow = (d.getDay() + 6) % 7; // 0 = segunda
  const start = addDays(s, -dow);
  return { start, end: addDays(start, 6) };
}

export function formatLong(s: LocalDate): string {
  return new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(parseLocalDate(s));
}

export function formatShort(s: LocalDate): string {
  return new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(parseLocalDate(s));
}

export function formatDayMonth(s: LocalDate): string {
  return new Intl.DateTimeFormat('pt-BR', { day: 'numeric', month: 'short' }).format(parseLocalDate(s));
}

export function greeting(d: Date = new Date()): string {
  const h = d.getHours();
  if (h >= 5 && h < 12) return 'Bom dia.';
  if (h >= 12 && h < 18) return 'Boa tarde.';
  return 'Boa noite.';
}

export function isEvening(d: Date = new Date()): boolean {
  const h = d.getHours();
  return h >= 18 || h < 5;
}

/** Dias (YYYY-MM-DD) de um mês, com os espaços iniciais para alinhar a partir de segunda. */
export function monthGrid(year: number, month0: number): { blanks: number; days: LocalDate[] } {
  const first = new Date(year, month0, 1, 12);
  const blanks = (first.getDay() + 6) % 7;
  const count = new Date(year, month0 + 1, 0).getDate();
  const days = Array.from({ length: count }, (_, i) => `${year}-${pad(month0 + 1)}-${pad(i + 1)}`);
  return { blanks, days };
}
