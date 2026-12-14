// Fecha a sessão neste aparelho.
import { biscoitoDeSaida, json, mesmaOrigem } from "../lib/sessao.mts";

export default async (req: Request) => {
  if (!mesmaOrigem(req)) return json({ erro: "origem" }, 403);
  return json({ ok: true }, 200, { "set-cookie": biscoitoDeSaida() });
};

export const config = { path: "/api/sair", method: "POST" };
