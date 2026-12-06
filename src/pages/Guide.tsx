import { Link, useSearchParams } from 'react-router-dom';
import { Card, PageTitle } from '../components/ui';
import { SITUATIONS } from '../content/guide';
import { MODULE_LABEL, SKILL_BY_ID } from '../content/skills';
import { TRAIL } from '../content/trail';
import { updateSettings } from '../db/repo';
import type { Settings } from '../domain/schemas';
import { startForWeek, trailWeek } from '../engine/trail';
import { addDays } from '../lib/dates';

function SkillLinks({ ids }: { ids: string[] }) {
  return (
    <ul className="list">
      {ids.map((id) => {
        const s = SKILL_BY_ID.get(id);
        return s ? (
          <li key={id}>
            <Link to={`/ferramentas/${id}`} className="tool-link"><strong>{s.title}</strong></Link>
            <p className="muted">{s.summary}</p>
          </li>
        ) : null;
      })}
    </ul>
  );
}

export function Guide({ settings, today }: { settings: Settings; today: string }) {
  const [params] = useSearchParams();
  const open = params.get('s');
  const start = settings.trailStart ?? settings.firstUseDate;
  const current = trailWeek(start, today);
  return (
    <>
      <PageTitle sub="Um roteiro para praticar habilidades de DBT no dia a dia. É um guia de estudo e prática: não conversa, não avalia e não substitui a sua terapia.">Guia de habilidades</PageTitle>

      <Card label="Qual habilidade usar agora">
        <h2>Qual habilidade usar agora?</h2>
        <p className="muted">Escolha a situação mais parecida com a sua. Dá para sair a qualquer momento.</p>
        {SITUATIONS.map((s) => (
          <details key={s.id} open={open === s.id}>
            <summary>{s.title}</summary>
            <p className="muted">{s.hint}</p>
            <SkillLinks ids={s.skills} />
          </details>
        ))}
        <p className="small">Se houver risco imediato, o caminho não é uma ferramenta: <Link to="/apoio">veja as formas de apoio</Link>.</p>
      </Card>

      <Card tone="rosa" label="Semana atual da trilha">
        <p className="eyebrow">Trilha · semana {current.week} de {TRAIL.length} · {MODULE_LABEL[current.module].name}</p>
        <h2>{current.title}</h2>
        <p><span className="muted">Prática sugerida para a semana: </span>{current.practice}</p>
        <SkillLinks ids={current.skills} />
        <p className="muted small">A trilha só indica uma ordem. Nada é bloqueado, não há prazo, e pular ou repetir semanas faz parte.</p>
      </Card>

      <Card label="Todas as semanas">
        <h2>Todas as semanas</h2>
        <p className="muted">A ordem dos módulos segue o ciclo de 24 semanas descrito no manual de treinamento de habilidades. Depois da última, a trilha recomeça — no treinamento original o ciclo também é feito duas vezes.</p>
        {TRAIL.map((w) => (
          <details key={w.week}>
            <summary>Semana {w.week}: {w.title}{w.week === current.week ? ' (atual)' : ''}</summary>
            <p className="eyebrow">{MODULE_LABEL[w.module].name}</p>
            <p>{w.practice}</p>
            <SkillLinks ids={w.skills} />
            {w.week !== current.week && (
              <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ trailStart: startForWeek(w.week, today, addDays) })}>Ir para esta semana</button>
            )}
          </details>
        ))}
      </Card>
      <Link className="btn btn-quiet" to="/ferramentas">Ver todas as ferramentas</Link>
    </>
  );
}
