import { useState } from 'react';
import { MultiChips, Chips, TextField } from '../components/ui';
import { SUGGESTED_INTERESTS, SUGGESTED_VALUES } from '../content/missions';
import { db } from '../db/db';
import { addIdentityItem, updateSettings } from '../db/repo';
import type { Settings } from '../domain/schemas';
import { toLocalDate } from '../lib/dates';

const MINUTES = [2, 5, 10, 20].map((m) => ({ value: m as 2 | 5 | 10 | 20, label: `${m} min` }));

/** Uma única tela, editável depois e totalmente pulável. Nada aqui é obrigatório. */
export function Onboarding({ settings }: { settings: Settings }) {
  const [values, setValues] = useState<string[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<2 | 5 | 10 | 20>(settings.availableMinutes);
  const [name, setName] = useState(settings.appName);

  const finish = async (save: boolean) => {
    const base = { onboarded: true, firstUseDate: settings.firstUseDate ?? toLocalDate() };
    if (!save) {
      await updateSettings(base);
      return;
    }
    await db.transaction('rw', db.settings, db.identityItems, db.identityChanges, async () => {
      for (const v of values) await addIdentityItem('valor', v);
      for (const i of interests) await addIdentityItem('interesse', i);
      await updateSettings({ ...base, interests, availableMinutes: minutes, appName: name.trim() || 'Âncora' });
    });
  };

  return (
    <main className="onboarding">
      <p className="eyebrow">Boas-vindas</p>
      <h1>{settings.appName}</h1>
      <p>Pequenas experiências e escolhas do dia a dia. Você não precisa explicar quem é para começar.</p>
      <p className="muted small">Sem cadastro. Tudo fica só neste aparelho. Este aplicativo complementa o cuidado profissional; não substitui terapia, não faz diagnóstico e não é serviço de emergência.</p>

      <button type="button" className="btn btn-primary btn-block" onClick={() => finish(false)}>Pular e ver a missão de hoje</button>

      <details>
        <summary>Personalizar agora (opcional)</summary>
        <p className="muted small">São só sugestões para começar a explorar — não conclusões sobre você. Dá para mudar ou apagar tudo depois.</p>
        <MultiChips label="Valores que você quer explorar" options={SUGGESTED_VALUES.map((v) => ({ value: v, label: v }))} values={values} onChange={setValues} />
        <MultiChips label="Interesses para experimentar" options={SUGGESTED_INTERESTS.map((v) => ({ value: v, label: v }))} values={interests} onChange={setInterests} />
        <Chips label="Tempo que costuma ter" options={MINUTES} value={minutes} allowClear={false} onChange={(v) => v && setMinutes(v)} />
        <TextField label="Nome do aplicativo" value={name} onChange={setName} maxLength={40} hint="É o nome que aparece no topo. Pode ser qualquer um." />
        <button type="button" className="btn btn-block" onClick={() => finish(true)}>Salvar e começar</button>
      </details>
    </main>
  );
}
