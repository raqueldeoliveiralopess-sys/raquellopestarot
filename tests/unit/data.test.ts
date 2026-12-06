import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, it } from 'vitest';
import { AncoraDb } from '../../src/db/db';
import {
  addEvidence, addExperience, addIdentityItem, addMissionInstance, changeIdentityItem, deleteEverything,
  deleteExperience, deleteIdentityItem, deleteMissionInstance, getSettings, revertIdentityChange, updateSettings,
} from '../../src/db/repo';
import { exportAll, importMerge, parseExport, previewImport } from '../../src/db/transfer';
import { SCHEMA_VERSION, checkInSchema, exportSchema, settingsSchema } from '../../src/domain/schemas';
import { decryptBackup, encryptBackup, isBackupEnvelope } from '../../src/lib/backup';
import { toCsv, toReport } from '../../src/lib/exportFormats';

// Todos os dados abaixo são sintéticos.
let db: AncoraDb;
let seq = 0;
beforeEach(() => { db = new AncoraDb(`teste-${seq++}`); });

async function seed(d: AncoraDb) {
  await updateSettings({ onboarded: true, firstUseDate: '2026-03-01' }, d);
  const valor = await addIdentityItem('valor', 'Valor de teste', 'explorando', d);
  const interesse = await addIdentityItem('interesse', 'Interesse de teste', 'explorando', d);
  const inst = await addMissionInstance({ localDate: '2026-03-01', templateId: 'l-musica-2min', status: 'concluida' }, d);
  const exp = await addExperience({ date: '2026-03-01', missionId: inst.id, pleasure: 'gostei', valueIds: [valor.id, interesse.id], note: 'nota sintética' }, d);
  const ev = await addEvidence({ date: '2026-03-01', text: 'evidência sintética', itemIds: [valor.id, interesse.id], experienceId: exp.id }, d);
  return { valor, interesse, inst, exp, ev };
}

describe('schema', () => {
  it('aceita check-in mínimo e rejeita valores fora do domínio', () => {
    expect(checkInSchema.safeParse({ id: 'a', date: '2026-03-01', createdAt: '2026-03-01T10:00:00.000Z' }).success).toBe(true);
    expect(checkInSchema.safeParse({ id: 'a', date: '2026-03-01', energy: 'altíssima', createdAt: '2026-03-01T10:00:00.000Z' }).success).toBe(false);
    expect(checkInSchema.safeParse({ id: 'a', date: '01/03/2026', createdAt: '2026-03-01T10:00:00.000Z' }).success).toBe(false);
    expect(checkInSchema.safeParse({ id: 'a', date: '2026-03-01', sleepHours: 30, createdAt: '2026-03-01T10:00:00.000Z' }).success).toBe(false);
  });
  it('preferências padrão são válidas e não contêm nome, idade ou diagnóstico', async () => {
    const s = await getSettings(db);
    expect(settingsSchema.safeParse(s).success).toBe(true);
    expect(Object.keys(s).some((k) => /nome|name$|idade|age|diagn/i.test(k) && k !== 'appName')).toBe(false);
  });
});

