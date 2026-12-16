// Contas de data, dados do plano e junção entre aparelhos.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import * as D from "../public/js/datas.js";
import { icsDoGps, icsDosPassos } from "../public/js/ics.js";
import { igual, limpar, mesclar, vazio } from "../public/js/mescla.js";
import { criarModelo, gpsMaisProximo, indiceGps } from "../public/js/modelo.js";

const ler = (c) => JSON.parse(readFileSync(new URL(c, import.meta.url), "utf8"));
const extras = ler("../dados/marcos.json");
const plano = { ...ler("../dados/agenda-2027.json"), ...extras };
const icsOriginal = readFileSync(new URL("../dados/gps-2027.ics", import.meta.url), "utf8");
const estadoCom = (campos) => ({ v: 1, c: Object.fromEntries(Object.entries(campos).map(([k, v], i) => [k, [v, 1000 + i]])) });

test("dia da semana", () => {
  assert.equal(D.diaDaSemana("2026-12-14"), 1); // segunda
  assert.equal(D.diaDaSemana("2027-03-08"), 1); // lançamento do kit, segunda
  assert.equal(D.diaDaSemana("2027-01-01"), 5); // sexta
  assert.equal(D.diaDaSemana("2027-12-31"), 5);
  assert.equal(D.diaDaSemana("2028-02-29"), 2); // ano bissexto
});

test("hoje no horário de Brasília, seja qual for o fuso do aparelho", () => {
  assert.equal(D.hojeBrasilia(new Date("2027-01-01T02:59:00Z")), "2026-12-31"); // 23h59 em Brasília
  assert.equal(D.hojeBrasilia(new Date("2027-01-01T03:00:00Z")), "2027-01-01"); // meia-noite em Brasília
  assert.equal(D.hojeBrasilia(new Date("2027-03-08T23:30:00-03:00")), "2027-03-08");
  assert.equal(D.hojeBrasilia(new Date("2027-03-08T00:10:00+09:00")), "2027-03-07"); // aparelho no Japão
});

test("virada de ano e de mês", () => {
  assert.equal(D.somarDias("2026-12-31", 1), "2027-01-01");
  assert.equal(D.somarDias("2027-01-01", -1), "2026-12-31");
  assert.equal(D.somarDias("2027-02-28", 1), "2027-03-01");
  assert.equal(D.diasEntre("2026-12-14", "2027-03-08"), 84);
  assert.equal(D.somarMes("2026-12", 1), "2027-01");
  assert.equal(D.somarMes("2027-01", -1), "2026-12");
  assert.equal(D.segundaDaSemana("2027-01-03"), "2026-12-28"); // domingo pertence à semana da segunda anterior
  assert.equal(D.segundaDaSemana("2027-01-04"), "2027-01-04");
  assert.equal(D.ultimoDia(2027, 2), 28);
});

test("as segundas de cada mês batem com as aulas do plano", () => {
  let conferidos = 0;
  for (const mes of plano.meses) {
    const aulas = mes.tarefas.find((t) => t.id === `aulas-${mes.chave}`);
    if (!aulas) continue;
    assert.deepEqual(aulas.datas, D.segundasDoMes(mes.ano, mes.mes), mes.chave);
    conferidos++;
  }
  assert.equal(conferidos, 12);
});

test("grade do calendário", () => {
  const g = D.gradeDoMes(2027, 3); // 1º de março de 2027 é segunda
  assert.equal(g[0][0], null);
  assert.equal(g[0][1], "2027-03-01");
  assert.equal(g.flat().filter(Boolean).length, 31);
  assert.ok(g.every((s) => s.length === 7));
  for (const mes of plano.meses) assert.equal(D.gradeDoMes(mes.ano, mes.mes).flat().filter(Boolean).length, D.ultimoDia(mes.ano, mes.mes));
});

test("janelas de revisão: as pontas contam", () => {
  const j = plano.janelasRevisao;
  assert.equal(j.length, 3);
  assert.equal(D.naJanela("2027-02-09", j), null);
  assert.ok(D.naJanela("2027-02-10", j));
  assert.ok(D.naJanela("2027-03-03", j));
  assert.equal(D.naJanela("2027-03-04", j), null);
  assert.equal(D.naJanela("2027-03-08", j), null); // o lançamento do kit fica fora
  assert.ok(D.naJanela("2027-10-26", j));
});

test("o plano: 13 meses, 170 passos, 15 em dezembro de 2026, ids sem repetição", () => {
  const m = criarModelo(plano, vazio());
  assert.equal(plano.meses.length, 13);
  assert.equal(m.contagem().total, 170);
  assert.equal(m.contagem("2026-12").total, 15);
  assert.equal(new Set(m.passos.map((p) => p.id)).size, 170);
  assert.equal(m.passos.filter((p) => p.doGps).length, 16);
  let soma = 0;
  for (const mes of plano.meses) soma += m.contagem(mes.chave).total;
  assert.equal(soma, 170);
});

