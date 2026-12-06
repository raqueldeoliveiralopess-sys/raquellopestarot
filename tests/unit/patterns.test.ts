import { describe, expect, it } from 'vitest';
import type { Experience } from '../../src/domain/schemas';
import { detectMixed, detectPatterns, gaps, patternSentence, type PatternContext } from '../../src/engine/patterns';
import { weeklyObservations } from '../../src/engine/weekly';

const ctx: PatternContext = { templateOfInstance: new Map([['inst-1', 'l-rabisco']]), labelOf: (_k, id) => (id === 'a-desenho' ? 'Desenhar' : undefined) };
let n = 0;
const exp = (p: Partial<Experience>): Experience => ({ id: `e${n++}`, date: '2026-03-01', valueIds: [], createdAt: '2026-03-01T10:00:00.000Z', ...p });

describe('padrões LIVE', () => {
  it('sem registros suficientes não infere nada', () => {
    expect(detectPatterns([], ctx)).toEqual([]);
    expect(detectPatterns([exp({ activityId: 'a-desenho', pleasure: 'gostei' }), exp({ activityId: 'a-desenho', pleasure: 'gostei', date: '2026-03-02' })], ctx)).toEqual([]);
  });

  it('três experiências no mesmo dia não bastam: exige duas datas distintas', () => {
    const same = [1, 2, 3].map(() => exp({ activityId: 'a-desenho', pleasure: 'gostei' }));
    expect(detectPatterns(same, ctx)).toEqual([]);
  });

  it('três “gostei” em duas datas geram sugestão descritiva em forma de pergunta', () => {
    const list = [exp({ activityId: 'a-desenho', pleasure: 'gostei' }), exp({ activityId: 'a-desenho', pleasure: 'gostei' }), exp({ activityId: 'a-desenho', pleasure: 'gostei', date: '2026-03-05' })];
    const [p] = detectPatterns(list, ctx);
    expect(p).toMatchObject({ key: 'atividade:a-desenho', count: 3, label: 'Desenhar' });
    expect(patternSentence(p!)).toBe('Você marcou prazer em “Desenhar” em 3 ocasiões. Quer explorar novamente?');
  });

  it('só conta “gostei”; neutro, não gostei e não percebi ficam de fora', () => {
    const list = [exp({ activityId: 'a-desenho', pleasure: 'gostei' }), exp({ activityId: 'a-desenho', pleasure: 'neutro', date: '2026-03-02' }), exp({ activityId: 'a-desenho', pleasure: 'nao-percebi', date: '2026-03-03' }), exp({ activityId: 'a-desenho', date: '2026-03-04' })];
    expect(detectPatterns(list, ctx)).toEqual([]);
  });

  it('respeita a recusa da usuária', () => {
    const list = ['2026-03-01', '2026-03-02', '2026-03-03'].map((date) => exp({ activityId: 'a-desenho', pleasure: 'gostei', date }));
    expect(detectPatterns(list, ctx, ['atividade:a-desenho'])).toEqual([]);
  });

  it('agrupa por missão, título livre e interesse', () => {
    const list = ['2026-03-01', '2026-03-02', '2026-03-03'].flatMap((date) => [
      exp({ missionId: 'inst-1', pleasure: 'gostei', date, interest: 'arte' }),
      exp({ title: ' Bordar ', pleasure: 'gostei', date }),
    ]);
    expect(detectPatterns(list, ctx).map((p) => p.key)).toEqual(['missao:l-rabisco', 'titulo:bordar', 'interesse:arte']);
  });

  it('mostra registros diferentes entre si sem escolher um lado', () => {
    const list = [exp({ activityId: 'a-desenho', pleasure: 'gostei' }), exp({ activityId: 'a-desenho', pleasure: 'nao-gostei' }), exp({ title: 'x', pleasure: 'gostei' })];
    expect(detectMixed(list, ctx)).toEqual([{ key: 'atividade:a-desenho', label: 'Desenhar', liked: 1, disliked: 1 }]);
  });

  it('períodos sem dados', () => {
    expect(gaps(['2026-03-01', '2026-03-03', '2026-03-20'])).toEqual([{ from: '2026-03-03', to: '2026-03-20', days: 16 }]);
    expect(gaps([])).toEqual([]);
  });
});

describe('revisão semanal', () => {
  const empty = { experiences: [], checkIns: [], skillSessions: [], diaryEntries: [] };
  it('semana sem dados: uma observação neutra', () => {
    expect(weeklyObservations(empty, '2026-03-02', '2026-03-08', () => '', () => '')).toEqual(['Não há registros nesta semana. Dias sem registro são só dias sem registro.']);
  });
  it('no máximo três observações, só contagens, e só da semana', () => {
    const obs = weeklyObservations({
      experiences: [exp({ date: '2026-03-02', pleasure: 'gostei', title: 'Ler' }), exp({ date: '2026-03-03' }), exp({ date: '2026-02-20', pleasure: 'gostei', title: 'Fora' })],
      checkIns: [{ id: 'c', date: '2026-03-02', createdAt: '2026-03-02T10:00:00.000Z' }],
      skillSessions: [{ id: 's', skillId: 'stop', date: '2026-03-04', createdAt: '2026-03-04T10:00:00.000Z' }],
      diaryEntries: [{ id: 'd', date: '2026-03-04', text: 'x', tags: [], createdAt: '2026-03-04T10:00:00.000Z' }],
    }, '2026-03-02', '2026-03-08', (e) => e.title ?? '', () => 'STOP');
    expect(obs).toEqual(['Você registrou 2 experiências em 2 dias.', 'Você marcou “gostei” 1 vez: Ler.', 'Você usou ferramentas 1 vez: STOP.']);
  });
});
