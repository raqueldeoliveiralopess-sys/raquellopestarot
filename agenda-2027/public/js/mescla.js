// O que a Raquel faz fica guardado à parte dos passos do plano, em campos soltos:
//   estado = { v: 1, c: { "<campo>": [valor, quando] } }
// Cada campo guarda a hora em que foi mexido. Ao juntar dois aparelhos, vale o mais recente de cada campo.
// O mesmo código roda no navegador e no servidor.

export function vazio() { return { v: 1, c: {} }; }

function ganha(novo, atual) {
  if (!atual) return true;
  if (novo[1] !== atual[1]) return novo[1] > atual[1];
  return JSON.stringify(novo[0]) > JSON.stringify(atual[0]);
}

export function mesclar(a, b) {
  const c = { ...(a && a.c) };
  for (const [k, e] of Object.entries((b && b.c) || {})) if (ganha(e, c[k])) c[k] = e;
  return { v: 1, c };
}

export function igual(a, b) {
  const ka = Object.keys(a.c), kb = Object.keys(b.c);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    const x = a.c[k], y = b.c[k];
    if (!y || x[1] !== y[1] || JSON.stringify(x[0]) !== JSON.stringify(y[0])) return false;
  }
  return true;
}

/** Confere o formato do que chega de fora e devolve só o que é válido. */
export function limpar(bruto, agora = Date.now()) {
  const c = {};
  if (!bruto || typeof bruto !== "object" || !bruto.c || typeof bruto.c !== "object") return { v: 1, c };
  let n = 0;
  for (const [k, e] of Object.entries(bruto.c)) {
    if (++n > 20000) break;
    if (typeof k !== "string" || k.length === 0 || k.length > 200) continue;
    if (!Array.isArray(e) || e.length !== 2) continue;
    let [valor, quando] = e;
    if (typeof quando !== "number" || !Number.isFinite(quando) || quando < 0) continue;
    if (valor === undefined) valor = null;
    if (JSON.stringify(valor).length > 20000) continue;
    // Relógio adiantado num aparelho não pode travar o campo para sempre.
    if (quando > agora + 5 * 60000) quando = agora;
    c[k] = [valor, Math.floor(quando)];
  }
  return { v: 1, c };
}
