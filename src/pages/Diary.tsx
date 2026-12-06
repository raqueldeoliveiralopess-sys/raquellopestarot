import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ExperienceForm } from '../components/ExperienceForm';
import { Card, Chips, Confirm, Empty, PageTitle, TextField } from '../components/ui';
import { MISSION_BY_ID } from '../content/missions';
import { SKILL_BY_ID } from '../content/skills';
import { db } from '../db/db';
import { deleteExperience, deleteMissionInstance } from '../db/repo';
import { formatLong, monthGrid, nowIso, parseLocalDate } from '../lib/dates';
import { experienceTitle } from '../lib/exportFormats';
import { newId } from '../lib/ids';
import { PLEASURE_OPTIONS } from './Today';

type Kind = 'diario' | 'experiencia' | 'evidencia' | 'ferramenta' | 'checkin' | 'missao';
interface Row { key: string; kind: Kind; date: string; at: string; title: string; body?: string; tags?: string[]; remove: () => Promise<unknown> }
const KINDS: { value: Kind; label: string }[] = [
  { value: 'diario', label: 'Diário' }, { value: 'experiencia', label: 'Experiências' }, { value: 'evidencia', label: 'Evidências' },
  { value: 'ferramenta', label: 'Ferramentas' }, { value: 'checkin', label: 'Check-ins' }, { value: 'missao', label: 'Missões' },
];
const KIND_ONE: Record<Kind, string> = { diario: 'Diário', experiencia: 'Experiência', evidencia: 'Evidência', ferramenta: 'Ferramenta', checkin: 'Check-in', missao: 'Missão' };
const MISSION_STATUS: Record<string, string> = { iniciada: 'começada', concluida: 'feita', descanso: 'descanso escolhido', 'nao-hoje': 'deixada para outro dia' };

