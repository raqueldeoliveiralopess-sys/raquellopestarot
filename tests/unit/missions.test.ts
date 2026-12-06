import { describe, expect, it } from 'vitest';
import { MISSIONS, isLowEnergyMission } from '../../src/content/missions';
import { SKILLS } from '../../src/content/skills';
import { ACTIVITIES } from '../../src/content/activities';
import { FIRST_DAY_MISSION, cycleLetter, selectMissions, type EngineInput } from '../../src/engine/missions';
import { addDays } from '../../src/lib/dates';

const base: EngineInput = {
  date: '2026-03-10', availableMinutes: 5, interests: [], excludedMissionIds: [], excludedTags: [], history: [], firstUseDate: '2026-03-10',
};
const withHistory = (h: EngineInput['history']): EngineInput => ({ ...base, history: h });

describe('biblioteca de missões', () => {
  it('tem pelo menos 48 missões com ids únicos e campos completos', () => {
    expect(MISSIONS.length).toBeGreaterThanOrEqual(48);
    expect(new Set(MISSIONS.map((m) => m.id)).size).toBe(MISSIONS.length);
    for (const m of MISSIONS) {
      expect(m.title && m.description && m.firstStep && m.minimal && m.rest).toBeTruthy();
      expect(m.minutes).toBeGreaterThanOrEqual(1);
      expect(m.minutes).toBeLessThanOrEqual(20);
      expect(m.pillars.length).toBeGreaterThan(0);
      expect(m.energy.length).toBeGreaterThan(0);
    }
  });

  it('cobre as quatro virtudes, as quatro letras LIVE e os oito pilares', () => {
    expect(new Set(MISSIONS.map((m) => m.virtue)).size).toBe(4);
    expect(new Set(MISSIONS.map((m) => m.live)).size).toBe(4);
    expect(new Set(MISSIONS.flatMap((m) => m.pillars)).size).toBe(8);
  });

  it('cumpre as cotas mínimas por categoria', () => {
    const count = (f: (m: (typeof MISSIONS)[number]) => boolean) => MISSIONS.filter(f).length;
    expect(count(isLowEnergyMission)).toBeGreaterThanOrEqual(12);
    expect(count((m) => m.pillars.includes('limites') || m.pillars.includes('autonomia-afetiva'))).toBeGreaterThanOrEqual(8);
    expect(count((m) => m.pillars.includes('prazer') || m.pillars.includes('descoberta'))).toBeGreaterThanOrEqual(8);
    expect(count((m) => m.tags.includes('descanso') || m.dbt === 'autovalidacao')).toBeGreaterThanOrEqual(6);
  });

  it('não sugere grandes decisões, compras, projetos intensivos ou privação de sono', () => {
    const banned = /\b(compre|comprar um|invista|peça demissão|termine o relacionamento|vire a noite|sem dormir|comece um projeto)\b/i;
    for (const m of MISSIONS) expect(`${m.title} ${m.description} ${m.firstStep} ${m.minimal}`).not.toMatch(banned);
  });

  it('conteúdo não usa linguagem de mérito, culpa ou diagnóstico', () => {
    const banned = /\b(parabéns|sequência|streak|medalha|você falhou|deveria|diagnóstico|transtorno|sintoma)\b/i;
    const texts = [
      ...MISSIONS.flatMap((m) => [m.title, m.description, m.firstStep, m.minimal, m.rest, m.question ?? '']),
      ...SKILLS.flatMap((s) => [s.title, s.summary, ...s.steps.flatMap((x) => [x.label, x.text])]),
      ...ACTIVITIES.flatMap((a) => [a.title, a.description]),
    ];
    for (const t of texts) expect(t).not.toMatch(banned);
  });
});

