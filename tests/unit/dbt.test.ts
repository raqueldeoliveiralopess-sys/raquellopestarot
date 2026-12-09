import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { SITUATIONS } from '../../src/content/guide';
import { MODULE_ORDER, QUICK_SKILLS, SKILLS, SKILL_BY_ID } from '../../src/content/skills';
import { TRAIL } from '../../src/content/trail';
import { AncoraDb } from '../../src/db/db';
import { replacePlannerBlocks, toggleSkillUse, addRoutineBlock } from '../../src/db/repo';
import { exportAll, parseExport } from '../../src/db/transfer';
import { SCHEMA_VERSION, settingsSchema, DEFAULT_SETTINGS, type RoutineBlock } from '../../src/domain/schemas';
import { blocksForDay, routineMinutes, routineNow } from '../../src/engine/routine';
import { skillOfDay, startForWeek, trailWeek } from '../../src/engine/trail';
import { weeklyObservations } from '../../src/engine/weekly';
import { addDays } from '../../src/lib/dates';
import { parseRoutine, toBase64Url } from '../../src/lib/routineTransfer';

let n = 0;
const fresh = () => new AncoraDb(`teste-dbt-${++n}`);

describe('ferramentas', () => {
  it('cobrem os quatro módulos e as habilidades gerais, com ids únicos e passos completos', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length);
    for (const m of MODULE_ORDER) expect(SKILLS.filter((s) => s.module === m).length).toBeGreaterThanOrEqual(2);
    for (const s of SKILLS) {
      expect(s.steps.length).toBeGreaterThanOrEqual(2);
      expect(s.originNote).toMatch(/Linehan|autoral|LIVE/);
      for (const st of s.steps) expect(st.text.length).toBeGreaterThan(10);
    }
  });

  it('mantêm os ids já publicados', () => {
    for (const id of ['stop', 'autovalidacao', 'mente-sabia', 'verificar-fatos', 'fast', 'acao-valores', 'cope-ahead', 'autoconforto', 'pequenos-prazeres', 'analise-cadeia']) {
      expect(SKILL_BY_ID.has(id)).toBe(true);
    }
  });

  it('TIP traz o cuidado de saúde antes dos passos', () => {
    expect(SKILL_BY_ID.get('tip')?.caution).toMatch(/cardíaco/);
  });

  it('não usam linguagem de mérito, cobrança, diagnóstico ou promessa', () => {
    const banned = /\b(parabéns|sequência|streak|medalha|você falhou|deveria|não desista|diagnóstico|transtorno|sintoma|cura|garant\w+)\b/i;
    const texts = [
      ...SKILLS.flatMap((s) => [s.title, s.summary, s.caution ?? '', ...s.steps.flatMap((st) => [st.label, st.text, st.example ?? ''])]),
      ...TRAIL.flatMap((w) => [w.title, w.practice]),
      ...SITUATIONS.flatMap((s) => [s.title, s.hint]),
    ];
    for (const t of texts) expect(t).not.toMatch(banned);
  });

  it('o modo rápido só tem ferramentas sem escrita obrigatória e de poucos passos', () => {
    for (const s of QUICK_SKILLS) expect(s.steps.length).toBeLessThanOrEqual(5);
  });
});

