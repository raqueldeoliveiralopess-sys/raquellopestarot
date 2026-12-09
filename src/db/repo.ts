import {
  DEFAULT_SETTINGS, type Evidence, type Experience, type IdentityItem, type ItemStatus, type ItemType,
  type MissionInstance, type RoutineBlock, type Settings, type TherapyNote,
} from '../domain/schemas';
import { nowIso, orderedNowIso, toLocalDate } from '../lib/dates';
import { newId } from '../lib/ids';
import { db as defaultDb, type AncoraDb } from './db';

// Operações de escrita. Cada função aceita o banco como parâmetro para ser testável.

export async function getSettings(db: AncoraDb = defaultDb): Promise<Settings> {
  return (await db.settings.get('app')) ?? DEFAULT_SETTINGS;
}

export async function updateSettings(patch: Partial<Settings>, db: AncoraDb = defaultDb): Promise<Settings> {
  return db.transaction('rw', db.settings, async () => {
    const next = { ...(await getSettings(db)), ...patch, id: 'app' as const };
    await db.settings.put(next);
    return next;
  });
}

// ── Identidade ──────────────────────────────────────────────────────────────

export async function addIdentityItem(type: ItemType, label: string, status: ItemStatus = 'explorando', db: AncoraDb = defaultDb): Promise<IdentityItem> {
  const at = orderedNowIso();
  const item: IdentityItem = { id: newId(), type, label: label.trim(), status, createdAt: at, updatedAt: at };
  await db.transaction('rw', db.identityItems, db.identityChanges, async () => {
    await db.identityItems.add(item);
    await db.identityChanges.add({ id: newId(), itemId: item.id, at, field: 'criado', to: item.label });
  });
  return item;
}

export async function changeIdentityItem(id: string, patch: { status?: ItemStatus; label?: string }, db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.identityItems, db.identityChanges, async () => {
    const item = await db.identityItems.get(id);
    if (!item) return;
    const at = orderedNowIso();
    if (patch.status && patch.status !== item.status) {
      await db.identityChanges.add({ id: newId(), itemId: id, at, field: 'status', from: item.status, to: patch.status });
    }
    const label = patch.label?.trim();
    if (label && label !== item.label) {
      await db.identityChanges.add({ id: newId(), itemId: id, at, field: 'label', from: item.label, to: label });
    }
    await db.identityItems.put({ ...item, status: patch.status ?? item.status, label: label || item.label, updatedAt: at });
  });
}

/** Desfaz uma alteração do histórico, restaurando o valor anterior. O próprio desfazer fica registrado. */
export async function revertIdentityChange(changeId: string, db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.identityItems, db.identityChanges, async () => {
    const change = await db.identityChanges.get(changeId);
    if (!change || change.field === 'criado' || change.from === undefined || change.reverted) return;
    const item = await db.identityItems.get(change.itemId);
    if (!item) return;
    const at = orderedNowIso();
    const current = change.field === 'status' ? item.status : item.label;
    await db.identityChanges.update(changeId, { reverted: true });
    await db.identityChanges.add({ id: newId(), itemId: item.id, at, field: change.field, from: current, to: change.from });
    await db.identityItems.put({
      ...item,
      ...(change.field === 'status' ? { status: change.from as ItemStatus } : { label: change.from }),
      updatedAt: at,
    });
  });
}

/** Exclui o item e, em cascata, seu histórico; evidências e experiências são mantidas, apenas desvinculadas. */
export async function deleteIdentityItem(id: string, db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.identityItems, db.identityChanges, db.evidence, db.experiences, async () => {
    await db.identityItems.delete(id);
    await db.identityChanges.where('itemId').equals(id).delete();
    await db.evidence.where('itemIds').equals(id).modify((e) => { e.itemIds = e.itemIds.filter((x) => x !== id); });
    await db.experiences.where('valueIds').equals(id).modify((e) => { e.valueIds = e.valueIds.filter((x) => x !== id); });
  });
}

// ── Experiências e evidências ───────────────────────────────────────────────

export async function addExperience(data: Omit<Experience, 'id' | 'createdAt' | 'date' | 'valueIds'> & { date?: string; valueIds?: string[] }, db: AncoraDb = defaultDb): Promise<Experience> {
  const exp: Experience = { ...data, id: newId(), date: data.date ?? toLocalDate(), valueIds: data.valueIds ?? [], createdAt: nowIso() };
  await db.experiences.add(exp);
  return exp;
}

