import { z } from 'zod';
import { isLocalDate } from '../lib/dates';

export const SCHEMA_VERSION = 3;

const id = z.string().min(1).max(80);
const localDate = z.string().refine(isLocalDate, 'Data local inválida (esperado YYYY-MM-DD)');
const timestamp = z.string().refine((s) => !Number.isNaN(Date.parse(s)), 'Timestamp ISO inválido');
const shortText = z.string().max(200);
const longText = z.string().max(20_000);

export const level = z.enum(['baixa', 'media', 'alta']);
export const liveLetter = z.enum(['L', 'I', 'V', 'E']);
export const pleasure = z.enum(['gostei', 'neutro', 'nao-gostei', 'nao-percebi']);
export const itemType = z.enum(['valor', 'interesse', 'necessidade', 'limite']);
export const itemStatus = z.enum(['explorando', 'quero-manter', 'nao-faz-sentido-agora']);
export const missionStatus = z.enum(['sugerida', 'iniciada', 'concluida', 'trocada', 'descanso', 'nao-hoje']);
export const missionVariant = z.enum(['completa', 'minima', 'descanso']);
export const basicAction = z.enum(['agua', 'alimento', 'descanso', 'higiene', 'apoio', 'musica']);

export const settingsSchema = z.object({
  id: z.literal('app'),
  appName: z.string().min(1).max(40),
  onboarded: z.boolean(),
  firstUseDate: localDate.optional(),
  availableMinutes: z.union([z.literal(2), z.literal(5), z.literal(10), z.literal(20)]),
  interests: z.array(shortText).max(40),
  excludedMissionIds: z.array(id).max(500),
  excludedTags: z.array(shortText).max(60),
  dismissedPatterns: z.array(shortText).max(500),
  hardDayDate: localDate.optional(),
  hardDayAction: basicAction.optional(),
  hardDays: z.array(localDate).max(400),
  fontScale: z.enum(['padrao', 'grande', 'maior']),
  fontFamily: z.enum(['sans', 'serif']),
  reduceMotion: z.boolean(),
  highContrast: z.boolean(),
  reminderMorning: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  reminderEvening: z.string().regex(/^\d{2}:\d{2}$/).optional(),
  lastBackupAt: timestamp.optional(),
  /** Data em que a semana 1 da trilha de habilidades começa. Sem valor, vale a data do primeiro uso. */
  trailStart: localDate.optional(),
  /** Endereço do planner pessoal, informado pela usuária. Só é usado como link; o app nunca o acessa sozinho. */
  plannerUrl: z.string().max(300).regex(/^https:\/\/[^\s<>"']+$/).optional(),
  /** Nome de quem acompanha a usuária na terapia, digitado por ela. Fica só neste aparelho. */
  therapistName: z.string().max(80).optional(),
  /** Dia da semana da sessão (0 = domingo). */
  sessionWeekday: z.number().int().min(0).max(6).optional(),
  /** Habilidades em treino indicadas na terapia. Com alguma aqui, elas substituem a trilha na habilidade do dia. */
  focusSkillIds: z.array(id).max(12).optional(),
});

export const checkInSchema = z.object({
  id,
  date: localDate,
  energy: level.optional(),
  emotionIntensity: level.optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  sleepQuality: z.enum(['ruim', 'regular', 'boa']).optional(),
  availableMinutes: z.union([z.literal(2), z.literal(5), z.literal(10), z.literal(20)]).optional(),
  createdAt: timestamp,
});

export const missionInstanceSchema = z.object({
  id,
  localDate,
  templateId: id,
  status: missionStatus,
  variant: missionVariant.optional(),
  slot: z.enum(['principal', 'secundaria']).optional(),
  startedAt: timestamp.optional(),
  finishedAt: timestamp.optional(),
  createdAt: timestamp,
});

export const experienceSchema = z.object({
  id,
  activityId: id.optional(),
  date: localDate,
  title: shortText.optional(),
  before: shortText.optional(),
  pleasure: pleasure.optional(),
  meaning: z.enum(['sim', 'um-pouco', 'nao']).optional(),
  note: longText.optional(),
  valueIds: z.array(id).max(50),
  missionId: id.optional(),
  interest: shortText.optional(),
  createdAt: timestamp,
});

export const identityItemSchema = z.object({
  id,
  type: itemType,
  label: z.string().min(1).max(120),
  status: itemStatus,
  createdAt: timestamp,
  updatedAt: timestamp,
});

export const identityChangeSchema = z.object({
  id,
  itemId: id,
  at: timestamp,
  field: z.enum(['status', 'label', 'criado']),
  from: z.string().max(120).optional(),
  to: z.string().max(120),
  reverted: z.boolean().optional(),
});

export const evidenceSchema = z.object({
  id,
  itemIds: z.array(id).max(50),
  text: z.string().min(1).max(2000),
  date: localDate,
  experienceId: id.optional(),
  createdAt: timestamp,
});

export const skillSessionSchema = z.object({
  id,
  skillId: id,
  date: localDate,
  fields: z.record(z.string().max(60), longText).optional(),
  createdAt: timestamp,
});

export const diaryEntrySchema = z.object({
  id,
  date: localDate,
  text: z.string().min(1).max(20_000),
  tags: z.array(shortText).max(20),
  createdAt: timestamp,
});

export const copingPlanSchema = z.object({
  id,
  trigger: z.string().min(1).max(500),
  action: z.string().min(1).max(500),
  alternative: z.string().max(500),
  createdAt: timestamp,
});

export const weeklyReviewSchema = z.object({
  id,
  periodStart: localDate,
  periodEnd: localDate,
  observations: z.array(z.string().max(500)).max(3),
  nextStep: z.string().max(300).optional(),
  createdAt: timestamp,
});

const clock = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export const routineKind = z.enum(['ancora', 'cuidado', 'casa', 'familia', 'trabalho', 'outro']);

/** Habilidade marcada no cartão de um dia. O id é `data:habilidade`, então marcar duas vezes não duplica. */
export const skillUseSchema = z.object({
  id,
  date: localDate,
  skillId: id,
  createdAt: timestamp,
});

/** Bloco da rotina: digitado aqui ou recebido do planner. `days` vazio = todos os dias (0 = domingo). */
export const routineBlockSchema = z.object({
  id,
  start: clock,
  end: clock.optional(),
  title: z.string().min(1).max(120),
  kind: routineKind,
  days: z.array(z.number().int().min(0).max(6)).max(7),
  source: z.enum(['manual', 'planner']),
  createdAt: timestamp,
});

/** Anotação para a terapia: tarefa combinada na sessão ou assunto para levar à próxima. */
export const therapyNoteSchema = z.object({
  id,
  kind: z.enum(['tarefa', 'levar']),
  text: z.string().min(1).max(2000),
  done: z.boolean().optional(),
  createdAt: timestamp,
});

export const activityStateSchema = z.object({
  activityId: id,
  favorite: z.boolean().optional(),
  saved: z.boolean().optional(),
  archived: z.boolean().optional(),
});

/** Formato de exportação integral: versão do schema + data + todas as tabelas. */
export const exportSchema = z.object({
  format: z.literal('ancora-export'),
  schemaVersion: z.number().int().min(1).max(SCHEMA_VERSION),
  exportedAt: timestamp,
  data: z.object({
    settings: z.array(settingsSchema).max(1),
    checkIns: z.array(checkInSchema),
    missionInstances: z.array(missionInstanceSchema),
    experiences: z.array(experienceSchema),
    identityItems: z.array(identityItemSchema),
    identityChanges: z.array(identityChangeSchema),
    evidence: z.array(evidenceSchema),
    skillSessions: z.array(skillSessionSchema),
    diaryEntries: z.array(diaryEntrySchema),
    copingPlans: z.array(copingPlanSchema),
    weeklyReviews: z.array(weeklyReviewSchema),
    activityStates: z.array(activityStateSchema),
    skillUses: z.array(skillUseSchema),
    routineBlocks: z.array(routineBlockSchema).max(1000),
    therapyNotes: z.array(therapyNoteSchema).max(5000),
  }),
});

export type Level = z.infer<typeof level>;
export type LiveLetter = z.infer<typeof liveLetter>;
export type Pleasure = z.infer<typeof pleasure>;
export type ItemType = z.infer<typeof itemType>;
export type ItemStatus = z.infer<typeof itemStatus>;
export type MissionStatus = z.infer<typeof missionStatus>;
export type MissionVariant = z.infer<typeof missionVariant>;
export type BasicAction = z.infer<typeof basicAction>;
export type Settings = z.infer<typeof settingsSchema>;
export type CheckIn = z.infer<typeof checkInSchema>;
export type MissionInstance = z.infer<typeof missionInstanceSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type IdentityItem = z.infer<typeof identityItemSchema>;
export type IdentityChange = z.infer<typeof identityChangeSchema>;
export type Evidence = z.infer<typeof evidenceSchema>;
export type SkillSession = z.infer<typeof skillSessionSchema>;
export type DiaryEntry = z.infer<typeof diaryEntrySchema>;
export type CopingPlan = z.infer<typeof copingPlanSchema>;
export type WeeklyReview = z.infer<typeof weeklyReviewSchema>;
export type ActivityState = z.infer<typeof activityStateSchema>;
export type SkillUse = z.infer<typeof skillUseSchema>;
export type RoutineBlock = z.infer<typeof routineBlockSchema>;
export type TherapyNote = z.infer<typeof therapyNoteSchema>;
export type RoutineKind = z.infer<typeof routineKind>;
export type ExportFile = z.infer<typeof exportSchema>;
export type ExportData = ExportFile['data'];

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  appName: 'Âncora',
  onboarded: false,
  availableMinutes: 5,
  interests: [],
  excludedMissionIds: [],
  excludedTags: [],
  dismissedPatterns: [],
  hardDays: [],
  fontScale: 'padrao',
  fontFamily: 'sans',
  reduceMotion: false,
  highContrast: false,
};

export type Pillar =
  | 'autonomia-emocional'
  | 'autoestima'
  | 'descoberta'
  | 'prazer'
  | 'limites'
  | 'tolerancia'
  | 'identidade'
  | 'autonomia-afetiva';

export type DbtSkill =
  | 'mindfulness'
  | 'experiencias-positivas'
  | 'competencia'
  | 'verificar-fatos'
  | 'stop'
  | 'autoconforto'
  | 'aceitacao'
  | 'fast'
  | 'give'
  | 'mente-sabia'
  | 'cope-ahead'
  | 'autovalidacao'
  | 'acao-oposta'
  | 'saber'
  | 'dear-man'
  | 'tip'
  | 'pros-contras'
  | 'dialetica';

export interface MissionTemplate {
  id: string;
  title: string;
  description: string;
  firstStep: string;
  minutes: number;
  live: LiveLetter;
  dbt: DbtSkill;
  pillars: Pillar[];
  energy: Level[];
  place: 'casa' | 'fora' | 'qualquer';
  company: 'sozinha' | 'acompanhada' | 'qualquer';
  interest?: string;
  /** 'nenhuma' = não pede nomear nem examinar emoções; 'leve' = pede um pequeno olhar para dentro. */
  demand: 'nenhuma' | 'leve';
  minimal: string;
  rest: string;
  question?: string;
  /** original = pratica diretamente uma habilidade descrita na fonte; adaptacao = adaptação autoral deste app. */
  source: 'original' | 'adaptacao';
  tags: string[];
}
