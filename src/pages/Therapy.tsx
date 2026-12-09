import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Confirm, PageTitle, TextField } from '../components/ui';
import { MODULE_LABEL, MODULE_ORDER, SKILLS, SKILL_BY_ID } from '../content/skills';
import { db } from '../db/db';
import { addTherapyNote, toggleTherapyNote, updateSettings } from '../db/repo';
import type { Settings, TherapyNote } from '../domain/schemas';
import { sessionSummary } from '../engine/session';
import { addDays, formatShort } from '../lib/dates';

const WEEKDAYS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const LEVEL = { baixa: 'baixa', media: 'média', alta: 'alta' } as const;

function Notes({ kind, title, about, addLabel, notes }: { kind: TherapyNote['kind']; title: string; about: string; addLabel: string; notes: TherapyNote[] }) {
  const [text, setText] = useState('');
  const [del, setDel] = useState<string>();
  const list = notes.filter((n) => n.kind === kind);
  const open = list.filter((n) => !n.done);
  const done = list.filter((n) => n.done);
  const item = (n: TherapyNote) => (
    <li key={n.id}>
      <p className="pre">{n.text}</p>
      <div className="row no-print">
        <button type="button" className="btn btn-quiet" aria-pressed={!!n.done} onClick={() => toggleTherapyNote(n.id)}>
          {kind === 'tarefa' ? (n.done ? 'Feita (tocar desfaz)' : 'Marcar como feita') : (n.done ? 'Já conversei (tocar desfaz)' : 'Já conversei sobre isso')}
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setDel(n.id)}>Excluir</button>
      </div>
    </li>
  );
  return (
    <Card label={title}>
      <h2>{title}</h2>
      <p className="muted">{about}</p>
      {open.length > 0 && <ul className="list">{open.map(item)}</ul>}
      <div className="no-print">
        <TextField label={addLabel} value={text} multiline onChange={setText} />
        <button type="button" className="btn" disabled={!text.trim()} onClick={async () => { await addTherapyNote(kind, text); setText(''); }}>Guardar</button>
      </div>
      {done.length > 0 && (
        <details className="no-print">
          <summary>{kind === 'tarefa' ? 'Tarefas feitas' : 'Já conversados'} ({done.length})</summary>
          <ul className="list">{done.map(item)}</ul>
        </details>
      )}
      <Confirm open={!!del} title="Excluir esta anotação?" body="Ela é apagada deste aparelho." confirmLabel="Excluir" onCancel={() => setDel(undefined)} onConfirm={() => { if (del) void db.therapyNotes.delete(del); setDel(undefined); }} />
    </Card>
  );
}

