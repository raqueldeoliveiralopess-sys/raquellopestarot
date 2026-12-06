import { expect, test, type Page } from '@playwright/test';

// Guia de habilidades, cartão do dia e rotina. Dados sintéticos; cada teste começa com o armazenamento vazio.

async function start(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await expect(page.getByRole('region', { name: 'Missão de hoje' })).toBeVisible();
}

test('habilidade do dia leva à ferramenta, e marcar no cartão persiste', async ({ page }) => {
  await start(page);
  const card = page.getByRole('region', { name: 'Habilidade do dia' });
  await expect(card).toContainText('semana 1 da trilha');
  await card.getByRole('link', { name: /^Praticar:/ }).click();
  await expect(page.getByText(/Passo 1 de/)).toBeVisible();
  while (await page.getByRole('button', { name: 'Próximo' }).count()) await page.getByRole('button', { name: 'Próximo' }).click();
  await page.getByRole('button', { name: 'Marcar no cartão de hoje' }).click();
  await expect(page.getByRole('button', { name: /Marcada no cartão de hoje/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/');
  await page.getByText(/Cartão de habilidades de hoje/).click();
  const chips = page.getByRole('group', { name: 'Habilidades praticadas hoje' });
  await expect(chips.locator('[aria-pressed="true"]')).toHaveCount(1);
  await chips.getByRole('button', { name: 'Observar' }).click();
  await expect(chips.locator('[aria-pressed="true"]')).toHaveCount(2);
  await page.reload();
  await page.getByText(/Cartão de habilidades de hoje/).click();
  await expect(page.getByRole('group', { name: 'Habilidades praticadas hoje' }).locator('[aria-pressed="true"]')).toHaveCount(2);
});

test('guia: situação aponta ferramentas; TIP mostra o cuidado de saúde; trilha muda de semana', async ({ page }) => {
  await start(page);
  await page.goto('/#/guia');
  await expect(page.getByText(/não substitui a sua terapia/)).toBeVisible();
  await page.getByText('A emoção está alta demais para pensar', { exact: true }).click();
  await page.getByRole('link', { name: 'TIP: acalmar pelo corpo' }).first().click();
  await expect(page.getByRole('note')).toContainText('problema cardíaco');
  await page.goto('/#/guia');
  await page.getByText('Semana 12: Ação oposta').click();
  await page.getByRole('button', { name: 'Ir para esta semana' }).click();
  await expect(page.getByRole('region', { name: 'Semana atual da trilha' })).toContainText('semana 12 de 24');
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Habilidade do dia' }).getByRole('heading')).toHaveText('Ação oposta');
});

test('ferramentas aparecem agrupadas pelos módulos do manual', async ({ page }) => {
  await start(page);
  await page.goto('/#/ferramentas');
  for (const name of ['Mindfulness', 'Tolerância ao mal-estar', 'Regulação emocional', 'Efetividade interpessoal', 'Habilidades gerais']) {
    await expect(page.getByRole('heading', { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole('link', { name: 'DEAR MAN' })).toBeVisible();
});

test('rotina: colar o código do planner, ver na tela Hoje e guardar o link', async ({ page }) => {
  await start(page);
  // O relógio que vale é o do navegador (o fuso do teste pode ser outro).
  const { from, to, sameDay } = await page.evaluate(() => {
    const hh = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    const a = new Date(Date.now() - 5 * 60_000);
    const b = new Date(Date.now() + 30 * 60_000);
    return { from: hh(a), to: hh(b), sameDay: a.getDate() === b.getDate() };
  });
  test.skip(!sameDay, 'evita a virada do dia');
  const code = JSON.stringify({ format: 'ancora-rotina', v: 1, blocks: [
    { s: from, e: to, t: 'Pausa de exemplo <b>x</b>', k: 'cuidado' },
    { s: '00:00', e: '00:01', t: 'Bloco de exemplo', k: 'casa' },
  ] });
  await page.goto('/#/rotina');
  await page.getByText('Ou colar o conteúdo ou um código de rotina').click();
  await page.getByLabel('Código da rotina').fill('isto não é um código');
  await expect(page.getByRole('alert')).toContainText('Não foi possível ler o código');
  await page.getByLabel('Código da rotina').fill(code);
  await page.getByRole('button', { name: 'Receber rotina' }).click();
  await expect(page.getByRole('status').filter({ hasText: '2 blocos recebidos' })).toBeVisible();
  await expect(page.getByText('Pausa de exemplo <b>x</b>')).toBeVisible(); // texto, nunca HTML
  await page.getByLabel(/Endereço/).fill('http://exemplo.invalid');
  await expect(page.getByRole('alert')).toContainText('https://');
  await page.getByLabel(/Endereço/).fill('https://exemplo.invalid/planner');
  await page.getByRole('button', { name: 'Salvar link' }).click();
  await expect(page.getByRole('link', { name: /Abrir o planner/ })).toBeVisible();
  await page.goto('/');
  const card = page.getByRole('region', { name: 'Minha rotina' });
  await expect(card).toContainText('Agora:');
  await expect(card).toContainText('Pausa de exemplo');
  await expect(card).toContainText('momento de cuidado');
  await expect(card.getByRole('link', { name: /Abrir o planner/ })).toHaveAttribute('href', 'https://exemplo.invalid/planner');
});

test('rotina: receber o arquivo de calendário (.ics) e trocar o tipo de um bloco', async ({ page }) => {
  await start(page);
  await page.goto('/#/rotina');
  const dow = await page.evaluate(() => new Date().getDay());
  const by = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][dow];
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0',
    'BEGIN:VEVENT', 'UID:x1', 'DTSTART:20261129T134500', 'DTEND:20261129T153000', `RRULE:FREQ=WEEKLY;BYDAY=${by}`, 'SUMMARY:Bloco de exemplo', 'END:VEVENT',
    'END:VCALENDAR'].join('\r\n');
  await page.getByLabel(/Arquivo de calendário/).setInputFiles({ name: 'rotina.ics', mimeType: 'text/calendar', buffer: Buffer.from(ics) });
  await expect(page.getByText(/Encontrei 1 bloco/)).toBeVisible();
  await page.getByRole('button', { name: 'Receber rotina' }).click();
  await expect(page.getByText('13:45–15:30')).toBeVisible();
  const kind = page.getByLabel('Tipo de Bloco de exemplo');
  await expect(kind).toHaveValue('outro');
  await kind.selectOption('cuidado');
  await expect(kind).toHaveValue('cuidado');
});

test('rotina: acrescentar e excluir um momento à mão', async ({ page }) => {
  await start(page);
  await page.goto('/#/rotina');
  await page.getByText('Acrescentar um momento à mão').click();
  await page.getByLabel('O que é').fill('Momento de teste');
  await page.getByLabel('Começa', { exact: true }).fill('21:30');
  await page.getByRole('button', { name: 'Guardar momento' }).click();
  await expect(page.getByText('Momento de teste')).toBeVisible();
  await page.getByRole('button', { name: 'Excluir Momento de teste' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Excluir' }).click();
  await expect(page.getByText('Momento de teste')).toHaveCount(0);
});

test('modo dia difícil oferece as habilidades de crise', async ({ page }) => {
  await start(page);
  await page.getByRole('button', { name: /Hoje está difícil/ }).click();
  for (const name of [/STOP/, /Autoconforto/, /TIP/, /Distrair-se/]) await expect(page.getByRole('link', { name })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Habilidade do dia' })).toHaveCount(0);
});