describe('exportação e importação', () => {
  it('exporta tudo com versão e data, em formato válido', async () => {
    await seed(db);
    const file = await exportAll(db);
    expect(file.schemaVersion).toBe(SCHEMA_VERSION);
    expect(Date.parse(file.exportedAt)).not.toBeNaN();
    expect(exportSchema.safeParse(file).success).toBe(true);
    expect(file.data.experiences).toHaveLength(1);
    expect(file.data.identityChanges).toHaveLength(2);
  });

  it('ida e volta para um aparelho vazio preserva os dados', async () => {
    await seed(db);
    const text = JSON.stringify(await exportAll(db));
    const other = new AncoraDb(`teste-${seq++}`);
    const parsed = parseExport(text);
    if (!parsed.ok) throw new Error(parsed.error);
    const preview = await previewImport(parsed.file, other);
    expect(preview.totalNovos).toBe(8);
    expect(await other.experiences.count()).toBe(0); // a prévia não grava nada
    await importMerge(parsed.file, other);
    expect((await exportAll(other)).data).toEqual((await exportAll(db)).data);
  });

  it('merge não duplica por id e não sobrescreve o que já existe', async () => {
    const { valor } = await seed(db);
    const parsed = parseExport(JSON.stringify(await exportAll(db)));
    if (!parsed.ok) throw new Error(parsed.error);
    await changeIdentityItem(valor.id, { label: 'Editado depois' }, db);
    const before = await db.experiences.count();
    expect((await previewImport(parsed.file, db)).totalNovos).toBe(0);
    expect(await importMerge(parsed.file, db)).toBe(0);
    expect(await db.experiences.count()).toBe(before);
    expect((await db.identityItems.get(valor.id))?.label).toBe('Editado depois');
  });

  it('rejeita arquivo inválido, de outro formato ou de versão mais nova, sem gravar', async () => {
    expect(parseExport('não é json').ok).toBe(false);
    expect(parseExport('{"format":"outro"}').ok).toBe(false);
    expect(parseExport('null').ok).toBe(false);
    const file = await exportAll(db);
    expect(parseExport(JSON.stringify({ ...file, schemaVersion: SCHEMA_VERSION + 1 }))).toMatchObject({ ok: false, error: expect.stringContaining('mais nova') });
    const bad = { ...file, data: { ...file.data, experiences: [{ id: 'x', date: '2026-99-99', valueIds: [], createdAt: 'ontem' }] } };
    expect(parseExport(JSON.stringify(bad)).ok).toBe(false);
    const extra = { ...file, data: { ...file.data, diaryEntries: [{ id: 'd', date: '2026-03-01', text: '<img src=x onerror=alert(1)>', tags: [], createdAt: '2026-03-01T10:00:00.000Z' }] } };
    expect(parseExport(JSON.stringify(extra)).ok).toBe(true); // texto é só texto: nunca é renderizado como HTML
  });

  it('importação é atômica: se um registro falha, nada entra', async () => {
    await seed(db);
    const file = await exportAll(db);
    const other = new AncoraDb(`teste-${seq++}`);
    const dup = file.data.diaryEntries.concat([
      { id: 'mesmo', date: '2026-03-01', text: 'a', tags: [], createdAt: '2026-03-01T10:00:00.000Z' },
      { id: 'mesmo', date: '2026-03-01', text: 'b', tags: [], createdAt: '2026-03-01T10:00:00.000Z' },
    ]);
    await expect(importMerge({ ...file, data: { ...file.data, diaryEntries: dup } }, other)).rejects.toThrow();
    expect(await other.experiences.count()).toBe(0);
    expect(await other.identityItems.count()).toBe(0);
  });

  it('CSV neutraliza fórmulas e o relatório não traz pontuações', async () => {
    await seed(db);
    await db.diaryEntries.add({ id: 'd1', date: '2026-03-02', text: '=SOMA(A1) "aspas"', tags: [], createdAt: '2026-03-02T10:00:00.000Z' });
    const data = (await exportAll(db)).data;
    const csv = toCsv(data);
    expect(csv).toContain(`"'=SOMA(A1) ""aspas"""`);
    expect(csv).toContain('Uma música só sua');
    const report = toReport(data, 'Âncora', '2026-03-03');
    expect(report).toContain('Valor de teste (explorando)');
    expect(report).not.toMatch(/score|pontuação:|nota:|%/i);
    expect(report).not.toContain('SOMA'); // diário livre fica fora do relatório
  });
});

