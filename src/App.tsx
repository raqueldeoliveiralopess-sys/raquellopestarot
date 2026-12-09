import { useCallback, useEffect, useState } from 'react';
import { HashRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { useApplyAppearance, useReminders, useSettings, useToday } from './hooks';
import { About } from './pages/About';
import { Diary } from './pages/Diary';
import { Discover } from './pages/Discover';
import { Exercises } from './pages/Exercises';
import { Guide } from './pages/Guide';
import { Identity } from './pages/Identity';
import { Onboarding } from './pages/Onboarding';
import { Routine } from './pages/Routine';
import { SettingsPage } from './pages/Settings';
import { Therapy } from './pages/Therapy';
import { Support } from './pages/Support';
import { Today } from './pages/Today';
import { ToolRunner, Tools } from './pages/Tools';
import { WeeklyReviewPage } from './pages/WeeklyReview';

const TABS = [
  { to: '/', label: 'Hoje', icon: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z' },
  { to: '/descobrir', label: 'Descobrir', icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm3.5 5.5-2 5-5 2 2-5z' },
  { to: '/identidade', label: 'Minha identidade', short: 'Identidade', icon: 'M12 3l2.6 5.6 6 .7-4.4 4.2 1.1 6L12 16.6 6.700 19.5l1.100-6L3.400 9.300l6-.7z' },
  { to: '/ferramentas', label: 'Ferramentas', icon: 'M5 5h6v6H5zM13 5h6v6h-6zM5 13h6v6H5zM13 13h6v6h-6z' },
  { to: '/diario', label: 'Diário', icon: 'M6 3h11a2 2 0 0 1 2 2v16H7a2 2 0 0 1-2-2V4a1 1 0 0 1 1-1zm3 5h7M9 12h7M9 16h4' },
];

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function Shell() {
  const settings = useSettings();
  const today = useToday();
  const [notice, setNotice] = useState<string>();
  const [update, setUpdate] = useState<() => void>();
  useApplyAppearance(settings);
  const onRemind = useCallback((t: string) => setNotice(t), []);
  useReminders(settings, today, onRemind);

  useEffect(() => {
    const h = (e: Event) => setUpdate(() => (e as CustomEvent<() => void>).detail);
    window.addEventListener('ancora-update', h);
    return () => window.removeEventListener('ancora-update', h);
  }, []);

  if (!settings) return <div className="loading" role="status">Abrindo…</div>;
  if (!settings.onboarded) return <Onboarding settings={settings} />;

  return (
    <div className="app">
      <a className="skip" href="#conteudo">Pular para o conteúdo</a>
      <header className="topbar">
        <span className="brand">{settings.appName}</span>
        <nav aria-label="Atalhos" className="topbar-links">
          <NavLink to="/apoio" className="support-link">Preciso de apoio</NavLink>
          <NavLink to="/config" className="icon-link" aria-label="Configurações">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.900 4.900l2.100 2.100M17 17l2.100 2.100M4.900 19.100 7 17M17 7l2.100-2.100" /></svg>
          </NavLink>
        </nav>
      </header>
      {update && (
        <div className="banner" role="status">
          Há uma versão nova do aplicativo. <button type="button" className="link" onClick={update}>Atualizar agora</button>
        </div>
      )}
      {notice && (
        <div className="banner" role="status">
          {notice} <button type="button" className="link" onClick={() => setNotice(undefined)}>Fechar</button>
        </div>
      )}
      <main id="conteudo" tabIndex={-1}>
        <ScrollToTop />
        <Routes>
          <Route path="/" element={<Today settings={settings} today={today} />} />
          <Route path="/descobrir" element={<Discover settings={settings} />} />
          <Route path="/identidade" element={<Identity settings={settings} />} />
          <Route path="/ferramentas" element={<Tools />} />
          <Route path="/ferramentas/:id" element={<ToolRunner />} />
          <Route path="/exercicios" element={<Exercises />} />
          <Route path="/guia" element={<Guide settings={settings} today={today} />} />
          <Route path="/terapia" element={<Therapy settings={settings} today={today} />} />
          <Route path="/rotina" element={<Routine settings={settings} />} />
          <Route path="/diario" element={<Diary today={today} />} />
          <Route path="/diario/semana" element={<WeeklyReviewPage today={today} />} />
          <Route path="/config" element={<SettingsPage settings={settings} />} />
          <Route path="/sobre" element={<About settings={settings} />} />
          <Route path="/apoio" element={<Support settings={settings} today={today} />} />
          <Route path="*" element={<Today settings={settings} today={today} />} />
        </Routes>
      </main>
      <nav className="tabbar" aria-label="Principal">
        {TABS.map((t) => (
          <NavLink key={t.to} to={t.to} end={t.to === '/'} className="tab" aria-label={t.label}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={t.icon} /></svg>
            <span aria-hidden="true">{t.short ?? t.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

export function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