describe('trilha de 24 semanas', () => {
  it('segue o ciclo do manual: 2 de mindfulness antes de cada módulo; 5, 7 e 6 semanas', () => {
    expect(TRAIL).toHaveLength(24);
    expect(TRAIL.map((w) => w.week)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    const mod = (a: number, b: number) => [...new Set(TRAIL.slice(a - 1, b).map((w) => w.module))];
    expect(mod(1, 2)).toEqual(['mindfulness']);
    expect(mod(3, 7)).toEqual(['interpessoal']);
    expect(mod(8, 9)).toEqual(['mindfulness']);
    expect(mod(10, 16)).toEqual(['regulacao']);
    expect(mod(17, 18)).toEqual(['mindfulness']);
    expect(mod(19, 23)).toEqual(['tolerancia']);
  });

  it('só aponta para ferramentas que existem, e toda ferramenta aparece na trilha', () => {
    const inTrail = new Set(TRAIL.flatMap((w) => w.skills));
    for (const id of inTrail) expect(SKILL_BY_ID.has(id), id).toBe(true);
    for (const s of SKILLS) expect(inTrail.has(s.id), s.id).toBe(!s.onDemand);
  });

  it('temas delicados ficam sob demanda: nunca viram habilidade do dia e trazem os cuidados do manual', () => {
    const onDemand = SKILLS.filter((s) => s.onDemand).map((s) => s.id).sort();
    expect(onDemand).toEqual(['abstinencia-dialetica', 'encerrar-relacao', 'mente-limpida', 'pesadelos', 'queimar-pontes', 'rebeliao-alternativa', 'reforco-comunidade', 'teoria-biossocial']);
    for (const s of SKILLS.filter((x) => x.onDemand)) expect(s.quick).toBe(false);
    expect(SKILL_BY_ID.get('encerrar-relacao')?.caution).toMatch(/180/);
    expect(SKILL_BY_ID.get('pesadelos')?.caution).toMatch(/parar a qualquer passo/);
    expect(SKILL_BY_ID.get('abstinencia-dialetica')?.caution).toMatch(/serviço de saúde/);
    const start = '2026-01-05';
    for (let d = 0; d < 24 * 7; d++) expect(SKILL_BY_ID.get(skillOfDay(start, addDays(start, d)).skillId)?.onDemand).toBeFalsy();
  });

  it('semana e habilidade do dia são determinísticas e recomeçam depois da semana 24', () => {
    const start = '2026-01-05';
    expect(trailWeek(start, start).week).toBe(1);
    expect(trailWeek(start, addDays(start, 6)).week).toBe(1);
    expect(trailWeek(start, addDays(start, 7)).week).toBe(2);
    expect(trailWeek(start, addDays(start, 24 * 7)).week).toBe(1);
    expect(trailWeek(undefined, start).week).toBe(1);
    expect(trailWeek('2027-01-01', start).week).toBe(1); // início no futuro não quebra
    const a = skillOfDay(start, addDays(start, 1));
    expect(a).toEqual(skillOfDay(start, addDays(start, 1)));
    expect(a.week.skills).toContain(a.skillId);
    const week = new Set(Array.from({ length: 7 }, (_, d) => skillOfDay(start, addDays(start, d)).skillId));
    expect(week).toEqual(new Set(TRAIL[0]!.skills)); // em 7 dias todas as habilidades da semana aparecem
  });

  it('“ir para esta semana” calcula o início certo', () => {
    const today = '2026-03-10';
    expect(trailWeek(startForWeek(12, today, addDays), today).week).toBe(12);
  });
});

describe('guia de situações', () => {
  it('toda situação aponta para ferramentas existentes; a de crise começa pelo corpo', () => {
    for (const s of SITUATIONS) {
      expect(s.skills.length).toBeGreaterThanOrEqual(2);
      for (const id of s.skills) expect(SKILL_BY_ID.has(id), id).toBe(true);
    }
    expect(SITUATIONS[0]!.skills[0]).toBe('tip');
  });
});

const block = (start: string, kind: RoutineBlock['kind'], extra: Partial<RoutineBlock> = {}): RoutineBlock =>
  ({ id: `${start}-${kind}`, start, title: `Bloco ${start}`, kind, days: [], source: 'manual', createdAt: '2026-01-01T00:00:00.000Z', ...extra });

describe('rotina', () => {
  const blocks = [
    block('13:00', 'trabalho', { end: '13:45' }),
    block('07:15', 'ancora', { end: '07:40' }),
    block('13:45', 'cuidado', { end: '15:30' }),
    block('09:00', 'casa', { days: [6] }),
  ];

  it('ordena por horário e respeita os dias da semana', () => {
    expect(blocksForDay(blocks, 2).map((b) => b.start)).toEqual(['07:15', '13:00', '13:45']);
    expect(blocksForDay(blocks, 6).map((b) => b.start)).toEqual(['07:15', '09:00', '13:00', '13:45']);
  });

  it('encontra o bloco atual, o próximo e o próximo momento de cuidado', () => {
    const now = routineNow(blocks, 2, 13 * 60 + 10);
    expect(now.current?.start).toBe('13:00');
    expect(now.next?.start).toBe('13:45');
    expect(now.care?.start).toBe('13:45');
    expect(routineNow(blocks, 2, 8 * 60).current).toBeUndefined();
    expect(routineNow(blocks, 2, 23 * 60)).toEqual({ current: undefined, next: undefined, care: undefined });
    expect(routineNow([], 2, 600)).toEqual({ current: undefined, next: undefined, care: undefined });
  });

  it('bloco sem fim dura até o próximo, no máximo uma hora', () => {
    const open = [block('10:00', 'outro'), block('10:20', 'outro'), block('15:00', 'cuidado')];
    expect(routineNow(open, 1, 10 * 60 + 25).current?.start).toBe('10:20');
    expect(routineNow(open, 1, 11 * 60 + 30).current).toBeUndefined();
  });

  it('sugere o tempo que cabe: 2 min no meio de uma obrigação, o que restar no bloco de cuidado', () => {
    expect(routineMinutes(routineNow(blocks, 2, 13 * 60 + 10), 13 * 60 + 10)).toBe(2);
    expect(routineMinutes(routineNow(blocks, 2, 14 * 60), 14 * 60)).toBe(20);
    expect(routineMinutes(routineNow(blocks, 2, 15 * 60 + 22), 15 * 60 + 22)).toBe(5);
    expect(routineMinutes(routineNow(blocks, 2, 7 * 60 + 20), 7 * 60 + 20)).toBeUndefined();
    expect(routineMinutes(routineNow(blocks, 2, 20 * 60), 20 * 60)).toBeUndefined();
  });
});

describe('ponte com o planner', () => {
  const file = { format: 'ancora-rotina', v: 1, blocks: [
    { s: '07:15', e: '07:40', t: 'Bloco de exemplo', k: 'ancora', d: [1, 2] },
    { s: '13:45', t: 'Pausa de exemplo', k: 'cuidado' },
    { s: '16:00', t: 'Tipo desconhecido', k: 'qualquer-coisa' },
  ] };

  it('lê JSON, código em base64url e link com o código', () => {
    const json = JSON.stringify(file);
    const code = toBase64Url(json);
    for (const input of [json, code, `https://exemplo.invalid/#/rotina?rotina=${code}`]) {
      const r = parseRoutine(input);
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.blocks).toHaveLength(3);
        expect(r.blocks[0]).toMatchObject({ start: '07:15', end: '07:40', kind: 'ancora', days: [1, 2], source: 'planner' });
        expect(r.blocks[2]!.kind).toBe('outro'); // tipo desconhecido não derruba a importação
      }
    }
  });

  it('recusa texto vazio, lixo, formato errado, horário inválido e HTML fica só como texto', () => {
    expect(parseRoutine('').ok).toBe(false);
    expect(parseRoutine('não é um código').ok).toBe(false);
    expect(parseRoutine(JSON.stringify({ ...file, format: 'outro' })).ok).toBe(false);
    expect(parseRoutine(JSON.stringify({ ...file, blocks: [{ s: '25:00', t: 'x', k: 'casa' }] })).ok).toBe(false);
    expect(parseRoutine(JSON.stringify({ ...file, blocks: [] })).ok).toBe(false);
    expect(parseRoutine(JSON.stringify({ ...file, blocks: [{ s: '10:00', t: 'x'.repeat(121), k: 'casa' }] })).ok).toBe(false);
    const html = parseRoutine(JSON.stringify({ ...file, blocks: [{ s: '10:00', t: '<img src=x onerror=alert(1)>', k: 'casa' }] }));
    expect(html.ok && html.blocks[0]!.title).toBe('<img src=x onerror=alert(1)>');
  });

  it('lê o calendário .ics: junta os dias, desfaz dobras e escapes, ignora alarmes e dá um tipo inicial', () => {
    const ev = (uid: string, day: string, by: string, start: string, end: string, summary: string) => [
      'BEGIN:VEVENT', `UID:${uid}`, 'DTSTAMP:20260101T000000Z', `DTSTART:202611${day}T${start}00`, `DTEND:202611${day}T${end}00`,
      `RRULE:FREQ=WEEKLY;BYDAY=${by}`, `SUMMARY:${summary}`, 'DESCRIPTION:linha\\, com escape', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:alarme', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT',
    ];
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0',
      ...ev('a', '29', 'SU', '1345', '1530', 'Descanso de exemplo'),
      ...ev('b', '30', 'MO', '1345', '1530', 'Descanso de exemplo'),
      ...ev('c', '30', 'MO', '0900', '0915', 'Tarefa\\, com v\r\n írgula de exemplo'),
      'BEGIN:VEVENT', 'SUMMARY:Sem horário', 'DTSTART;VALUE=DATE:20261130', 'END:VEVENT',
      'END:VCALENDAR'].join('\r\n');
    const r = parseRoutine(ics);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.blocks).toHaveLength(2);
    expect(r.blocks[0]).toMatchObject({ start: '13:45', end: '15:30', title: 'Descanso de exemplo', days: [0, 1], kind: 'cuidado', source: 'planner' });
    expect(r.blocks[1]).toMatchObject({ start: '09:00', title: 'Tarefa, com vírgula de exemplo', days: [1], kind: 'outro' });
    expect(parseRoutine('BEGIN:VCALENDAR\r\nEND:VCALENDAR').ok).toBe(false);
  });

  it('bloco presente nos sete dias vale para todos os dias', () => {
    const days = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
    const ics = ['BEGIN:VCALENDAR', ...days.flatMap((d, i) => ['BEGIN:VEVENT', `DTSTART:202611${29 + i > 30 ? '30' : 29 + i}T213000`, `RRULE:FREQ=WEEKLY;BYDAY=${d}`, 'SUMMARY:Bloco diário', 'END:VEVENT']), 'END:VCALENDAR'].join('\n');
    const r = parseRoutine(ics);
    expect(r.ok && r.blocks).toEqual([expect.objectContaining({ days: [], start: '21:30' })]);
  });

  it('receber de novo troca só os blocos do planner e não duplica', async () => {
    const db = fresh();
    await addRoutineBlock({ start: '21:30', title: 'Momento digitado', kind: 'cuidado', days: [] }, db);
    const r = parseRoutine(JSON.stringify(file));
    if (!r.ok) throw new Error('esperava rotina válida');
    await replacePlannerBlocks(r.blocks, db);
    await replacePlannerBlocks(r.blocks.slice(0, 1), db);
    const all = await db.routineBlocks.toArray();
    expect(all.filter((b) => b.source === 'planner')).toHaveLength(1);
    expect(all.filter((b) => b.source === 'manual')).toHaveLength(1);
  });
});

