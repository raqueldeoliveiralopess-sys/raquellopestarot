import { Link } from 'react-router-dom';
import { Card, PageTitle } from '../components/ui';
import { setHardDay } from '../db/repo';
import type { Settings } from '../domain/schemas';

export function Support({ settings, today }: { settings: Settings; today: string }) {
  const hard = settings.hardDayDate === today;
  return (
    <>
      <PageTitle sub="Esta tela funciona sem internet.">Preciso de apoio</PageTitle>

      <Card tone="rosa" label="Agora">
        <h2>Agora</h2>
        <div className="row">
          <Link className="btn btn-primary" to="/ferramentas/stop">STOP: pausar antes de agir</Link>
          <Link className="btn" to="/ferramentas/autoconforto">Autoconforto</Link>
        </div>
        <p />
        {hard
          ? <p>O modo dia difícil está ativo. <Link to="/">Ir para a tela simplificada</Link></p>
          : <button type="button" className="btn btn-quiet" onClick={() => setHardDay(true)}>Ativar o modo dia difícil</button>}
      </Card>

      <Card label="Apoio humano">
        <h2>Apoio humano</h2>
        <p>Se puder, procure a companhia de alguém em quem você confia — não precisa explicar tudo; basta dizer que hoje está difícil.</p>
        <p>Se você tem acompanhamento profissional, vale avisar quem te acompanha.</p>
      </Card>

      <Card tone="aviso" label="Risco imediato">
        <h2>Se há risco imediato</h2>
        <p>Se você está em risco de se ferir, pensando em tirar a própria vida ou sente que não consegue se manter em segurança:</p>
        <ul>
          <li>Fique perto de alguém de confiança e diga o que está acontecendo.</li>
          <li>Procure atendimento de urgência — pronto-socorro ou UPA mais próxima.</li>
          <li>No Brasil, ligue para o SAMU: <a className="phone" href="tel:192">192</a> (emergência).</li>
        </ul>
        <p>CVV: <a className="phone" href="tel:188">188</a> — apoio emocional gratuito, 24 horas. É uma escuta; não é serviço de emergência.</p>
      </Card>

      <Card label="O que este aplicativo não faz">
        <h2>O que este aplicativo não faz</h2>
        <p>Este aplicativo não monitora você, não detecta crises, não avisa ninguém e não oferece atendimento. Ele não substitui psicoterapia nem psiquiatria.</p>
        <p className="muted">Se você notar mudanças marcantes de sono ou de energia, mais impulsividade do que o habitual ou alterações na forma de perceber as coisas, vale conversar com um profissional de saúde. O aplicativo não avalia isso por você.</p>
      </Card>
    </>
  );
}
