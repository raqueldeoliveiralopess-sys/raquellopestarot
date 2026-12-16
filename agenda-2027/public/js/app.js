// As telas da Agenda 2027.

import * as D from "./datas.js";
import * as G from "./guarda.js";
import { icsDoGps, icsDosPassos } from "./ics.js";
import { criarModelo, gpsMaisProximo, primeiroMes, totalDoMes, ultimoMes, TIPOS_GPS } from "./modelo.js";

const $ = (s) => document.querySelector(s);
const tela = $("#tela");
const folha = $("#folha");

let plano = null;
let modelo = null;
let hoje = D.hojeBrasilia();
let filtro = "";
let diaEscolhido = null;
let mesDosNumeros = null;
let folhaAtual = null; // função que redesenha a folha aberta
let recadoMais = null; // aviso no alto da tela Mais: { texto, ruim }

/* ---------- ajudantes de tela ---------- */

function h(tag, props, ...filhos) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "style") el.style.cssText = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked" || k === "disabled" || k === "hidden" || k === "selected") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  const por = (f) => {
    if (f === null || f === undefined || f === false) return;
    if (Array.isArray(f)) f.forEach(por);
    else el.append(f.nodeType ? f : document.createTextNode(String(f)));
  };
  filhos.forEach(por);
  return el;
}

