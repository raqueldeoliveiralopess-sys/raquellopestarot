import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';

// Fluxos essenciais, com dados sintéticos. Cada teste começa com o armazenamento vazio.

async function start(page: Page) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await expect(page.getByRole('region', { name: 'Missão de hoje' })).toBeVisible();
}
const mission = (page: Page) => page.getByRole('region', { name: 'Missão de hoje' });

test('primeira sessão: sem login nem questionário, missão em uma ação', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('textbox')).toHaveCount(0); // nada para preencher antes de começar
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click(); // ação 1
  await expect(mission(page).getByRole('heading', { name: 'Uma música só sua' })).toBeVisible();
  await expect(mission(page)).toContainText('Virtude: Temperança');
  await expect(mission(page)).toContainText('LIVE: Localizar');
  await expect(mission(page)).toContainText('Habilidade DBT: Mindfulness');
  await expect(mission(page)).toContainText('Primeiro passo:');
  await expect(page.getByText(/sequência|pontos|medalha/i)).toHaveCount(0);
});

test('onboarding opcional guarda sugestões como itens "explorando"', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Personalizar agora (opcional)').click();
  await page.getByRole('button', { name: 'Paz' }).click();
  await page.getByRole('button', { name: 'música' }).click();
  await page.getByRole('button', { name: 'Salvar e começar' }).click();
  await page.getByRole('link', { name: 'Minha identidade' }).first().click();
  await expect(page.getByRole('heading', { name: 'Paz' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Como está “Paz” para você' }).getByRole('button', { name: 'Explorando' })).toHaveAttribute('aria-pressed', 'true');
});

test('trocar, adaptar, descansar e "não hoje" funcionam sem perda', async ({ page }) => {
  await start(page);
  const first = await mission(page).getByRole('heading').first().textContent();
  await mission(page).getByRole('button', { name: 'Trocar' }).click();
  await expect(mission(page).getByRole('heading').first()).not.toHaveText(first!);

  await mission(page).getByRole('button', { name: 'Adaptar' }).click();
  await expect(mission(page)).toContainText('versão mínima');
  await mission(page).getByRole('button', { name: 'Ver versão completa' }).click();

  await mission(page).getByRole('button', { name: 'Descansar' }).click();
  await expect(page.getByRole('heading', { name: 'Descansar também é uma escolha.' })).toBeVisible();
  await page.getByRole('button', { name: 'Ver uma sugestão mesmo assim' }).click();

  await mission(page).getByRole('button', { name: 'Não hoje' }).click();
  await expect(page.getByText('Nada fica pendente e nada se perde.')).toBeVisible();
  await page.getByRole('button', { name: 'Mudei de ideia: ver uma sugestão' }).click();
  await expect(mission(page).getByRole('button', { name: 'Começar' })).toBeVisible();
});

test('começar missão adaptada, registrar prazer, vincular evidência e consultar o histórico', async ({ page }) => {
  await start(page);
  await mission(page).getByRole('button', { name: 'Adaptar' }).click();
  await mission(page).getByRole('button', { name: 'Começar' }).click();
  await expect(mission(page)).toContainText('Missão em andamento · versão mínima');
  await mission(page).getByRole('button', { name: 'Pronto, fiz' }).click();
  await mission(page).getByRole('button', { name: 'Acrescentar um comentário' }).click();
  await mission(page).getByLabel('Comentário livre (opcional)').fill('comentário sintético <b>sem html</b>');
  await mission(page).getByRole('button', { name: 'Gostei', exact: true }).click();
  await expect(page.getByText('Hoje você registrou uma preferência.')).toBeVisible();

  // vincular evidência a um item do mapa
  await page.getByRole('link', { name: 'Guardar como evidência no mapa' }).click();
  await page.getByRole('button', { name: '+ Paz' }).click();
  const ev = page.getByRole('region', { name: 'Registrar evidência' });
  await expect(ev.getByLabel('O que aconteceu')).toHaveValue(/Uma música só sua — gostei\./);
  await ev.getByRole('group', { name: 'Ligar a itens do mapa (opcional)' }).getByRole('button', { name: 'Paz' }).click();
  await ev.getByRole('group', { name: 'Virtude em ação (opcional)' }).getByRole('button', { name: 'Temperança' }).click();
  await ev.getByRole('button', { name: 'Salvar evidência' }).click();
  await expect(page.getByText('Evidência guardada.')).toBeVisible();
  await expect(page.getByText('1 evidência', { exact: true })).toBeVisible();

  // mudar de ideia fica no histórico e pode ser desfeito
  await page.getByRole('group', { name: 'Como está “Paz” para você' }).getByRole('button', { name: 'Quero manter' }).click();
  await page.getByText('Evidências, histórico e edição').click();
  await expect(page.getByText('de “explorando” para “quero manter”')).toBeVisible();
  await page.getByRole('button', { name: 'Desfazer' }).click();
  await expect(page.getByRole('group', { name: 'Como está “Paz” para você' }).getByRole('button', { name: 'Explorando' })).toHaveAttribute('aria-pressed', 'true');

  // histórico no diário, com o texto mostrado como texto (nunca como HTML)
  await page.getByRole('link', { name: 'Diário', exact: true }).click();
  const timeline = page.getByRole('region', { name: 'Linha do tempo' });
  await expect(timeline).toContainText('Uma música só sua');
  await expect(timeline).toContainText('comentário sintético <b>sem html</b>');
  await expect(timeline.locator('b')).toHaveCount(0);

  // persiste após recarregar
  await page.reload();
  await expect(page.getByRole('region', { name: 'Linha do tempo' })).toContainText('Gostei');
});

test('padrão só aparece com 3 registros em 2 datas e pode ser recusado', async ({ page }) => {
  await start(page);
  await page.evaluate(async () => {
    const open = indexedDB.open('ancora');
    const idb: IDBDatabase = await new Promise((res) => { open.onsuccess = () => res(open.result); });
    const tx = idb.transaction('experiences', 'readwrite');
    ['2026-01-01', '2026-01-01', '2026-01-03'].forEach((date, i) => tx.objectStore('experiences').add({ id: `sint-${i}`, activityId: 'a-colorir', date, pleasure: 'gostei', valueIds: [], createdAt: `${date}T12:00:00.000Z` }));
    await new Promise((res) => { tx.oncomplete = res; });
  });
  await page.goto('/#/identidade');
  await expect(page.getByText('Você marcou prazer em “Colorir” em 3 ocasiões. Quer explorar novamente?')).toBeVisible();
  await page.getByRole('button', { name: 'Agora não' }).click();
  await expect(page.getByText(/Você marcou prazer/)).toHaveCount(0);
  await expect(page.getByText(/sou artista|você é /i)).toHaveCount(0);
});

test('dia difícil: acesso direto, tela reduzida e volta sem cobrança', async ({ page }) => {
  await start(page);
  await page.getByRole('link', { name: 'Preciso de apoio' }).click();
  await expect(page.getByRole('link', { name: '192' })).toHaveAttribute('href', 'tel:192');
  await expect(page.getByRole('link', { name: '188' })).toHaveAttribute('href', 'tel:188');
  await expect(page.getByText('não é serviço de emergência')).toBeVisible();
  await page.getByRole('button', { name: 'Ativar o modo dia difícil' }).click();
  await page.getByRole('link', { name: 'Ir para a tela simplificada' }).click();
  await expect(page.getByRole('heading', { name: 'Hoje está difícil.' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Missão de hoje' })).toHaveCount(0);
  await expect(page.getByText('Check-in (opcional)')).toHaveCount(0);
  await page.getByRole('button', { name: 'Água' }).click();
  await expect(page.getByText('Beber um copo de água.')).toBeVisible();
  await expect(page.getByRole('link', { name: /STOP/ })).toBeVisible();
  await page.reload();
  await expect(page.getByText('Beber um copo de água.')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar à tela normal' }).click();
  await expect(mission(page)).toBeVisible();
});

test('check-in opcional: energia baixa leva a missão curta e oferece o modo dia difícil', async ({ page }) => {
  await start(page);
  await page.getByText('Check-in (opcional)').click();
  await page.getByRole('group', { name: 'Tempo disponível' }).getByRole('button', { name: '20 min' }).click();
  await page.getByRole('group', { name: 'Energia' }).getByRole('button', { name: 'Baixa' }).click();
  await expect(mission(page)).toContainText('versão leve');
  await expect(mission(page).locator('.eyebrow')).toContainText(/· [1-5] min/);
  await expect(page.getByRole('button', { name: 'Ativar o modo dia difícil' })).toBeVisible();
  await expect(page.getByText(/você (está|tem|é) (deprimida|em crise|doente|instável)/i)).toHaveCount(0);
});

test('ferramentas: sair sem salvar não grava nada; salvar grava', async ({ page }) => {
  await start(page);
  await page.getByRole('link', { name: 'Ferramentas', exact: true }).click();
  for (const name of ['STOP', 'FAST', 'Mente Sábia', 'Autovalidação', 'Verificar os fatos', 'Análise em cadeia (curta)']) {
    await expect(page.getByRole('link', { name, exact: true })).toBeVisible();
  }
  await page.getByRole('link', { name: 'STOP', exact: true }).click();
  await page.getByRole('button', { name: 'Próximo' }).click();
  await page.getByRole('button', { name: 'Próximo' }).click();
  await page.getByLabel('Se quiser, escreva (opcional)').fill('rascunho sintético');
  await page.getByRole('button', { name: 'Sair sem salvar' }).click();
  await expect(page.getByRole('heading', { name: 'Ferramentas' })).toBeVisible();
  await page.getByRole('link', { name: 'Diário', exact: true }).click();
  await expect(page.getByText('Ainda não há registros.')).toBeVisible();

  // análise em cadeia: pode ser fechada no primeiro passo
  await page.goto('/#/ferramentas/analise-cadeia');
  await expect(page.getByText('Passo 1 de 9')).toBeVisible();
  await page.getByRole('button', { name: 'Sair sem salvar' }).click();

  // plano para obstáculos vira um plano salvo
  await page.goto('/#/ferramentas/cope-ahead');
  await page.getByLabel('Se quiser, escreva (opcional)').fill('eu estiver cansada');
  await page.getByRole('button', { name: 'Próximo' }).click();
  await page.getByLabel('Se quiser, escreva (opcional)').fill('faço a versão de 2 minutos');
  await page.getByRole('button', { name: 'Próximo' }).click();
  await page.getByRole('button', { name: 'Salvar plano' }).click();
  await expect(page.getByText('Se eu estiver cansada, então faço a versão de 2 minutos.')).toBeVisible();

  await page.goto('/#/ferramentas/rapido');
  await expect(page.getByRole('heading', { name: 'STOP' })).toBeVisible();
  await page.getByRole('button', { name: 'Tentar outra ferramenta' }).click();
  await expect(page.getByRole('heading', { name: 'Autovalidação' })).toBeVisible();
});

test('descobrir: filtrar, experimentar, favoritar e arquivar', async ({ page }) => {
  await start(page);
  await page.getByRole('link', { name: 'Descobrir' }).click();
  await page.getByText('Filtros').click();
  await page.getByRole('group', { name: 'Tempo' }).getByRole('button', { name: 'até 2 min' }).click();
  await page.getByRole('group', { name: 'Interesse' }).getByRole('button', { name: 'natureza' }).click();
  await expect(page.getByRole('heading', { name: 'Olhar o céu' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(1);
  await page.getByRole('button', { name: 'Experimentar: Olhar o céu' }).click();
  await page.getByRole('button', { name: 'Neutro' }).click();
  await page.getByRole('button', { name: 'Salvar experiência' }).click();
  await expect(page.getByText('Você experimentou 1 vez.')).toBeVisible();
  await page.getByRole('button', { name: 'Favoritar: Olhar o céu' }).click();
  await page.getByRole('group', { name: 'Mostrar' }).getByRole('button', { name: 'Favoritos' }).click();
  await expect(page.getByRole('heading', { name: 'Olhar o céu' })).toBeVisible();
  await page.getByRole('button', { name: 'Arquivar: Olhar o céu' }).click();
  await expect(page.getByText('Nenhum favorito ainda.')).toBeVisible();
});

test('diário e revisão semanal', async ({ page }) => {
  await start(page);
  await page.getByRole('link', { name: 'Diário', exact: true }).click();
  await page.getByRole('button', { name: 'Nova entrada' }).click();
  await page.getByLabel('Escreva livremente').fill('entrada sintética');
  await page.getByLabel(/Marcadores/).fill('Teste, outro');
  await page.getByRole('button', { name: 'Salvar entrada' }).click();
  await expect(page.getByRole('region', { name: 'Linha do tempo' })).toContainText('entrada sintética');
  await page.getByRole('link', { name: 'Revisão semanal' }).click();
  await expect(page.getByText('Você escreveu 1 entrada no diário.')).toBeVisible();
  await page.getByRole('button', { name: 'Descansar mais' }).click();
  await page.getByRole('button', { name: 'Guardar revisão' }).click();
  await expect(page.getByText('Revisão desta semana guardada: Descansar mais.')).toBeVisible();
  await page.goto('/#/diario');
  await page.getByRole('button', { name: /Excluir diário/ }).click();
  await page.getByRole('button', { name: 'Excluir', exact: true }).click();
  await expect(page.getByText('entrada sintética')).toHaveCount(0);
});

test('exportar, apagar tudo e importar (texto e backup criptografado)', async ({ page }) => {
  await start(page);
  await page.goto('/#/identidade');
  await page.getByRole('button', { name: '+ Dignidade' }).click();
  await expect(page.getByRole('heading', { name: 'Dignidade' })).toBeVisible();
  await page.goto('/#/config');

  // JSON legível
  let dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'JSON completo' }).click();
  const plainPath = await (await dl).path();
  const plain = JSON.parse(readFileSync(plainPath, 'utf8'));
  expect(plain.format).toBe('ancora-export');
  expect(plain.schemaVersion).toBe(1);
  expect(plain.data.identityItems[0].label).toBe('Dignidade');
  await expect(page.getByText(/Qualquer pessoa com acesso a ele consegue ler/)).toBeVisible();

  // CSV e relatório
  dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'CSV (planilha)' }).click();
  expect(readFileSync(await (await dl).path(), 'utf8')).toContain('"Dignidade"');
  dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Relatório para ler' }).click();
  expect(readFileSync(await (await dl).path(), 'utf8')).toContain('Dignidade (explorando)');

  // backup criptografado: o conteúdo não aparece no arquivo
  await page.getByLabel(/Senha do backup/).fill('senha-sintetica-1');
  await page.getByLabel('Repita a senha').fill('senha-sintetica-1');
  dl = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Baixar backup criptografado' }).click();
  const encPath = await (await dl).path();
  const enc = readFileSync(encPath, 'utf8');
  expect(enc).not.toContain('Dignidade');
  expect(enc).not.toContain('senha-sintetica-1');
  expect(JSON.parse(enc).kdf.iterations).toBeGreaterThanOrEqual(600_000);

  // apagar tudo, com confirmação
  await page.getByRole('button', { name: 'Apagar todos os dados' }).click();
  await page.getByRole('button', { name: 'Cancelar' }).click();
  await page.getByRole('button', { name: 'Apagar todos os dados' }).click();
  await page.getByRole('button', { name: 'Apagar tudo' }).click();
  await expect(page.getByRole('button', { name: 'Pular e ver a missão de hoje' })).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter((k) => !k.startsWith('ancora-lembrete')))).toEqual([]);
  await page.getByRole('button', { name: 'Pular e ver a missão de hoje' }).click();
  await page.goto('/#/identidade');
  await expect(page.getByText('Seu mapa começa vazio, e tudo bem.')).toBeVisible();

  // importar backup criptografado: senha errada, depois certa, com prévia antes de gravar
  await page.goto('/#/config');
  await page.getByLabel('Arquivo para importar').setInputFiles(encPath);
  await page.getByLabel('Senha deste backup').fill('senha-errada-000');
  await page.getByRole('button', { name: 'Abrir backup' }).click();
  await expect(page.getByText('Senha incorreta ou arquivo alterado.')).toBeVisible();
  await page.getByLabel('Senha deste backup').fill('senha-sintetica-1');
  await page.getByRole('button', { name: 'Abrir backup' }).click();
  const preview = page.getByRole('region', { name: 'Prévia da importação' });
  await expect(preview).toContainText('Itens do mapa: 1 novos, 0 já existentes');
  await preview.getByRole('button', { name: /Confirmar importação/ }).click();
  await expect(page.getByText(/Importação concluída: \d+ registros novos\./)).toBeVisible();

  // importar de novo o JSON legível não duplica
  await page.getByLabel('Arquivo para importar').setInputFiles(plainPath);
  await expect(page.getByRole('region', { name: 'Prévia da importação' })).toContainText('Itens do mapa: 0 novos, 1 já existentes');
  await page.getByRole('button', { name: /Confirmar importação/ }).click();
  await expect(page.getByText('Nada novo para importar: tudo já estava neste aparelho.')).toBeVisible();
  await page.goto('/#/identidade');
  await expect(page.getByRole('heading', { name: 'Dignidade' })).toHaveCount(1);

  // arquivo inválido é recusado com mensagem
  await page.goto('/#/config');
  await page.getByLabel('Arquivo para importar').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"format":"outro"}') });
  await expect(page.getByText(/não tem o formato esperado/)).toBeVisible();
});

test('configurações: nome, tamanho do texto e missão oculta', async ({ page }) => {
  await start(page);
  await mission(page).getByText('Mais opções').click();
  await mission(page).getByRole('button', { name: 'Não sugerir esta missão de novo' }).click();
  await expect(mission(page).getByRole('heading', { name: 'Uma música só sua' })).toHaveCount(0);
  await page.getByRole('link', { name: 'Configurações' }).click();
  await expect(page.getByText('Uma música só sua')).toBeVisible();
  await page.getByRole('button', { name: 'Voltar a sugerir' }).click();
  await page.getByRole('group', { name: 'Tamanho do texto' }).getByRole('button', { name: 'Maior' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-font-scale', 'maior');
  await page.getByLabel('Nome do aplicativo').fill('Meu canto');
  await page.getByRole('button', { name: 'Salvar nome' }).click();
  await expect(page.locator('.brand')).toHaveText('Meu canto');
  await expect(page).toHaveTitle('Meu canto');
  await page.getByRole('link', { name: 'Sobre e fontes' }).click();
  await expect(page.getByText(/não é um módulo original de Linehan/i)).toBeVisible();
  await expect(page.getByText(/Bonavitacola, L\.; Buerger, W\. \(2022\)/)).toBeVisible();
});

test('layout: sem rolagem horizontal e alvos de toque de 44px', async ({ page }) => {
  await start(page);
  for (const path of ['/', '/#/descobrir', '/#/identidade', '/#/ferramentas', '/#/diario', '/#/config', '/#/apoio']) {
    await page.goto(path);
    await page.waitForTimeout(150);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `rolagem horizontal em ${path}`).toBeLessThanOrEqual(0);
    const small = await page.evaluate(() => [...document.querySelectorAll('button, a.btn, a.tab, a.tile, .chip, summary, a.support-link, a.icon-link')]
      .filter((el) => (el as HTMLElement).offsetParent !== null)
      .map((el) => ({ t: (el.textContent ?? '').trim().slice(0, 30), h: Math.round(el.getBoundingClientRect().height), w: Math.round(el.getBoundingClientRect().width) }))
      .filter((r) => r.h < 44 || r.w < 44));
    expect(small, `alvos pequenos em ${path}`).toEqual([]);
  }
});
