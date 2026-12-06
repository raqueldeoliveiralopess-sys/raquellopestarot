import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card, Confirm, Empty, PageTitle, TextField } from '../components/ui';
import { QUICK_SKILLS, SKILLS, SKILL_BY_ID } from '../content/skills';
import { db } from '../db/db';
import { nowIso, toLocalDate } from '../lib/dates';
import { newId } from '../lib/ids';

export function Tools() {
  const plans = useLiveQuery(() => db.copingPlans.toArray(), []);
  const [del, setDel] = useState<string>();
  return (
    <>
      <PageTitle sub="Cartões de uso imediato. Funcionam sem internet, e dá para sair a qualquer momento.">Ferramentas</PageTitle>
      <Link className="btn btn-primary btn-block" to="/ferramentas/rapido">Modo rápido: uma ferramenta agora</Link>
      <Card label="Todas as ferramentas">
        <ul className="list">
          {SKILLS.map((s) => (
            <li key={s.id}>
              <Link to={`/ferramentas/${s.id}`} className="tool-link"><strong>{s.title}</strong></Link>
              <p className="muted">{s.summary}</p>
              <span className="tag">{s.origin === 'original' ? 'Habilidade DBT' : 'Adaptação autoral'}</span>
            </li>
          ))}
        </ul>
      </Card>
      <Card label="Meus planos para obstáculos">
        <h2>Meus planos para obstáculos</h2>
        {plans && plans.length === 0 && <Empty title="Nenhum plano ainda.">Use “Plano para obstáculos” para combinar antes o que fazer se algo atrapalhar.</Empty>}
        <ul className="list">
          {(plans ?? []).map((p) => (
            <li key={p.id}>
              <p className="pre">Se {p.trigger}, então {p.action}{p.alternative ? `; ou então ${p.alternative}` : ''}.</p>
              <button type="button" className="btn btn-quiet" onClick={() => setDel(p.id)}>Excluir plano</button>
            </li>
          ))}
        </ul>
      </Card>
      <Confirm open={!!del} title="Excluir este plano?" body="O plano é apagado deste aparelho." confirmLabel="Excluir" onCancel={() => setDel(undefined)} onConfirm={() => { if (del) void db.copingPlans.delete(del); setDel(undefined); }} />
    </>
  );
}

export function ToolRunner() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const quick = id === 'rapido';
  const [quickIndex, setQuickIndex] = useState(0);
  const skill = quick ? QUICK_SKILLS[quickIndex % QUICK_SKILLS.length] : SKILL_BY_ID.get(id);
  const [stepIndex, setStepIndex] = useState(0);
  const [fields, setFields] = useState<Record<string, string>>({});

  if (!skill) return <Empty title="Ferramenta não encontrada."><Link to="/ferramentas">Voltar às ferramentas</Link></Empty>;
  const step = skill.steps[Math.min(stepIndex, skill.steps.length - 1)]!;
  const last = stepIndex >= skill.steps.length - 1;
  const filled = Object.fromEntries(Object.entries(fields).filter(([, v]) => v.trim()));
  const hasContent = Object.keys(filled).length > 0;
  const isPlan = skill.id === 'cope-ahead';
  const canSave = isPlan ? !!filled.trigger && !!filled.action : hasContent;
  const exit = () => navigate('/ferramentas');

  const save = async () => {
    const date = toLocalDate();
    await db.transaction('rw', db.skillSessions, db.copingPlans, async () => {
      await db.skillSessions.add({ id: newId(), skillId: skill.id, date, fields: filled, createdAt: nowIso() });
      if (isPlan) await db.copingPlans.add({ id: newId(), trigger: filled.trigger!, action: filled.action!, alternative: filled.alternative ?? '', createdAt: nowIso() });
    });
    exit();
  };

  return (
    <>
      <div className="row between">
        <p className="eyebrow">{quick ? 'Modo rápido' : 'Ferramenta'}</p>
        <button type="button" className="btn" onClick={exit}>Sair sem salvar</button>
      </div>
      <Card tone="rosa" label={skill.title}>
        <h1>{skill.title}</h1>
        <p className="muted">{skill.summary}</p>
        <p className="progress" aria-live="polite">Passo {stepIndex + 1} de {skill.steps.length}</p>
        <h2>{step.label}</h2>
        <p className="step">{step.text}</p>
        {step.example && <p className="muted small">{step.example}</p>}
        {step.field && (
          <TextField key={step.field} label="Se quiser, escreva (opcional)" value={fields[step.field] ?? ''} multiline
            onChange={(v) => setFields({ ...fields, [step.field!]: v })} />
        )}
        <div className="row">
          {stepIndex > 0 && <button type="button" className="btn" onClick={() => setStepIndex(stepIndex - 1)}>Anterior</button>}
          {!last && <button type="button" className="btn btn-primary" onClick={() => setStepIndex(stepIndex + 1)}>Próximo</button>}
          {last && <button type="button" className="btn btn-primary" onClick={exit}>Concluir sem salvar</button>}
          {last && <button type="button" className="btn" disabled={!canSave} onClick={save}>{isPlan ? 'Salvar plano' : 'Salvar registro'}</button>}
        </div>
        {last && !canSave && <p className="muted small">{isPlan ? 'Para salvar o plano, preencha “Se acontecer…” e “…então eu…”.' : 'Só há o que salvar se você tiver escrito algo. Usar a ferramenta sem registrar vale igual.'}</p>}
      </Card>
      {quick && (
        <button type="button" className="btn btn-quiet" onClick={() => { setQuickIndex(quickIndex + 1); setStepIndex(0); setFields({}); }}>Tentar outra ferramenta</button>
      )}
      <p className="muted small">{skill.originNote}</p>
    </>
  );
}