const dinheiro = (n) => "R$ " + Number(n).toLocaleString("pt-BR", Number.isInteger(Number(n)) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const frenteCurta = (k) => plano.frentesCurtas?.[k] || (plano.frentes[k] || k).split(" ")[0];
const frenteLonga = (k) => (plano.frentes[k] || k).split(" (")[0];
const rotuloGps = (tipo) => plano.tiposGps[tipo].rotulo;
const marca = (tipo) => h("i", { class: `marca g-${tipo}`, "aria-hidden": "true" });
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const periodo = (j) => `${D.dataCurta(j.de)} a ${D.dataCurta(j.ate)}`;

function recalcular() {
  hoje = D.hojeBrasilia();
  modelo = criarModelo(plano, G.getEstado());
}

/* ---------- etiquetas e linhas de passo ---------- */

function etiquetas(p, { comData = null, mostrarMes = false, aula = false } = {}) {
  const e = h("span", { class: "etiquetas" });
  if (comData) {
    const atrasado = !aula && !p.feito && comData < hoje;
    e.append(h("span", { class: "data" }, D.dataComDia(comData)));
    if (atrasado) e.append(h("span", { class: "etq atraso" }, "Atrasado"));
  } else if (mostrarMes) {
    e.append(h("span", { class: "data" }, D.maiuscula(D.nomeMes(p.mes))));
  }
  e.append(h("span", { class: `etq f-${p.frente}` }, frenteCurta(p.frente)));
  if (p.gpsNoDia && !aula) e.append(h("span", { class: "etq gps" }, marca(p.gps), rotuloGps(p.gps)));
  if (p.janela && !aula) e.append(h("span", { class: "etq janela" }, "Janela de revisão"));
  if (p.aDecidir) e.append(h("span", { class: "etq decidir" }, "A decidir"));
  if (p.comClaude) e.append(h("span", { class: "etq" }, "Com o Claude"));
  if (p.doGps) e.append(h("span", { class: "etq mapa" }, "Do seu GPS"));
  if (p.origem === "meu") e.append(h("span", { class: "etq" }, "Meu passo"));
  if (p.dataTrocada) e.append(h("span", { class: "etq" }, "Data trocada"));
  return e;
}

function caixinha(chave, feito, rotulo) {
  return h("input", {
    type: "checkbox", checked: feito, "aria-label": rotulo,
    onchange: (ev) => G.definir({ [`feito:${chave}`]: ev.target.checked }),
  });
}

/** Uma linha com caixinha: um passo, ou uma aula de segunda. */
function linhaItem(item, { mostrarMes = false } = {}) {
  const p = item.passo;
  return h("li", { class: "passo" + (item.feito ? " feito" : "") },
    h("span", { class: "caixa" }, caixinha(item.chave, item.feito, `Feito: ${p.texto}`)),
    h("button", { type: "button", class: "passo-corpo", onclick: () => abrirPasso(p.id) },
      h("span", { class: "passo-texto" }, p.texto),
      etiquetas(p, { comData: item.data, mostrarMes, aula: item.aula }),
      p.nota ? h("span", { class: "passo-nota" }, "Observação: " + p.nota) : null,
    ),
  );
}

/** Um passo na lista do mês. As aulas de segunda aparecem com uma caixinha por segunda. */
function linhaPasso(p) {
  if (!p.aulas) return linhaItem({ chave: p.id, passo: p, data: p.data, feito: p.feito, aula: false });
  return h("li", { class: "passo" + (p.feito ? " feito" : "") },
    h("span", { class: "caixa", "aria-hidden": "true" }),
    h("button", { type: "button", class: "passo-corpo", onclick: () => abrirPasso(p.id) },
      h("span", { class: "passo-texto" }, p.texto),
      etiquetas(p),
      p.nota ? h("span", { class: "passo-nota" }, "Observação: " + p.nota) : null,
    ),
    h("div", { class: "aulas" }, p.aulas.map((a) =>
      h("label", { class: "aula" }, caixinha(a.chave, a.feito, `Aula de ${D.dataCurta(a.data)} feita`), D.dataCurta(a.data)))),
  );
}

function lista(itens, opcoes) {
  return h("ul", { class: "lista" }, itens.map((i) => linhaItem(i, opcoes)));
}

function bloco(titulo, conteudo, extra = {}) {
  return h("section", { class: "cartao " + (extra.classe || "") }, h("h2", null, titulo), conteudo);
}

/* ---------- Hoje ---------- */

function cartaoDoDia(data) {
  const tipos = modelo.gpsDoDia(data);
  const janela = modelo.janelaDoDia(data);
  const partes = [];
  for (const tipo of tipos) {
    partes.push(h("section", { class: "cartao destaque" },
      h("h2", null, marca(tipo), " ", rotuloGps(tipo)),
      h("p", null, "Serve para: " + plano.tiposGps[tipo].uso + "."),
    ));
  }
  if (janela) {
    partes.push(h("section", { class: "cartao aviso" },
      h("h2", null, "Janela de revisão"),
      h("p", null, `De ${periodo(janela)}. ${janela.regra}`),
      h("p", { class: "suave" }, "Nada de lançar neste período."),
    ));
  }
  return partes;
}

function telaHoje() {
  const mes = D.chaveMes(hoje);
  const doDia = modelo.itensDoDia(hoje);
  const atrasados = modelo.atrasados(hoje);
  const proximos = modelo.itensEntre(D.somarDias(hoje, 1), D.somarDias(hoje, 7));
  const soltos = modelo.doMes(mes).duranteOMes.filter((p) => !p.feito && !p.aulas);
  const marco = modelo.proximoMarco(hoje);
  const proximoGps = modelo.proximoGps(hoje);
  const tipos = modelo.gpsDoDia(hoje);
  const semana = D.segundaDaSemana(hoje);
  const v = (c) => G.getEstado().c[c]?.[0];

  return [
    h("header", { class: "cabeca" },
      h("div", { class: "cabeca-linha" },
        h("h1", null, "Hoje"),
        h("button", { type: "button", class: "botao mini", onclick: () => abrirNovoPasso({ data: hoje }) }, "Criar passo"),
      ),
      h("p", { id: "data-de-hoje" }, D.maiuscula(D.dataLonga(hoje))),
      !tipos.length && proximoGps
        ? h("p", { class: "suave pequeno" }, `Próximo dia do GPS: ${D.dataComDia(proximoGps.data)}, ${proximoGps.tipos.map(rotuloGps).join(" e ").toLowerCase()}.`)
        : null,
    ),
    cartaoDoDia(hoje),

    marco ? h("section", { class: "cartao destaque" },
      h("p", { class: "titulo-bloco" }, "Próximo marco"),
      h("p", { class: "contagem-grande num" }, D.diasEntre(hoje, marco.data) === 0 ? "É hoje" : plural(D.diasEntre(hoje, marco.data), "dia", "dias")),
      h("p", null, `${marco.rotulo}, em ${D.dataCurtaAno(marco.data)}.`),
      marco.lancamento ? h("a", { class: "botao mini", href: `#lancamento/${marco.lancamento}` }, "Ver os passos do lançamento") : null,
    ) : null,

    bloco("Passos de hoje", doDia.length ? lista(doDia) : h("p", { class: "vazio" }, "Nenhum passo com data para hoje.")),
    atrasados.length ? bloco(`Atrasados (${atrasados.length})`, lista(atrasados, { mostrarMes: true })) : null,
    bloco("Próximos 7 dias", proximos.length ? lista(proximos) : h("p", { class: "vazio" }, "Nenhum passo com data nos próximos 7 dias.")),
    soltos.length ? bloco("Durante este mês", h("ul", { class: "lista" }, soltos.map(linhaPasso))) : null,

    bloco("Rotina da semana", [
      h("ul", { class: "lista rotina" }, plano.rotinaSemanal.map((r, i) => {
        const chave = `rotina:${semana}:${i}`;
        const id = `rot-${i}`;
        return h("li", { class: "passo" + (v(chave) === true ? " feito" : "") },
          h("span", { class: "caixa" }, h("input", { type: "checkbox", id, checked: v(chave) === true, onchange: (ev) => G.definir({ [chave]: ev.target.checked }) })),
          h("label", { for: id }, h("span", { class: "passo-texto" }, r.oQue), h("small", null, r.quando)),
        );
      })),
      h("p", { class: "suave pequeno" }, `Semana de ${D.dataCurta(semana)} a ${D.dataCurta(D.somarDias(semana, 6))}. As caixinhas zeram toda segunda.`),
    ]),
  ];
}

/* ---------- Mês ---------- */

function calendario(mes) {
  const [a, m] = mes.split("-").map(Number);
  const comPasso = modelo.diasComPasso(mes);
  const corpo = D.gradeDoMes(a, m).map((semana) => h("tr", null, semana.map((data) => {
    if (!data) return h("td", null);
    const tipos = modelo.gpsDoDia(data);
    const janela = modelo.janelaDoDia(data);
    const itens = comPasso.has(data) ? modelo.itensDoDia(data) : [];
    const { d } = D.partes(data);
    const fala = [D.dataLonga(data), ...tipos.map(rotuloGps), janela ? "janela de revisão" : null,
      itens.length ? plural(itens.length, "passo", "passos") : null, data === hoje ? "hoje" : null].filter(Boolean).join(", ");
    return h("td", null, h("button", {
      type: "button", "aria-label": fala, "aria-pressed": String(diaEscolhido === data), "data-dia": data,
      class: "dia" + (janela ? " janela" : "") + (data === hoje ? " hoje" : ""),
      onclick: () => { diaEscolhido = diaEscolhido === data ? null : data; desenhar(); },
    },
      h("span", { class: "marcas" }, tipos.map(marca)),
      h("span", { class: "n" }, d),
      itens.length ? h("span", { class: "ponto" + (itens.every((i) => i.feito) ? " todos-feitos" : "") }) : h("span", { class: "sem-ponto" }),
    ));
  })));
  return h("table", { class: "calendario" },
    h("thead", null, h("tr", null, D.DIAS_CURTOS.map((d, i) => h("th", { scope: "col", abbr: D.DIAS[i] }, d)))),
    h("tbody", null, corpo),
  );
}

function painelDoDia(data) {
  const itens = modelo.itensDoDia(data);
  return h("section", { class: "cartao", id: "painel-dia" },
    h("h2", null, D.maiuscula(D.dataLonga(data))),
    cartaoDoDia(data),
    itens.length ? lista(itens) : h("p", { class: "vazio" }, "Nenhum passo neste dia."),
    h("button", { type: "button", class: "botao mini", onclick: () => abrirNovoPasso({ data }) }, "Criar passo neste dia"),
  );
}

function telaMes(mes) {
  const info = plano.meses.find((x) => x.chave === mes);
  const { comData, duranteOMes } = modelo.doMes(mes, filtro);
  const c = modelo.contagem(mes);
  const ir = (n) => { diaEscolhido = null; location.hash = `#mes/${D.somarMes(mes, n)}`; };
  if (diaEscolhido && D.chaveMes(diaEscolhido) !== mes) diaEscolhido = null;

  return [
    h("header", { class: "cabeca" },
      h("div", { class: "troca-mes" },
        h("button", { type: "button", class: "seta", "aria-label": "Mês anterior", disabled: mes <= primeiroMes(plano), onclick: () => ir(-1) }, "‹"),
        h("h1", null, D.maiuscula(D.nomeMes(mes))),
        h("button", { type: "button", class: "seta", "aria-label": "Mês seguinte", disabled: mes >= ultimoMes(plano), onclick: () => ir(1) }, "›"),
      ),
      h("span", { class: "tema" }, info.tema),
    ),
    h("section", { class: "cartao cal" },
      calendario(mes),
      h("p", { class: "legenda" },
        TIPOS_GPS.map((t) => h("span", null, marca(t), rotuloGps(t))),
        h("span", null, h("i", { class: "amostra-janela", "aria-hidden": "true" }), "Janela de revisão"),
        h("span", null, h("i", { class: "ponto", "aria-hidden": "true" }), "Dia com passo"),
      ),
      mes > "2027-12" || !Object.values(info.gps).some((x) => x.length) ? h("p", { class: "suave pequeno" }, "O GPS não marca nenhum dia neste mês.") : null,
      mes === "2027-12" ? h("p", { class: "suave pequeno" }, "O calendário do GPS termina em 10/12/2027.") : null,
    ),
    diaEscolhido ? painelDoDia(diaEscolhido) : h("p", { class: "suave pequeno" }, "Toque num dia para ver os passos dele."),

    info.meta ? h("section", { class: "cartao" },
      h("h2", null, "Meta de " + info.nome),
      h("div", { class: "metas" },
        h("div", null, h("b", null, dinheiro(info.meta.total)), h("span", null, "no mês, ao todo")),
        info.meta.consultas ? h("div", null, h("b", null, info.meta.consultas), h("span", null, "consultas no mês")) : null,
        h("div", null, h("b", null, info.meta.integrantes), h("span", null, "integrantes no Coven")),
        h("div", null, h("b", null, dinheiro(info.meta.botica)), h("span", null, "da " + frenteCurta("botica"))),
        info.meta.baralho ? h("div", null, h("b", null, dinheiro(info.meta.baralho)), h("span", null, "do baralho")) : null,
        h("div", null, h("b", null, dinheiro(info.meta.mercado)), h("span", null, "do Mercado")),
        info.meta.pecas ? h("div", null, h("b", null, "cerca de " + info.meta.pecas), h("span", null, "peças da " + frenteCurta("botica") + " no mês")) : null,
      ),
      info.meta.pecas && plano.metaDoAno.notaPecas ? h("p", { class: "suave pequeno" }, plano.metaDoAno.notaPecas) : null,
      h("p", { class: "suave pequeno" }, plano.metaDoAno.nota),
    ) : null,

    h("section", { class: "cartao" },
      h("div", { class: "cabeca-linha" },
        h("h2", null, "Passos do mês"),
        h("button", { type: "button", class: "botao mini", onclick: () => abrirNovoPasso({ mes }) }, "Criar passo"),
      ),
      h("p", { class: "suave pequeno num", id: "contagem-mes" }, `${c.feitos} de ${plural(c.total, "passo feito", "passos feitos")}`),
      h("div", { class: "filtros", role: "group", "aria-label": "Filtrar por frente" },
        [["", "Tudo"], ...Object.keys(plano.frentes).map((k) => [k, frenteCurta(k)])].map(([k, nome]) =>
          h("button", { type: "button", "aria-pressed": String(filtro === k), onclick: () => { filtro = k; desenhar(); } }, nome)),
      ),
      h("h3", { class: "titulo-bloco" }, "Com data"),
      comData.length ? h("ul", { class: "lista", id: "lista-com-data" }, comData.map(linhaPasso)) : h("p", { class: "vazio" }, "Nenhum passo com data."),
      h("h3", { class: "titulo-bloco" }, "Durante o mês"),
      duranteOMes.length ? h("ul", { class: "lista", id: "lista-durante" }, duranteOMes.map(linhaPasso)) : h("p", { class: "vazio" }, "Nenhum passo sem data."),
    ),
  ];
}

/* ---------- Ano ---------- */

function telaAno() {
  const c = modelo.contagem();
  const marcos = modelo.marcos();
  const proximo = modelo.proximoMarco(hoje);
  return [
    h("header", { class: "cabeca" },
      h("h1", null, "O ano"),
      h("p", { class: "num", id: "contagem-ano" }, `${c.feitos} de ${c.total} passos feitos`),
      h("div", { class: "progresso", "aria-hidden": "true" }, barra(c)),
    ),
    h("div", { class: "meses-ano" }, plano.meses.map((m) => {
      const cm = modelo.contagem(m.chave);
      return h("a", { class: "mes-ano" + (m.chave === D.chaveMes(hoje) ? " atual" : ""), href: `#mes/${m.chave}` },
        h("b", null, `${m.nome} ${m.ano}`),
        h("small", null, m.tema),
        h("span", { class: "num pequeno" }, `${cm.feitos} de ${cm.total} feitos`),
        h("div", { class: "progresso", "aria-hidden": "true" }, barra(cm)),
      );
    })),
    bloco("Marcos do ano", h("ol", { class: "linha-tempo" }, marcos.map((m) =>
      h("li", { class: (m.feito ? "feito" : "") + (m === proximo || (proximo && m.rotulo === proximo.rotulo && m.data === proximo.data) ? " proximo" : "") },
        h("span", { class: "data" }, m.data ? D.dataComDia(m.data) : D.maiuscula(D.nomeMes(m.mes)) + " · sem dia marcado"),
        h("br"),
        m.lancamento
          ? h("a", { href: `#lancamento/${m.lancamento}` }, m.rotulo)
          : h("a", { href: `#mes/${m.mes}` }, m.rotulo),
        h("br"),
        h("span", { class: "suave pequeno" }, m.feito ? "Feito" : m.data ? D.maiuscula(D.distancia(hoje, m.data)) : "A marcar"),
      )))),
    h("p", { class: "suave pequeno" }, plano.metaDoAno.nota),
  ];
}

function barra(c) {
  const i = h("i");
  i.style.width = (c.total ? Math.round((100 * c.feitos) / c.total) : 0) + "%";
  return i;
}

/* ---------- Números ---------- */

const CAMPOS_NUMEROS = [
  ["consultas", "Consultas feitas", "inteiro"],
  ["coven", "Integrantes do Coven", "inteiro"],
  ["pedidos", "Pedidos de produto", "inteiro"],
  ["kits", "Quantos pedidos foram kit", "inteiro"],
  ["baralhos", "Baralhos vendidos", "inteiro"],
  ["sobraDireto", "Quanto sobrou por pedido, na venda direta (R$)", "reais"],
  ["sobraShopee", "Quanto sobrou por pedido, na Shopee (R$)", "reais"],
  ["rMercado", "Comissão do Mercado no mês (R$)", "reais"],
  ["seguidores", "Seguidores no Instagram", "inteiro"],
  ["rConsulta", "Quanto entrou das consultas no mês (R$)", "reais"],
  ["rCoven", "Quanto entrou do Coven no mês, com as oficinas (R$)", "reais"],
  ["rBotica", "Quanto entrou dos produtos no mês (R$)", "reais"],
  ["rBaralho", "Quanto entrou do baralho no mês (R$)", "reais"],
];

function lerNumero(texto) {
  const t = String(texto).trim().replace(/[R$\s]/g, "");
  if (!t) return null;
  const n = Number(t.includes(",") ? t.replace(/\./g, "").replace(",", ".") : t.replace(/\.(?=\d{3}(\D|$))/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}
const escreverNumero = (n) => (typeof n === "number" ? String(n).replace(".", ",") : "");

function grafico() {
  const NS = "http://www.w3.org/2000/svg";
  const s = (tag, attrs, ...filhos) => {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, v);
    filhos.forEach((f) => el.append(f));
    return el;
  };
  const meses = plano.meses;
  const totais = meses.map((m) => totalDoMes(modelo.numeros(m.chave)));
  const teto = Math.max(plano.metaDoAno.valor, ...totais.filter((x) => x !== null)) * 1.12;
  const L = 360, A = 230, esq = 34, dir = 8, topo = 16, base = 26;
  const larg = (L - esq - dir) / meses.length;
  const y = (v) => topo + (A - topo - base) * (1 - v / teto);
  const svg = s("svg", { class: "grafico", viewBox: `0 0 ${L} ${A}`, role: "img", "aria-label": "Gráfico do total de cada mês contra a escada da meta. Os mesmos números estão na tabela abaixo." });

  for (const v of [0, 5000, 10000, 15000]) {
    if (v > teto) continue;
    svg.append(s("line", { x1: esq, x2: L - dir, y1: y(v), y2: y(v), stroke: "#7a4c3c", "stroke-width": v === 0 ? 1.2 : 0.6 }));
    svg.append(s("text", { x: esq - 5, y: y(v) + 4, "text-anchor": "end" }, v === 0 ? "0" : `${v / 1000} mil`));
  }

  // A escada da meta: o que precisa acontecer em março, junho, setembro e dezembro.
  const degraus = meses.map((m, i) => (m.meta ? { i, v: m.meta.total } : null)).filter(Boolean);
  if (degraus.length > 1) {
    const pontos = degraus.map((d) => `${esq + larg * (d.i + 0.5)},${y(d.v)}`).join(" ");
    svg.append(s("polyline", { points: pontos, fill: "none", stroke: "#ecdf90", "stroke-width": 1, "stroke-dasharray": "3 4", opacity: 0.6 }));
  }

  const cores = { rConsulta: "#a9c8f0", rCoven: "#d6c0ee", rBotica: "#f4b1c8", rBaralho: "#bfe094", rMercado: "#e0b398" };
  meses.forEach((m, i) => {
    const x = esq + larg * i + larg * 0.18, w = larg * 0.64;
    const n = modelo.numeros(m.chave);
    const total = totais[i];
    if (total !== null && total > 0) {
      let acumulado = 0;
      const partes = Object.keys(cores).map((k) => [k, typeof n[k] === "number" ? n[k] : 0]).filter(([, v]) => v > 0);
      const soma = partes.reduce((a, [, v]) => a + v, 0);
      const escala = soma > total ? total / soma : 1;
      for (const [k, v] of partes) {
        const alto = y(0) - y(v * escala);
        svg.append(s("rect", { x, y: y(acumulado + v * escala), width: w, height: Math.max(alto - 1, 0.5), fill: cores[k], rx: 1.5 }));
        acumulado += v * escala;
      }
      if (total - acumulado > 0.5) {
        svg.append(s("rect", { x, y: y(total), width: w, height: Math.max(y(acumulado) - y(total) - (acumulado ? 1 : 0), 0.5), fill: "#fbf1ee", rx: 1.5 }));
      }
    }
    if (m.meta) {
      svg.append(s("line", { x1: x - 3, x2: x + w + 3, y1: y(m.meta.total), y2: y(m.meta.total), stroke: "#ecdf90", "stroke-width": 2.5, "stroke-linecap": "round" }));
      const naPonta = i === meses.length - 1;
      svg.append(s("text", { x: naPonta ? L - dir : x + w / 2, y: y(m.meta.total) - 5, "text-anchor": naPonta ? "end" : "middle", class: "meta-valor" }, m.meta.total.toLocaleString("pt-BR")));
    }
    svg.append(s("text", { x: x + w / 2, y: A - 9, "text-anchor": "middle" }, D.MESES_CURTOS[m.mes - 1].charAt(0).toUpperCase()));
  });
  return svg;
}

function telaNumeros() {
  const chaves = plano.meses.map((m) => m.chave);
  if (!mesDosNumeros || !chaves.includes(mesDosNumeros)) {
    mesDosNumeros = chaves.includes(D.chaveMes(hoje)) ? D.chaveMes(hoje) : chaves[chaves.length - 1];
  }
  const mes = mesDosNumeros;
  const atual = modelo.numeros(mes) || {};
  const info = plano.meses.find((m) => m.chave === mes);
  const junho = D.chaveMes(plano.pontoDeConferencia.quando);
  const totalJunho = totalDoMes(modelo.numeros(junho));
  const aviso = h("p", { class: "erro", role: "alert", hidden: true });
  const salvo = h("p", { class: "ok", role: "status", hidden: true }, "Números guardados.");

  const entradas = {};
  const campo = (chave, rotulo, tipo, ajuda) => {
    const id = `n-${chave}`;
    entradas[chave] = h("input", { id, type: "text", inputmode: tipo === "inteiro" ? "numeric" : "decimal", value: escreverNumero(atual[chave]), autocomplete: "off" });
    return h("div", { class: "campo" }, h("label", { for: id }, rotulo), entradas[chave], ajuda ? h("span", { class: "ajuda" }, ajuda) : null);
  };

  const guardar = (ev) => {
    ev.preventDefault();
    const novo = {};
    for (const [chave, entrada] of Object.entries(entradas)) {
      const n = lerNumero(entrada.value);
      if (Number.isNaN(n)) {
        aviso.textContent = "Um dos campos não é um número. Use só algarismos, como 1250 ou 1.250,50.";
        aviso.hidden = false; salvo.hidden = true; entrada.focus();
        return;
      }
      if (n !== null) novo[chave] = n;
    }
    G.definir({ [`num:${mes}`]: Object.keys(novo).length ? novo : null });
    desenhar(true);
    const ok = $("#numeros-guardados");
    if (ok) ok.hidden = false;
  };
  salvo.id = "numeros-guardados";

  const linhasTabela = plano.meses.map((m) => {
    const t = totalDoMes(modelo.numeros(m.chave));
    if (t === null && !m.meta) return null;
    return h("tr", null,
      h("td", null, `${D.MESES_CURTOS[m.mes - 1]} ${String(m.ano).slice(2)}`),
      h("td", null, t === null ? "–" : dinheiro(t)),
      h("td", null, m.meta ? dinheiro(m.meta.total) : "–"),
    );
  });

  return [
    h("header", { class: "cabeca" }, h("h1", null, "Números do mês"), h("p", { class: "suave" }, "Uma vez por mês, anote como foi.")),

    totalJunho !== null && totalJunho < (plano.pontoDeConferencia.minimo || 6500) ? h("section", { class: "cartao alerta", id: "aviso-junho" },
      h("h2", null, "Conferência de junho"),
      h("p", null, `Junho fechou em ${dinheiro(totalJunho)}. ${plano.pontoDeConferencia.regra}`),
    ) : null,

    h("section", { class: "cartao" },
      h("h2", null, "O que entrou, contra a meta"),
      grafico(),
      h("p", { class: "legenda" },
        h("span", null, h("i", { class: "amostra", style: "background:#a9c8f0" }), "Consulta"),
        h("span", null, h("i", { class: "amostra", style: "background:#d6c0ee" }), "Coven"),
        h("span", null, h("i", { class: "amostra", style: "background:#f4b1c8" }), frenteCurta("botica")),
        h("span", null, h("i", { class: "amostra", style: "background:#bfe094" }), "Baralho"),
        h("span", null, h("i", { class: "amostra", style: "background:#e0b398" }), "Mercado"),
        h("span", null, h("i", { class: "amostra", style: "background:#fbf1ee" }), "Total sem divisão"),
        h("span", null, h("i", { class: "amostra", style: "background:#ecdf90;height:.2rem" }), "Meta"),
      ),
      h("p", { class: "suave pequeno" }, plano.metaDoAno.nota),
      h("table", { class: "tabela" },
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "Mês"), h("th", { scope: "col" }, "Entrou"), h("th", { scope: "col" }, "Meta"))),
        h("tbody", null, linhasTabela),
      ),
    ),

    h("form", { class: "cartao", id: "form-numeros", onsubmit: guardar, novalidate: true },
      h("h2", null, "Anotar"),
      h("div", { class: "campo" },
        h("label", { for: "n-mes" }, "Mês"),
        h("select", { id: "n-mes", onchange: (ev) => { mesDosNumeros = ev.target.value; desenhar(true); } },
          plano.meses.map((m) => h("option", { value: m.chave, selected: m.chave === mes }, D.maiuscula(D.nomeMes(m.chave)) + (modelo.numeros(m.chave) ? " (anotado)" : "")))),
      ),
      info.meta ? h("p", { class: "suave pequeno" }, `Meta de ${info.nome}: ${dinheiro(info.meta.total)} no mês e ${info.meta.consultas} consultas e ${info.meta.integrantes} integrantes no Coven. ${plano.metaDoAno.nota}`) : null,
      mes === junho ? h("p", { class: "suave pequeno" }, plano.pontoDeConferencia.regra) : null,
      h("div", { class: "grade-campos" }, CAMPOS_NUMEROS.map(([chave, rotulo, tipo]) => campo(chave, rotulo, tipo))),
      campo("total", "Total que entrou no mês (R$)", "reais", "Se ficar em branco, vale a soma de consultas, Coven, produtos, baralho e Mercado."),
      aviso, salvo,
      h("button", { type: "submit", class: "botao principal largo" }, "Guardar números"),
    ),
  ];
}

