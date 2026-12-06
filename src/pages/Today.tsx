import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Chips, TextField } from '../components/ui';
import { DBT_LABEL, LIVE_LABEL, MISSION_BY_ID, VIRTUE_LABEL } from '../content/missions';
import { db } from '../db/db';
import { addExperience, addMissionInstance, setHardDay, updateSettings } from '../db/repo';
import type { BasicAction, CheckIn, Level, MissionInstance, MissionTemplate, MissionVariant, Pleasure, Settings } from '../domain/schemas';
import { selectMissions } from '../engine/missions';
import { addDays, formatLong, greeting, isEvening, nowIso } from '../lib/dates';
import { newId } from '../lib/ids';

const LEVELS: { value: Level; label: string }[] = [{ value: 'baixa', label: 'Baixa' }, { value: 'media', label: 'Média' }, { value: 'alta', label: 'Alta' }];
const MINUTES = [2, 5, 10, 20].map((m) => ({ value: m as 2 | 5 | 10 | 20, label: `${m} min` }));
const QUALITY = [{ value: 'ruim' as const, label: 'Ruim' }, { value: 'regular' as const, label: 'Regular' }, { value: 'boa' as const, label: 'Boa' }];
export const PLEASURE_OPTIONS: { value: Pleasure; label: string }[] = [
  { value: 'gostei', label: 'Gostei' }, { value: 'neutro', label: 'Neutro' }, { value: 'nao-gostei', label: 'Não gostei' }, { value: 'nao-percebi', label: 'Não consegui perceber' },
];
const BASIC: { value: BasicAction; label: string; text: string }[] = [
  { value: 'agua', label: 'Água', text: 'Beber um copo de água.' },
  { value: 'alimento', label: 'Alimento', text: 'Comer alguma coisa simples.' },
  { value: 'descanso', label: 'Descanso', text: 'Deitar ou sentar por alguns minutos.' },
  { value: 'higiene', label: 'Higiene', text: 'Lavar o rosto ou escovar os dentes.' },
  { value: 'apoio', label: 'Pedir apoio', text: 'Mandar uma mensagem curta para alguém de confiança.' },
  { value: 'musica', label: 'Música breve', text: 'Ouvir uma música, só uma.' },
];
const ACTIVE = new Set(['iniciada', 'concluida', 'descanso', 'nao-hoje']);

async function saveCheckIn(today: string, current: CheckIn | undefined, patch: Partial<CheckIn>) {
  const next: CheckIn = { id: current?.id ?? newId(), date: today, createdAt: current?.createdAt ?? nowIso(), ...current, ...patch };
  for (const k of Object.keys(next) as (keyof CheckIn)[]) if (next[k] === undefined) delete next[k];
  await db.checkIns.put(next);
}

function CheckInForm({ today, checkIn, settings }: { today: string; checkIn?: CheckIn; settings: Settings }) {
  const set = (patch: Partial<CheckIn>) => saveCheckIn(today, checkIn, patch);
  const heavy = checkIn?.energy === 'baixa' || checkIn?.emotionIntensity === 'alta';
  return (
    <details>
      <summary>Check-in (opcional)</summary>
      <p className="muted small">É só uma descrição de como você está. Nada aqui vira avaliação ou diagnóstico, e dá para deixar em branco.</p>
      <Chips label="Energia" options={LEVELS} value={checkIn?.energy} onChange={(v) => set({ energy: v })} />
      <p className="hint">Energia alta não é o mesmo que estar bem. Marque só o que você percebe.</p>
      <Chips label="Intensidade emocional" options={LEVELS} value={checkIn?.emotionIntensity} onChange={(v) => set({ emotionIntensity: v })} />
      <Chips label="Tempo disponível" options={MINUTES} value={checkIn?.availableMinutes} onChange={(v) => set({ availableMinutes: v })} />
      <details>
        <summary>Sono (opcional)</summary>
        <div className="field">
          <label className="field-label" htmlFor="sono-horas">Horas dormidas</label>
          <input id="sono-horas" type="number" inputMode="decimal" min={0} max={24} step={0.5} value={checkIn?.sleepHours ?? ''}
            onChange={(e) => {
              const n = e.target.value === '' ? undefined : Number(e.target.value);
              if (n === undefined || (n >= 0 && n <= 24)) void set({ sleepHours: n });
            }} />
        </div>
        <Chips label="Qualidade do sono" options={QUALITY} value={checkIn?.sleepQuality} onChange={(v) => set({ sleepQuality: v })} />
      </details>
      {heavy && settings.hardDayDate !== today && (
        <p>
          Quer simplificar a tela por hoje?{' '}
          <button type="button" className="link" onClick={() => setHardDay(true)}>Ativar o modo dia difícil</button>
        </p>
      )}
    </details>
  );
}

