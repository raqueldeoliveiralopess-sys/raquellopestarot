// Teste do app inteiro, num celular e num computador de mentira, contra o site rodando aqui.
// Uso: node testes/ponta-a-ponta.cjs http://localhost:8899 <senha de teste> <pasta para as fotos>
const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const [base, senha, fotos] = process.argv.slice(2);
const erros = [];
let n = 0;
const passo = (nome) => console.log(`ok ${++n} - ${nome}`);

async function abrir(browser, opcoes, nome) {
  const ctx = await browser.newContext({ acceptDownloads: true, locale: "pt-BR", ...opcoes });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_INTERNET_DISCONNECTED/.test(m.text())) erros.push(`${nome}: ${m.text()}`); });
  page.on("pageerror", (e) => erros.push(`${nome}: ${e.message}`));
  return { ctx, page };
}
async function entrar(page) {
  await page.goto(base);
  await page.fill("#senha", senha);
  await page.click("#form-entrada button");
  await page.waitForSelector("#app:not([hidden])");
}
const sincronizado = (page) => page.waitForFunction(() => document.querySelector("#situacao").textContent === "Tudo sincronizado.", null, { timeout: 15000 });
const caixa = (page, texto) => page.locator(`li.passo:has-text("${texto}") input[type=checkbox]`).first();
const foto = (page, nome) => page.screenshot({ path: `${fotos}/${nome}.png`, fullPage: true });

