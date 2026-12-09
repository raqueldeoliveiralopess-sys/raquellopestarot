import { expect, test } from '@playwright/test';

test('minha terapia: nome, habilidade em treino, tarefa e resumo', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.getByRole('link', { name: 'Abrir minha terapia' }).click();
  await page.getByLabel('Quem me acompanha (opcional)').fill('Profissional de exemplo');
  await page.getByRole('button', { name: 'Salvar nome' }).click();
  await expect(page.getByText('Acompanhamento: Profissional de exemplo')).toBeVisible();
  await page.getByLabel('Acrescentar habilidade').selectOption('acao-oposta');
  await page.getByRole('button', { name: 'Acrescentar', exact: true }).click();
  await expect(page.getByRole('button', { name: /Tirar da lista/ })).toBeVisible();
  await page.getByLabel('Nova tarefa combinada').fill('<b>tarefa</b> de exemplo');
  await page.getByRole('region', { name: 'Tarefas combinadas na sessão' }).getByRole('button', { name: 'Guardar' }).click();
  await expect(page.getByText('<b>tarefa</b> de exemplo')).toBeVisible(); // texto, nunca HTML
  await expect(page.getByRole('region', { name: 'Resumo dos últimos 7 dias' }).getByRole('listitem')).toHaveCount(7);
  await page.getByRole('link', { name: 'Voltar para hoje' }).click();
  await expect(page.getByRole('region', { name: 'Habilidade do dia' })).toContainText('em treino na terapia');
  await expect(page.getByRole('region', { name: 'Minha terapia' })).toContainText('Tarefas combinadas em aberto: 1');
});