export function Diary({ today }: { today: string }) {
  const data = useLiveQuery(async () => ({
    diary: await db.diaryEntries.toArray(),
    experiences: await db.experiences.toArray(),
    evidence: await db.evidence.toArray(),
    sessions: await db.skillSessions.toArray(),
    checkIns: await db.checkIns.toArray(),
    missions: await db.missionInstances.toArray(),
  }), []);
  const [form, setForm] = useState<'entrada' | 'experiencia'>();
  const [text, setText] = useState('');
  const [tags, setTags] = useState('');
  const [kind, setKind] = useState<Kind>();
  const [tag, setTag] = useState<string>();
  const [del, setDel] = useState<Row>();
  const [month, setMonth] = useState(() => { const d = parseLocalDate(today); return { y: d.getFullYear(), m: d.getMonth() }; });

  const rows = useMemo<Row[]>(() => {
    if (!data) return [];
    const out: Row[] = [];
    for (const e of data.diary) out.push({ key: `d${e.id}`, kind: 'diario', date: e.date, at: e.createdAt, title: 'Entrada', body: e.text, tags: e.tags, remove: () => db.diaryEntries.delete(e.id) });
    for (const e of data.experiences) out.push({ key: `x${e.id}`, kind: 'experiencia', date: e.date, at: e.createdAt, title: experienceTitle(e, { missionInstances: data.missions }), body: [e.before && `Antes: ${e.before}`, e.pleasure && PLEASURE_OPTIONS.find((p) => p.value === e.pleasure)?.label, e.note].filter(Boolean).join(' — '), remove: () => deleteExperience(e.id) });
    for (const e of data.evidence) out.push({ key: `e${e.id}`, kind: 'evidencia', date: e.date, at: e.createdAt, title: 'Evidência', body: e.text, remove: () => db.evidence.delete(e.id) });
    for (const s of data.sessions) out.push({ key: `s${s.id}`, kind: 'ferramenta', date: s.date, at: s.createdAt, title: SKILL_BY_ID.get(s.skillId)?.title ?? 'Ferramenta', body: Object.values(s.fields ?? {}).join('\n'), remove: () => db.skillSessions.delete(s.id) });
    for (const c of data.checkIns) out.push({ key: `c${c.id}`, kind: 'checkin', date: c.date, at: c.createdAt, title: 'Check-in', body: [c.energy && `energia ${c.energy}`, c.emotionIntensity && `intensidade emocional ${c.emotionIntensity}`, c.sleepHours !== undefined && `sono ${c.sleepHours} h`, c.sleepQuality && `qualidade do sono ${c.sleepQuality}`, c.availableMinutes && `${c.availableMinutes} min disponíveis`].filter(Boolean).join(' · '), remove: () => db.checkIns.delete(c.id) });
    for (const m of data.missions) if (MISSION_STATUS[m.status]) out.push({ key: `m${m.id}`, kind: 'missao', date: m.localDate, at: m.createdAt, title: MISSION_BY_ID.get(m.templateId)?.title ?? 'Missão', body: MISSION_STATUS[m.status], remove: () => deleteMissionInstance(m.id) });
    return out.sort((a, b) => b.date.localeCompare(a.date) || b.at.localeCompare(a.at));
  }, [data]);

  const allTags = useMemo(() => [...new Set(rows.flatMap((r) => r.tags ?? []))].sort(), [rows]);
  const shown = rows.filter((r) => (!kind || r.kind === kind) && (!tag || r.tags?.includes(tag)));
  const withRecords = useMemo(() => new Set(rows.map((r) => r.date)), [rows]);
  const grid = monthGrid(month.y, month.m);
  const monthLabel = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(new Date(month.y, month.m, 1, 12));
  const shift = (n: number) => { const d = new Date(month.y, month.m + n, 1, 12); setMonth({ y: d.getFullYear(), m: d.getMonth() }); };

  const saveEntry = async () => {
    const list = [...new Set(tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 20);
    await db.diaryEntries.add({ id: newId(), date: today, text: text.trim(), tags: list, createdAt: nowIso() });
    setText(''); setTags(''); setForm(undefined);
  };

  let lastDate = '';
  return (
    <>
      <PageTitle sub="Entradas privadas e registros mínimos. Tudo fica neste aparelho.">Diário</PageTitle>
      <div className="row">
        <button type="button" className="btn btn-primary" onClick={() => setForm('entrada')}>Nova entrada</button>
        <button type="button" className="btn" onClick={() => setForm('experiencia')}>Registrar experiência</button>
        <Link className="btn btn-quiet" to="/diario/semana">Revisão semanal</Link>
      </div>

      {form === 'entrada' && (
        <Card label="Nova entrada">
          <TextField label="Escreva livremente" value={text} onChange={setText} multiline maxLength={20000} />
          <TextField label="Marcadores (opcional, separados por vírgula)" value={tags} onChange={setTags} maxLength={200} />
          <div className="row">
            <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={saveEntry}>Salvar entrada</button>
            <button type="button" className="btn btn-quiet" onClick={() => setForm(undefined)}>Cancelar</button>
          </div>
        </Card>
      )}
      {form === 'experiencia' && <Card label="Registrar experiência"><ExperienceForm onDone={() => setForm(undefined)} /></Card>}

      <details>
        <summary>Calendário</summary>
        <div className="row between">
          <button type="button" className="btn btn-quiet" onClick={() => shift(-1)}>Mês anterior</button>
          <strong aria-live="polite">{monthLabel}</strong>
          <button type="button" className="btn btn-quiet" onClick={() => shift(1)}>Próximo mês</button>
        </div>
        <div className="calendar" role="list" aria-label={`Dias de ${monthLabel}`}>
          {['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
          {Array.from({ length: grid.blanks }, (_, i) => <span key={`b${i}`} />)}
          {grid.days.map((d) => (
            <span key={d} role="listitem" className={`day${withRecords.has(d) ? ' has' : ''}${d === today ? ' today' : ''}`} aria-label={`${Number(d.slice(8))}${withRecords.has(d) ? ', com registro' : ', sem registro'}${d === today ? ', hoje' : ''}`}>
              {Number(d.slice(8))}
            </span>
          ))}
        </div>
        <p className="muted small">Dias marcados têm algum registro. Dias sem registro são só dias sem registro.</p>
      </details>

      {rows.length > 0 && (
        <details>
          <summary>Filtros</summary>
          <Chips label="Tipo" options={KINDS} value={kind} onChange={setKind} />
          {allTags.length > 0 && <Chips label="Marcador" options={allTags.map((t) => ({ value: t, label: t }))} value={tag} onChange={setTag} />}
        </details>
      )}

      {data && rows.length === 0 && <Empty title="Ainda não há registros.">Quando você escrever uma entrada ou registrar uma experiência, ela aparece aqui em ordem de data.</Empty>}
      {rows.length > 0 && shown.length === 0 && <Empty title="Nenhum registro com esses filtros." />}

      {shown.length > 0 && (
        <Card label="Linha do tempo">
          <h2>Linha do tempo</h2>
          <ul className="list">
            {shown.map((r) => {
              const head = r.date !== lastDate;
              lastDate = r.date;
              return (
                <li key={r.key}>
                  {head && <p className="eyebrow">{formatLong(r.date)}</p>}
                  <p><span className="tag">{KIND_ONE[r.kind]}</span>{r.kind !== 'diario' && r.kind !== 'evidencia' && <strong>{r.title}</strong>}</p>
                  {r.body && <p className="pre">{r.body}</p>}
                  {r.tags && r.tags.length > 0 && <p>{r.tags.map((t) => <span key={t} className="tag">{t}</span>)}</p>}
                  <button type="button" className="link small" aria-label={`Excluir ${KIND_ONE[r.kind].toLowerCase()} de ${formatLong(r.date)}`} onClick={() => setDel(r)}>Excluir</button>
                </li>
              );
            })}
          </ul>
        </Card>
      )}
      <Confirm open={!!del} title="Excluir este registro?" body="Ele é apagado deste aparelho e não dá para recuperar. Outros registros ligados a ele continuam guardados." confirmLabel="Excluir"
        onCancel={() => setDel(undefined)} onConfirm={() => { void del?.remove(); setDel(undefined); }} />
    </>
  );
}