test("o GPS: 56 marcações, em 52 dias, e 3 janelas, iguais ao calendário original", () => {
  const indice = indiceGps(plano);
  const marcacoes = [...indice.values()].reduce((a, t) => a + t.length, 0);
  assert.equal(marcacoes, 56);
  assert.equal(indice.size, 52);
  assert.equal([...indice.keys()].sort().at(0), "2026-12-17");
  assert.equal([...indice.keys()].sort().at(-1), "2027-12-10");

  // Mesmos dias do arquivo .ics que veio com o plano.
  const blocos = icsOriginal.split("BEGIN:VEVENT").slice(1);
  const tipoDe = { "Pedir aumento ou fechar contrato": "dinheiro", "Entrevista ou conversa difícil": "conversa", "Decidir ou começar algo seu": "comecar" };
  const doArquivo = [], janelas = [];
  for (const b of blocos) {
    const de = b.match(/DTSTART;VALUE=DATE:(\d{4})(\d\d)(\d\d)/).slice(1).join("-");
    const ate = b.match(/DTEND;VALUE=DATE:(\d{4})(\d\d)(\d\d)/).slice(1).join("-");
    const titulo = b.match(/SUMMARY:GPS: (.*)/)[1].trim();
    if (tipoDe[titulo]) doArquivo.push(`${de} ${tipoDe[titulo]}`);
    else janelas.push({ de, ate: D.somarDias(ate, -1) });
  }
  const doPlano = [];
  for (const [dia, tipos] of indice) for (const t of tipos) doPlano.push(`${dia} ${t}`);
  assert.deepEqual(doPlano.sort(), doArquivo.sort());
  assert.deepEqual(janelas, plano.janelasRevisao.map(({ de, ate }) => ({ de, ate })));

  // E o arquivo que o app gera traz os mesmos 59 eventos.
  const gerado = icsDoGps(plano);
  assert.equal(gerado.split("BEGIN:VEVENT").length - 1, 59);
  assert.ok(gerado.includes("DTSTART;VALUE=DATE:20270210\r\nDTEND;VALUE=DATE:20270304"));
  assert.ok(gerado.split("\r\n").every((l) => new TextEncoder().encode(l).length <= 75));
});

test("todo passo com tipo de GPS está num dia daquele tipo", () => {
  const m = criarModelo(plano, vazio());
  for (const p of m.passos) if (p.gps) assert.ok(p.gpsNoDia, p.id);
});

test("marcos e lançamento do kit apontam para passos que existem", () => {
  const m = criarModelo(plano, vazio());
  for (const marco of plano.marcos) assert.ok(m.passo(marco.passo), marco.passo);
  const kit = m.lancamentos().find((l) => l.id === "kit-glamour");
  const baralho = m.lancamentos().find((l) => l.id === "destiny");
  assert.equal(baralho.data, "2027-03-15");
  assert.equal(baralho.passos.length, 8);
  assert.equal(baralho.passos[0].data, "2026-12-17");
  assert.equal(m.lancamentos().find((l) => l.id === "consulta-volta").data, "2026-12-28");
  assert.equal(kit.data, "2027-03-08");
  assert.equal(kit.passos.length, 16);
  assert.equal(kit.passos[0].data, "2026-12-28");
  assert.equal(kit.passos.at(-1).id, "mar-lancar");
  assert.equal(m.proximoMarco("2026-12-14").data, "2026-12-28");
  assert.equal(m.proximoMarco("2027-01-24").data, "2027-03-08");
  assert.equal(m.proximoMarco("2027-03-09").rotulo, "Venda normal do Destiny.exe");
});

test("o que a Raquel faz fica por cima do plano", () => {
  const m = criarModelo(plano, estadoCom({
    "feito:d26-fornecedor": true,
    "nota:d26-kit": "três velas",
    "data:jan-visa": "2027-02-12",
    "oculto:d26-premio": true,
    "meu:mabc": { texto: "Comprar fita", frente: "botica", data: "2027-01-15" },
    "meu:mdel": null,
    "feito:aulas-2027-01@2027-01-04": true,
  }));
  assert.equal(m.passo("d26-fornecedor").feito, true);
  assert.equal(m.passo("d26-kit").nota, "três velas");
  const visa = m.passo("jan-visa");
  assert.equal(visa.data, "2027-02-12");
  assert.equal(visa.mes, "2027-02");
  assert.equal(visa.dataTrocada, true);
  assert.equal(visa.gpsNoDia, false); // 12/02 não é dia de conversa: a etiqueta some
  assert.ok(visa.janela);
  assert.equal(m.contagem("2026-12").total, 14); // um escondido
  assert.equal(m.contagem().total, 170); // 170 - 1 escondido + 1 meu
  assert.equal(m.passo("mabc").origem, "meu");
  assert.equal(m.passo("mdel"), null);
  const aulas = m.passo("aulas-2027-01");
  assert.equal(aulas.feitas, 1);
  assert.equal(aulas.feito, false);
  assert.equal(m.itensDoDia("2027-01-04").filter((i) => i.aula).length, 1);
  assert.equal(m.itensDoDia("2027-01-15")[0].passo.id, "mabc");
});

