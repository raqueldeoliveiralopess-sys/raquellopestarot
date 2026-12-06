import { useState } from 'react';
import { addExperience } from '../db/repo';
import type { Pleasure } from '../domain/schemas';
import { PLEASURE_OPTIONS } from '../pages/Today';
import { Chips, TextField } from './ui';

/** Registro mínimo de uma experiência. Só o título (quando livre) é necessário; o resto é opcional. */
export function ExperienceForm({ activityId, interest, fixedTitle, onDone }: { activityId?: string; interest?: string; fixedTitle?: string; onDone: () => void }) {
  const [title, setTitle] = useState('');
  const [before, setBefore] = useState('');
  const [pleasure, setPleasure] = useState<Pleasure>();
  const [note, setNote] = useState('');
  const canSave = !!fixedTitle || title.trim().length > 0;
  const save = async () => {
    await addExperience({ activityId, interest, title: fixedTitle ? undefined : title.trim(), before: before.trim() || undefined, pleasure, note: note.trim() || undefined });
    onDone();
  };
  return (
    <div className="stack">
      {!fixedTitle && <TextField label="O que você fez" value={title} onChange={setTitle} maxLength={200} />}
      <TextField label="Como você estava antes (opcional)" value={before} onChange={setBefore} maxLength={200} />
      <Chips label="Depois: como foi? (opcional)" options={PLEASURE_OPTIONS} value={pleasure} onChange={setPleasure} />
      <TextField label="Comentário (opcional)" value={note} onChange={setNote} multiline />
      <div className="row">
        <button type="button" className="btn btn-primary" disabled={!canSave} onClick={save}>Salvar experiência</button>
        <button type="button" className="btn btn-quiet" onClick={onDone}>Cancelar</button>
      </div>
    </div>
  );
}
