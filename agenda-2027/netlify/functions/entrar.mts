// Confere a senha e abre a sessão.
import { biscoitoDeEntrada, json, mesmaOrigem, senhaConfere, senhaDefinida } from "../lib/sessao.mts";

export default async (req: Request) => {
  if (!mesmaOrigem(req)) return json({ erro: "origem" }, 403);
  if (!senhaDefinida()) return json({ erro: "sem-senha-definida" }, 503);

  let tentativa = "";
  try {
    const corpo = await req.json();
    if (typeof corpo?.senha === "string") tentativa = corpo.senha.slice(0, 500);
  } catch {
    return json({ erro: "pedido" }, 400);
  }

  if (!senhaConfere(tentativa)) {
    await new Promise((r) => setTimeout(r, 600));
    return json({ erro: "senha" }, 401);
  }
  return json({ ok: true }, 200, { "set-cookie": biscoitoDeEntrada() });
};

export const config = {
  path: "/api/entrar",
  method: "POST",
  rateLimit: { windowLimit: 10, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
