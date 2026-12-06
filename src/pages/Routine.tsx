import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, Chips, Confirm, Empty, MultiChips, PageTitle, TextField } from '../components/ui';
import { db } from '../db/db';
import { addRoutineBlock, replacePlannerBlocks, updateSettings } from '../db/repo';
import type { RoutineBlock, RoutineKind, Settings } from '../domain/schemas';
import { blocksForDay } from '../engine/routine';
import { parseRoutine } from '../lib/routineTransfer';

export const KIND_LABEL: Record<RoutineKind, string> = {
  ancora: 'Ponto fixo', cuidado: 'Cuidado comigo', casa: 'Casa', familia: 'Família', trabalho: 'Trabalho ou estudo', outro: 'Outro',
};
const KINDS = (Object.keys(KIND_LABEL) as RoutineKind[]).map((k) => ({ value: k, label: KIND_LABEL[k] }));
const DAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((label, i) => ({ value: String(i), label }));
const CLOCK = /^([01]\d|2[0-3]):[0-5]\d$/;

function TimeField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="field">
      <label className="field-label" htmlFor={id}>{label}</label>
      <input id={id} type="time" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function ManualForm() {
  const [title, setTitle] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [kind, setKind] = useState<RoutineKind>('cuidado');
  const [days, setDays] = useState<string[]>([]);
  const valid = title.trim().length > 0 && CLOCK.test(start) && (end === '' || (CLOCK.test(end) && end > start));
  const save = async () => {
    await addRoutineBlock({ title: title.trim(), start, end: end || undefined, kind, days: days.map(Number).sort() });
    setTitle(''); setStart(''); setEnd(''); setDays([]);
  };
  return (
    <details>
      <summary>Acrescentar um momento à mão</summary>
      <TextField label="O que é" value={title} onChange={setTitle} maxLength={120} placeholder="Exemplo genérico: pausa da tarde" />
      <div className="row">
        <TimeField id="rot-inicio" label="Começa" value={start} onChange={setStart} />
        <TimeField id="rot-fim" label="Termina (opcional)" value={end} onChange={setEnd} />
      </div>
      <Chips label="Tipo" options={KINDS} value={kind} allowClear={false} onChange={(v) => v && setKind(v)} />
      <MultiChips label="Dias (em branco = todos)" options={DAYS} values={days} onChange={setDays} />
      <button type="button" className="btn btn-primary" disabled={!valid} onClick={save}>Guardar momento</button>
    </details>
  );
}

function PlannerImport() {
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState(() => (params.get('rotina') ? `rotina=${params.get('rotina')}` : ''));
  const [done, setDone] = useState<string>();
  const parsed = text.trim() ? parseRoutine(text) : undefined;
  const receive = async () => {
    if (!parsed?.ok) return;
    const n = await replacePlannerBlocks(parsed.blocks);
    setDone(`${n} ${n === 1 ? 'bloco recebido' : 'blocos recebidos'} do planner.`);
    setText('');
    if (params.has('rotina')) setParams({}, { replace: true });
  };
  return (
    <Card label="Receber do planner">
      <h2>Receber a rotina do planner</h2>
      <p className="muted">No planner, baixe o calendário da rotina (arquivo .ics) e escolha o arquivo aqui. Os dois aplicativos não conversam pela internet: a rotina só entra quando você traz o arquivo, e fica guardada neste aparelho.</p>
      <div className="field">
        <label className="field-label" htmlFor="rot-arquivo">Arquivo de calendário do planner (.ics)</label>
        <input id="rot-arquivo" type="file" accept=".ics,text/calendar,text/plain"
          onChange={async (e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (!f) return;
            setDone(undefined);
            setText(f.size > 1_000_000 ? 'arquivo grande demais' : await f.text());
          }} />
      </div>
      <details>
        <summary>Ou colar o conteúdo ou um código de rotina</summary>
        <TextField label="Código da rotina" value={text} onChange={(v) => { setText(v); setDone(undefined); }} multiline maxLength={1_000_000} />
      </details>
      {parsed && !parsed.ok && <p role="alert">{parsed.error}</p>}
      {parsed?.ok && <p>Encontrei {parsed.blocks.length} {parsed.blocks.length === 1 ? 'bloco' : 'blocos'}. Receber troca os blocos que vieram do planner antes; os que você digitou aqui continuam. O tipo de cada bloco é um palpite pelo título e pode ser trocado na lista.</p>}
      <button type="button" className="btn btn-primary" disabled={!parsed?.ok} onClick={receive}>Receber rotina</button>
      {done && <p role="status">{done}</p>}
    </Card>
  );
}