function Why({ m }: { m: MissionTemplate }) {
  return (
    <dl className="why" aria-label="Por que esta missão">
      <div><dt>Virtude: </dt><dd>{VIRTUE_LABEL[m.virtue].name} — {VIRTUE_LABEL[m.virtue].verb}</dd></div>
      <div><dt>LIVE: </dt><dd>{LIVE_LABEL[m.live].short} — {LIVE_LABEL[m.live].long}</dd></div>
      <div><dt>Habilidade DBT: </dt><dd>{DBT_LABEL[m.dbt]}</dd></div>
      <div><dt>Fonte: </dt><dd>{m.source === 'original' ? 'prática de habilidade descrita na fonte, com texto próprio' : 'adaptação autoral deste aplicativo'}</dd></div>
    </dl>
  );
}

function Record({ instance, mission }: { instance: MissionInstance; mission: MissionTemplate }) {
  const existing = useLiveQuery(() => db.experiences.where('missionId').equals(instance.id).first(), [instance.id]);
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  if (existing) {
    return (
      <div className="stack">
        <p><strong>Hoje você registrou uma preferência.</strong> <span className="muted">({PLEASURE_OPTIONS.find((p) => p.value === existing.pleasure)?.label ?? 'sem marcação'})</span></p>
        <Link className="btn btn-quiet" to={`/identidade?exp=${existing.id}`}>Guardar como evidência no mapa</Link>
      </div>
    );
  }
  const save = (pleasure: Pleasure) => addExperience({ missionId: instance.id, date: instance.localDate, pleasure, note: note.trim() || undefined, interest: mission.interest });
  return (
    <div>
      <p className="field-label">{isEvening() ? 'Antes de encerrar o dia, se quiser:' : 'Se quiser registrar:'} {mission.question ?? 'como foi?'}</p>
      <div className="chips" role="group" aria-label="Registrar como foi">
        {PLEASURE_OPTIONS.map((p) => <button key={p.value} type="button" className="chip" onClick={() => save(p.value)}>{p.label}</button>)}
      </div>
      {open
        ? <TextField label="Comentário livre (opcional)" value={note} onChange={setNote} multiline hint="O comentário é salvo junto quando você tocar em uma das opções acima." />
        : <button type="button" className="link" onClick={() => setOpen(true)}>Acrescentar um comentário</button>}
      <p className="muted small">Não registrar também é uma opção. Nada fica pendente.</p>
    </div>
  );
}

function HardDay({ settings, today }: { settings: Settings; today: string }) {
  const action = BASIC.find((b) => b.value === settings.hardDayAction);
  const recent = settings.hardDays.filter((d) => d > addDays(today, -7)).length;
  return (
    <>
      <header className="page-title">
        <h1>Hoje está difícil.</h1>
        <p className="muted">Uma coisa só. O resto pode esperar, e nada fica pendente.</p>
      </header>
      <Card tone="rosa" label="Uma ação básica">
        {action
          ? <>
              <p className="big-action">{action.text}</p>
              <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ hardDayAction: undefined })}>Escolher outra</button>
            </>
          : <Chips label="Escolha uma ação básica" options={BASIC} value={undefined} onChange={(v) => updateSettings({ hardDayAction: v })} />}
      </Card>
      <div className="grid-2">
        <Link className="tile" to="/ferramentas/stop"><strong>STOP</strong><span>Uma pausa antes de agir</span></Link>
        <Link className="tile" to="/ferramentas/autoconforto"><strong>Autoconforto</strong><span>Acalmar pelos sentidos</span></Link>
      </div>
      <Card label="Apoio humano">
        <h2>Apoio humano</h2>
        <p>Se puder, fique perto de alguém em quem você confia.</p>
        <Link className="btn" to="/apoio">Ver formas de apoio</Link>
      </Card>
      {recent >= 3 && (
        <Card>
          <p>Você ativou este modo em {recent} dos últimos 7 dias. Se cuidar de você tem sido difícil com frequência, vale conversar com um profissional de saúde que te acompanha.</p>
        </Card>
      )}
      <button type="button" className="btn btn-quiet" onClick={() => setHardDay(false)}>Voltar à tela normal</button>
    </>
  );
}