export function Therapy({ settings, today }: { settings: Settings; today: string }) {
  const notes = useLiveQuery(() => db.therapyNotes.orderBy('id').toArray(), []);
  const from = addDays(today, -6);
  const data = useLiveQuery(async () => ({
    skillUses: await db.skillUses.where('date').between(from, today, true, true).toArray(),
    skillSessions: await db.skillSessions.where('date').between(from, today, true, true).toArray(),
    checkIns: await db.checkIns.where('date').between(from, today, true, true).toArray(),
  }), [from, today]);
  const [name, setName] = useState(settings.therapistName ?? '');
  const [pick, setPick] = useState('');
  const focus = (settings.focusSkillIds ?? []).filter((id) => SKILL_BY_ID.has(id));
  const summary = data ? sessionSummary(data, today) : [];
  const sorted = [...(notes ?? [])].sort((a, b) => a.createdAt.localeCompare(b.createdAt));

  return (
    <>
      <PageTitle sub="Um apoio entre uma sessão e outra. Quem conduz a terapia é você com quem te acompanha; o que for combinado na sessão vale mais do que qualquer sugestão do aplicativo.">Minha terapia</PageTitle>

      <Card label="Sessões">
        <h2>Sessões</h2>
        <div className="no-print">
          <TextField label="Quem me acompanha (opcional)" value={name} maxLength={80} onChange={setName} hint="Fica só neste aparelho." />
          <button type="button" className="btn" disabled={name.trim() === (settings.therapistName ?? '')} onClick={() => updateSettings({ therapistName: name.trim() || undefined })}>Salvar nome</button>
          <div className="field">
            <label className="field-label" htmlFor="dia-sessao">Dia da sessão (opcional)</label>
            <select id="dia-sessao" className="kind-select" value={settings.sessionWeekday ?? ''} onChange={(e) => updateSettings({ sessionWeekday: e.target.value === '' ? undefined : Number(e.target.value) })}>
              <option value="">Sem dia fixo</option>
              {WEEKDAYS.map((w, i) => <option key={w} value={i}>{w}</option>)}
            </select>
          </div>
        </div>
        {settings.therapistName && <p>Acompanhamento: <strong>{settings.therapistName}</strong>{settings.sessionWeekday !== undefined && ` · sessão: ${WEEKDAYS[settings.sessionWeekday]!.toLowerCase()}`}</p>}
      </Card>

      <Card label="Habilidades em treino">
        <h2>Habilidades em treino</h2>
        <p className="muted">Escolha aqui as habilidades que vocês estão treinando nas sessões. Enquanto houver alguma, a habilidade do dia vem desta lista, e não da trilha de 24 semanas.</p>
        {focus.length > 0 && (
          <ul className="list">
            {focus.map((id) => (
              <li key={id}>
                <Link to={`/ferramentas/${id}`} className="tool-link"><strong>{SKILL_BY_ID.get(id)!.title}</strong></Link>
                <span className="tag">{MODULE_LABEL[SKILL_BY_ID.get(id)!.module].name}</span>
                <button type="button" className="btn btn-quiet no-print" onClick={() => updateSettings({ focusSkillIds: focus.filter((x) => x !== id) })}>Tirar da lista: {SKILL_BY_ID.get(id)!.title}</button>
              </li>
            ))}
          </ul>
        )}
        <div className="field no-print">
          <label className="field-label" htmlFor="hab-treino">Acrescentar habilidade</label>
          <select id="hab-treino" className="kind-select" value={pick} onChange={(e) => setPick(e.target.value)}>
            <option value="">Escolher…</option>
            {MODULE_ORDER.map((m) => (
              <optgroup key={m} label={MODULE_LABEL[m].name}>
                {SKILLS.filter((s) => s.module === m && !focus.includes(s.id)).map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
              </optgroup>
            ))}
          </select>
          <button type="button" className="btn" disabled={!pick || focus.length >= 12} onClick={async () => { await updateSettings({ focusSkillIds: [...focus, pick] }); setPick(''); }}>Acrescentar</button>
        </div>
      </Card>

      <Notes kind="tarefa" title="Tarefas combinadas na sessão" about="O que ficou combinado para praticar até a próxima sessão. Você pode adaptar ou conversar sobre o que não coube." addLabel="Nova tarefa combinada" notes={sorted} />
      <Notes kind="levar" title="Para levar à próxima sessão" about="Situações, dúvidas ou algo que você quer contar. Anote quando lembrar, para não depender da memória na hora." addLabel="Novo assunto para levar" notes={sorted} />

      <Card label="Resumo dos últimos 7 dias">
        <h2>Resumo dos últimos 7 dias</h2>
        <p className="muted">Só o que você registrou, dia a dia, para mostrar na sessão se quiser. Dia sem registro é só um dia sem registro.</p>
        <ul className="list">
          {summary.map((d) => (
            <li key={d.date}>
              <strong>{formatShort(d.date)}</strong>
              <p>{d.skillIds.length > 0 ? d.skillIds.map((id) => SKILL_BY_ID.get(id)?.title ?? id).join(', ') : 'Sem habilidade registrada.'}</p>
              {(d.emotion || d.energy || d.sleepHours !== undefined) && (
                <p className="muted small">
                  {[d.emotion && `intensidade emocional ${LEVEL[d.emotion]}`, d.energy && `energia ${LEVEL[d.energy]}`, d.sleepHours !== undefined && `sono ${d.sleepHours} h`].filter(Boolean).join(' · ')}
                </p>
              )}
            </li>
          ))}
        </ul>
        <button type="button" className="btn no-print" onClick={() => window.print()}>Imprimir ou salvar em PDF</button>
        <p className="muted small no-print">O aplicativo não envia nada a ninguém. Mostrar ou não é escolha sua.</p>
      </Card>
      <Link className="btn btn-quiet no-print" to="/">Voltar para hoje</Link>
    </>
  );
}
