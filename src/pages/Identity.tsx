import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Card, Chips, Confirm, Empty, MultiChips, PageTitle, TextField } from '../components/ui';
import { ACTIVITY_BY_ID } from '../content/activities';
import { MISSION_BY_ID, SUGGESTED_INTERESTS, SUGGESTED_VALUES, VIRTUE_LABEL } from '../content/missions';
import { db } from '../db/db';
import { addEvidence, addIdentityItem, changeIdentityItem, deleteIdentityItem, revertIdentityChange, updateSettings } from '../db/repo';
import type { IdentityItem, ItemStatus, ItemType, Settings, Virtue } from '../domain/schemas';
import { detectMixed, detectPatterns, gaps, patternSentence, type PatternContext } from '../engine/patterns';
import { formatShort } from '../lib/dates';
import { STATUS_LABEL, TYPE_LABEL, experienceTitle } from '../lib/exportFormats';

const TYPES: ItemType[] = ['valor', 'interesse', 'necessidade', 'limite'];
const TYPE_ONE: Record<ItemType, string> = { valor: 'Valor', interesse: 'Interesse', necessidade: 'Necessidade', limite: 'Limite' };
const STATUSES: { value: ItemStatus; label: string }[] = [{ value: 'explorando', label: 'Explorando' }, { value: 'quero-manter', label: 'Quero manter' }, { value: 'nao-faz-sentido-agora', label: 'Não faz sentido agora' }];
const VIRTUES = (Object.keys(VIRTUE_LABEL) as Virtue[]).map((v) => ({ value: v, label: VIRTUE_LABEL[v].name }));

function ItemRow({ item }: { item: IdentityItem }) {
  const evidence = useLiveQuery(() => db.evidence.where('itemIds').equals(item.id).reverse().sortBy('date'), [item.id]);
  const changes = useLiveQuery(() => db.identityChanges.where('itemId').equals(item.id).reverse().sortBy('at'), [item.id]);
  const [label, setLabel] = useState(item.label);
  const [confirm, setConfirm] = useState(false);
  const n = evidence?.length ?? 0;
  return (
    <li>
      <h3>{item.label}</h3>
      <p className="meta">{n === 0 ? 'Sem evidências ainda' : n === 1 ? '1 evidência' : `${n} evidências`}</p>
      <Chips label={`Como está “${item.label}” para você`} options={STATUSES} value={item.status} allowClear={false} onChange={(v) => v && changeIdentityItem(item.id, { status: v })} />
      <details>
        <summary>Evidências, histórico e edição</summary>
        {n > 0 && (
          <ul>
            {evidence!.map((e) => <li key={e.id} className="pre">{formatShort(e.date)} — {e.text}</li>)}
          </ul>
        )}
        <h4>Histórico de alterações</h4>
        <ul className="small">
          {(changes ?? []).map((c) => (
            <li key={c.id}>
              {formatShort(c.at.slice(0, 10))}: {c.field === 'criado' ? 'adicionado ao mapa' : c.field === 'status' ? `de “${STATUS_LABEL[c.from ?? ''] ?? c.from}” para “${STATUS_LABEL[c.to] ?? c.to}”` : `renomeado de “${c.from}” para “${c.to}”`}
              {c.field !== 'criado' && !c.reverted && <> <button type="button" className="link" onClick={() => revertIdentityChange(c.id)}>Desfazer</button></>}
              {c.reverted && <span className="muted"> (desfeita)</span>}
            </li>
          ))}
        </ul>
        <TextField label="Renomear" value={label} onChange={setLabel} maxLength={120} />
        <div className="row">
          <button type="button" className="btn" disabled={!label.trim() || label.trim() === item.label} onClick={() => changeIdentityItem(item.id, { label })}>Salvar nome</button>
          <button type="button" className="btn btn-quiet" onClick={() => setConfirm(true)}>Excluir item</button>
        </div>
        <Confirm open={confirm} title={`Excluir “${item.label}”?`} body="O item e o histórico dele são apagados. As evidências e experiências continuam guardadas, só deixam de apontar para ele." confirmLabel="Excluir" onCancel={() => setConfirm(false)} onConfirm={() => { setConfirm(false); void deleteIdentityItem(item.id); }} />
      </details>
    </li>
  );
}