export function Today({ settings, today }: { settings: Settings; today: string }) {
  const checkIn = useLiveQuery(() => db.checkIns.where('date').equals(today).first(), [today]);
  const history = useLiveQuery(() => db.missionInstances.where('localDate').between(addDays(today, -8), today, true, true).toArray(), [today]);
  const anyHistory = useLiveQuery(() => db.missionInstances.count(), []);
  const [variant, setVariant] = useState<MissionVariant>('completa');

  const todays = useMemo(() => (history ?? []).filter((h) => h.localDate === today).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [history, today]);
  const active = [...todays].reverse().find((i) => ACTIVE.has(i.status));

  const suggestion = useMemo(() => {
    if (!history || anyHistory === undefined) return undefined;
    return selectMissions({
      date: today,
      energy: checkIn?.energy,
      emotionIntensity: checkIn?.emotionIntensity,
      availableMinutes: checkIn?.availableMinutes ?? settings.availableMinutes,
      interests: settings.interests,
      excludedMissionIds: settings.excludedMissionIds,
      excludedTags: settings.excludedTags,
      // Sem nenhum registro anterior, o motor começa pela missão mais simples.
      history: anyHistory === 0 ? [] : history.length > 0 ? history : [{ localDate: addDays(today, -30), templateId: '-', status: 'concluida' as const }],
      firstUseDate: settings.firstUseDate,
    });
  }, [history, anyHistory, today, checkIn, settings]);

  if (settings.hardDayDate === today) return <HardDay settings={settings} today={today} />;

  const act = (m: MissionTemplate, status: MissionInstance['status'], v?: MissionVariant) =>
    addMissionInstance({ localDate: today, templateId: m.id, status, variant: v, slot: 'principal', startedAt: status === 'iniciada' ? nowIso() : undefined });
  const release = (i: MissionInstance) => db.missionInstances.update(i.id, { status: 'trocada' });
  const activeMission = active ? MISSION_BY_ID.get(active.templateId) : undefined;
  const main = suggestion?.main;

  return (
    <>
      <header className="page-title">
        <p className="eyebrow">{formatLong(today)}</p>
        <h1>{greeting()}</h1>
      </header>

      <CheckInForm today={today} checkIn={checkIn} settings={settings} />

      {active && activeMission && (active.status === 'iniciada' || active.status === 'concluida') && (
        <Card tone="rosa" label="Missão de hoje">
          <p className="eyebrow">{active.status === 'concluida' ? 'Missão feita' : 'Missão em andamento'} · {active.variant === 'minima' ? 'versão mínima' : `${activeMission.minutes} min`}</p>
          <h2>{activeMission.title}</h2>
          <p>{active.variant === 'minima' ? activeMission.minimal : activeMission.description}</p>
          {active.status === 'iniciada' && (
            <>
              <p className="step"><span className="sr-only">Primeiro passo: </span>{active.variant === 'minima' ? activeMission.minimal : activeMission.firstStep}</p>
              <button type="button" className="btn btn-primary btn-block" onClick={() => db.missionInstances.update(active.id, { status: 'concluida', finishedAt: nowIso() })}>Pronto, fiz</button>
              <div className="row">
                {active.variant !== 'minima' && <button type="button" className="btn btn-quiet" onClick={() => db.missionInstances.update(active.id, { variant: 'minima' })}>Fazer a versão mínima</button>}
                <button type="button" className="btn btn-quiet" onClick={() => release(active)}>Deixar para lá</button>
              </div>
              <p className="muted small">Você pode adaptar ou deixar para outro dia.</p>
            </>
          )}
          {active.status === 'concluida' && <Record instance={active} mission={activeMission} />}
        </Card>
      )}

      {active?.status === 'descanso' && (
        <Card tone="rosa" label="Missão de hoje">
          <h2>Descansar também é uma escolha.</h2>
          <p>{activeMission?.rest}</p>
          <button type="button" className="btn btn-quiet" onClick={() => release(active)}>Ver uma sugestão mesmo assim</button>
        </Card>
      )}

      {active?.status === 'nao-hoje' && (
        <Card label="Missão de hoje">
          <h2>Hoje não. Tudo certo.</h2>
          <p className="muted">Nada fica pendente e nada se perde.</p>
          <button type="button" className="btn btn-quiet" onClick={() => release(active)}>Mudei de ideia: ver uma sugestão</button>
        </Card>
      )}

      {!active && suggestion && main && (
        <Card tone="rosa" label="Missão de hoje">
          <p className="eyebrow">Missão de hoje · {variant === 'minima' ? 'versão mínima' : `${main.minutes} min`}{suggestion.gentle ? ' · versão leve' : ''}</p>
          <h2>{main.title}</h2>
          <p>{variant === 'minima' ? main.minimal : main.description}</p>
          <p className="step"><span className="muted small">Primeiro passo: </span>{variant === 'minima' ? main.minimal : main.firstStep}</p>
          <Why m={main} />
          <button type="button" className="btn btn-primary btn-block" onClick={() => { void act(main, 'iniciada', variant); setVariant('completa'); }}>Começar</button>
          <div className="row" role="group" aria-label="Outras opções para a missão">
            <button type="button" className="btn btn-quiet" aria-pressed={variant === 'minima'} onClick={() => setVariant(variant === 'minima' ? 'completa' : 'minima')}>{variant === 'minima' ? 'Ver versão completa' : 'Adaptar'}</button>
            <button type="button" className="btn btn-quiet" onClick={() => { void act(main, 'trocada'); setVariant('completa'); }}>Trocar</button>
            <button type="button" className="btn btn-quiet" onClick={() => act(main, 'descanso', 'descanso')}>Descansar</button>
            <button type="button" className="btn btn-quiet" onClick={() => act(main, 'nao-hoje')}>Não hoje</button>
          </div>
          <details>
            <summary>Mais opções</summary>
            <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ excludedMissionIds: [...settings.excludedMissionIds, main.id] })}>Não sugerir esta missão de novo</button>
            <p className="muted small">Dá para desfazer em Configurações.</p>
          </details>
        </Card>
      )}

      {!active && suggestion && !main && (
        <Card label="Missão de hoje">
          <h2>Nenhuma sugestão cabe nos filtros de hoje.</h2>
          <p className="muted">Descansar é uma alternativa legítima. Se quiser, ajuste o tempo no check-in ou reveja as missões ocultas em Configurações.</p>
        </Card>
      )}

      {!active && suggestion && suggestion.secondary.length > 0 && (
        <details>
          <summary>Outras sugestões (opcionais)</summary>
          <ul className="list">
            {suggestion.secondary.map((m) => (
              <li key={m.id}>
                <strong>{m.title}</strong> <span className="meta">· {m.minutes} min · {LIVE_LABEL[m.live].short} · {VIRTUE_LABEL[m.virtue].name}</span>
                <p className="muted">{m.description}</p>
                <button type="button" className="btn" onClick={() => act(m, 'iniciada', 'completa')}>Escolher: {m.title}</button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="grid-2">
        <Link className="tile" to="/ferramentas"><strong>Regular minhas emoções</strong><span>Ferramentas DBT</span></Link>
        <Link className="tile" to="/identidade"><strong>Minha identidade</strong><span>Valores e descobertas</span></Link>
        <Link className="tile" to="/diario"><strong>Meu diário</strong><span>Experiências pessoais</span></Link>
        <button type="button" className="tile" onClick={() => setHardDay(true)}><strong>Hoje está difícil</strong><span>Modo de acolhimento</span></button>
      </div>

      {isEvening() && (
        <Card label="Fim do dia">
          <h2>Fim do dia</h2>
          <p className="muted">Você pode registrar uma evidência simples ou encerrar sem preencher nada. As duas coisas valem.</p>
          <Link className="btn" to="/diario">Registrar algo de hoje</Link>
        </Card>
      )}
    </>
  );
}
