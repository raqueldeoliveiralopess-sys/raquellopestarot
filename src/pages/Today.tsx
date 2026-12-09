import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Chips, TextField } from '../components/ui';
import { DBT_LABEL, DBT_MODULE, MISSION_BY_ID } from '../content/missions';
import { daysToSession } from '../engine/session';
import { exerciseOfDay } from '../content/exercises';
import { MODULE_LABEL, SKILL_BY_ID } from '../content/skills';
import { db } from '../db/db';
import { addExperience, addMissionInstance, setHardDay, toggleSkillUse, updateSettings } from '../db/repo';
import type { BasicAction, CheckIn, Level, MissionInstance, MissionTemplate, MissionVariant, Pleasure, Settings } from '../domain/schemas';
import { selectMissions } from '../engine/missions';
import { routineMinutes, routineNow } from '../engine/routine';
import { focusSkillOfDay, skillOfDay } from '../engine/trail';
import { addDays, diffDays, formatLong, greeting, isEvening, nowIso } from '../lib/dates';
import { newId } from '../lib/ids';
import { KIND_LABEL } from './Routine';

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
      <div><dt>Habilidade DBT: </dt><dd>{DBT_LABEL[m.dbt]}</dd></div>
      <div><dt>Módulo: </dt><dd>{MODULE_LABEL[DBT_MODULE[m.dbt]].name}</dd></div>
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

