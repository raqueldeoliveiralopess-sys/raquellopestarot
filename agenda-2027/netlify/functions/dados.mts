// Entrega os passos do plano. Só depois da senha conferida.
import plano from "../../dados/agenda-2027.json" with { type: "json" };
import extras from "../../dados/marcos.json" with { type: "json" };
import { json, semSessao, senhaDefinida, temSessao } from "../lib/sessao.mts";

export default async (req: Request) => {
  if (!temSessao(req)) return semSessao();
  const lancamentos = extras.lancamentos.map((l) => ({
    nome: plano.primeiroLancamento.nome,
    oQueE: plano.primeiroLancamento.oQueE,
    nota: plano.primeiroLancamento.nota,
    ...l,
  }));
  return json({ ...plano, lancamentos, marcos: extras.marcos, semSenha: !senhaDefinida() });
};

export const config = { path: "/api/dados", method: "GET" };