describe('dados da versão 2', () => {
  it('cartão do dia: marcar duas vezes desfaz, sem duplicar', async () => {
    const db = fresh();
    await toggleSkillUse('2026-02-01', 'stop', db);
    await toggleSkillUse('2026-02-01', 'tip', db);
    expect(await db.skillUses.count()).toBe(2);
    await toggleSkillUse('2026-02-01', 'stop', db);
    expect((await db.skillUses.toArray()).map((u) => u.skillId)).toEqual(['tip']);
  });

  it('exportação inclui as tabelas novas e um arquivo da versão 1 continua importável', async () => {
    const db = fresh();
    await toggleSkillUse('2026-02-01', 'stop', db);
    const file = await exportAll(db);
    expect(file.schemaVersion).toBe(SCHEMA_VERSION);
    expect(file.data.skillUses).toHaveLength(1);
    const v1data: Record<string, unknown> = { ...file.data };
    delete v1data.skillUses;
    delete v1data.routineBlocks;
    const old = parseExport(JSON.stringify({ ...file, schemaVersion: 1, data: v1data }));
    expect(old.ok).toBe(true);
    if (old.ok) expect(old.file.data.skillUses).toEqual([]);
  });

  it('link do planner só aceita https, sem espaços nem aspas', () => {
    const ok = (plannerUrl: string) => settingsSchema.safeParse({ ...DEFAULT_SETTINGS, plannerUrl }).success;
    expect(ok('https://exemplo.invalid/planner')).toBe(true);
    expect(ok('http://exemplo.invalid')).toBe(false);
    expect(ok('javascript:alert(1)')).toBe(false);
    expect(ok('https://a b')).toBe(false);
  });

  it('revisão semanal conta as habilidades marcadas, sem interpretar', () => {
    const out = weeklyObservations(
      { experiences: [], checkIns: [], skillSessions: [], diaryEntries: [], skillUses: [
        { id: 'a', date: '2026-02-02', skillId: 'stop', createdAt: '2026-02-02T10:00:00.000Z' },
        { id: 'b', date: '2026-02-03', skillId: 'stop', createdAt: '2026-02-03T10:00:00.000Z' },
      ] },
      '2026-02-02', '2026-02-08', () => '', (id) => SKILL_BY_ID.get(id)?.title ?? id,
    );
    expect(out).toEqual(['Você marcou habilidades no cartão em 2 dias: STOP.']);
  });
});