/* ---------- Lançamentos ---------- */

function telaLancamento(id) {
  const l = modelo.lancamentos().find((x) => x.id === id);
  if (!l) return [h("h1", null, "Lançamento"), h("p", null, "Este lançamento não existe mais."), h("a", { class: "botao", href: "#mais" }, "Voltar")];
  const faltam = l.passos.length - l.feitos;
  const janela = l.data ? modelo.janelaDoDia(l.data) : null;
  return [
    h("header", { class: "cabeca" },
      h("a", { href: "#mais", class: "pequeno" }, "‹ Lançamentos"),
      h("h1", null, l.nome),
      l.oQueE ? h("p", { class: "suave" }, D.maiuscula(l.oQueE) + ".") : null,
    ),
    h("section", { class: "cartao destaque" },
      l.data
        ? [h("p", { class: "contagem-grande num" }, D.maiuscula(D.distancia(hoje, l.data))), h("p", null, `Lançamento em ${D.dataLonga(l.data)}.`)]
        : h("p", null, "Ainda sem data."),
      h("p", { class: "num" }, faltam ? `${plural(faltam, "passo", "passos")} por fazer, de ${l.passos.length}.` : l.passos.length ? "Todos os passos feitos." : "Nenhum passo ainda."),
      h("div", { class: "progresso", "aria-hidden": "true" }, barra({ total: l.passos.length, feitos: l.feitos })),
      janela ? h("p", { class: "erro" }, `A data cai na janela de revisão (${periodo(janela)}). ${janela.regra}`) : null,
    ),
    h("section", { class: "cartao" },
      h("div", { class: "cabeca-linha" },
        h("h2", null, "Passos, em ordem"),
        h("button", { type: "button", class: "botao mini", onclick: () => abrirNovoPasso({ lancamento: l.id, data: null, mes: l.data ? D.chaveMes(l.data) : D.chaveMes(hoje) }) }, "Criar passo"),
      ),
      l.passos.length ? h("ul", { class: "lista" }, l.passos.map((p) => linhaItem({ chave: p.id, passo: p, data: p.data, feito: p.feito, aula: false }, { mostrarMes: true }))) : h("p", { class: "vazio" }, "Crie o primeiro passo deste lançamento."),
    ),
    l.origem === "meu" ? h("div", { class: "botoes" },
      h("button", { type: "button", class: "botao", onclick: () => abrirLancamento(l) }, "Mudar nome ou data"),
      h("button", { type: "button", class: "botao", onclick: () => G.definir({ [`feito:lanc:${l.id}`]: !l.feito }) }, l.feito ? "Desmarcar como lançado" : "Marcar como lançado"),
      h("button", { type: "button", class: "botao perigo", onclick: () => {
        if (!confirm(`Apagar o lançamento "${l.nome}"? Os passos dele continuam na agenda.`)) return;
        G.definir({ [`lanc:${l.id}`]: null });
        location.hash = "#mais";
      } }, "Apagar lançamento"),
    ) : l.nota ? h("p", { class: "suave pequeno" }, l.nota) : null,
  ];
}

