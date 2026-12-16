// Junta os passos do plano (a base) com o que a Raquel fez por cima (o estado).
// Nada aqui mexe em tela: são só contas, para poderem ser testadas.
//
// Campos do estado:
//   feito:<id>            true/false                  (aulas: feito:<id>@<data>)
//   nota:<id>             texto da observação
//   data:<id>             data trocada de um passo do plano ("" volta à data do plano)
//   oculto:<id>           true = passo do plano escondido
//   meu:<id>              { texto, data, mes, frente, lancamento } ou null (apagado)
//   lanc:<id>             { nome, data, oQueE } ou null (apagado)
//   num:<AAAA-MM>         números do mês
//   rotina:<segunda>:<n>  caixinha da rotina da semana que começa naquela segunda

import { chaveMes, diasEntre, isoValida, mesValido, naJanela } from "./datas.js";

export const TIPOS_GPS = ["dinheiro", "conversa", "comecar"];

export function valor(estado, chave) {
  const e = estado.c[chave];
  return e ? e[0] : undefined;
}

/** data -> tipos de dia do GPS. Só o que está no calendário é dia do GPS. */
export function indiceGps(plano) {
  const mapa = new Map();
  for (const mes of plano.meses) {
    for (const tipo of TIPOS_GPS) {
      for (const data of mes.gps[tipo] || []) {
        if (!mapa.has(data)) mapa.set(data, []);
        if (!mapa.get(data).includes(tipo)) mapa.get(data).push(tipo);
      }
    }
  }
  return mapa;
}

/** O dia do GPS daquele tipo mais perto da data, fora das janelas de revisão. */
export function gpsMaisProximo(plano, data, tipo, { aPartirDe = null } = {}) {
  let melhor = null;
  for (const [dia, tipos] of indiceGps(plano)) {
    if (!tipos.includes(tipo)) continue;
    if (naJanela(dia, plano.janelasRevisao)) continue;
    if (aPartirDe && dia < aPartirDe) continue;
    const longe = Math.abs(diasEntre(data, dia));
    if (!melhor || longe < melhor.longe || (longe === melhor.longe && dia > melhor.dia)) melhor = { dia, longe };
  }
  return melhor ? melhor.dia : null;
}

export function primeiroMes(plano) { return plano.meses[0].chave; }
export function ultimoMes(plano) { return plano.meses[plano.meses.length - 1].chave; }

