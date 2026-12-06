import { expect, test } from '@playwright/test';

test('nenhuma requisição sai para fora do próprio aplicativo', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4173') && !r.url().startsWith('data:') && !r.url().startsWith('blob:')) external.push(r.url()); });
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  for (const path of ['/#/descobrir', '/#/identidade', '/#/ferramentas/stop', '/#/diario', '/#/diario/semana', '/#/config', '/#/sobre', '/#/apoio']) {
    await page.goto(path);
    await page.waitForTimeout(100);
  }
  expect(external).toEqual([]);
});

test('CSP presente e sem violações', async ({ page }) => {
  const violations: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy|Refused to/i.test(m.text())) violations.push(m.text()); });
  page.on('pageerror', (e) => violations.push(String(e)));
  await page.goto('/');
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("script-src 'self'");
  expect(csp).not.toContain('unsafe');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.goto('/#/config');
  await page.goto('/#/ferramentas/stop');
  expect(violations).toEqual([]);
});

test('manifest instalável e ícones disponíveis', async ({ page, request }) => {
  await page.goto('/');
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifest = await (await request.get(new URL(href!, page.url()).toString())).json();
  expect(manifest.display).toBe('standalone');
  expect(manifest.lang).toBe('pt-BR');
  expect(manifest.icons.map((i: { sizes: string }) => i.sizes)).toEqual(expect.arrayContaining(['192x192', '512x512']));
  for (const icon of [...manifest.icons.map((i: { src: string }) => i.src), 'icons/apple-touch-icon.png']) {
    expect((await request.get(`/${icon}`)).status(), icon).toBe(200);
  }
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);
});

test('recarregar offline: dados persistem e o dia difícil funciona sem rede', async ({ page, context }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.getByRole('region', { name: 'Missão de hoje' }).getByRole('button', { name: 'Começar' }).click();
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => (await caches.keys()).length > 0);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText('Missão em andamento')).toBeVisible();
  await page.getByRole('link', { name: 'Preciso de apoio' }).click();
  await expect(page.getByRole('link', { name: '192' })).toBeVisible();
  await page.getByRole('button', { name: 'Ativar o modo dia difícil' }).click();
  await page.getByRole('link', { name: 'Ir para a tela simplificada' }).click();
  await expect(page.getByRole('heading', { name: 'Hoje está difícil.' })).toBeVisible();
  await page.getByRole('link', { name: /STOP/ }).click();
  await expect(page.getByText('Passo 1 de 4')).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'STOP' })).toBeVisible();
});