/* ---------- Mais ---------- */

function baixar(nome, texto, tipo) {
  const arquivo = new File([texto], nome, { type: tipo });
  const noIphone = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
  if (noIphone && navigator.canShare && navigator.canShare({ files: [arquivo] })) {
    navigator.share({ files: [arquivo] }).catch(() => {});
    return;
  }
  const url = URL.createObjectURL(arquivo);
  const a = h("a", { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function trazerAntigas(marcacoes) {
  const campos = {};
  let n = 0;
  for (const [id, feito] of Object.entries(marcacoes)) {
    const p = modelo.passo(id);
    if (!feito || !p || p.origem !== "plano" || p.feito) continue;
    if (p.aulas) for (const a of p.aulas) campos[`feito:${a.chave}`] = true;
    else campos[`feito:${id}`] = true;
    n++;
  }
  if (n) G.definir(campos);
  return n;
}

function telaMais() {
  const lancs = modelo.lancamentos();
  const escondidos = modelo.escondidos();
  const antigas = G.marcacoesAntigas();
  const recado = h("p", { role: "status", id: "recado-mais", class: recadoMais?.ruim ? "erro" : "ok", hidden: !recadoMais }, recadoMais?.texto);
  const dizer = (texto, ruim = false) => { recadoMais = { texto, ruim }; desenhar(true); window.scrollTo(0, 0); };
  const colar = h("textarea", { id: "colar-antigas", "aria-label": "Marcações da página antiga" });
  const arquivo = h("input", { type: "file", accept: "application/json,.json", id: "arquivo-copia", class: "so-leitor", onchange: async (ev) => {
    const f = ev.target.files[0];
    ev.target.value = "";
    if (!f) return;
    let copia;
    try { copia = JSON.parse(await f.text()); } catch { copia = null; }
    if (!copia || copia.tipo !== "agenda-2027-copia" || !copia.estado || typeof copia.estado.c !== "object") {
      dizer("Este arquivo não é uma cópia da Agenda 2027. Escolha o arquivo que você baixou em \"Baixar cópia\".", true);
      return;
    }
    const quando = copia.feitaEm ? D.dataCurtaAno(D.hojeBrasilia(new Date(copia.feitaEm))) : "data desconhecida";
    if (!confirm(`Restaurar a cópia de ${quando}? O que está no app agora será trocado pelo que está na cópia.`)) return;
    G.restaurar(copia.estado);
    dizer("Cópia restaurada.");
  } });

  return [
    h("header", { class: "cabeca" }, h("h1", null, "Mais")),
    recado,

    bloco("Lançamentos", [
      h("ul", { class: "lista" }, lancs.map((l) => h("li", { class: "passo" },
        h("span", { class: "caixa", "aria-hidden": "true" }, "✦"),
        h("a", { class: "passo-corpo", href: `#lancamento/${l.id}`, style: "text-decoration:none;color:inherit" },
          h("span", { class: "passo-texto" }, l.nome),
          h("span", { class: "suave pequeno num" }, [l.data ? `${D.dataCurtaAno(l.data)} · ${D.distancia(hoje, l.data)}` : "Sem data", ` · ${l.feitos} de ${l.passos.length} passos feitos`]),
        )))),
      h("button", { type: "button", class: "botao", onclick: () => abrirLancamento(null) }, "Criar lançamento"),
    ]),

    bloco("Calendário do celular", [
      h("p", { class: "suave" }, "Baixe o arquivo e abra com a agenda do celular. Os dias entram como eventos de dia inteiro."),
      h("div", { class: "botoes coluna" },
        h("button", { type: "button", class: "botao", id: "baixar-gps", onclick: () => baixar("gps-2027.ics", icsDoGps(plano), "text/calendar") }, "Baixar calendário do GPS"),
        h("button", { type: "button", class: "botao", id: "baixar-passos", onclick: () => baixar("agenda-2027-passos.ics", icsDosPassos(modelo, frenteLonga), "text/calendar") }, "Baixar passos com data"),
      ),
      h("p", { class: "suave pequeno" }, "Se você mudar datas depois, baixe de novo: a agenda do celular atualiza os mesmos eventos."),
    ]),

    bloco("Cópia de segurança", [
      h("p", { class: "suave" }, "A cópia guarda marcações, observações, datas trocadas, seus passos e os números."),
      h("div", { class: "botoes coluna" },
        h("button", { type: "button", class: "botao", id: "baixar-copia", onclick: () => baixar(`agenda-2027-copia-${hoje}.json`, JSON.stringify(G.copia(), null, 1), "application/json") }, "Baixar cópia"),
        h("label", { class: "botao", for: "arquivo-copia", tabindex: "0", role: "button", onkeydown: (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); arquivo.click(); } } }, "Restaurar cópia"),
        arquivo,
      ),
    ]),

    escondidos.length ? bloco(`Passos escondidos (${escondidos.length})`, h("ul", { class: "lista" }, escondidos.map((p) =>
      h("li", { class: "passo" },
        h("span", { class: "caixa", "aria-hidden": "true" }),
        h("div", { class: "passo-corpo" },
          h("span", { class: "passo-texto" }, p.texto),
          h("button", { type: "button", class: "botao mini", onclick: () => G.definir({ [`oculto:${p.id}`]: false }) }, "Mostrar de novo"),
        ))))) : null,

    bloco("Marcações da página antiga", [
      antigas
        ? h("button", { type: "button", class: "botao", onclick: () => dizer(`${plural(trazerAntigas(antigas), "marcação trazida", "marcações trazidas")}.`) }, "Trazer marcações deste navegador")
        : h("p", { class: "suave" }, "Não achei marcações da página antiga neste navegador."),
      h("details", null,
        h("summary", null, "Colar as marcações"),
        h("div", { class: "campo" },
          h("p", { class: "ajuda" }, "Cole aqui o texto guardado pela página antiga (começa com { e termina com })."),
          colar,
          h("button", { type: "button", class: "botao", onclick: () => {
            let m;
            try { m = JSON.parse(colar.value); } catch { m = null; }
            if (!m || typeof m !== "object" || Array.isArray(m)) { dizer("Não consegui ler o texto colado. Copie tudo, da primeira { até a última }.", true); return; }
            dizer(`${plural(trazerAntigas(m), "marcação trazida", "marcações trazidas")}.`);
          } }, "Trazer marcações coladas"),
        ),
      ),
    ]),

    bloco("Este aparelho", [
      h("p", { class: "suave", id: "situacao-longa" }, textoSituacao()),
      h("div", { class: "botoes coluna" },
        h("button", { type: "button", class: "botao", onclick: () => G.sincronizar() }, "Sincronizar agora"),
        plano.semSenha ? null : h("button", { type: "button", class: "botao perigo", id: "sair", onclick: async () => {
          const { pendente } = G.getSituacao();
          const pergunta = pendente
            ? "Há marcações que ainda não foram para os outros aparelhos. Se sair agora, elas se perdem. Sair mesmo assim?"
            : "Sair deste aparelho? Para voltar, é só pôr a senha de novo.";
          if (!confirm(pergunta)) return;
          await G.sair();
          location.hash = "";
          location.reload();
        } }, "Sair deste aparelho"),
      ),
    ]),

    h("p", { class: "suave pequeno" }, plano.fonte + "."),
    h("p", { class: "suave pequeno" }, plano.metaDoAno.nota + " O que não está no calendário do GPS não é dia do GPS."),
  ];
}

/* ---------- folhas: ver passo, criar passo, criar lançamento ---------- */

function abrirFolha(desenharFolha) {
  folhaAtual = () => {
    const rolagem = folha.firstChild ? folha.firstChild.scrollTop : 0;
    const idAtivo = folha.contains(document.activeElement) ? document.activeElement.id : null;
    folha.replaceChildren(h("div", { class: "folha-dentro" }, desenharFolha()));
    folha.firstChild.scrollTop = rolagem;
    if (idAtivo && document.getElementById(idAtivo)) document.getElementById(idAtivo).focus({ preventScroll: true });
  };
  folhaAtual();
  if (!folha.open) folha.showModal();
}
function fecharFolha() { folhaAtual = null; if (folha.open) folha.close(); }
folha.addEventListener("close", () => { folhaAtual = null; });
folha.addEventListener("click", (ev) => { if (ev.target === folha) fecharFolha(); });

const topoDaFolha = (titulo) => h("div", { class: "folha-topo" },
  h("h2", { id: "folha-titulo" }, titulo),
  h("button", { type: "button", class: "fechar", "aria-label": "Fechar", onclick: fecharFolha }, "✕"));

/** Avisos sobre uma data: janela de revisão, e o dia do GPS mais próximo do tipo certo. */
function avisosDaData(data, tipoPedido, usar) {
  const avisos = [];
  if (!data) return avisos;
  const janela = modelo.janelaDoDia(data);
  const tipos = modelo.gpsDoDia(data);
  if (janela) avisos.push(h("p", { class: "erro", "data-aviso": "janela" }, `Atenção: ${D.dataCurta(data)} cai na janela de revisão (${periodo(janela)}). ${janela.regra}`));
  if (tipoPedido) {
    if (tipos.includes(tipoPedido) && !janela) {
      avisos.push(h("p", { class: "ok" }, `${D.dataCurta(data)} é ${rotuloGps(tipoPedido).toLowerCase()} no seu GPS.`));
    } else {
      const perto = gpsMaisProximo(plano, data, tipoPedido);
      if (perto && perto !== data) {
        avisos.push(h("p", { "data-aviso": "sugestao" }, `Este passo pede um ${rotuloGps(tipoPedido).toLowerCase()}. O mais próximo, fora das janelas, é ${D.dataComDia(perto)}.`));
        avisos.push(h("button", { type: "button", class: "botao mini", "data-usar": perto, onclick: () => usar(perto) }, `Usar ${D.dataCurta(perto)}`));
      }
    }
  } else if (tipos.length) {
    avisos.push(h("p", { class: "suave" }, `${D.dataCurta(data)} é ${tipos.map(rotuloGps).join(" e ").toLowerCase()} no seu GPS.`));
  }
  return avisos;
}

const limitesDeData = () => ({ min: `${primeiroMes(plano)}-01`, max: `${ultimoMes(plano)}-31` });
const dataNoPlano = (d) => D.isoValida(d) && D.chaveMes(d) >= primeiroMes(plano) && D.chaveMes(d) <= ultimoMes(plano);
const opcoesDeFrente = (escolhida) => Object.keys(plano.frentes).map((k) => h("option", { value: k, selected: k === escolhida }, frenteLonga(k)));
const opcoesDeMes = (escolhido) => plano.meses.map((m) => h("option", { value: m.chave, selected: m.chave === escolhido }, D.maiuscula(D.nomeMes(m.chave))));

function abrirPasso(id) {
  abrirFolha(() => {
    const p = modelo.passo(id);
    if (!p) return [topoDaFolha("Passo"), h("p", null, "Este passo não existe mais.")];
    const meu = p.origem === "meu";
    const bruto = meu ? G.getEstado().c[`meu:${id}`][0] : null;
    const mudarMeu = (troca) => G.definir({ [`meu:${id}`]: { ...bruto, ...troca } });
    const mudarData = (data) => {
      if (data && !dataNoPlano(data)) return;
      if (meu) mudarMeu({ data: data || null, mes: data ? D.chaveMes(data) : p.mes });
      else G.definir({ [`data:${id}`]: data || "" });
    };

    return [
      topoDaFolha(meu ? "Meu passo" : "Passo do plano"),
      meu
        ? h("div", { class: "campo" }, h("label", { for: "p-texto" }, "O que é"),
            h("textarea", { id: "p-texto", onchange: (ev) => { const t = ev.target.value.trim(); if (t) mudarMeu({ texto: t }); } }, p.texto))
        : h("p", { class: "texto-passo" }, p.texto),
      etiquetas(p, { comData: p.data, mostrarMes: true }),

      p.aulas
        ? h("div", { class: "campo" }, h("span", { class: "rotulo" }, "Uma caixinha por segunda"),
            h("div", { class: "aulas" }, p.aulas.map((a) => h("label", { class: "aula" }, caixinha(a.chave, a.feito, `Aula de ${D.dataCurta(a.data)} feita`), D.dataComDia(a.data)))))
        : h("button", { type: "button", class: "botao largo" + (p.feito ? "" : " principal"), id: "p-feito", onclick: () => G.definir({ [`feito:${id}`]: !p.feito }) }, p.feito ? "Desmarcar" : "Marcar como feito"),

      h("div", { class: "campo" }, h("label", { for: "p-nota" }, "Observação"),
        h("textarea", { id: "p-nota", onchange: (ev) => G.definir({ [`nota:${id}`]: ev.target.value.trim() }) }, p.nota)),

      meu ? h("div", { class: "campo" }, h("label", { for: "p-frente" }, "Frente"),
        h("select", { id: "p-frente", onchange: (ev) => mudarMeu({ frente: ev.target.value }) }, opcoesDeFrente(p.frente))) : null,

      p.aulas ? null : h("div", { class: "campo" },
        h("label", { for: "p-data" }, "Data"),
        h("input", { id: "p-data", type: "date", value: p.data || "", ...limitesDeData(), onchange: (ev) => mudarData(ev.target.value) }),
        !p.data ? h("span", { class: "ajuda" }, `Sem data: fica em "durante o mês", em ${D.nomeMes(p.mes)}.`) : null,
        avisosDaData(p.data, p.gps, mudarData),
        h("div", { class: "botoes" },
          p.dataTrocada ? h("button", { type: "button", class: "botao mini", id: "p-voltar-data", onclick: () => mudarData("") }, p.dataPlano ? `Voltar à data do plano (${D.dataCurta(p.dataPlano)})` : "Voltar a ficar sem data") : null,
          meu && p.data ? h("button", { type: "button", class: "botao mini", onclick: () => mudarData("") }, "Tirar a data") : null,
        ),
      ),

      h("hr"),
      meu
        ? h("button", { type: "button", class: "botao perigo", id: "p-apagar", onclick: () => {
            if (!confirm("Apagar este passo? Não dá para desfazer.")) return;
            G.definir({ [`meu:${id}`]: null });
            fecharFolha();
          } }, "Apagar passo")
        : [
            h("button", { type: "button", class: "botao", id: "p-esconder", onclick: () => { G.definir({ [`oculto:${id}`]: true }); fecharFolha(); } }, "Esconder passo"),
            h("p", { class: "ajuda" }, "Passos do plano não são apagados. Um passo escondido volta pela tela Mais."),
          ],
    ];
  });
}

function abrirNovoPasso({ data = null, mes = null, lancamento = null } = {}) {
  const rascunho = { texto: "", frente: "botica", data: data || "", mes: mes || (data ? D.chaveMes(data) : D.chaveMes(hoje)), nota: "", erro: "" };
  if (!plano.meses.some((m) => m.chave === rascunho.mes)) rascunho.mes = primeiroMes(plano);
  abrirFolha(() => {
    const criar = (ev) => {
      ev.preventDefault();
      rascunho.texto = rascunho.texto.trim();
      if (!rascunho.texto) { rascunho.erro = "Escreva o que é o passo."; folhaAtual(); $("#np-texto").focus(); return; }
      if (rascunho.data && !dataNoPlano(rascunho.data)) { rascunho.erro = "A data precisa ficar entre dezembro de 2026 e dezembro de 2027."; folhaAtual(); return; }
      const id = G.novoId();
      const campos = { [`meu:${id}`]: { texto: rascunho.texto, frente: rascunho.frente, data: rascunho.data || null, mes: rascunho.data ? D.chaveMes(rascunho.data) : rascunho.mes, lancamento } };
      if (rascunho.nota.trim()) campos[`nota:${id}`] = rascunho.nota.trim();
      G.definir(campos);
      fecharFolha();
    };
    return [
      topoDaFolha("Criar passo"),
      h("form", { onsubmit: criar, novalidate: true, class: "campo", style: "gap:1rem" },
        h("div", { class: "campo" }, h("label", { for: "np-texto" }, "O que é"),
          h("textarea", { id: "np-texto", oninput: (ev) => { rascunho.texto = ev.target.value; } }, rascunho.texto)),
        rascunho.erro ? h("p", { class: "erro", role: "alert" }, rascunho.erro) : null,
        h("div", { class: "campo" }, h("label", { for: "np-frente" }, "Frente"),
          h("select", { id: "np-frente", onchange: (ev) => { rascunho.frente = ev.target.value; } }, opcoesDeFrente(rascunho.frente))),
        h("div", { class: "campo" }, h("label", { for: "np-data" }, "Data"),
          h("input", { id: "np-data", type: "date", value: rascunho.data, ...limitesDeData(), onchange: (ev) => { rascunho.data = ev.target.value; rascunho.erro = ""; folhaAtual(); } }),
          h("span", { class: "ajuda" }, "Pode ficar em branco. Aí o passo entra em \"durante o mês\"."),
          avisosDaData(rascunho.data, null, () => {})),
        rascunho.data ? null : h("div", { class: "campo" }, h("label", { for: "np-mes" }, "Mês"),
          h("select", { id: "np-mes", onchange: (ev) => { rascunho.mes = ev.target.value; } }, opcoesDeMes(rascunho.mes))),
        h("div", { class: "campo" }, h("label", { for: "np-nota" }, "Observação"),
          h("textarea", { id: "np-nota", oninput: (ev) => { rascunho.nota = ev.target.value; } }, rascunho.nota)),
        h("button", { type: "submit", class: "botao principal largo" }, "Criar passo"),
      ),
    ];
  });
}

function abrirLancamento(existente) {
  const rascunho = { nome: existente?.nome || "", data: existente?.data || "", oQueE: existente?.oQueE || "", erro: "" };
  abrirFolha(() => {
    const guardar = (ev) => {
      ev.preventDefault();
      rascunho.nome = rascunho.nome.trim();
      if (!rascunho.nome) { rascunho.erro = "Escreva o nome do lançamento."; folhaAtual(); $("#nl-nome").focus(); return; }
      if (rascunho.data && !dataNoPlano(rascunho.data)) { rascunho.erro = "A data precisa ficar entre dezembro de 2026 e dezembro de 2027."; folhaAtual(); return; }
      const id = existente ? existente.id : G.novoId();
      G.definir({ [`lanc:${id}`]: { nome: rascunho.nome, data: rascunho.data || null, oQueE: rascunho.oQueE.trim() } });
      fecharFolha();
      location.hash = `#lancamento/${id}`;
    };
    return [
      topoDaFolha(existente ? "Mudar lançamento" : "Criar lançamento"),
      h("form", { onsubmit: guardar, novalidate: true, class: "campo", style: "gap:1rem" },
        h("div", { class: "campo" }, h("label", { for: "nl-nome" }, "Nome"),
          h("input", { id: "nl-nome", type: "text", value: rascunho.nome, oninput: (ev) => { rascunho.nome = ev.target.value; } })),
        rascunho.erro ? h("p", { class: "erro", role: "alert" }, rascunho.erro) : null,
        h("div", { class: "campo" }, h("label", { for: "nl-oquee" }, "O que é"),
          h("input", { id: "nl-oquee", type: "text", value: rascunho.oQueE, oninput: (ev) => { rascunho.oQueE = ev.target.value; } })),
        h("div", { class: "campo" }, h("label", { for: "nl-data" }, "Data do lançamento"),
          h("input", { id: "nl-data", type: "date", value: rascunho.data, ...limitesDeData(), onchange: (ev) => { rascunho.data = ev.target.value; rascunho.erro = ""; folhaAtual(); } }),
          h("span", { class: "ajuda" }, "Lançamento pede um dia de começar, fora das janelas de revisão."),
          avisosDaData(rascunho.data, "comecar", (d) => { rascunho.data = d; folhaAtual(); })),
        h("button", { type: "submit", class: "botao principal largo" }, existente ? "Guardar" : "Criar lançamento"),
      ),
    ];
  });
}

/* ---------- desenhar ---------- */

function rota() {
  const [nome, parametro] = location.hash.replace(/^#/, "").split("/");
  if (nome === "mes") return { nome, mes: plano.meses.some((m) => m.chave === parametro) ? parametro : null };
  if (nome === "lancamento") return { nome, id: parametro };
  if (["ano", "numeros", "mais"].includes(nome)) return { nome };
  return { nome: "hoje" };
}

function mesPadrao() {
  const atual = D.chaveMes(hoje);
  if (atual < primeiroMes(plano)) return primeiroMes(plano);
  if (atual > ultimoMes(plano)) return ultimoMes(plano);
  return atual;
}

function textoSituacao() {
  const { situacao, pendente } = G.getSituacao();
  if (situacao === "enviando") return "Sincronizando…";
  if (pendente) return "Guardado neste aparelho. Vai para os outros quando a internet voltar.";
  if (situacao === "sem-internet") return "Sem internet. O que você marcar fica guardado aqui.";
  if (situacao === "erro") return "Sem contato com o servidor agora. O que você marcar fica guardado aqui.";
  return "Tudo sincronizado.";
}

function desenhar(forcar = false) {
  if (!plano) return;
  recalcular();
  const r = rota();
  const conteudo =
    r.nome === "mes" ? telaMes(r.mes || mesPadrao())
    : r.nome === "ano" ? telaAno()
    : r.nome === "numeros" ? telaNumeros()
    : r.nome === "mais" ? telaMais()
    : r.nome === "lancamento" ? telaLancamento(r.id)
    : telaHoje();

  // Não tira o foco nem o texto de um campo que está sendo usado na tela.
  const ativo = document.activeElement;
  const digitando = ativo && tela.contains(ativo) && /^(INPUT|TEXTAREA|SELECT)$/.test(ativo.tagName) && ativo.type !== "checkbox";
  if (!digitando || forcar === true) {
    const idAtivo = ativo && tela.contains(ativo) ? ativo.id : null;
    tela.replaceChildren(...[conteudo].flat(Infinity).filter(Boolean));
    if (idAtivo && document.getElementById(idAtivo)) document.getElementById(idAtivo).focus({ preventScroll: true });
  }
  const aba = r.nome === "lancamento" ? "mais" : r.nome;
  document.querySelectorAll(".barra a").forEach((a) => {
    if (a.dataset.tela === aba) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  $("#situacao").textContent = textoSituacao();
  if (folhaAtual && folha.open) {
    const f = document.activeElement;
    if (!(f && folha.contains(f) && /^(INPUT|TEXTAREA)$/.test(f.tagName) && f.type !== "checkbox" && f.type !== "date")) folhaAtual();
  }
}

/* ---------- entrada e partida ---------- */

function mostrarEntrada(mensagem) {
  $("#carregando").hidden = true;
  $("#app").hidden = true;
  fecharFolha();
  $("#entrada").hidden = false;
  const erro = $("#erro-entrada");
  erro.textContent = mensagem || "";
  erro.hidden = !mensagem;
  $("#senha").focus();
}

function mostrarApp() {
  plano = G.getPlano();
  $("#carregando").hidden = true;
  $("#entrada").hidden = true;
  $("#app").hidden = false;
  desenhar();
}

const ERROS_DE_ENTRADA = {
  senha: "Senha incorreta. Confira e tente de novo.",
  muitas: "Muitas tentativas seguidas. Espere um minuto e tente de novo.",
  "sem-senha-definida": "A senha ainda não foi definida no painel da Netlify (variável AGENDA_SENHA).",
  erro: "Não deu para entrar agora. Tente de novo em instantes.",
};

$("#form-entrada").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const botao = ev.target.querySelector("button");
  botao.disabled = true;
  try {
    const resultado = await G.entrar($("#senha").value);
    if (resultado !== "ok") { mostrarEntrada(ERROS_DE_ENTRADA[resultado]); return; }
    await G.buscarPlano();
    $("#senha").value = "";
    mostrarApp();
    G.sincronizar();
  } catch {
    mostrarEntrada("Sem internet. Para entrar, é preciso estar conectada.");
  } finally {
    botao.disabled = false;
  }
});

G.ouvir((motivo) => {
  if (motivo === "situacao") { if (plano) $("#situacao").textContent = textoSituacao(); return; }
  if (motivo === "sem-sessao") { G.esquecerPlano(); plano = null; mostrarEntrada("A sessão acabou. Ponha a senha de novo."); return; }
  if (plano) desenhar();
});

window.addEventListener("hashchange", () => { diaEscolhido = null; recadoMais = null; desenhar(true); tela.focus({ preventScroll: true }); window.scrollTo(0, 0); });
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible" && plano && D.hojeBrasilia() !== hoje) desenhar(); });

async function partida() {
  G.abrir();
  G.ligarSincronia();
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});

  if (G.getPlano()) {
    // Já entrou neste aparelho: abre na hora, mesmo sem internet, e confere com o servidor em seguida.
    mostrarApp();
    try { await G.buscarPlano(); plano = G.getPlano(); desenhar(); G.sincronizar(); }
    catch (e) { if (e.semSessao) { G.esquecerPlano(); plano = null; mostrarEntrada("A sessão acabou. Ponha a senha de novo."); } }
    return;
  }
  try {
    await G.buscarPlano();
    mostrarApp();
    G.sincronizar();
  } catch (e) {
    mostrarEntrada(e.semSessao ? "" : "Sem internet. Para entrar pela primeira vez, é preciso estar conectada.");
  }
}

partida();