export function criarModelo(plano, estado) {
  const v = (chave) => valor(estado, chave);
  const gps = indiceGps(plano);
  const mesesValidos = new Set(plano.meses.map((m) => m.chave));
  const passos = [];

  function montar(base) {
    const p = { ...base };
    p.mes = p.data ? chaveMes(p.data) : p.mesBase;
    if (!mesesValidos.has(p.mes)) p.mes = p.mesBase;
    p.nota = typeof v(`nota:${p.id}`) === "string" ? v(`nota:${p.id}`) : "";
    p.oculto = p.origem === "plano" && v(`oculto:${p.id}`) === true;
    if (p.datas) {
      const tudo = v(`feito:${p.id}`) === true;
      p.aulas = p.datas.map((data) => {
        const proprio = v(`feito:${p.id}@${data}`);
        return { data, chave: `${p.id}@${data}`, feito: proprio === undefined ? tudo : proprio === true };
      });
      p.feitas = p.aulas.filter((a) => a.feito).length;
      p.feito = p.feitas === p.aulas.length;
    } else {
      p.feito = v(`feito:${p.id}`) === true;
    }
    // A etiqueta do GPS só aparece se a data do passo for mesmo um dia daquele tipo.
    p.gpsNoDia = !!(p.gps && p.data && (gps.get(p.data) || []).includes(p.gps));
    p.janela = p.data ? naJanela(p.data, plano.janelasRevisao) : null;
    return p;
  }

  for (const mes of plano.meses) {
    for (const t of mes.tarefas) {
      const troca = v(`data:${t.id}`);
      const data = !t.datas && isoValida(troca) ? troca : t.data;
      passos.push(montar({
        id: t.id, origem: "plano", texto: t.texto, frente: t.frente, gps: t.gps || null,
        aDecidir: !!t.aDecidir, comClaude: !!t.comClaude, doGps: !!t.doGps, repete: t.repete || null,
        datas: t.datas || null, dataPlano: t.data, mesBase: mes.chave, data,
        dataTrocada: data !== t.data, lancamento: null,
      }));
    }
  }

  for (const [chave, e] of Object.entries(estado.c)) {
    if (!chave.startsWith("meu:")) continue;
    const m = e[0];
    if (!m || typeof m !== "object" || typeof m.texto !== "string") continue;
    const data = isoValida(m.data) ? m.data : null;
    const mesBase = data ? chaveMes(data) : mesValido(m.mes) && mesesValidos.has(m.mes) ? m.mes : primeiroMes(plano);
    passos.push(montar({
      id: chave.slice(4), origem: "meu", texto: m.texto, frente: plano.frentes[m.frente] ? m.frente : "marca",
      gps: null, aDecidir: false, comClaude: false, doGps: false, repete: null, datas: null,
      dataPlano: null, mesBase, data, dataTrocada: false,
      lancamento: typeof m.lancamento === "string" ? m.lancamento : null, criado: e[1],
    }));
  }

  const porId = new Map(passos.map((p) => [p.id, p]));
  const visiveis = passos.filter((p) => !p.oculto);

  // Um "item" é uma linha com caixinha: um passo, ou uma aula de segunda.
  const itemDoPasso = (p) => ({ chave: p.id, passo: p, data: p.data, feito: p.feito, aula: false });
  const itensDatados = [];
  for (const p of visiveis) {
    if (p.aulas) for (const a of p.aulas) itensDatados.push({ chave: a.chave, passo: p, data: a.data, feito: a.feito, aula: true });
    else if (p.data) itensDatados.push(itemDoPasso(p));
  }
  itensDatados.sort((a, b) => (a.data < b.data ? -1 : a.data > b.data ? 1 : a.chave < b.chave ? -1 : 1));

  const ordemNoMes = (a, b) => {
    const x = a.data || "9999", y = b.data || "9999";
    return x < y ? -1 : x > y ? 1 : 0;
  };

  const modelo = {
    plano, passos, porId, gps,
    passo: (id) => porId.get(id) || null,
    gpsDoDia: (data) => gps.get(data) || [],
    janelaDoDia: (data) => naJanela(data, plano.janelasRevisao),

    itensDoDia: (data) => itensDatados.filter((i) => i.data === data),
    itensEntre: (de, ate) => itensDatados.filter((i) => i.data >= de && i.data <= ate),
    diasComPasso: (mes) => new Set(itensDatados.filter((i) => chaveMes(i.data) === mes).map((i) => i.data)),

    /** Passos com data que já passou, e passos "durante o mês" de meses que já fecharam. */
    atrasados(hoje) {
      const datados = itensDatados.filter((i) => i.data < hoje && !i.feito);
      const soltos = visiveis
        .filter((p) => !p.data && !p.aulas && p.mes < chaveMes(hoje) && !p.feito)
        .map(itemDoPasso);
      return [...soltos, ...datados];
    },

    /** Os passos de um mês, em dois blocos. */
    doMes(mes, frente = "") {
      const lista = visiveis.filter((p) => p.mes === mes && (!frente || p.frente === frente));
      return {
        comData: lista.filter((p) => p.data).sort(ordemNoMes),
        duranteOMes: lista.filter((p) => !p.data),
      };
    },

    contagem(mes = null) {
      const lista = visiveis.filter((p) => !mes || p.mes === mes);
      return { total: lista.length, feitos: lista.filter((p) => p.feito).length };
    },

    escondidos: () => passos.filter((p) => p.oculto),

    lancamentos() {
      const lista = [];
      for (const l of plano.lancamentos || []) {
        const fim = porId.get(l.passoFinal);
        lista.push({
          id: l.id, origem: "plano", nome: l.nome, oQueE: l.oQueE || "", nota: l.nota || "",
          data: fim ? fim.data : null, feito: fim ? fim.feito : false,
          passos: [...l.passos.map((id) => porId.get(id)).filter(Boolean), ...passos.filter((p) => p.lancamento === l.id)],
        });
      }
      for (const [chave, e] of Object.entries(estado.c)) {
        if (!chave.startsWith("lanc:")) continue;
        const l = e[0];
        if (!l || typeof l !== "object" || typeof l.nome !== "string") continue;
        const id = chave.slice(5);
        lista.push({
          id, origem: "meu", nome: l.nome, oQueE: typeof l.oQueE === "string" ? l.oQueE : "", nota: "",
          data: isoValida(l.data) ? l.data : null, feito: v(`feito:lanc:${id}`) === true,
          passos: passos.filter((p) => p.lancamento === id),
        });
      }
      for (const l of lista) {
        l.passos = l.passos.filter((p) => !p.oculto).sort((a, b) => {
          const x = a.data || `${a.mes}-99`, y = b.data || `${b.mes}-99`;
          return x < y ? -1 : x > y ? 1 : 0;
        });
        l.feitos = l.passos.filter((p) => p.feito).length;
      }
      return lista.sort((a, b) => { const x = a.data || "9999", y = b.data || "9999"; return x < y ? -1 : x > y ? 1 : 0; });
    },

    /** A linha do tempo do ano: marcos do plano e os lançamentos criados no app. */
    marcos() {
      const lista = [];
      for (const m of plano.marcos || []) {
        const p = porId.get(m.passo);
        if (!p || p.oculto) continue;
        const lanc = (plano.lancamentos || []).find((l) => l.passoFinal === p.id);
        lista.push({ rotulo: m.rotulo, data: p.data, mes: p.mes, feito: p.feito, passo: p, lancamento: lanc ? lanc.id : null });
      }
      for (const l of modelo.lancamentos()) {
        if (l.origem !== "meu" || !l.data) continue;
        lista.push({ rotulo: l.nome, data: l.data, mes: chaveMes(l.data), feito: l.feito, passo: null, lancamento: l.id });
      }
      return lista.sort((a, b) => {
        const x = a.data || `${a.mes}-99`, y = b.data || `${b.mes}-99`;
        return x < y ? -1 : x > y ? 1 : 0;
      });
    },

    proximoMarco(hoje) {
      return modelo.marcos().find((m) => m.data && m.data >= hoje && !m.feito) || null;
    },

    proximoGps(hoje) {
      const dias = [...gps.keys()].filter((d) => d > hoje).sort();
      return dias.length ? { data: dias[0], tipos: gps.get(dias[0]) } : null;
    },

    numeros(mes) {
      const n = v(`num:${mes}`);
      return n && typeof n === "object" ? n : null;
    },
  };
  return modelo;
}

/** Soma o que entrou nas frentes, quando o total não foi escrito. */
export function totalDoMes(n) {
  if (!n) return null;
  if (typeof n.total === "number") return n.total;
  const partes = [n.rConsulta, n.rCoven, n.rBotica, n.rBaralho, n.rMercado].filter((x) => typeof x === "number");
  return partes.length ? partes.reduce((a, b) => a + b, 0) : null;
}