/** Minutos desde a meia-noite e dia da semana, atualizados a cada minuto. */
function useClock(): { minutes: number; dow: number } {
  const read = () => { const d = new Date(); return { minutes: d.getHours() * 60 + d.getMinutes(), dow: d.getDay() }; };
  const [clock, setClock] = useState(read);
  useEffect(() => {
    const tick = () => setClock(read());
    const id = setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, []);
  return clock;
}

function SkillOfDay({ settings, today }: { settings: Settings; today: string }) {
  const { week, skillId } = skillOfDay(settings.trailStart ?? settings.firstUseDate, today);
  const focusId = focusSkillOfDay(settings.focusSkillIds, (id) => SKILL_BY_ID.has(id), diffDays('2026-01-01', today));
  const skill = SKILL_BY_ID.get(focusId ?? skillId);
  if (!skill) return null;
  const exercise = exerciseOfDay(skill.id, diffDays('2026-01-01', today));
  return (
    <Card label="Habilidade do dia">
      <p className="eyebrow">Habilidade do dia · {MODULE_LABEL[skill.module].name} · {focusId ? 'em treino na terapia' : `semana ${week.week} da trilha`}</p>
      <h2>{skill.title}</h2>
      <p>{skill.summary}</p>
      {exercise && (
        <p className="step"><span className="muted small">Exercício de hoje · {exercise.minutes} min: </span><strong>{exercise.title}.</strong> {exercise.how}</p>
      )}
      {exercise?.caution && <p className="caution" role="note"><strong>Cuidado: </strong>{exercise.caution}</p>}
      <div className="row">
        <Link className="btn" to={`/ferramentas/${skill.id}`}>Praticar: {skill.title}</Link>
        <Link className="btn btn-quiet" to="/guia">Qual habilidade usar agora?</Link>
      </div>
      <p className="muted small">É só uma sugestão de estudo. Pular não deixa nada pendente.</p>
    </Card>
  );
}

function TherapyCard({ settings }: { settings: Settings }) {
  const open = useLiveQuery(() => db.therapyNotes.filter((n) => !n.done).toArray(), []);
  const left = daysToSession(settings.sessionWeekday, new Date().getDay());
  const tasks = (open ?? []).filter((n) => n.kind === 'tarefa').length;
  const bring = (open ?? []).filter((n) => n.kind === 'levar').length;
  const who = settings.therapistName ? ` com ${settings.therapistName}` : '';
  return (
    <Card label="Minha terapia">
      <p className="eyebrow">Minha terapia</p>
      {left === 0 && <p><strong>Hoje tem sessão{who}.</strong></p>}
      {left === 1 && <p>Amanhã tem sessão{who}.</p>}
      {left !== undefined && left > 1 && <p>Próxima sessão{who} em {left} dias.</p>}
      {(tasks > 0 || bring > 0) && <p className="muted">{tasks > 0 && `Tarefas combinadas em aberto: ${tasks}. `}{bring > 0 && `Assuntos para levar: ${bring}.`}</p>}
      <Link className="btn btn-quiet" to="/terapia">Abrir minha terapia</Link>
    </Card>
  );
}

function RoutineCard({ now, plannerUrl }: { now: ReturnType<typeof routineNow>; plannerUrl?: string }) {
  if (!now.current && !now.next && !now.care) return null;
  const line = (b: NonNullable<typeof now.current>) => `${b.start}${b.end ? `–${b.end}` : ''} · ${b.title}`;
  return (
    <Card label="Minha rotina">
      <p className="eyebrow">Minha rotina</p>
      {now.current && <p className="now-line"><strong>Agora: </strong>{line(now.current)} <span className="tag">{KIND_LABEL[now.current.kind]}</span></p>}
      {now.next && <p className="now-line"><strong>Depois: </strong>{line(now.next)}</p>}
      {now.care && now.care !== now.current && <p className="now-line muted">Um bom momento para a prática de hoje: {line(now.care)}.</p>}
      {now.care && now.care === now.current && <p className="now-line muted">Este é um momento de cuidado: a prática de hoje cabe aqui, se você quiser.</p>}
      <div className="row">
        <Link className="btn btn-quiet" to="/rotina">Ver a rotina</Link>
        {plannerUrl && <a className="btn btn-quiet" href={plannerUrl} target="_blank" rel="noreferrer noopener">Abrir o planner (outro site)</a>}
      </div>
    </Card>
  );
}

function SkillCard({ settings, today }: { settings: Settings; today: string }) {
  const uses = useLiveQuery(() => db.skillUses.where('date').equals(today).toArray(), [today]);
  const sessions = useLiveQuery(() => db.skillSessions.where('date').equals(today).toArray(), [today]);
  const { week } = skillOfDay(settings.trailStart ?? settings.firstUseDate, today);
  const marked = new Set((uses ?? []).map((u) => u.skillId));
  const ids = [...new Set([...(settings.focusSkillIds ?? []), ...week.skills, ...(sessions ?? []).map((s) => s.skillId), ...marked])].filter((id) => SKILL_BY_ID.has(id));
  return (
    <details>
      <summary>Cartão de habilidades de hoje (opcional){marked.size > 0 ? ` · ${marked.size}` : ''}</summary>
      <p className="muted small">Marque o que você praticou hoje, mesmo que só um pouco. Serve para você lembrar depois o que usou; não é nota nem meta.</p>
      <div className="chips" role="group" aria-label="Habilidades praticadas hoje">
        {ids.map((id) => (
          <button key={id} type="button" className="chip" aria-pressed={marked.has(id)} onClick={() => toggleSkillUse(today, id)}>{SKILL_BY_ID.get(id)!.title}</button>
        ))}
      </div>
      <p className="muted small">Outras habilidades podem ser marcadas ao final de cada ferramenta.</p>
    </details>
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
        <Link className="tile" to="/ferramentas/tip"><strong>TIP</strong><span>Acalmar pelo corpo</span></Link>
        <Link className="tile" to="/ferramentas/distrair"><strong>Distrair-se</strong><span>Uma pausa de propósito</span></Link>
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
  const blocks = useLiveQuery(() => db.routineBlocks.toArray(), []);
  const clock = useClock();
  const now = useMemo(() => routineNow(blocks ?? [], clock.dow, clock.minutes), [blocks, clock.dow, clock.minutes]);
  // Sem tempo informado no check-in, a rotina indica quanto cabe agora; sem rotina, vale a preferência.
  const fromRoutine = routineMinutes(now, clock.minutes);

  const todays = useMemo(() => (history ?? []).filter((h) => h.localDate === today).sort((a, b) => a.createdAt.localeCompare(b.createdAt)), [history, today]);
  const active = [...todays].reverse().find((i) => ACTIVE.has(i.status));

  const suggestion = useMemo(() => {
    if (!history || anyHistory === undefined) return undefined;
    return selectMissions({
      date: today,
      energy: checkIn?.energy,
      emotionIntensity: checkIn?.emotionIntensity,
      availableMinutes: checkIn?.availableMinutes ?? fromRoutine ?? settings.availableMinutes,
      interests: settings.interests,
      excludedMissionIds: settings.excludedMissionIds,
      excludedTags: settings.excludedTags,
      // Sem nenhum registro anterior, o motor começa pela missão mais simples.
      history: anyHistory === 0 ? [] : history.length > 0 ? history : [{ localDate: addDays(today, -30), templateId: '-', status: 'concluida' as const }],
      module: SKILL_BY_ID.get(focusSkillOfDay(settings.focusSkillIds, (id) => SKILL_BY_ID.has(id), diffDays('2026-01-01', today)) ?? '')?.module ?? skillOfDay(settings.trailStart ?? settings.firstUseDate, today).week.module,
    });
  }, [history, anyHistory, today, checkIn, settings, fromRoutine]);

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
      <RoutineCard now={now} plannerUrl={settings.plannerUrl} />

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
                <strong>{m.title}</strong> <span className="meta">· {m.minutes} min · {DBT_LABEL[m.dbt]}</span>
                <p className="muted">{m.description}</p>
                <button type="button" className="btn" onClick={() => act(m, 'iniciada', 'completa')}>Escolher: {m.title}</button>
              </li>
            ))}
          </ul>
        </details>
      )}

      <TherapyCard settings={settings} />
      <SkillOfDay settings={settings} today={today} />
      <SkillCard settings={settings} today={today} />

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
