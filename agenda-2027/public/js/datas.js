// Contas de data. Tudo em texto "AAAA-MM-DD", sem hora, para nenhum passo mudar de dia por causa de fuso.

export const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
export const MESES_CURTOS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const DIAS = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];
export const DIAS_CURTOS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

const DIA_MS = 86400000;
const p2 = (n) => String(n).padStart(2, "0");

/** A data de hoje no horário de Brasília, seja qual for o fuso do aparelho. */
export function hojeBrasilia(agora = new Date()) {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(agora);
  const v = (tipo) => partes.find((x) => x.type === tipo).value;
  return `${v("year")}-${v("month")}-${v("day")}`;
}

export function iso(a, m, d) { return `${a}-${p2(m)}-${p2(d)}`; }

export function partes(data) {
  const [a, m, d] = data.split("-").map(Number);
  return { a, m, d };
}

function utc(data) {
  const { a, m, d } = partes(data);
  return Date.UTC(a, m - 1, d);
}

export function isoValida(s) {
  if (typeof s !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const { a, m, d } = partes(s);
  return m >= 1 && m <= 12 && d >= 1 && d <= ultimoDia(a, m);
}

export function mesValido(s) { return typeof s === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(s); }

/** 0 = domingo … 6 = sábado */
export function diaDaSemana(data) { return new Date(utc(data)).getUTCDay(); }

export function somarDias(data, n) { return new Date(utc(data) + n * DIA_MS).toISOString().slice(0, 10); }

/** Quantos dias de a até b (positivo se b vem depois). */
export function diasEntre(a, b) { return Math.round((utc(b) - utc(a)) / DIA_MS); }

export function ultimoDia(a, m) { return new Date(Date.UTC(a, m, 0)).getUTCDate(); }

export function chaveMes(data) { return data.slice(0, 7); }

export function somarMes(chave, n) {
  const [a, m] = chave.split("-").map(Number);
  const t = a * 12 + (m - 1) + n;
  return `${Math.floor(t / 12)}-${p2((t % 12) + 1)}`;
}

export function segundasDoMes(a, m) {
  const lista = [];
  for (let d = 1; d <= ultimoDia(a, m); d++) if (diaDaSemana(iso(a, m, d)) === 1) lista.push(iso(a, m, d));
  return lista;
}

/** A segunda-feira da semana da data (a própria data, se for segunda). */
export function segundaDaSemana(data) {
  const ds = diaDaSemana(data);
  return somarDias(data, -((ds + 6) % 7));
}

/** Semanas do mês, de domingo a sábado. Casas fora do mês vêm como null. */
export function gradeDoMes(a, m) {
  const semanas = [];
  let semana = new Array(diaDaSemana(iso(a, m, 1))).fill(null);
  for (let d = 1; d <= ultimoDia(a, m); d++) {
    semana.push(iso(a, m, d));
    if (semana.length === 7) { semanas.push(semana); semana = []; }
  }
  if (semana.length) { while (semana.length < 7) semana.push(null); semanas.push(semana); }
  return semanas;
}

export function dataCurta(data) { const { m, d } = partes(data); return `${p2(d)}/${p2(m)}`; }
export function dataCurtaAno(data) { const { a, m, d } = partes(data); return `${p2(d)}/${p2(m)}/${a}`; }
export function dataComDia(data) { return `${dataCurta(data)} · ${DIAS_CURTOS[diaDaSemana(data)]}`; }
export function dataLonga(data) {
  const { a, m, d } = partes(data);
  return `${DIAS[diaDaSemana(data)]}, ${d} de ${MESES[m - 1]} de ${a}`;
}
export function nomeMes(chave) {
  const [a, m] = chave.split("-").map(Number);
  return `${MESES[m - 1]} de ${a}`;
}
export function maiuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

/** A janela de revisão em que a data cai, ou null. */
export function naJanela(data, janelas) {
  return (janelas || []).find((j) => data >= j.de && data <= j.ate) || null;
}

/** "faltam 3 dias", "é hoje", "foi há 2 dias" */
export function distancia(hoje, data) {
  const n = diasEntre(hoje, data);
  if (n === 0) return "é hoje";
  if (n === 1) return "é amanhã";
  if (n > 1) return `faltam ${n} dias`;
  if (n === -1) return "foi ontem";
  return `foi há ${-n} dias`;
}
