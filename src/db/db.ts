import Dexie, { type Table } from 'dexie';
import type {
  ActivityState, CheckIn, CopingPlan, DiaryEntry, Evidence, Experience, IdentityChange, IdentityItem,
  MissionInstance, RoutineBlock, Settings, SkillSession, SkillUse, TherapyNote, WeeklyReview,
} from '../domain/schemas';

// IndexedDB local via Dexie. ATENÇÃO: o IndexedDB NÃO é criptografado; a proteção em repouso
// depende do bloqueio do aparelho. Só o backup exportado com senha é criptografado.
//
// Migrações: cada mudança de estrutura ganha um novo `this.version(n)` com `.upgrade()`.
// Nunca editar uma versão já publicada. Ao subir a versão, atualizar SCHEMA_VERSION em domain/schemas.ts
// e adicionar o passo correspondente em `migrateExport` (db/transfer.ts).

export class AncoraDb extends Dexie {
  settings!: Table<Settings, string>;
  checkIns!: Table<CheckIn, string>;
  missionInstances!: Table<MissionInstance, string>;
  experiences!: Table<Experience, string>;
  identityItems!: Table<IdentityItem, string>;
  identityChanges!: Table<IdentityChange, string>;
  evidence!: Table<Evidence, string>;
  skillSessions!: Table<SkillSession, string>;
  diaryEntries!: Table<DiaryEntry, string>;
  copingPlans!: Table<CopingPlan, string>;
  weeklyReviews!: Table<WeeklyReview, string>;
  activityStates!: Table<ActivityState, string>;
  skillUses!: Table<SkillUse, string>;
  routineBlocks!: Table<RoutineBlock, string>;
  therapyNotes!: Table<TherapyNote, string>;

  constructor(name = 'ancora') {
    super(name);
    this.version(1).stores({
      settings: 'id',
      checkIns: 'id, date',
      missionInstances: 'id, localDate, templateId, status',
      experiences: 'id, date, activityId, missionId, *valueIds',
      identityItems: 'id, type, status',
      identityChanges: 'id, itemId, at',
      evidence: 'id, date, experienceId, *itemIds',
      skillSessions: 'id, skillId, date',
      diaryEntries: 'id, date, *tags',
      copingPlans: 'id',
      weeklyReviews: 'id, periodStart',
      activityStates: 'activityId',
    });
    // v2: cartão de habilidades do dia e blocos de rotina. Só tabelas novas; nenhum registro antigo muda.
    this.version(2).stores({
      skillUses: 'id, date, skillId',
      routineBlocks: 'id, start, source',
    }).upgrade(() => undefined);
    // v3: anotações para a terapia; as virtudes saíram do aplicativo e o campo some das evidências antigas.
    this.version(3).stores({
      therapyNotes: 'id, kind',
    }).upgrade((tx) => tx.table('evidence').toCollection().modify((e: Record<string, unknown>) => { delete e.virtues; }));
  }
}

export const TABLES = [
  'settings', 'checkIns', 'missionInstances', 'experiences', 'identityItems', 'identityChanges',
  'evidence', 'skillSessions', 'diaryEntries', 'copingPlans', 'weeklyReviews', 'activityStates',
  'skillUses', 'routineBlocks', 'therapyNotes',
] as const;
export type TableName = (typeof TABLES)[number];

export const db = new AncoraDb();
