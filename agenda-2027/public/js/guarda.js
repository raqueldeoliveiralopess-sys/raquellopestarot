// Guarda tudo no aparelho e acerta com o servidor quando há internet.

import { igual, limpar, mesclar, vazio } from "./mescla.js";

const K_ESTADO = "agenda2027:estado";
const K_PLANO = "agenda2027:plano";
const K_PENDENTE = "agenda2027:pendente";
export const K_ANTIGA = "agenda2027-feitos"; // onde a página antiga guardava as marcações

let estado = vazio();
let plano = null;
let pendente = false;
let ultimoCarimbo = 0;
let versaoLocal = 0; // sobe a cada mudança feita neste aparelho
let emCurso = false;
let refazer = false;
let relogio = null;
let situacao = "parado"; // parado | enviando | sem-internet | erro
const ouvintes = new Set();

function ler(chave) {
  try { return JSON.parse(localStorage.getItem(chave) || "null"); } catch { return null; }
}
function gravar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); return true; } catch { return false; }
}

function avisar(motivo) { for (const f of ouvintes) f(motivo); }
export function ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); }

export function abrir() {
  estado = limpar(ler(K_ESTADO) || vazio(), Infinity);
  plano = ler(K_PLANO);
  pendente = ler(K_PENDENTE) === true;
  for (const e of Object.values(estado.c)) if (e[1] > ultimoCarimbo) ultimoCarimbo = e[1];
}

export const getEstado = () => estado;
export const getPlano = () => plano;
export const getSituacao = () => ({ situacao, pendente });

function carimbo() {
  ultimoCarimbo = Math.max(Date.now(), ultimoCarimbo + 1);
  return ultimoCarimbo;
}

function persistir() {
  gravar(K_ESTADO, estado);
  gravar(K_PENDENTE, pendente);
}

/** Muda um ou mais campos de uma vez. */
export function definir(campos) {
  for (const [chave, valor] of Object.entries(campos)) estado.c[chave] = [valor, carimbo()];
  versaoLocal++;
  pendente = true;
  persistir();
  avisar("local");
  agendar(1200);
}

/** Troca tudo pelo conteúdo de uma cópia: o que não está na cópia é zerado. */
export function restaurar(copia) {
  const limpo = limpar(copia, Infinity);
  const campos = {};
  for (const chave of Object.keys(estado.c)) campos[chave] = null;
  for (const [chave, e] of Object.entries(limpo.c)) campos[chave] = e[0];
  definir(campos);
}

function agendar(ms) {
  clearTimeout(relogio);
  relogio = setTimeout(sincronizar, ms);
}

function mudarSituacao(nova) {
  if (situacao !== nova) { situacao = nova; avisar("situacao"); }
}

async function pedir(caminho, opcoes = {}) {
  const r = await fetch(caminho, { credentials: "same-origin", cache: "no-store", ...opcoes });
  if (r.status === 401) { const e = new Error("sem-sessao"); e.semSessao = true; throw e; }
  if (!r.ok) throw new Error(`resposta ${r.status}`);
  return r.json();
}

/** Manda o que mudou aqui e recebe o que mudou nos outros aparelhos. */
export async function sincronizar() {
  if (emCurso) { refazer = true; return; }
  if (!plano) return;
  emCurso = true;
  clearTimeout(relogio);
  mudarSituacao("enviando");
  const versaoNoEnvio = versaoLocal;
  try {
    const resposta = await pedir("/api/estado", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ estado }),
    });
    const junto = mesclar(estado, limpar(resposta.estado, Infinity));
    const mudou = !igual(junto, estado);
    estado = junto;
    for (const e of Object.values(estado.c)) if (e[1] > ultimoCarimbo) ultimoCarimbo = e[1];
    pendente = versaoLocal !== versaoNoEnvio; // mexeu durante o envio? manda de novo
    persistir();
    situacao = "parado";
    avisar(mudou ? "remoto" : "situacao");
  } catch (e) {
    if (e.semSessao) { situacao = "parado"; avisar("sem-sessao"); }
    else mudarSituacao(navigator.onLine === false ? "sem-internet" : "erro");
  } finally {
    emCurso = false;
    const denovo = refazer;
    refazer = false;
    if (pendente && situacao === "parado") agendar(800);
    else if (denovo && situacao === "parado") agendar(50);
  }
}

/** Busca os passos do plano. Sem internet, vale a cópia guardada no aparelho. */
export async function buscarPlano() {
  const novo = await pedir("/api/dados");
  plano = novo;
  gravar(K_PLANO, plano);
  return plano;
}

export async function entrar(senha) {
  const r = await fetch("/api/entrar", {
    method: "POST", credentials: "same-origin",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ senha }),
  });
  if (r.ok) return "ok";
  if (r.status === 401) return "senha";
  if (r.status === 429) return "muitas";
  if (r.status === 503) return "sem-senha-definida";
  return "erro";
}

export async function sair() {
  try { await fetch("/api/sair", { method: "POST", credentials: "same-origin" }); } catch { /* sem internet: apaga só aqui */ }
  try { localStorage.removeItem(K_ESTADO); localStorage.removeItem(K_PLANO); localStorage.removeItem(K_PENDENTE); } catch { /* nada */ }
  estado = vazio(); plano = null; pendente = false;
}

/** Esquece a cópia do plano neste aparelho (a sessão acabou), sem perder o que ainda não foi enviado. */
export function esquecerPlano() {
  plano = null;
  try { localStorage.removeItem(K_PLANO); } catch { /* nada */ }
}

export function ligarSincronia() {
  window.addEventListener("online", () => sincronizar());
  window.addEventListener("offline", () => mudarSituacao("sem-internet"));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") sincronizar(); });
  setInterval(() => { if (document.visibilityState === "visible") sincronizar(); }, 45000);
}

export function copia() {
  return { tipo: "agenda-2027-copia", feitaEm: new Date().toISOString(), estado };
}

export function novoId() {
  const a = new Uint8Array(6);
  crypto.getRandomValues(a);
  return "m" + Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Marcações da página antiga, se estiverem neste navegador. */
export function marcacoesAntigas() {
  const m = ler(K_ANTIGA);
  return m && typeof m === "object" ? m : null;
}
