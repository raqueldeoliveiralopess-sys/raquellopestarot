import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { ExperienceForm } from '../components/ExperienceForm';
import { Card, Chips, Empty, PageTitle } from '../components/ui';
import { ACTIVITIES, ACTIVITY_INTERESTS, type Activity } from '../content/activities';
import { db } from '../db/db';
import type { ActivityState, Level, Settings } from '../domain/schemas';
import { formatDayMonth } from '../lib/dates';

type View = 'todos' | 'favoritos' | 'depois' | 'arquivados';
const VIEWS: { value: View; label: string }[] = [{ value: 'todos', label: 'Todos' }, { value: 'favoritos', label: 'Favoritos' }, { value: 'depois', label: 'Para depois' }, { value: 'arquivados', label: 'Arquivados' }];
const TIME = [2, 5, 10, 20].map((m) => ({ value: m, label: `até ${m} min` }));
const ENERGY: { value: Level; label: string }[] = [{ value: 'baixa', label: 'Baixa' }, { value: 'media', label: 'Média' }, { value: 'alta', label: 'Alta' }];
const PLACE = [{ value: 'casa' as const, label: 'Em casa' }, { value: 'fora' as const, label: 'Fora' }];
const COMPANY = [{ value: 'sozinha' as const, label: 'Sozinha' }, { value: 'acompanhada' as const, label: 'Com alguém' }];

const toggle = (id: string, s: ActivityState | undefined, key: 'favorite' | 'saved' | 'archived') =>
  db.activityStates.put({ activityId: id, ...s, [key]: !s?.[key] });

export function Discover({ settings }: { settings: Settings }) {
  const states = useLiveQuery(() => db.activityStates.toArray(), []);
  const experiences = useLiveQuery(() => db.experiences.toArray(), []);
  const [view, setView] = useState<View>('todos');
  const [minutes, setMinutes] = useState<number>();
  const [energy, setEnergy] = useState<Level>();
  const [interest, setInterest] = useState<string>();
  const [place, setPlace] = useState<'casa' | 'fora'>();
  const [company, setCompany] = useState<'sozinha' | 'acompanhada'>();
  const [trying, setTrying] = useState<string>();

  const stateOf = useMemo(() => new Map((states ?? []).map((s) => [s.activityId, s])), [states]);
  const byActivity = useMemo(() => {
    const m = new Map<string, NonNullable<typeof experiences>>();
    for (const e of experiences ?? []) if (e.activityId) m.set(e.activityId, [...(m.get(e.activityId) ?? []), e]);
    return m;
  }, [experiences]);

  const list = ACTIVITIES.filter((a) => {
    const s = stateOf.get(a.id);
    if (view === 'arquivados') return !!s?.archived;
    if (s?.archived) return false;
    if (view === 'favoritos' && !s?.favorite) return false;
    if (view === 'depois' && !s?.saved) return false;
    if (minutes && a.minutes > minutes) return false;
    if (energy && !a.energy.includes(energy)) return false;
    if (interest && a.interest !== interest) return false;
    if (place && a.place !== 'qualquer' && a.place !== place) return false;
    if (company && a.company !== 'qualquer' && a.company !== company) return false;
    return true;
  }).sort((a, b) => Number(settings.interests.includes(b.interest)) - Number(settings.interests.includes(a.interest)));

  const card = (a: Activity) => {
    const s = stateOf.get(a.id);
    const done = byActivity.get(a.id) ?? [];
    const liked = done.filter((e) => e.pleasure === 'gostei').sort((x, y) => y.date.localeCompare(x.date))[0];
    return (
      <li key={a.id}>
        <h3>{a.title}</h3>
        <p className="muted">{a.description}</p>
        <p className="meta">{a.minutes} min · {a.interest} · {a.place === 'qualquer' ? 'qualquer lugar' : a.place === 'casa' ? 'em casa' : 'fora'}{a.company === 'acompanhada' ? ' · com alguém (opcional)' : ''}</p>
        {done.length > 0 && <p className="small">Você experimentou {done.length === 1 ? '1 vez' : `${done.length} vezes`}.{liked ? ` Gostou em ${formatDayMonth(liked.date)}. Se quiser, repita em outro horário ou lugar — o gosto pode mudar, e tudo bem.` : ''}</p>}
        {trying === a.id
          ? <ExperienceForm activityId={a.id} interest={a.interest} fixedTitle={a.title} onDone={() => setTrying(undefined)} />
          : (
            <div className="row">
              <button type="button" className="btn btn-primary" aria-label={`${done.length > 0 ? 'Repetir' : 'Experimentar'}: ${a.title}`} onClick={() => setTrying(a.id)}>{done.length > 0 ? 'Repetir' : 'Experimentar'}</button>
              <button type="button" className="btn btn-quiet" aria-pressed={!!s?.favorite} aria-label={`Favoritar: ${a.title}`} onClick={() => toggle(a.id, s, 'favorite')}>{s?.favorite ? '★ Favorito' : '☆ Favoritar'}</button>
              <button type="button" className="btn btn-quiet" aria-pressed={!!s?.saved} aria-label={`Salvar para depois: ${a.title}`} onClick={() => toggle(a.id, s, 'saved')}>{s?.saved ? 'Salvo para depois' : 'Para depois'}</button>
              <button type="button" className="btn btn-quiet" aria-label={`${s?.archived ? 'Desarquivar' : 'Arquivar'}: ${a.title}`} onClick={() => toggle(a.id, s, 'archived')}>{s?.archived ? 'Desarquivar' : 'Arquivar'}</button>
            </div>
          )}
      </li>
    );
  };

  return (
    <>
      <PageTitle sub="Experimentos gratuitos e simples. Experimentar não é se comprometer.">Descobrir</PageTitle>
      <Chips label="Mostrar" options={VIEWS} value={view} allowClear={false} onChange={(v) => v && setView(v)} />
      {view !== 'arquivados' && (
        <details>
          <summary>Filtros</summary>
          <Chips label="Tempo" options={TIME} value={minutes} onChange={setMinutes} />
          <Chips label="Energia" options={ENERGY} value={energy} onChange={setEnergy} />
          <Chips label="Interesse" options={ACTIVITY_INTERESTS.map((i) => ({ value: i, label: i }))} value={interest} onChange={setInterest} />
          <Chips label="Lugar" options={PLACE} value={place} onChange={setPlace} />
          <Chips label="Companhia" options={COMPANY} value={company} onChange={setCompany} />
        </details>
      )}
      {list.length === 0
        ? (
          <Empty title={view === 'favoritos' ? 'Nenhum favorito ainda.' : view === 'depois' ? 'Nada salvo para depois.' : view === 'arquivados' ? 'Nada arquivado.' : 'Nenhum experimento com esses filtros.'}>
            {view === 'todos' ? 'Tente tirar um dos filtros.' : 'Quando você marcar algum experimento, ele aparece aqui.'}
          </Empty>
        )
        : <Card label="Experimentos"><ul className="list">{list.map(card)}</ul></Card>}
    </>
  );
}
