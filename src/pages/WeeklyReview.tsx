import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Chips, PageTitle } from '../components/ui';
import { SKILL_BY_ID } from '../content/skills';
import { db } from '../db/db';
import { NEXT_STEPS, weeklyObservations } from '../engine/weekly';
import { addDays, formatShort, nowIso, weekRange } from '../lib/dates';
import { experienceTitle } from '../lib/exportFormats';
import { newId } from '../lib/ids';

export function WeeklyReviewPage({ today }: { today: string }) {
  const [offset, setOffset] = useState(0);
  const { start, end } = weekRange(addDays(today, -7 * offset));
  const data = useLiveQuery(async () => ({
    experiences: await db.experiences.where('date').between(start, end, true, true).toArray(),
    checkIns: await db.checkIns.where('date').between(start, end, true, true).toArray(),
    skillSessions: await db.skillSessions.where('date').between(start, end, true, true).toArray(),
    diaryEntries: await db.diaryEntries.where('date').between(start, end, true, true).toArray(),
    skillUses: await db.skillUses.where('date').between(start, end, true, true).toArray(),
    missionInstances: await db.missionInstances.toArray(),
  }), [start, end]);
  const reviews = useLiveQuery(() => db.weeklyReviews.orderBy('periodStart').reverse().toArray(), []);
  const [next, setNext] = useState<string>();

  const observations = useMemo(() => (data ? weeklyObservations(data, start, end, (e) => experienceTitle(e, data), (id) => SKILL_BY_ID.get(id)?.title ?? 'Ferramenta') : []), [data, start, end]);
  const saved = reviews?.find((r) => r.periodStart === start);
  const save = async () => {
    await db.weeklyReviews.put({ id: saved?.id ?? newId(), periodStart: start, periodEnd: end, observations, nextStep: next, createdAt: nowIso() });
    setNext(undefined);
  };

  return (
    <>
      <PageTitle sub="Opcional. No máximo três observações factuais e, se quiser, uma escolha de próximo passo.">Revisão semanal</PageTitle>
      <div className="row between">
        <button type="button" className="btn btn-quiet" onClick={() => setOffset(offset + 1)}>Semana anterior</button>
        <strong aria-live="polite">{formatShort(start)} a {formatShort(end)}</strong>
        <button type="button" className="btn btn-quiet" disabled={offset === 0} onClick={() => setOffset(offset - 1)}>Semana seguinte</button>
      </div>
      <Card label="Observações da semana">
        <h2>O que os registros mostram</h2>
        <ul>{observations.map((o) => <li key={o}>{o}</li>)}</ul>
        <p className="muted small">São contagens do que você registrou — não uma avaliação de você nem da sua semana.</p>
        <Chips label="Próximo passo (opcional)" options={NEXT_STEPS.map((s) => ({ value: s, label: s }))} value={next ?? saved?.nextStep} onChange={setNext} />
        <button type="button" className="btn btn-primary" onClick={save}>{saved ? 'Atualizar revisão' : 'Guardar revisão'}</button>
        {saved && <p role="status" className="muted small">Revisão desta semana guardada{saved.nextStep ? `: ${saved.nextStep}` : ''}.</p>}
      </Card>
      {reviews && reviews.length > 0 && (
        <Card label="Revisões guardadas">
          <h2>Revisões guardadas</h2>
          <ul className="list">
            {reviews.map((r) => (
              <li key={r.id}>
                <p className="eyebrow">{formatShort(r.periodStart)} a {formatShort(r.periodEnd)}</p>
                <ul>{r.observations.map((o) => <li key={o}>{o}</li>)}</ul>
                {r.nextStep && <p>Próximo passo escolhido: {r.nextStep}</p>}
                <button type="button" className="link small" onClick={() => db.weeklyReviews.delete(r.id)}>Excluir revisão</button>
              </li>
            ))}
          </ul>
        </Card>
      )}
      <Link className="btn btn-quiet" to="/diario">Voltar ao diário</Link>
    </>
  );
}
