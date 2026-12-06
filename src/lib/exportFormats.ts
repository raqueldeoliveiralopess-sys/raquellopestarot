import { ACTIVITY_BY_ID } from '../content/activities';
import { MISSION_BY_ID } from '../content/missions';
import { SKILL_BY_ID } from '../content/skills';
import type { ExportData, Experience } from '../domain/schemas';
import { formatShort } from './dates';

const PLEASURE: Record<string, string> = { gostei: 'gostei', neutro: 'neutro', 'nao-gostei': 'não gostei', 'nao-percebi': 'não consegui perceber' };
export const STATUS_LABEL: Record<string, string> = { explorando: 'explorando', 'quero-manter': 'quero manter', 'nao-faz-sentido-agora': 'não faz sentido agora' };
export const TYPE_LABEL: Record<string, string> = { valor: 'Valores', interesse: 'Interesses', necessidade: 'Necessidades', limite: 'Limites' };

export function experienceTitle(e: Experience, data?: Pick<ExportData, 'missionInstances'>): string {
  if (e.title) return e.title;
  if (e.activityId) return ACTIVITY_BY_ID.get(e.activityId)?.title ?? 'Experiência';
  const inst = e.missionId ? data?.missionInstances.find((m) => m.id === e.missionId) : undefined;
  return (inst && MISSION_BY_ID.get(inst.templateId)?.title) || 'Experiência';
}

/** Neutraliza fórmulas ao abrir em planilhas e escapa o campo CSV. */
function cell(v: unknown): string {
  let s = v === undefined || v === null ? '' : String(v);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

/** CSV único em formato "linha do tempo": data, tipo, título, detalhe. */
export function toCsv(d: ExportData): string {
  const rows: [string, string, string, string][] = [];
  for (const c of d.checkIns) rows.push([c.date, 'check-in', '', [c.energy && `energia ${c.energy}`, c.emotionIntensity && `intensidade ${c.emotionIntensity}`, c.sleepHours !== undefined && `sono ${c.sleepHours}h`, c.sleepQuality && `qualidade ${c.sleepQuality}`].filter(Boolean).join('; ')]);
  for (const e of d.experiences) rows.push([e.date, 'experiência', experienceTitle(e, d), [e.pleasure && PLEASURE[e.pleasure], e.note].filter(Boolean).join(' — ')]);
  for (const e of d.evidence) rows.push([e.date, 'evidência', '', e.text]);
  for (const e of d.diaryEntries) rows.push([e.date, 'diário', e.tags.join(', '), e.text]);
  for (const s of d.skillSessions) rows.push([s.date, 'ferramenta', SKILL_BY_ID.get(s.skillId)?.title ?? s.skillId, Object.entries(s.fields ?? {}).map(([k, v]) => `${k}: ${v}`).join('; ')]);
  for (const m of d.missionInstances) rows.push([m.localDate, 'missão', MISSION_BY_ID.get(m.templateId)?.title ?? m.templateId, m.status]);
  for (const w of d.weeklyReviews) rows.push([w.periodEnd, 'revisão semanal', w.nextStep ?? '', w.observations.join(' | ')]);
  for (const i of d.identityItems) rows.push([i.updatedAt.slice(0, 10), `mapa: ${i.type}`, i.label, STATUS_LABEL[i.status] ?? i.status]);
  rows.sort((a, b) => a[0].localeCompare(b[0]));
  return '﻿' + [['data', 'tipo', 'titulo', 'detalhe'], ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
}

/** Relatório legível (texto puro) para a usuária ler ou compartilhar por vontade própria. Sem scores clínicos. */
export function toReport(d: ExportData, appName: string, today: string): string {
  const L: string[] = [];
  L.push(`${appName} — relatório pessoal`, `Gerado em ${formatShort(today)}`, '');
  L.push('Este relatório reúne registros feitos por mim no aplicativo. Não contém pontuações,', 'diagnósticos nem avaliações clínicas. Compartilhar é decisão minha.', '');

  L.push('MAPA DE IDENTIDADE');
  for (const type of ['valor', 'interesse', 'necessidade', 'limite']) {
    const items = d.identityItems.filter((i) => i.type === type);
    if (items.length === 0) continue;
    L.push(`  ${TYPE_LABEL[type]}:`);
    for (const i of items) L.push(`    - ${i.label} (${STATUS_LABEL[i.status]})`);
  }
  if (d.identityItems.length === 0) L.push('  (sem itens)');
  L.push('');

  L.push('EVIDÊNCIAS');
  for (const e of [...d.evidence].sort((a, b) => a.date.localeCompare(b.date))) {
    const links = e.itemIds.map((id) => d.identityItems.find((i) => i.id === id)?.label).filter(Boolean).join(', ');
    L.push(`  ${formatShort(e.date)} — ${e.text}${links ? ` [${links}]` : ''}`);
  }
  if (d.evidence.length === 0) L.push('  (sem registros)');
  L.push('');

  L.push('EXPERIÊNCIAS');
  for (const e of [...d.experiences].sort((a, b) => a.date.localeCompare(b.date))) {
    L.push(`  ${formatShort(e.date)} — ${experienceTitle(e, d)}${e.pleasure ? `: ${PLEASURE[e.pleasure]}` : ''}${e.note ? ` — ${e.note}` : ''}`);
  }
  if (d.experiences.length === 0) L.push('  (sem registros)');
  L.push('');

  L.push('CHECK-INS (descritivos)');
  for (const c of [...d.checkIns].sort((a, b) => a.date.localeCompare(b.date))) {
    const parts = [c.energy && `energia ${c.energy}`, c.emotionIntensity && `intensidade emocional ${c.emotionIntensity}`, c.sleepHours !== undefined && `sono ${c.sleepHours} h`, c.sleepQuality && `qualidade do sono ${c.sleepQuality}`].filter(Boolean);
    L.push(`  ${formatShort(c.date)} — ${parts.join('; ') || 'sem detalhes'}`);
  }
  if (d.checkIns.length === 0) L.push('  (sem registros)');
  L.push('');

  L.push('PLANOS PARA OBSTÁCULOS');
  for (const p of d.copingPlans) L.push(`  Se ${p.trigger}, então ${p.action}${p.alternative ? `; ou então ${p.alternative}` : ''}.`);
  if (d.copingPlans.length === 0) L.push('  (sem registros)');
  L.push('');

  L.push('REVISÕES SEMANAIS');
  for (const w of d.weeklyReviews) {
    L.push(`  ${formatShort(w.periodStart)} a ${formatShort(w.periodEnd)}`);
    for (const o of w.observations) L.push(`    - ${o}`);
    if (w.nextStep) L.push(`    Próximo passo escolhido: ${w.nextStep}`);
  }
  if (d.weeklyReviews.length === 0) L.push('  (sem registros)');
  L.push('', 'As entradas livres do diário não entram neste relatório. Elas estão na exportação JSON/CSV.');
  return L.join('\n');
}

export function download(filename: string, content: string, mime: string): void {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
