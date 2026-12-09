import { SCHEMA_VERSION, exportSchema, type ExportData, type ExportFile } from '../domain/schemas';
import { nowIso } from '../lib/dates';
import { TABLES, db as defaultDb, type AncoraDb, type TableName } from './db';

// Exportação integral, validação e importação com prévia + merge por id.

export async function exportAll(db: AncoraDb = defaultDb): Promise<ExportFile> {
  const data = {} as Record<TableName, unknown[]>;
  await db.transaction('r', db.tables, async () => {
    for (const t of TABLES) data[t] = await db.table(t).toArray();
  });
  return { format: 'ancora-export', schemaVersion: SCHEMA_VERSION, exportedAt: nowIso(), data: data as ExportData };
}

/**
 * Ponto único para migrar arquivos de versões antigas.
 * v1 → v2: surgiram as tabelas `skillUses` e `routineBlocks`; um arquivo antigo passa a tê-las vazias.
 * v2 → v3: surgiu `therapyNotes`; o campo `virtues` das evidências deixou de existir e é descartado.
 */
export function migrateExport(raw: unknown): unknown {
  if (!raw || typeof raw !== 'object') return raw;
  const file = raw as { schemaVersion?: unknown; data?: unknown };
  if (!file.data || typeof file.data !== 'object') return raw;
  let version = file.schemaVersion;
  let data = file.data as Record<string, unknown>;
  if (version === 1) { data = { skillUses: [], routineBlocks: [], ...data }; version = 2; }
  if (version === 2) {
    const evidence = Array.isArray(data.evidence)
      ? data.evidence.map((e) => { if (!e || typeof e !== 'object') return e; const rest = { ...(e as Record<string, unknown>) }; delete rest.virtues; return rest; })
      : data.evidence;
    data = { therapyNotes: [], ...data, evidence }; version = 3;
  }
  return { ...file, schemaVersion: version, data };
}

export type ParseResult = { ok: true; file: ExportFile } | { ok: false; error: string };

export function parseExport(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'O arquivo não é um JSON válido.' };
  }
  const v = (raw as { schemaVersion?: unknown } | null)?.schemaVersion;
  if (typeof v === 'number' && v > SCHEMA_VERSION) {
    return { ok: false, error: 'Este arquivo foi criado por uma versão mais nova do aplicativo.' };
  }
  const parsed = exportSchema.safeParse(migrateExport(raw));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, error: `O arquivo não tem o formato esperado (${issue?.path.join('.') || 'raiz'}: ${issue?.message ?? 'inválido'}).` };
  }
  return { ok: true, file: parsed.data };
}

const keyOf = (table: TableName, row: Record<string, unknown>) => String(table === 'activityStates' ? row.activityId : row.id);

export interface ImportPreview {
  exportedAt: string;
  rows: { table: TableName; total: number; novos: number; existentes: number }[];
  totalNovos: number;
}

export const TABLE_LABEL: Record<TableName, string> = {
  settings: 'Preferências',
  checkIns: 'Check-ins',
  missionInstances: 'Missões',
  experiences: 'Experiências',
  identityItems: 'Itens do mapa',
  identityChanges: 'Histórico do mapa',
  evidence: 'Evidências',
  skillSessions: 'Usos de ferramentas',
  diaryEntries: 'Entradas do diário',
  copingPlans: 'Planos para obstáculos',
  weeklyReviews: 'Revisões semanais',
  activityStates: 'Marcações do catálogo',
  skillUses: 'Habilidades marcadas no cartão',
  routineBlocks: 'Blocos da rotina',
  therapyNotes: 'Anotações para a terapia',
};

export async function previewImport(file: ExportFile, db: AncoraDb = defaultDb): Promise<ImportPreview> {
  const rows: ImportPreview['rows'] = [];
  for (const t of TABLES) {
    const incoming = file.data[t] as Record<string, unknown>[];
    const existing = new Set((await db.table(t).toCollection().primaryKeys()).map(String));
    const novos = incoming.filter((r) => !existing.has(keyOf(t, r))).length;
    rows.push({ table: t, total: incoming.length, novos, existentes: incoming.length - novos });
  }
  return { exportedAt: file.exportedAt, rows, totalNovos: rows.reduce((n, r) => n + r.novos, 0) };
}

/**
 * Merge sem duplicar por id, numa transação atômica: registros novos entram; registros cujo id
 * já existe neste aparelho são preservados como estão (escolha conservadora: importar nunca sobrescreve).
 * As preferências só são importadas se este aparelho ainda não tiver nenhuma.
 */
export async function importMerge(file: ExportFile, db: AncoraDb = defaultDb): Promise<number> {
  let added = 0;
  await db.transaction('rw', db.tables, async () => {
    for (const t of TABLES) {
      const table = db.table(t);
      const existing = new Set((await table.toCollection().primaryKeys()).map(String));
      const fresh = (file.data[t] as Record<string, unknown>[]).filter((r) => !existing.has(keyOf(t, r)));
      if (fresh.length > 0) await table.bulkAdd(fresh);
      added += fresh.length;
    }
  });
  return added;
}