(async () => {
  const browser = await chromium.launch();
  const celular = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

  // ---- sem a senha, só a tela de entrada, e nenhum passo nos arquivos públicos
  const A = await abrir(browser, celular, "celular");
  await A.page.goto(base);
  await A.page.waitForSelector("#entrada:not([hidden])");
  assert.equal(await A.page.locator("#app").isVisible(), false);
  for (const arquivo of ["/", "/js/app.js", "/js/modelo.js", "/js/guarda.js", "/sw.js", "/app.css", "/manifest.webmanifest"]) {
    const txt = await (await A.ctx.request.get(base + arquivo)).text();
    assert.ok(!/fornecedores|Lenormand|Vigilância|3\.?620|15\.?040/.test(txt), `conteúdo do plano em ${arquivo}`);
  }
  assert.equal((await A.ctx.request.get(base + "/api/dados")).status(), 401);
  assert.equal((await A.ctx.request.get(base + "/api/estado")).status(), 401);
  assert.equal((await A.ctx.request.get(base + "/dados/agenda-2027.json")).status(), 404);
  passo("sem a senha: só a tela de entrada, e os dados não saem");

  await A.page.fill("#senha", "errada");
  await A.page.click("#form-entrada button");
  await A.page.waitForSelector("#erro-entrada:not([hidden])");
  assert.match(await A.page.textContent("#erro-entrada"), /Senha incorreta/);
  await entrar(A.page);
  passo("senha errada avisa; senha certa entra");

  // ---- Hoje
  const hojeTexto = await A.page.textContent("#data-de-hoje");
  const esperado = new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
  assert.equal(hojeTexto.toLowerCase(), esperado.toLowerCase());
  assert.ok(await A.page.locator("text=Próximo marco").isVisible());
  assert.ok(await A.page.locator("text=Rotina da semana").isVisible());
  await foto(A.page, "1-hoje");
  passo(`Hoje mostra a data certa (${hojeTexto})`);

  // ---- Mês e Ano: 8 passos em dezembro, 115 no ano, 56 marcações em 52 dias, 3 janelas
  await A.page.goto(base + "/#mes/2026-12");
  assert.match(await A.page.textContent("#contagem-mes"), /de 11 passos/);
  assert.equal(await A.page.locator("#lista-com-data > li").count(), 4);
  assert.equal(await A.page.locator("#lista-durante > li").count(), 7);
  await A.page.click('[data-dia="2026-12-17"]');
  assert.match(await A.page.textContent("#painel-dia"), /Dia de conversa[\s\S]*fornecedores/);
  await foto(A.page, "2-mes");
  let marcas = 0, dias = 0, janela = 0, total = 0;
  for (const mes of ["2026-12", "2027-01", "2027-02", "2027-03", "2027-04", "2027-05", "2027-06", "2027-07", "2027-08", "2027-09", "2027-10", "2027-11", "2027-12"]) {
    await A.page.goto(base + "/#mes/" + mes);
    await A.page.waitForSelector(`[data-dia="${mes}-01"]`);
    marcas += await A.page.locator(".calendario .marca").count();
    dias += await A.page.locator(".calendario .dia:has(.marca)").count();
    janela += await A.page.locator(".calendario .dia.janela").count();
    total += Number((await A.page.textContent("#contagem-mes")).match(/de (\d+)/)[1]);
  }
  assert.deepEqual({ marcas, dias, janela, total }, { marcas: 56, dias: 52, janela: 22 + 24 + 21, total: 131 });
  await A.page.goto(base + "/#mes/2027-01");
  assert.equal(await A.page.locator('li.passo:has-text("aulas de segunda") .aula').count(), 4);
  await A.page.click('.filtros button:has-text("Coven")');
  assert.equal(await A.page.locator("#lista-com-data > li").count(), 1);
  await A.page.click('.filtros button:has-text("Tudo")');
  await A.page.goto(base + "/#ano");
  assert.match(await A.page.textContent("#contagem-ano"), /0 de 131 passos/);
  assert.equal(await A.page.locator(".mes-ano").count(), 13);
  assert.equal(await A.page.locator(".linha-tempo li").count(), 10);
  await foto(A.page, "3-ano");
  passo("Mês e Ano: 11 em dezembro, 131 no ano, 56 marcações em 52 dias, 3 janelas, aulas uma por segunda");

  // ---- dois aparelhos
  const B = await abrir(browser, { viewport: { width: 1280, height: 800 } }, "computador");
  await A.page.goto(base + "/#mes/2026-12");
  await caixa(A.page, "fornecedores").check();
  await sincronizado(A.page);
  await entrar(B.page);
  await B.page.goto(base + "/#mes/2026-12");
  await B.page.waitForFunction(() => document.querySelector('li.passo.feito'));
  assert.equal(await caixa(B.page, "fornecedores").isChecked(), true);
  await caixa(B.page, "Trocar a bio").check();
  await sincronizado(B.page);
  await A.page.goto(base + "/#mais");
  await A.page.click("text=Sincronizar agora");
  await A.page.goto(base + "/#mes/2026-12");
  await A.page.waitForFunction(() => document.querySelectorAll("li.passo.feito").length === 2);
  await foto(B.page, "4-computador");
  passo("marcar no celular aparece no computador, e o contrário");

  // ---- sem internet
  await A.page.waitForFunction(() => navigator.serviceWorker.ready.then(() => true));
  await A.page.waitForTimeout(1500);
  await A.ctx.setOffline(true);
  await A.page.reload();
  await A.page.waitForSelector("#app:not([hidden])");
  await A.page.goto(base + "/#mes/2026-12");
  await caixa(A.page, "INPI").check();
  await A.page.waitForFunction(() => /Guardado neste aparelho|Sem internet/.test(document.querySelector("#situacao").textContent));
  await A.page.reload();
  await A.page.waitForSelector("#app:not([hidden])");
  assert.equal(await caixa(A.page, "INPI").isChecked(), true);
  await A.ctx.setOffline(false);
  await A.page.evaluate(() => window.dispatchEvent(new Event("online")));
  await sincronizado(A.page);
  await B.page.reload();
  await B.page.waitForFunction(() => document.querySelectorAll("li.passo.feito").length === 3);
  passo("sem internet: abre, deixa marcar, e acerta quando a internet volta");

  // ---- criar passo, mudar data, observação
  await A.page.goto(base + "/#mes/2027-01");
  await A.page.click('button:has-text("Criar passo")');
  await A.page.click('#folha button[type=submit]');
  assert.match(await A.page.textContent("#folha .erro"), /Escreva o que é o passo/);
  await A.page.fill("#np-texto", "Comprar fita para as caixas");
  await A.page.fill("#np-data", "2027-01-15");
  await A.page.fill("#np-nota", "na papelaria do centro");
  await A.page.click('#folha button[type=submit]');
  await A.page.waitForSelector('li.passo:has-text("Comprar fita")');
  await A.page.click('li.passo:has-text("Vigilância Sanitária") .passo-corpo');
  await A.page.fill("#p-data", "2027-02-12");
  await A.page.waitForSelector('#folha [data-aviso="janela"]');
  assert.match(await A.page.textContent('#folha [data-aviso="janela"]'), /janela de revisão \(10\/02 a 03\/03\)/);
  assert.match(await A.page.textContent('#folha [data-aviso="sugestao"]'), /23\/01/);
  await foto(A.page, "5-mudar-data");
  await A.page.fill("#p-nota", "ligar antes das 10h");
  await A.page.click("#folha .fechar");
  await sincronizado(A.page);
  await A.page.reload();
  await A.page.waitForSelector("#app:not([hidden])");
  await A.page.goto(base + "/#mes/2027-02");
  const visa = A.page.locator('li.passo:has-text("Vigilância Sanitária")');
  assert.match(await visa.textContent(), /12\/02[\s\S]*Janela de revisão[\s\S]*Data trocada[\s\S]*ligar antes das 10h/);
  assert.doesNotMatch(await visa.textContent(), /Dia de conversa/);
  await visa.locator(".passo-corpo").click();
  await A.page.click("#folha [data-usar]");
  await A.page.waitForFunction(() => document.querySelector("#p-data").value === "2027-01-23");
  await A.page.click("#p-voltar-data");
  await A.page.waitForFunction(() => document.querySelector("#p-data").value === "2027-01-19");
  await A.page.click("#folha .fechar");
  await A.page.goto(base + "/#mes/2027-01");
  assert.match(await A.page.locator('li.passo:has-text("Comprar fita")').textContent(), /15\/01[\s\S]*Meu passo[\s\S]*papelaria/);
  assert.match(await A.page.textContent("#contagem-mes"), /de 16 passos/);
  await sincronizado(A.page);
  await B.page.goto(base + "/#mes/2027-01");
  await B.page.reload();
  await B.page.waitForSelector('li.passo:has-text("Comprar fita")');
  passo("criar passo, mudar data (aviso de janela e sugestão do GPS) e observação: fecha, abre, está tudo lá");

  // ---- esconder passo do plano e apagar passo meu
  await A.page.goto(base + "/#mes/2026-12");
  await A.page.click('li.passo:has-text("teste de 50 ofertas") .passo-corpo');
  assert.equal(await A.page.locator("#p-apagar").count(), 0);
  await A.page.click("#p-esconder");
  assert.match(await A.page.textContent("#contagem-mes"), /de 10 passos/);
  await A.page.goto(base + "/#mais");
  await A.page.click('button:has-text("Mostrar de novo")');
  await A.page.goto(base + "/#mes/2026-12");
  assert.match(await A.page.textContent("#contagem-mes"), /de 11 passos/);
  passo("passo do plano esconde e volta; não tem botão de apagar");

  // ---- números
  await A.page.goto(base + "/#numeros");
  await A.page.selectOption("#n-mes", "2027-06");
  await A.page.fill("#n-coven", "80");
  await A.page.fill("#n-rCoven", "1.500");
  await A.page.fill("#n-rBotica", "1200,50");
  await A.page.fill("#n-rMercado", "1300");
  await A.page.click("#form-numeros button[type=submit]");
  await A.page.waitForSelector("#aviso-junho");
  assert.match(await A.page.textContent("#aviso-junho"), /4\.000,5[\s\S]*abaixo de R\$ 5\.000/);
  assert.equal(await A.page.locator(".grafico rect").count(), 3);
  await A.page.selectOption("#n-mes", "2027-03");
  await A.page.fill("#n-total", "3700");
  await A.page.click("#form-numeros button[type=submit]");
  await A.page.waitForFunction(() => document.querySelectorAll(".grafico rect").length === 4);
  await A.page.fill("#n-total", "abc");
  await A.page.click("#form-numeros button[type=submit]");
  assert.match(await A.page.textContent("#form-numeros .erro"), /não é um número/);
  await A.page.fill("#n-total", "3700");
  await foto(A.page, "6-numeros");
  passo("números: guarda, desenha o gráfico contra a meta e avisa de junho abaixo de R$ 5.000");

  // ---- lançamentos
  await A.page.goto(base + "/#lancamento/kit-glamour");
  await A.page.waitForSelector('h1:has-text("Lip Combo Glamour Kit")');
  assert.equal(await A.page.locator(".lista > li").count(), 14);
  assert.match(await A.page.textContent("#tela"), /14 passos por fazer, de 14/);
  await foto(A.page, "7-lancamento");
  await A.page.goto(base + "/#mais");
  await A.page.click('button:has-text("Criar lançamento")');
  await A.page.fill("#nl-nome", "Vela caneca de inverno");
  await A.page.fill("#nl-data", "2027-06-20");
  await A.page.waitForSelector('#folha [data-aviso="janela"]');
  await A.page.click("#folha [data-usar]");
  await A.page.waitForFunction(() => document.querySelector("#nl-data").value === "2027-05-29");
  await A.page.click('#folha button[type=submit]');
  await A.page.waitForSelector('h1:has-text("Vela caneca de inverno")');
  await A.page.click('button:has-text("Criar passo")');
  await A.page.fill("#np-texto", "Desenhar a caneca");
  await A.page.click('#folha button[type=submit]');
  await A.page.waitForSelector('li.passo:has-text("Desenhar a caneca")');
  await A.page.goto(base + "/#ano");
  await A.page.waitForSelector(".linha-tempo");
  assert.equal(await A.page.locator(".linha-tempo li").count(), 11);
  passo("lançamentos: o kit com 14 passos em ordem; criar um novo, com sugestão de dia de começar");

  // ---- calendário do celular e cópia de segurança
  await A.page.goto(base + "/#mais");
  const baixa = async (seletor) => {
    const [d] = await Promise.all([A.page.waitForEvent("download"), A.page.click(seletor)]);
    const caminho = `${fotos}/${d.suggestedFilename()}`;
    await d.saveAs(caminho);
    return caminho;
  };
  const gps = fs.readFileSync(await baixa("#baixar-gps"), "utf8");
  assert.equal(gps.split("BEGIN:VEVENT").length - 1, 59);
  const passosIcs = fs.readFileSync(await baixa("#baixar-passos"), "utf8");
  assert.ok(passosIcs.includes("SUMMARY:Comprar fita para as caixas") && passosIcs.includes("DTSTART;VALUE=DATE:20270115"));
  const copia = await baixa("#baixar-copia");
  await A.page.goto(base + "/#mes/2026-12");
  await caixa(A.page, "fornecedores").uncheck();
  await caixa(A.page, "Separar o prêmio").check();
  await A.page.goto(base + "/#mais");
  A.page.once("dialog", (d) => d.accept());
  await A.page.setInputFiles("#arquivo-copia", copia);
  await A.page.waitForSelector('#recado-mais:has-text("Cópia restaurada")');
  await A.page.goto(base + "/#mes/2026-12");
  assert.equal(await caixa(A.page, "fornecedores").isChecked(), true);
  assert.equal(await caixa(A.page, "Separar o prêmio").isChecked(), false);
  await A.page.goto(base + "/#mais");
  await A.page.setInputFiles("#arquivo-copia", { name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await A.page.waitForSelector('#recado-mais.erro');
  await sincronizado(A.page);
  passo("baixa o GPS (59 eventos) e os passos em .ics; baixa a cópia e restaura");

  // ---- marcações da página antiga
  await A.page.evaluate(() => localStorage.setItem("agenda2027-feitos", JSON.stringify({ "d26-story": true, "aulas-2027-01": true, "nao-existe": true })));
  await A.page.reload();
  await A.page.click('button:has-text("Trazer marcações deste navegador")');
  await A.page.waitForSelector('#recado-mais:has-text("2 marcações trazidas")');
  await A.page.goto(base + "/#mes/2027-01");
  assert.equal(await A.page.locator('li.passo:has-text("aulas de segunda") .aula input:checked').count(), 4);
  passo("traz as marcações da página antiga");

  // ---- letra grande e largura de celular pequeno
  for (const rota of ["hoje", "mes/2027-02", "ano", "numeros", "mais"]) {
    await A.page.goto(base + "/#" + rota);
    await A.page.evaluate(() => { document.documentElement.style.fontSize = "150%"; });
    await A.page.setViewportSize({ width: 320, height: 640 });
    const sobra = await A.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(sobra <= 1, `rolagem de lado em ${rota}: ${sobra}px`);
    if (rota === "mes/2027-02") await foto(A.page, "8-letra-grande");
    const pequenos = await A.page.evaluate(() => [...document.querySelectorAll("#tela button, #tela a.botao, .barra a, #tela input[type=checkbox]")]
      .filter((e) => { const r = (e.type === "checkbox" ? e.parentElement : e).getBoundingClientRect(); return r.width && (r.height < 40 || r.width < 40); }).map((e) => e.outerHTML.slice(0, 90)));
    assert.deepEqual(pequenos, [], `alvos pequenos em ${rota}`);
    await A.page.evaluate(() => { document.documentElement.style.fontSize = ""; });
    await A.page.setViewportSize({ width: 390, height: 844 });
  }
  passo("letra grande (150%) em tela de 320: sem rolagem de lado, botões e caixinhas com 40px ou mais");

  // ---- datas: janela de revisão, dia do GPS e virada de ano, com o aparelho noutro fuso
  const C = await abrir(browser, { ...celular, timezoneId: "Asia/Tokyo" }, "viajante");
  await C.page.clock.setFixedTime(new Date("2027-02-15T12:00:00-03:00"));
  await entrar(C.page);
  assert.match(await C.page.textContent("#tela"), /Segunda-feira, 15 de fevereiro de 2027[\s\S]*Janela de revisão[\s\S]*10\/02 a 03\/03/);
  assert.equal(await C.page.locator('section:has(h2:has-text("Passos de hoje")) li.passo').count(), 1); // a aula da segunda
  await foto(C.page, "9-janela");
  await C.page.clock.setFixedTime(new Date("2027-03-08T23:30:00-03:00")); // já é dia 9 em Tóquio
  await C.page.reload();
  assert.match(await C.page.textContent("#tela"), /Segunda-feira, 8 de março de 2027[\s\S]*Dia de começar[\s\S]*É hoje[\s\S]*Lançar o Lip Combo/);
  await C.page.clock.setFixedTime(new Date("2026-12-31T23:59:00-03:00"));
  await C.page.reload();
  assert.match(await C.page.textContent("#tela"), /Quinta-feira, 31 de dezembro de 2026[\s\S]*Próximos 7 dias[\s\S]*01\/01 · sex[\s\S]*04\/01 · seg/);
  await C.page.clock.setFixedTime(new Date("2027-01-01T00:01:00-03:00"));
  await C.page.reload();
  assert.match(await C.page.textContent("#tela"), /Sexta-feira, 1 de janeiro de 2027[\s\S]*Passos de hoje[\s\S]*Sorteio do mês/);
  await C.page.goto(base + "/#mes");
  await C.page.waitForSelector('#tela h1:has-text("Janeiro de 2027")');
  passo("datas: janela de revisão, dia do GPS e virada de ano certos, mesmo com o aparelho no fuso do Japão");

  // ---- rotina zera na segunda
  await C.page.clock.setFixedTime(new Date("2027-01-06T12:00:00-03:00"));
  await C.page.goto(base + "/#hoje"); await C.page.reload();
  await C.page.check("#rot-0");
  await C.page.clock.setFixedTime(new Date("2027-01-10T12:00:00-03:00")); // domingo, mesma semana
  await C.page.reload();
  assert.equal(await C.page.isChecked("#rot-0"), true);
  await C.page.clock.setFixedTime(new Date("2027-01-11T08:00:00-03:00")); // segunda
  await C.page.reload();
  assert.equal(await C.page.isChecked("#rot-0"), false);
  passo("a rotina da semana zera na segunda");

  // ---- sair
  await B.page.goto(base + "/#mais");
  B.page.once("dialog", (d) => d.accept());
  await B.page.click("#sair");
  await B.page.waitForSelector("#entrada:not([hidden])");
  assert.equal(await B.page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("agenda2027:")).length), 0);
  assert.equal((await B.ctx.request.get(base + "/api/dados")).status(), 401);
  passo("sair apaga os dados do aparelho e fecha a sessão");

  assert.deepEqual(erros, []);
  passo("nenhum erro no console");
  await browser.close();
})().catch((e) => { console.error("FALHOU depois de", n, "\n", e); console.error(erros); process.exit(1); });
