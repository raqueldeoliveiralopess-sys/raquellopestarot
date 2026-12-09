import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PATHS = ['/', '/#/descobrir', '/#/identidade', '/#/ferramentas', '/#/ferramentas/stop', '/#/ferramentas/tip', '/#/ferramentas/encerrar-relacao', '/#/guia', '/#/exercicios', '/#/rotina', '/#/terapia', '/#/diario', '/#/diario/semana', '/#/config', '/#/sobre', '/#/apoio'];
// O axe declara o tipo Page de outra cópia do playwright-core; em execução é o mesmo objeto.
const scan = async (page: Page) =>
  (await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);

test('acessibilidade (axe, WCAG 2.1 AA) nas telas principais', async ({ page }) => {
  await page.goto('/');
  expect(await scan(page), 'onboarding').toEqual([]);
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.goto('/#/identidade');
  await page.getByRole('button', { name: '+ Paz' }).click();
  for (const path of PATHS) {
    await page.goto(path);
    await page.waitForTimeout(200);
    for (const d of await page.locator('main details').all()) await d.evaluate((el) => { (el as HTMLDetailsElement).open = true; });
    expect(await scan(page), path).toEqual([]);
  }
});

test('acessibilidade no modo dia difícil e em contraste alto', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.goto('/#/config');
  await page.getByLabel('Contraste alto').check();
  await page.goto('/');
  expect(await scan(page), 'contraste alto').toEqual([]);
  await page.getByRole('button', { name: /Hoje está difícil/ }).click();
  await expect(page.getByRole('heading', { name: 'Hoje está difícil.' })).toBeVisible();
  expect(await scan(page), 'dia difícil').toEqual([]);
});

test('teclado: link de pular, foco visível e diálogo de confirmação', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'navegação por teclado é verificada no projeto desktop');
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await expect(page.getByRole('region', { name: 'Missão de hoje' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('region', { name: 'Missão de hoje' })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  await page.keyboard.press('Tab');
  const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
  expect(outline).not.toBe('none');
  await page.goto('/#/config');
  await page.getByRole('button', { name: 'Apagar todos os dados' }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Pular e ver a missão de hoje' })).toHaveCount(0); // nada foi apagado
});