export function Identity({ settings }: { settings: Settings }) {
  const items = useLiveQuery(() => db.identityItems.toArray(), []);
  const experiences = useLiveQuery(() => db.experiences.toArray(), []);
  const instances = useLiveQuery(() => db.missionInstances.toArray(), []);
  const evidence = useLiveQuery(() => db.evidence.toArray(), []);
  const [params, setParams] = useSearchParams();
  const fromExp = params.get('exp') ?? undefined;
  const sourceExp = experiences?.find((e) => e.id === fromExp);

  const [type, setType] = useState<ItemType>('valor');
  const [label, setLabel] = useState('');
  const [evText, setEvText] = useState('');
  const [evItems, setEvItems] = useState<string[]>([]);
  const [evVirtues, setEvVirtues] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const ctx: PatternContext = useMemo(() => ({
    templateOfInstance: new Map((instances ?? []).map((i) => [i.id, i.templateId])),
    labelOf: (kind, id) => (kind === 'atividade' ? ACTIVITY_BY_ID.get(id)?.title : kind === 'missao' ? MISSION_BY_ID.get(id)?.title : id),
  }), [instances]);
  const patterns = useMemo(() => detectPatterns(experiences ?? [], ctx, settings.dismissedPatterns).slice(0, 2), [experiences, ctx, settings.dismissedPatterns]);
  const mixed = useMemo(() => detectMixed(experiences ?? [], ctx), [experiences, ctx]);
  const noData = useMemo(() => gaps([...(experiences ?? []).map((e) => e.date), ...(evidence ?? []).map((e) => e.date)]).slice(-3), [experiences, evidence]);

  if (!items) return null;
  const labels = new Set(items.map((i) => i.label.toLowerCase()));
  const suggestions = (type === 'valor' ? SUGGESTED_VALUES : type === 'interesse' ? SUGGESTED_INTERESTS : []).filter((s) => !labels.has(s.toLowerCase()));
  const add = async (text: string, t: ItemType = type) => {
    if (!text.trim()) return;
    await addIdentityItem(t, text);
    setLabel('');
  };
  const evDefault = sourceExp ? `Em ${formatShort(sourceExp.date)}: ${experienceTitle(sourceExp, { missionInstances: instances ?? [] })}${sourceExp.pleasure === 'gostei' ? ' — gostei' : ''}.` : '';
  const text = evText || evDefault;
  const saveEvidence = async () => {
    await addEvidence({ text: text.trim(), itemIds: evItems, virtues: evVirtues as Virtue[], experienceId: sourceExp?.id, date: sourceExp?.date });
    if (sourceExp && evItems.length > 0) await db.experiences.update(sourceExp.id, { valueIds: [...new Set([...sourceExp.valueIds, ...evItems])] });
    setEvText(''); setEvItems([]); setEvVirtues([]); setSaved(true);
    if (fromExp) setParams({}, { replace: true });
  };
  const loose = (evidence ?? []).filter((e) => e.itemIds.length === 0);

  return (
    <>
      <PageTitle sub="Um mapa vivo, feito do que você registra. Tudo aqui pode mudar, e mudar de ideia não apaga nada.">Minha identidade</PageTitle>

      {patterns.map((p) => (
        <Card key={p.key} tone="ameixa" label="Sugestão a partir dos seus registros">
          <p className="eyebrow">A partir dos seus registros</p>
          <p>{patternSentence(p)}</p>
          <div className="row">
            <Link className="btn" to="/descobrir">Explorar novamente</Link>
            {!labels.has(p.label.toLowerCase()) && <button type="button" className="btn btn-quiet" onClick={() => add(p.label, 'interesse')}>Adicionar ao mapa como interesse</button>}
            <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ dismissedPatterns: [...settings.dismissedPatterns, p.key] })}>Agora não</button>
          </div>
          <p className="muted small">É só uma contagem do que você marcou. Quem decide o que isso significa é você.</p>
        </Card>
      ))}

      {items.length === 0 && <Empty title="Seu mapa começa vazio, e tudo bem.">Adicione um valor, interesse, necessidade ou limite quando fizer sentido. Não há jeito certo nem quantidade mínima.</Empty>}

      {TYPES.map((t) => {
        const list = items.filter((i) => i.type === t).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
        if (list.length === 0) return null;
        return (
          <Card key={t} label={TYPE_LABEL[t]}>
            <h2>{TYPE_LABEL[t]}</h2>
            <ul className="list">{list.map((i) => <ItemRow key={i.id} item={i} />)}</ul>
          </Card>
        );
      })}

      <Card label="Adicionar ao mapa">
        <h2>Adicionar ao mapa</h2>
        <Chips label="Tipo" options={TYPES.map((t) => ({ value: t, label: TYPE_ONE[t] }))} value={type} allowClear={false} onChange={(v) => v && setType(v)} />
        <TextField label="Em poucas palavras" value={label} onChange={setLabel} maxLength={120} />
        <button type="button" className="btn btn-primary" disabled={!label.trim()} onClick={() => add(label)}>Adicionar</button>
        {suggestions.length > 0 && (
          <div className="field" role="group" aria-label="Sugestões">
            <p className="hint">Sugestões para explorar (não são conclusões sobre você):</p>
            <div className="chips">{suggestions.map((s) => <button key={s} type="button" className="chip" onClick={() => add(s)}>+ {s}</button>)}</div>
          </div>
        )}
      </Card>

      <Card label="Registrar evidência">
        <h2>Registrar uma evidência</h2>
        <p className="muted small">Uma escolha ou observação concreta. Por exemplo: “Em três ocasiões escolhi desenhar por vontade própria” é uma observação — o aplicativo nunca transforma isso em rótulo.</p>
        <TextField label="O que aconteceu" value={text} onChange={(v) => { setEvText(v); setSaved(false); }} multiline />
        {items.length > 0 && <MultiChips label="Ligar a itens do mapa (opcional)" options={items.map((i) => ({ value: i.id, label: i.label }))} values={evItems} onChange={setEvItems} />}
        <MultiChips label="Virtude em ação (opcional)" options={VIRTUES} values={evVirtues} onChange={setEvVirtues} />
        <button type="button" className="btn btn-primary" disabled={!text.trim()} onClick={saveEvidence}>Salvar evidência</button>
        {saved && <p role="status">Evidência guardada.</p>}
      </Card>

      {loose.length > 0 && (
        <Card label="Observações soltas">
          <h2>Observações soltas</h2>
          <ul>{loose.map((e) => <li key={e.id} className="pre">{formatShort(e.date)} — {e.text}</li>)}</ul>
        </Card>
      )}

      {(mixed.length > 0 || noData.length > 0) && (
        <Card label="Variações e intervalos">
          <h2>Variações e intervalos</h2>
          {mixed.map((m) => <p key={m.key}>“{m.label}”: {m.liked === 1 ? '1 vez' : `${m.liked} vezes`} gostei, {m.disliked === 1 ? '1 vez' : `${m.disliked} vezes`} não gostei. Gostos variam com o dia e o contexto.</p>)}
          {noData.map((g) => <p key={g.from} className="muted">Sem registros entre {formatShort(g.from)} e {formatShort(g.to)}. São só dias sem registro.</p>)}
        </Card>
      )}
    </>
  );
}
