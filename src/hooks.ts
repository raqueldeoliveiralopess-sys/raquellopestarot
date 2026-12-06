import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db } from './db/db';
import { DEFAULT_SETTINGS, type Settings } from './domain/schemas';
import { toLocalDate } from './lib/dates';

/** Preferências; `undefined` enquanto o banco ainda não respondeu. */
export function useSettings(): Settings | undefined {
  return useLiveQuery(async () => (await db.settings.get('app')) ?? DEFAULT_SETTINGS, []);
}

/** Data local de hoje; atualiza sozinha na virada do dia e quando o app volta ao primeiro plano. */
export function useToday(): string {
  const [today, setToday] = useState(() => toLocalDate());
  useEffect(() => {
    const tick = () => setToday(toLocalDate());
    const id = setInterval(tick, 30_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return today;
}

export function useApplyAppearance(s: Settings | undefined): void {
  useEffect(() => {
    if (!s) return;
    const el = document.documentElement;
    el.dataset.fontScale = s.fontScale;
    el.dataset.font = s.fontFamily;
    el.dataset.motion = s.reduceMotion ? 'reduzido' : 'padrao';
    el.dataset.contrast = s.highContrast ? 'alto' : 'padrao';
    document.title = s.appName;
  }, [s]);
}

const REMINDER_TEXT = 'Se quiser, há uma sugestão pequena esperando. Sem pressa e sem obrigação.';

/**
 * Lembretes locais: só funcionam com o app aberto (ou recém-aberto). Não há agendamento em segundo plano —
 * isso exigiria servidor de push, que este app não usa.
 */
export function useReminders(s: Settings | undefined, today: string, onRemind: (text: string) => void): void {
  useEffect(() => {
    if (!s || s.hardDayDate === today) return; // em dia difícil, nenhum lembrete
    const check = () => {
      const now = new Date();
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      for (const [slot, time] of [['manha', s.reminderMorning], ['noite', s.reminderEvening]] as const) {
        if (!time || hhmm < time) continue;
        // Só dispara até 2 horas depois do horário, para não lembrar fora de contexto.
        const [h, m] = time.split(':').map(Number) as [number, number];
        if (now.getHours() * 60 + now.getMinutes() - (h * 60 + m) > 120) continue;
        const key = `ancora-lembrete-${slot}`;
        if (localStorage.getItem(key) === today) continue;
        localStorage.setItem(key, today);
        onRemind(REMINDER_TEXT);
        if ('Notification' in window && Notification.permission === 'granted' && document.visibilityState !== 'visible') {
          try { new Notification(s.appName, { body: REMINDER_TEXT }); } catch { /* sem suporte neste navegador */ }
        }
      }
    };
    check();
    const id = setInterval(check, 30_000);
    return () => clearInterval(id);
  }, [s, today, onRemind]);
}