test("atrasados, e passos soltos de meses fechados", () => {
  const m = criarModelo(plano, estadoCom({ "feito:d26-fornecedor": true }));
  const atrasados = m.atrasados("2027-01-05");
  const ids = atrasados.map((i) => i.chave);
  assert.ok(!ids.includes("d26-fornecedor"));
  assert.ok(ids.includes("d26-kit"));
  assert.ok(ids.includes("d26-bio")); // sem data, de dezembro
  assert.ok(ids.includes("aulas-2027-01@2027-01-04"));
  assert.ok(!ids.includes("jan-compra")); // sem data, do mês corrente
  assert.equal(m.atrasados("2026-12-14").length, 0);
});

test("dia do GPS mais próximo, do tipo certo e fora das janelas", () => {
  assert.equal(gpsMaisProximo(plano, "2027-01-20", "conversa"), "2027-01-19");
  assert.equal(gpsMaisProximo(plano, "2027-02-15", "comecar"), "2027-02-04"); // 13, 22 e 25/02 estão na janela
  assert.equal(gpsMaisProximo(plano, "2027-10-20", "comecar"), "2027-11-30"); // 26/10 está na janela
  assert.equal(gpsMaisProximo(plano, "2027-12-31", "dinheiro"), "2027-12-09"); // nada depois de 10/12
});

test("marcação antiga das aulas do mês inteiro vale para todas as segundas", () => {
  const m = criarModelo(plano, estadoCom({ "feito:aulas-2027-03": true }));
  assert.equal(m.passo("aulas-2027-03").feitas, 5);
});

test("juntar dois aparelhos: vale o mais recente de cada campo", () => {
  const celular = { v: 1, c: { "feito:a": [true, 10], "nota:a": ["celular", 30] } };
  const computador = { v: 1, c: { "feito:a": [false, 20], "nota:a": ["computador", 25], "feito:b": [true, 5] } };
  const j1 = mesclar(celular, computador), j2 = mesclar(computador, celular);
  assert.ok(igual(j1, j2));
  assert.deepEqual(j1.c, { "feito:a": [false, 20], "nota:a": ["celular", 30], "feito:b": [true, 5] });
  assert.ok(igual(mesclar(j1, celular), j1)); // juntar de novo não muda nada
  // empate de hora: os dois lados escolhem o mesmo
  const x = { v: 1, c: { k: ["a", 7] } }, y = { v: 1, c: { k: ["b", 7] } };
  assert.ok(igual(mesclar(x, y), mesclar(y, x)));
});

test("limpar descarta o que vem malformado e segura relógio adiantado", () => {
  const l = limpar({ c: { ok: [true, 5], ruim: "x", semHora: [true], futuro: [1, 9e15], ["k".repeat(300)]: [1, 1] } }, 1000);
  assert.deepEqual(Object.keys(l.c).sort(), ["futuro", "ok"]);
  assert.equal(l.c.futuro[1], 1000);
  assert.deepEqual(limpar(null).c, {});
});

test("arquivo dos passos: datas sem hora, uma entrada por aula", () => {
  const m = criarModelo(plano, estadoCom({ "data:jan-visa": "2027-02-12", "oculto:d26-story": true }));
  const ics = icsDosPassos(m, (f) => f);
  const comData = m.passos.filter((p) => !p.oculto && p.data && !p.aulas).length;
  assert.equal(ics.split("BEGIN:VEVENT").length - 1, comData + 52); // 52 segundas em 2027
  assert.ok(ics.includes("UID:passo-jan-visa@agenda-2027\r\nDTSTAMP:20261214T000000Z\r\nDTSTART;VALUE=DATE:20270212\r\nDTEND;VALUE=DATE:20270213"));
  assert.ok(!ics.includes("passo-d26-story@"));
  assert.ok(!/DTSTART[^\r]*T\d{6}/.test(ics)); // nenhuma hora, nenhum fuso
});