describe('exercícios de prática', () => {
  it('têm id único, ferramenta existente, texto e duração válidos', async () => {
    const { EXERCISES } = await import('../../src/content/exercises');
    const { SKILL_BY_ID, SKILLS } = await import('../../src/content/skills');
    expect(EXERCISES.length).toBeGreaterThan(500);
    expect(new Set(EXERCISES.map((e) => e.id)).size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      expect(SKILL_BY_ID.has(e.skill), e.id).toBe(true);
      expect(e.title.length, e.id).toBeGreaterThan(3);
      expect(e.how.length, e.id).toBeGreaterThan(20);
      expect(e.minutes, e.id).toBeGreaterThanOrEqual(1);
      expect(e.minutes, e.id).toBeLessThanOrEqual(60);
    }
    for (const s of SKILLS) expect(EXERCISES.some((e) => e.skill === s.id), s.id).toBe(true);
  });

  it('seguem as regras de linguagem e não contam dias', async () => {
    const { EXERCISES } = await import('../../src/content/exercises');
    const banned = /\b(parabéns|sequência|streak|medalha|você falhou|deveria|não desista|diagnóstico|transtorno|sintoma|cura|garant\w+|dias seguidos)\b/i;
    for (const e of EXERCISES) expect(`${e.title} ${e.how} ${e.caution ?? ''}`, e.id).not.toMatch(banned);
  });

  it('o exercício do dia é determinístico e fica na ferramenta pedida', async () => {
    const { exerciseOfDay, exercisesFor } = await import('../../src/content/exercises');
    const a = exerciseOfDay('observar', 10);
    expect(a).toEqual(exerciseOfDay('observar', 10));
    expect(a?.skill).toBe('observar');
    expect(exerciseOfDay('observar', 10 + exercisesFor('observar').length)).toEqual(a);
    expect(exerciseOfDay('nao-existe', 3)).toBeUndefined();
  });
});

