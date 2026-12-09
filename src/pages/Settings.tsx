import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card, Chips, Confirm, MultiChips, PageTitle, TextField } from '../components/ui';
import { EXCLUDABLE_TAGS, MISSION_BY_ID, SUGGESTED_INTERESTS } from '../content/missions';
import { deleteEverything, updateSettings } from '../db/repo';
import { TABLE_LABEL, exportAll, importMerge, parseExport, previewImport, type ImportPreview } from '../db/transfer';
import type { ExportFile, Settings } from '../domain/schemas';
import { MIN_PASSWORD_LENGTH, decryptBackup, encryptBackup, isBackupEnvelope, type BackupEnvelope } from '../lib/backup';
import { formatShort, nowIso, toLocalDate } from '../lib/dates';
import { download, toCsv, toReport } from '../lib/exportFormats';

const MINUTES = [2, 5, 10, 20].map((m) => ({ value: m as 2 | 5 | 10 | 20, label: `${m} min` }));
const SCALE = [{ value: 'padrao' as const, label: 'Padrão' }, { value: 'grande' as const, label: 'Grande' }, { value: 'maior' as const, label: 'Maior' }];
const FONT = [{ value: 'sans' as const, label: 'Sem serifa' }, { value: 'serif' as const, label: 'Com serifa' }];

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  // Estado local para a caixa responder na hora; a gravação no banco é assíncrona.
  const [local, setLocal] = useState(checked);
  useEffect(() => setLocal(checked), [checked]);
  return (
    <label className="check">
      <input type="checkbox" checked={local} onChange={(e) => { setLocal(e.target.checked); onChange(e.target.checked); }} />
      <span>{label}</span>
    </label>
  );
}

function Appearance({ s }: { s: Settings }) {
  const [name, setName] = useState(s.appName);
  return (
    <Card label="Aparência e acessibilidade">
      <h2>Aparência e acessibilidade</h2>
      <Chips label="Tamanho do texto" options={SCALE} value={s.fontScale} allowClear={false} onChange={(v) => v && updateSettings({ fontScale: v })} />
      <Chips label="Fonte" options={FONT} value={s.fontFamily} allowClear={false} onChange={(v) => v && updateSettings({ fontFamily: v })} />
      <p className="hint">São fontes do próprio aparelho; nada é baixado da internet.</p>
      <Toggle label="Reduzir movimento" checked={s.reduceMotion} onChange={(v) => updateSettings({ reduceMotion: v })} />
      <Toggle label="Contraste alto" checked={s.highContrast} onChange={(v) => updateSettings({ highContrast: v })} />
      <TextField label="Nome do aplicativo" value={name} onChange={setName} maxLength={40} />
      <button type="button" className="btn" disabled={!name.trim() || name.trim() === s.appName} onClick={() => updateSettings({ appName: name.trim() })}>Salvar nome</button>
    </Card>
  );
}