function PlannerLink({ s }: { s: Settings }) {
  const [url, setUrl] = useState(s.plannerUrl ?? '');
  const clean = url.trim();
  const valid = clean === '' || /^https:\/\/[^\s<>"']+$/.test(clean);
  return (
    <Card label="Link do planner">
      <h2>Link do meu planner</h2>
      <p className="muted">Se quiser um atalho para abrir o planner a partir da tela Hoje, cole o endereço dele. O endereço fica só neste aparelho.</p>
      <TextField label="Endereço (começa com https://)" value={url} onChange={setUrl} maxLength={300} type="url" />
      {!valid && <p role="alert">O endereço precisa começar com https:// e não ter espaços.</p>}
      <div className="row">
        <button type="button" className="btn" disabled={!valid || clean === (s.plannerUrl ?? '')} onClick={() => updateSettings({ plannerUrl: clean || undefined })}>Salvar link</button>
        {s.plannerUrl && <a className="btn btn-quiet" href={s.plannerUrl} target="_blank" rel="noreferrer noopener">Abrir o planner (outro site)</a>}
      </div>
    </Card>
  );
}

export function Routine({ settings }: { settings: Settings }) {
  const blocks = useLiveQuery(() => db.routineBlocks.toArray(), []);
  const [day, setDay] = useState<string>(String(new Date().getDay()));
  const [del, setDel] = useState<RoutineBlock>();
  const [clear, setClear] = useState(false);
  const list = blocksForDay(blocks ?? [], Number(day));
  return (
    <>
      <PageTitle sub="Os momentos do seu dia. Com eles, a tela Hoje mostra onde uma prática cabe — sem criar tarefas novas.">Minha rotina</PageTitle>
      <Card label="Rotina do dia">
        <Chips label="Dia" options={DAYS} value={day} allowClear={false} onChange={(v) => v && setDay(v)} />
        {blocks && list.length === 0 && <Empty title="Nenhum momento neste dia.">Receba a rotina do planner ou acrescente um momento à mão.</Empty>}
        <ul className="list">
          {list.map((b) => (
            <li key={b.id} className="row between">
              <span><strong>{b.start}{b.end ? `–${b.end}` : ''}</strong> {b.title}</span>
              <select className="kind-select" aria-label={`Tipo de ${b.title}`} value={b.kind} onChange={(e) => db.routineBlocks.update(b.id, { kind: e.target.value as RoutineKind })}>
                {KINDS.map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
              </select>
              <button type="button" className="btn btn-quiet" aria-label={`Excluir ${b.title}`} onClick={() => setDel(b)}>Excluir</button>
            </li>
          ))}
        </ul>
        <ManualForm />
      </Card>
      <PlannerImport />
      <PlannerLink s={settings} />
      {(blocks?.length ?? 0) > 0 && <button type="button" className="btn btn-quiet" onClick={() => setClear(true)}>Apagar toda a rotina</button>}
      <Confirm open={!!del} title="Excluir este momento?" body="Ele sai da rotina guardada neste aparelho. O planner não é alterado." confirmLabel="Excluir" onCancel={() => setDel(undefined)} onConfirm={() => { if (del) void db.routineBlocks.delete(del.id); setDel(undefined); }} />
      <Confirm open={clear} title="Apagar toda a rotina?" body="Todos os momentos guardados aqui são apagados. O planner não é alterado." confirmLabel="Apagar" onCancel={() => setClear(false)} onConfirm={() => { void db.routineBlocks.clear(); setClear(false); }} />
    </>
  );
}
