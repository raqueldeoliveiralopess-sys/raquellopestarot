import { describe, expect, it } from 'vitest';
import { addDays, diffDays, greeting, isLocalDate, monthGrid, toLocalDate, weekRange } from '../../src/lib/dates';

describe('datas', () => {
  it('usa a data LOCAL, não UTC', () => {
    // 23h30 local: em UTC já pode ser o dia seguinte, mas o "dia" da usuária ainda é o mesmo.
    expect(toLocalDate(new Date(2026, 2, 10, 23, 30))).toBe('2026-03-10');
    expect(toLocalDate(new Date(2026, 2, 11, 0, 5))).toBe('2026-03-11');
    expect(toLocalDate(new Date(2026, 0, 1, 0, 0))).toBe('2026-01-01');
  });
  it('valida YYYY-MM-DD de verdade', () => {
    expect(isLocalDate('2026-02-28')).toBe(true);
    expect(isLocalDate('2028-02-29')).toBe(true);
    expect(isLocalDate('2026-02-30')).toBe(false);
    expect(isLocalDate('2026-13-01')).toBe(false);
    expect(isLocalDate('26-01-01')).toBe(false);
    expect(isLocalDate('2026-03-10T10:00:00Z')).toBe(false);
  });
  it('soma dias atravessando mês, ano e bissexto', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
    expect(diffDays('2026-03-01', '2026-03-31')).toBe(30);
    expect(diffDays('2026-03-10', '2026-03-09')).toBe(-1);
  });
  it('semana de segunda a domingo', () => {
    expect(weekRange('2026-03-11')).toEqual({ start: '2026-03-09', end: '2026-03-15' });
    expect(weekRange('2026-03-09')).toEqual({ start: '2026-03-09', end: '2026-03-15' });
    expect(weekRange('2026-03-15')).toEqual({ start: '2026-03-09', end: '2026-03-15' });
  });
  it('grade do mês', () => {
    const g = monthGrid(2026, 1);
    expect(g.days.length).toBe(28);
    expect(g.blanks).toBe(6); // 1º de fevereiro de 2026 é domingo
    expect(g.days[0]).toBe('2026-02-01');
  });
  it('saudação neutra por horário', () => {
    expect(greeting(new Date(2026, 0, 1, 8))).toBe('Bom dia.');
    expect(greeting(new Date(2026, 0, 1, 15))).toBe('Boa tarde.');
    expect(greeting(new Date(2026, 0, 1, 23))).toBe('Boa noite.');
    expect(greeting(new Date(2026, 0, 1, 2))).toBe('Boa noite.');
  });
});