describe('motor de missões', () => {
  it('é determinístico', () => {
    expect(selectMissions(base).main?.id).toBe(selectMissions(base).main?.id);
    expect(selectMissions(base).secondary.map((m) => m.id)).toEqual(selectMissions(base).secondary.map((m) => m.id));
  });

  it('primeiro dia, sem dados: música por 2 minutos, e no máximo duas secundárias', () => {
    const out = selectMissions(base);
    expect(out.main?.id).toBe(FIRST_DAY_MISSION);
    expect(out.secondary.length).toBeLessThanOrEqual(2);
    expect(out.secondary.every((m) => m.id !== out.main?.id)).toBe(true);
  });

  it('sem check-in não presume disposição: nenhuma exigência emocional', () => {
    for (let i = 0; i < 30; i++) {
      const out = selectMissions({ ...base, date: addDays(base.date, i), availableMinutes: 20, history: [{ localDate: '2026-01-01', templateId: 'x', status: 'concluida' }] });
      for (const m of [out.main!, ...out.secondary]) expect(m.demand).toBe('nenhuma');
    }
  });

  it('energia baixa: 1–5 minutos, sem exigência emocional, mesmo com 20 minutos disponíveis', () => {
    for (let i = 0; i < 30; i++) {
      const out = selectMissions({ ...base, date: addDays(base.date, i), energy: 'baixa', availableMinutes: 20 });
      expect(out.gentle).toBe(true);
      for (const m of [out.main!, ...out.secondary]) {
        expect(m.minutes).toBeLessThanOrEqual(5);
        expect(m.demand).toBe('nenhuma');
        expect(m.energy).toContain('baixa');
      }
    }
  });

  it('intensidade emocional alta recebe o mesmo cuidado, mesmo com energia alta', () => {
    const out = selectMissions({ ...base, energy: 'alta', emotionIntensity: 'alta', availableMinutes: 20 });
    expect(out.gentle).toBe(true);
    for (const m of [out.main!, ...out.secondary]) expect(m.minutes).toBeLessThanOrEqual(5);
  });

  it('respeita a duração escolhida, inclusive com energia alta', () => {
    for (const minutes of [2, 5, 10, 20]) {
      for (let i = 0; i < 20; i++) {
        const out = selectMissions({ ...base, date: addDays(base.date, i), energy: 'alta', availableMinutes: minutes });
        for (const m of [out.main!, ...out.secondary]) expect(m.minutes).toBeLessThanOrEqual(minutes);
      }
    }
  });

  it('respeita exclusões por missão e por tipo', () => {
    const out = selectMissions({ ...base, excludedMissionIds: [FIRST_DAY_MISSION] });
    expect(out.main?.id).not.toBe(FIRST_DAY_MISSION);
    for (let i = 0; i < 30; i++) {
      const o = selectMissions({ ...base, date: addDays(base.date, i), energy: 'media', availableMinutes: 20, excludedTags: ['social', 'fora'] });
      for (const m of [o.main!, ...o.secondary]) {
        expect(m.tags).not.toContain('social');
        expect(m.tags).not.toContain('fora');
      }
    }
  });

  it('sem missões elegíveis devolve vazio em vez de erro', () => {
    const out = selectMissions({ ...base, excludedMissionIds: MISSIONS.map((m) => m.id) });
    expect(out.main).toBeUndefined();
    expect(out.secondary).toEqual([]);
  });

  it('evita repetir a missão feita ontem', () => {
    const day1 = selectMissions(base).main!;
    const out = selectMissions({ ...withHistory([{ localDate: base.date, templateId: day1.id, status: 'concluida' }]), date: addDays(base.date, 1) });
    expect(out.main?.id).not.toBe(day1.id);
  });

  it('trocar oferece outra missão no mesmo dia e nunca repete até esgotar', () => {
    const seen = new Set<string>();
    const history: EngineInput['history'] = [];
    for (let i = 0; i < 8; i++) {
      const out = selectMissions({ ...base, history: [{ localDate: '2026-03-01', templateId: 'x', status: 'concluida' }, ...history] });
      expect(out.main).toBeDefined();
      expect(seen.has(out.main!.id)).toBe(false);
      seen.add(out.main!.id);
      history.push({ localDate: base.date, templateId: out.main!.id, status: 'trocada' });
    }
  });

  it('virada de dia: o que ficou pendente ontem não é cobrado nem bloqueia hoje', () => {
    const yesterday = addDays(base.date, -1);
    const out = selectMissions(withHistory([
      { localDate: yesterday, templateId: 'l-duas-paginas', status: 'sugerida' },
      { localDate: yesterday, templateId: 'l-cheiro-bom', status: 'nao-hoje' },
    ]));
    expect(out.main).toBeDefined();
    // trocas de ontem não contam como "já mostradas hoje"
    const again = selectMissions({ ...withHistory([{ localDate: yesterday, templateId: 'l-musica-2min', status: 'trocada' }]), excludedMissionIds: MISSIONS.filter((m) => m.id !== 'l-musica-2min').map((m) => m.id) });
    expect(again.main?.id).toBe('l-musica-2min');
  });

  it('ciclo sugerido de quatro semanas: L, I, V, E e recomeça', () => {
    expect(cycleLetter(undefined, '2026-03-10')).toBe('L');
    expect(cycleLetter('2026-03-10', '2026-03-16')).toBe('L');
    expect(cycleLetter('2026-03-10', '2026-03-17')).toBe('I');
    expect(cycleLetter('2026-03-10', '2026-03-24')).toBe('V');
    expect(cycleLetter('2026-03-10', '2026-03-31')).toBe('E');
    expect(cycleLetter('2026-03-10', '2026-04-07')).toBe('L');
    expect(cycleLetter('2026-03-10', '2026-03-01')).toBe('L');
  });

  it('o ciclo só inclina a sugestão: todas as letras continuam disponíveis em qualquer semana', () => {
    const letters = new Set<string>();
    const history: EngineInput['history'] = [{ localDate: '2026-01-01', templateId: 'x', status: 'concluida' }];
    for (let i = 0; i < 40; i++) {
      const out = selectMissions({ ...base, energy: 'media', availableMinutes: 20, history });
      if (!out.main) break;
      letters.add(out.main.live);
      history.push({ localDate: base.date, templateId: out.main.id, status: 'trocada' });
    }
    expect(letters.size).toBe(4);
  });
});