describe('apoio à terapia', () => {
  it('habilidades em treino definem a habilidade do dia e ignoram ids desconhecidos', async () => {
    const { focusSkillOfDay } = await import('../../src/engine/trail');
    const known = (id: string) => id !== 'nao-existe';
    expect(focusSkillOfDay(undefined, known, 3)).toBeUndefined();
    expect(focusSkillOfDay(['nao-existe'], known, 3)).toBeUndefined();
    expect(focusSkillOfDay(['stop', 'nao-existe', 'tip'], known, 0)).toBe('stop');
    expect(focusSkillOfDay(['stop', 'nao-existe', 'tip'], known, 1)).toBe('tip');
    expect(focusSkillOfDay(['stop', 'tip'], known, 2)).toBe('stop');
    expect(focusSkillOfDay(['stop', 'tip'], known, -1)).toBe('tip');
  });

  it('resumo para a sessão lista sete dias com o que foi registrado, sem repetir habilidade', async () => {
    const { sessionSummary, daysToSession } = await import('../../src/engine/session');
    const at = '2026-03-10T12:00:00.000Z';
    const days = sessionSummary({
      skillUses: [{ id: '2026-03-10:stop', date: '2026-03-10', skillId: 'stop', createdAt: at }],
      skillSessions: [{ id: 's1', date: '2026-03-10', skillId: 'stop', createdAt: at }, { id: 's2', date: '2026-03-08', skillId: 'tip', createdAt: at }, { id: 's3', date: '2026-03-01', skillId: 'tip', createdAt: at }],
      checkIns: [{ id: 'c1', date: '2026-03-10', emotionIntensity: 'alta', createdAt: at }],
    }, '2026-03-10');
    expect(days.map((d) => d.date)).toEqual(['2026-03-04', '2026-03-05', '2026-03-06', '2026-03-07', '2026-03-08', '2026-03-09', '2026-03-10']);
    expect(days[6]).toMatchObject({ skillIds: ['stop'], emotion: 'alta' });
    expect(days[4]!.skillIds).toEqual(['tip']);
    expect(days[0]!.skillIds).toEqual([]);
    expect(daysToSession(undefined, 2)).toBeUndefined();
    expect(daysToSession(2, 2)).toBe(0);
    expect(daysToSession(1, 2)).toBe(6);
  });

  it('arquivo v2 migra para v3: ganha anotações vazias e perde as virtudes das evidências', async () => {
    const { migrateExport, parseExport } = await import('../../src/db/transfer');
    const at = '2026-03-10T12:00:00.000Z';
    const empty = { settings: [], checkIns: [], missionInstances: [], experiences: [], identityItems: [], identityChanges: [], skillSessions: [], diaryEntries: [], copingPlans: [], weeklyReviews: [], activityStates: [], skillUses: [], routineBlocks: [] };
    const v2 = { format: 'ancora-export', schemaVersion: 2, exportedAt: at, data: { ...empty, evidence: [{ id: 'e1', itemIds: [], virtues: ['prudencia'], text: 'exemplo genérico', date: '2026-03-10', createdAt: at }] } };
    const migrated = migrateExport(v2) as { schemaVersion: number; data: { therapyNotes: unknown[]; evidence: Record<string, unknown>[] } };
    expect(migrated.schemaVersion).toBe(3);
    expect(migrated.data.therapyNotes).toEqual([]);
    expect(migrated.data.evidence[0]).not.toHaveProperty('virtues');
    expect(parseExport(JSON.stringify(v2)).ok).toBe(true);
  });

  it('anotações para a terapia: guardar, marcar e exportar', async () => {
    const { AncoraDb } = await import('../../src/db/db');
    const { addTherapyNote, toggleTherapyNote } = await import('../../src/db/repo');
    const { exportAll } = await import('../../src/db/transfer');
    const d = new AncoraDb(`terapia-${Math.random()}`);
    await addTherapyNote('tarefa', '  praticar uma habilidade  ', d);
    await addTherapyNote('levar', '   ', d);
    const [n] = await d.therapyNotes.toArray();
    expect(await d.therapyNotes.count()).toBe(1);
    expect(n).toMatchObject({ kind: 'tarefa', text: 'praticar uma habilidade' });
    await toggleTherapyNote(n!.id, d);
    expect((await d.therapyNotes.get(n!.id))?.done).toBe(true);
    expect((await exportAll(d)).data.therapyNotes).toHaveLength(1);
    d.close();
  });
});