/** Exclui a experiência; evidências criadas a partir dela são mantidas e desvinculadas. */
export async function deleteExperience(id: string, db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.experiences, db.evidence, async () => {
    await db.experiences.delete(id);
    await db.evidence.where('experienceId').equals(id).modify((e) => { delete e.experienceId; });
  });
}

export async function addEvidence(data: Omit<Evidence, 'id' | 'createdAt' | 'date'> & { date?: string }, db: AncoraDb = defaultDb): Promise<Evidence> {
  const ev: Evidence = { ...data, id: newId(), date: data.date ?? toLocalDate(), createdAt: nowIso() };
  await db.evidence.add(ev);
  return ev;
}

// ── Missões ─────────────────────────────────────────────────────────────────

export async function addMissionInstance(data: Omit<MissionInstance, 'id' | 'createdAt'>, db: AncoraDb = defaultDb): Promise<MissionInstance> {
  const inst: MissionInstance = { ...data, id: newId(), createdAt: nowIso() };
  await db.missionInstances.add(inst);
  return inst;
}

/** Exclui a instância de missão; experiências ligadas a ela são mantidas e desvinculadas. */
export async function deleteMissionInstance(id: string, db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.missionInstances, db.experiences, async () => {
    await db.missionInstances.delete(id);
    await db.experiences.where('missionId').equals(id).modify((e) => { delete e.missionId; });
  });
}

// ── Dia difícil ─────────────────────────────────────────────────────────────

export async function setHardDay(on: boolean, db: AncoraDb = defaultDb): Promise<void> {
  const today = toLocalDate();
  const s = await getSettings(db);
  if (on) {
    const hardDays = s.hardDays.includes(today) ? s.hardDays : [...s.hardDays, today].slice(-400);
    await updateSettings({ hardDayDate: today, hardDays }, db);
  } else {
    await updateSettings({ hardDayDate: undefined, hardDayAction: undefined }, db);
  }
}

/** Apaga TODOS os dados locais (todas as tabelas), numa única transação. */
export async function deleteEverything(db: AncoraDb = defaultDb): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()));
  });
}

// ───────── Cartão de habilidades do dia ─────────

/** Marca ou desmarca uma habilidade no cartão de um dia. O id fixo impede duplicatas. */
export async function toggleSkillUse(date: string, skillId: string, db: AncoraDb = defaultDb): Promise<void> {
  const id = `${date}:${skillId}`;
  await db.transaction('rw', db.skillUses, async () => {
    if (await db.skillUses.get(id)) await db.skillUses.delete(id);
    else await db.skillUses.add({ id, date, skillId, createdAt: nowIso() });
  });
}

// ───────── Rotina ─────────

export async function addRoutineBlock(block: Pick<RoutineBlock, 'start' | 'end' | 'title' | 'kind' | 'days'>, db: AncoraDb = defaultDb): Promise<void> {
  await db.routineBlocks.add({ ...block, id: newId(), source: 'manual', createdAt: nowIso() });
}

/** Troca os blocos vindos do planner pelos recebidos agora. Os digitados à mão ficam como estão. */
export async function replacePlannerBlocks(blocks: Omit<RoutineBlock, 'createdAt'>[], db: AncoraDb = defaultDb): Promise<number> {
  const createdAt = nowIso();
  await db.transaction('rw', db.routineBlocks, async () => {
    await db.routineBlocks.where('source').equals('planner').delete();
    await db.routineBlocks.bulkPut(blocks.map((b) => ({ ...b, createdAt })));
  });
  return blocks.length;
}

// ───────── Terapia ─────────

export async function addTherapyNote(kind: TherapyNote['kind'], text: string, db: AncoraDb = defaultDb): Promise<void> {
  const clean = text.trim().slice(0, 2000);
  if (clean) await db.therapyNotes.add({ id: newId(), kind, text: clean, createdAt: orderedNowIso() });
}

export async function toggleTherapyNote(id: string, db: AncoraDb = defaultDb): Promise<void> {
  await db.therapyNotes.where('id').equals(id).modify((n) => { n.done = !n.done; });
}