function Missions({ s }: { s: Settings }) {
  return (
    <Card label="Missões">
      <h2>Missões</h2>
      <Chips label="Tempo que costuma ter" options={MINUTES} value={s.availableMinutes} allowClear={false} onChange={(v) => v && updateSettings({ availableMinutes: v })} />
      <MultiChips label="Interesses para dar preferência" options={SUGGESTED_INTERESTS.map((i) => ({ value: i, label: i }))} values={s.interests} onChange={(v) => updateSettings({ interests: v })} />
      <MultiChips label="Não sugerir missões que…" options={EXCLUDABLE_TAGS.map((t) => ({ value: t.tag, label: t.label }))} values={s.excludedTags} onChange={(v) => updateSettings({ excludedTags: v })} />
      {s.excludedMissionIds.length > 0 && (
        <>
          <h3>Missões ocultas</h3>
          <ul className="list">
            {s.excludedMissionIds.map((id) => (
              <li key={id} className="row between">
                <span>{MISSION_BY_ID.get(id)?.title ?? id}</span>
                <button type="button" className="btn btn-quiet" onClick={() => updateSettings({ excludedMissionIds: s.excludedMissionIds.filter((x) => x !== id) })}>Voltar a sugerir</button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

function Reminders({ s }: { s: Settings }) {
  const supported = 'Notification' in window;
  const [perm, setPerm] = useState(supported ? Notification.permission : 'unsupported');
  const time = (key: 'reminderMorning' | 'reminderEvening', label: string) => (
    <div className="field">
      <label className="field-label" htmlFor={key}>{label}</label>
      <input id={key} type="time" value={s[key] ?? ''} onChange={(e) => updateSettings({ [key]: e.target.value || undefined })} />
    </div>
  );
  return (
    <Card label="Lembretes">
      <h2>Lembretes (opcionais)</h2>
      <p className="muted small"><strong>Limitação real:</strong> este aplicativo não tem servidor, então não consegue enviar notificações agendadas com ele fechado — no iPhone e em qualquer outro aparelho. O lembrete aparece quando você abre o aplicativo perto do horário escolhido (até duas horas depois). Para um aviso no horário exato, use o app Relógio ou Lembretes do aparelho.</p>
      {time('reminderMorning', 'Manhã')}
      {time('reminderEvening', 'Noite')}
      <p className="muted small">Deixe em branco para não ter lembrete. Em dia difícil, nenhum lembrete aparece.</p>
      {supported && perm === 'default' && <button type="button" className="btn" onClick={async () => setPerm(await Notification.requestPermission())}>Permitir notificação do sistema com o app em segundo plano</button>}
      {perm === 'denied' && <p className="muted small">As notificações estão bloqueadas nas configurações do navegador. O aviso dentro do aplicativo continua funcionando.</p>}
      {!supported && <p className="muted small">Este navegador não oferece notificações do sistema. O aviso dentro do aplicativo continua funcionando.</p>}
    </Card>
  );
}

function Data({ s }: { s: Settings }) {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [persisted, setPersisted] = useState<boolean>();
  const [usage, setUsage] = useState<string>();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string>();
  const [pending, setPending] = useState<BackupEnvelope>();
  const [importPw, setImportPw] = useState('');
  const [preview, setPreview] = useState<{ file: ExportFile; info: ImportPreview }>();
  const [wipe, setWipe] = useState(false);
  const stamp = toLocalDate();

  useEffect(() => {
    void navigator.storage?.persisted?.().then(setPersisted);
    void navigator.storage?.estimate?.().then((e) => e.usage !== undefined && setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB`));
  }, []);

  const pwOk = pw.length >= MIN_PASSWORD_LENGTH && pw === pw2;
  const exportEncrypted = async () => {
    setBusy(true); setMsg(undefined);
    try {
      const env = await encryptBackup(JSON.stringify(await exportAll()), pw);
      download(`ancora-backup-${stamp}.json`, JSON.stringify(env), 'application/json');
      await updateSettings({ lastBackupAt: nowIso() });
      setPw(''); setPw2('');
      setMsg('Backup criptografado gerado. Guarde o arquivo e a senha em lugares diferentes: sem a senha, não há como abrir.');
    } catch {
      setMsg('Não foi possível gerar o backup criptografado neste navegador.');
    } finally { setBusy(false); }
  };
  const exportPlain = async (kind: 'json' | 'csv' | 'txt') => {
    const file = await exportAll();
    if (kind === 'json') download(`ancora-export-${stamp}.json`, JSON.stringify(file, null, 2), 'application/json');
    if (kind === 'csv') download(`ancora-export-${stamp}.csv`, toCsv(file.data), 'text/csv;charset=utf-8');
    if (kind === 'txt') download(`ancora-relatorio-${stamp}.txt`, toReport(file.data, s.appName, stamp), 'text/plain;charset=utf-8');
    setMsg('Arquivo gerado em texto legível. Qualquer pessoa com acesso a ele consegue ler o conteúdo.');
  };

  const showPreview = async (text: string) => {
    const parsed = parseExport(text);
    if (!parsed.ok) { setMsg(parsed.error); return; }
    setPreview({ file: parsed.file, info: await previewImport(parsed.file) });
  };
  const onFile = async (f: File | undefined) => {
    setMsg(undefined); setPreview(undefined); setPending(undefined);
    if (!f) return;
    if (f.size > 50 * 1024 * 1024) { setMsg('Arquivo grande demais.'); return; }
    const text = await f.text();
    let raw: unknown;
    try { raw = JSON.parse(text); } catch { setMsg('O arquivo não é um JSON válido.'); return; }
    if (isBackupEnvelope(raw)) setPending(raw);
    else await showPreview(text);
    if (fileRef.current) fileRef.current.value = '';
  };
  const openEncrypted = async () => {
    if (!pending) return;
    setBusy(true); setMsg(undefined);
    try {
      const text = await decryptBackup(pending, importPw);
      setPending(undefined); setImportPw('');
      await showPreview(text);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : 'Não foi possível abrir o backup.');
    } finally { setBusy(false); }
  };
  const confirmImport = async () => {
    if (!preview) return;
    try {
      const n = await importMerge(preview.file);
      setMsg(n === 0 ? 'Nada novo para importar: tudo já estava neste aparelho.' : `Importação concluída: ${n} registros novos.`);
    } catch {
      setMsg('A importação falhou e nada foi alterado.');
    }
    setPreview(undefined);
  };

  return (
    <Card label="Privacidade e dados">
      <h2>Privacidade e dados</h2>
      <ul>
        <li>Tudo fica só neste aparelho, no armazenamento do navegador. Não há conta, servidor, análise de uso nem anúncios, e nada é enviado pela internet.</li>
        <li><strong>O armazenamento do navegador não é criptografado.</strong> Quem desbloquear este aparelho consegue abrir o aplicativo. A proteção é o bloqueio de tela do aparelho.</li>
        <li><strong>O navegador pode apagar os dados</strong> — por exemplo, ao limpar dados de sites, ao remover o aplicativo da Tela de Início ou, no iPhone, depois de semanas sem uso no Safari. Faça backup de vez em quando.</li>
      </ul>
      <p className="small">
        Armazenamento protegido contra limpeza automática: {persisted === undefined ? 'não informado por este navegador' : persisted ? 'sim' : 'não'}{usage ? ` · em uso: ${usage}` : ''}.{' '}
        {persisted === false && navigator.storage?.persist && <button type="button" className="link" onClick={async () => setPersisted(await navigator.storage.persist())}>Pedir proteção ao navegador</button>}
      </p>
      <p className="small muted">Último backup criptografado: {s.lastBackupAt ? formatShort(s.lastBackupAt.slice(0, 10)) : 'nenhum ainda'}.</p>

      <h3>Backup criptografado</h3>
      <p className="muted small">O arquivo é protegido com AES-GCM e uma chave derivada da sua senha (PBKDF2). A senha não é guardada em lugar nenhum: se você a esquecer, o backup não pode ser aberto.</p>
      <TextField label={`Senha do backup (mínimo ${MIN_PASSWORD_LENGTH} caracteres)`} type="password" value={pw} onChange={setPw} maxLength={200} />
      <TextField label="Repita a senha" type="password" value={pw2} onChange={setPw2} maxLength={200} />
      {pw2.length > 0 && pw !== pw2 && <p className="small" role="status">As senhas não são iguais.</p>}
      <button type="button" className="btn btn-primary" disabled={!pwOk || busy} onClick={exportEncrypted}>{busy ? 'Gerando…' : 'Baixar backup criptografado'}</button>

      <h3>Exportar em texto legível</h3>
      <p className="muted small"><strong>Conteúdo sensível e sem proteção:</strong> estes arquivos podem ser lidos por qualquer pessoa que os abrir. Compartilhar com um profissional é uma decisão sua.</p>
      <div className="row">
        <button type="button" className="btn" onClick={() => exportPlain('json')}>JSON completo</button>
        <button type="button" className="btn" onClick={() => exportPlain('csv')}>CSV (planilha)</button>
        <button type="button" className="btn" onClick={() => exportPlain('txt')}>Relatório para ler</button>
      </div>

      <h3>Importar</h3>
      <p className="muted small">Aceita um backup criptografado ou um JSON completo deste aplicativo. Você vê uma prévia antes de qualquer alteração. Registros que já existem aqui não são duplicados nem sobrescritos.</p>
      <div className="field">
        <label className="field-label" htmlFor="arquivo-importar">Arquivo para importar</label>
        <input id="arquivo-importar" ref={fileRef} type="file" accept="application/json,.json" onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
      {pending && (
        <div className="stack">
          <TextField label="Senha deste backup" type="password" value={importPw} onChange={setImportPw} maxLength={200} />
          <button type="button" className="btn" disabled={!importPw || busy} onClick={openEncrypted}>{busy ? 'Abrindo…' : 'Abrir backup'}</button>
        </div>
      )}
      {preview && (
        <div className="stack" role="region" aria-label="Prévia da importação">
          <h4>Prévia — arquivo de {formatShort(preview.info.exportedAt.slice(0, 10))}</h4>
          <ul className="small">
            {preview.info.rows.filter((r) => r.total > 0).map((r) => <li key={r.table}>{TABLE_LABEL[r.table]}: {r.novos} novos, {r.existentes} já existentes</li>)}
            {preview.info.rows.every((r) => r.total === 0) && <li>O arquivo está vazio.</li>}
          </ul>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={confirmImport}>Confirmar importação ({preview.info.totalNovos} novos)</button>
            <button type="button" className="btn btn-quiet" onClick={() => setPreview(undefined)}>Cancelar</button>
          </div>
        </div>
      )}
      {msg && <p role="status"><strong>{msg}</strong></p>}

      <h3>Apagar tudo</h3>
      <p className="muted small">Apaga todos os registros e preferências deste aparelho. Backups que você já baixou não são afetados.</p>
      <button type="button" className="btn btn-danger" onClick={() => setWipe(true)}>Apagar todos os dados</button>
      <Confirm open={wipe} title="Apagar todos os dados?" body="Tudo o que está guardado neste aparelho será apagado e não poderá ser recuperado, a não ser por um backup que você tenha baixado." confirmLabel="Apagar tudo"
        onCancel={() => setWipe(false)} onConfirm={async () => { setWipe(false); await deleteEverything(); navigate('/'); }} />
    </Card>
  );
}

export function SettingsPage({ settings }: { settings: Settings }) {
  const standalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
  return (
    <>
      <PageTitle>Configurações</PageTitle>
      <Appearance s={settings} />
      <Missions s={settings} />
      <Card label="Minha terapia">
        <h2>Minha terapia</h2>
        <p className="muted">Habilidades em treino, tarefas combinadas, assuntos para levar e um resumo da semana para mostrar na sessão.</p>
        <Link className="btn" to="/terapia">Abrir minha terapia</Link>
      </Card>
      <Card label="Rotina e guia">
        <h2>Rotina e guia de habilidades</h2>
        <p className="muted">A rotina mostra, na tela Hoje, onde uma prática cabe no seu dia. O guia organiza as habilidades em uma trilha de 24 semanas.</p>
        <div className="row">
          <Link className="btn" to="/rotina">Minha rotina e planner</Link>
          <Link className="btn" to="/guia">Guia de habilidades</Link>
        </div>
      </Card>
      <Reminders s={settings} />
      <Data s={settings} />
      <Card label="Instalar e usar offline">
        <h2>Instalar no iPhone</h2>
        {standalone
          ? <p>O aplicativo está instalado na Tela de Início.</p>
          : (
            <ol>
              <li>Abra este endereço no <strong>Safari</strong>.</li>
              <li>Toque em <strong>Compartilhar</strong> (o quadrado com a seta para cima).</li>
              <li>Escolha <strong>Adicionar à Tela de Início</strong> e confirme.</li>
            </ol>
          )}
        <p className="muted small">Depois do primeiro carregamento, o aplicativo abre sem internet. No iPhone, o aplicativo instalado guarda os dados separadamente do Safari: instale primeiro e use sempre pelo ícone. Remover o ícone apaga os dados — faça backup antes.</p>
      </Card>
      <Card label="Ajuda">
        <h2>Ajuda</h2>
        <ul>
          <li><strong>Missão do dia:</strong> uma sugestão pequena. Pode começar, adaptar, trocar, descansar ou deixar para outro dia. Nada acumula e nada se perde.</li>
          <li><strong>Registros:</strong> todos opcionais. Dias sem registro são só dias sem registro.</li>
          <li><strong>Hoje está difícil:</strong> reduz a tela a uma ação básica e ao acesso a apoio.</li>
          <li><strong>Padrões:</strong> só aparecem a partir do que você registrou, e sempre como pergunta.</li>
        </ul>
        <div className="row">
          <Link className="btn" to="/sobre">Sobre e fontes</Link>
          <Link className="btn btn-quiet" to="/apoio">Preciso de apoio</Link>
        </div>
      </Card>
    </>
  );
}