describe('backup criptografado', () => {
  it('ida e volta com a senha certa; senha errada ou arquivo alterado falham', async () => {
    const env = await encryptBackup('{"segredo":"sintético"}', 'senha-de-teste', 100_000);
    expect(isBackupEnvelope(env)).toBe(true);
    expect(env.data).not.toContain('sintético');
    expect(JSON.stringify(env)).not.toContain('senha-de-teste');
    expect(await decryptBackup(env, 'senha-de-teste')).toBe('{"segredo":"sintético"}');
    await expect(decryptBackup(env, 'senha-errada!')).rejects.toThrow('Senha incorreta');
    const tampered = { ...env, data: (env.data[0] === 'A' ? 'B' : 'A') + env.data.slice(1) };
    await expect(decryptBackup(tampered, 'senha-de-teste')).rejects.toThrow();
  });
  it('salt e IV são novos a cada exportação', async () => {
    const a = await encryptBackup('x', 'senha-de-teste', 100_000);
    const b = await encryptBackup('x', 'senha-de-teste', 100_000);
    expect(a.kdf.salt).not.toBe(b.kdf.salt);
    expect(a.cipher.iv).not.toBe(b.cipher.iv);
    expect(a.data).not.toBe(b.data);
  });
  it('recusa senha curta e parâmetros fracos ou desconhecidos', async () => {
    await expect(encryptBackup('x', 'curta')).rejects.toThrow();
    const env = await encryptBackup('x', 'senha-de-teste', 100_000);
    await expect(decryptBackup({ ...env, kdf: { ...env.kdf, iterations: 10 } }, 'senha-de-teste')).rejects.toThrow('inválidos');
    await expect(decryptBackup({ ...env, v: 99 }, 'senha-de-teste')).rejects.toThrow('não suportado');
    expect(isBackupEnvelope({ format: 'ancora-export' })).toBe(false);
  });
});

describe('exclusão', () => {
  it('excluir item do mapa remove o histórico dele e desvincula evidências e experiências', async () => {
    const { valor, interesse, exp, ev } = await seed(db);
    await deleteIdentityItem(valor.id, db);
    expect(await db.identityItems.get(valor.id)).toBeUndefined();
    expect(await db.identityChanges.where('itemId').equals(valor.id).count()).toBe(0);
    expect(await db.identityChanges.where('itemId').equals(interesse.id).count()).toBe(1);
    expect((await db.evidence.get(ev.id))?.itemIds).toEqual([interesse.id]);
    expect((await db.experiences.get(exp.id))?.valueIds).toEqual([interesse.id]);
  });
  it('excluir experiência mantém a evidência, sem vínculo pendurado', async () => {
    const { exp, ev } = await seed(db);
    await deleteExperience(exp.id, db);
    expect(await db.experiences.count()).toBe(0);
    const kept = await db.evidence.get(ev.id);
    expect(kept?.text).toBe('evidência sintética');
    expect(kept?.experienceId).toBeUndefined();
  });
  it('excluir missão mantém a experiência, sem vínculo pendurado', async () => {
    const { inst, exp } = await seed(db);
    await deleteMissionInstance(inst.id, db);
    expect(await db.missionInstances.count()).toBe(0);
    expect((await db.experiences.get(exp.id))?.missionId).toBeUndefined();
  });
  it('exclusão total esvazia todas as tabelas', async () => {
    await seed(db);
    await deleteEverything(db);
    for (const t of db.tables) expect(await t.count()).toBe(0);
    expect((await getSettings(db)).onboarded).toBe(false);
  });
});

describe('histórico reversível do mapa', () => {
  it('mudar de ideia fica registrado e pode ser desfeito sem perder nada', async () => {
    const item = await addIdentityItem('interesse', 'Desenho', 'explorando', db);
    await changeIdentityItem(item.id, { status: 'quero-manter' }, db);
    await changeIdentityItem(item.id, { status: 'nao-faz-sentido-agora' }, db);
    const changes = await db.identityChanges.where('itemId').equals(item.id).sortBy('at');
    expect(changes.map((c) => c.to)).toEqual(['Desenho', 'quero-manter', 'nao-faz-sentido-agora']);
    await revertIdentityChange(changes[2]!.id, db);
    expect((await db.identityItems.get(item.id))?.status).toBe('quero-manter');
    expect(await db.identityChanges.where('itemId').equals(item.id).count()).toBe(4);
    await revertIdentityChange(changes[2]!.id, db); // desfazer duas vezes não faz nada
    expect(await db.identityChanges.where('itemId').equals(item.id).count()).toBe(4);
  });
});
