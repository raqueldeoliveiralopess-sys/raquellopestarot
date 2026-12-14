// Guarda o que a Raquel faz (marcações, observações, datas trocadas, passos dela, números).
// Fica à parte dos passos do plano. Cada aparelho manda o que tem; aqui tudo é juntado e devolvido.
import { getStore } from "@netlify/blobs";
import type { Context } from "@netlify/functions";
import { igual, limpar, mesclar, vazio } from "../../public/js/mescla.js";
import { json, mesmaOrigem, semSessao, temSessao } from "../lib/sessao.mts";

const CHAVE = "estado";

function guarda(context: Context) {
  // Só o site publicado mexe nos dados de verdade. Prévias e testes usam outra gaveta.
  const nome = context.deploy?.context === "production" ? "agenda-2027" : "agenda-2027-teste";
  return getStore({ name: nome, consistency: "strong" });
}

export default async (req: Request, context: Context) => {
  if (!temSessao(req)) return semSessao();
  const store = guarda(context);

  if (req.method === "GET") {
    const atual = await store.get(CHAVE, { type: "json" });
    return json({ estado: limpar(atual ?? vazio()) });
  }

  if (!mesmaOrigem(req)) return json({ erro: "origem" }, 403);
  const texto = await req.text();
  if (texto.length > 2_000_000) return json({ erro: "grande-demais" }, 413);
  let recebido;
  try {
    recebido = limpar(JSON.parse(texto)?.estado);
  } catch {
    return json({ erro: "pedido" }, 400);
  }

  // Lê, junta e grava. Se outro aparelho gravou no meio do caminho, lê e junta de novo.
  for (let tentativa = 0; tentativa < 6; tentativa++) {
    const achado = await store.getWithMetadata(CHAVE, { type: "json" });
    const atual = limpar(achado?.data ?? vazio());
    const junto = mesclar(atual, recebido);
    if (achado && igual(junto, atual)) return json({ estado: junto });
    const gravou = achado
      ? await store.setJSON(CHAVE, junto, { onlyIfMatch: achado.etag })
      : await store.setJSON(CHAVE, junto, { onlyIfNew: true });
    if (gravou.modified) return json({ estado: junto });
  }
  return json({ erro: "ocupado" }, 503);
};

export const config = { path: "/api/estado", method: ["GET", "POST"] };
