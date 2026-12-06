import { Link } from 'react-router-dom';
import { Card, PageTitle } from '../components/ui';
import { LIVE_LABEL, MISSIONS, VIRTUE_LABEL } from '../content/missions';
import { REFERENCES } from '../content/references';
import { MODULE_LABEL, MODULE_ORDER, SKILLS } from '../content/skills';
import type { LiveLetter, Settings, Virtue } from '../domain/schemas';

export function About({ settings }: { settings: Settings }) {
  return (
    <>
      <PageTitle sub="De onde vêm as ideias deste aplicativo, e o que é original ou adaptado.">Sobre e fontes</PageTitle>
      <Card label="O que é">
        <h2>O que é o {settings.appName}</h2>
        <p>Um apoio para construir, aos poucos, um senso de identidade contínuo e flexível por meio de pequenas experiências e escolhas do dia a dia. “Contínuo” quer dizer que algo de você permanece ao longo das mudanças de humor, gostos e relações — não que exista uma identidade fixa ou perfeita a alcançar.</p>
        <p><strong>É um complemento ao cuidado profissional.</strong> Não promete cura nem estabilidade, não faz diagnóstico, não recomenda medicamentos nem decisões sobre relações, e não é serviço de emergência. <Link to="/apoio">Preciso de apoio</Link></p>
      </Card>

      <Card label="DBT">
        <h2>DBT — habilidades</h2>
        <p>As ferramentas se baseiam em habilidades da Terapia Comportamental Dialética, de Marsha Linehan: mindfulness, regulação emocional, tolerância ao mal-estar e efetividade interpessoal. Os textos são próprios deste aplicativo; nenhuma ficha dos manuais foi transcrita.</p>
        <p><strong>Um guia diário de habilidades, não uma terapeuta.</strong> O guia e a trilha de 24 semanas organizam o estudo e a prática na ordem dos módulos do manual. O aplicativo não conversa, não interpreta o que você escreve, não acompanha o seu caso e não faz o papel da terapia individual nem do grupo de habilidades. As escolhas são sempre suas, e tudo funciona com regras fixas, sem inteligência artificial.</p>
        {MODULE_ORDER.map((m) => (
          <details key={m}>
            <summary>{MODULE_LABEL[m].name} ({SKILLS.filter((s) => s.module === m).length})</summary>
            <ul>
              {SKILLS.filter((s) => s.module === m).map((s) => <li key={s.id}><strong>{s.title}</strong> — {s.origin === 'original' ? 'técnica original, texto próprio' : 'adaptação autoral'}. <span className="muted">{s.originNote}</span></li>)}
            </ul>
          </details>
        ))}
      </Card>

      <Card label="LIVE">
        <h2>LIVE — um ciclo, não uma escada</h2>
        <p>O LIVE é uma proposta clínica complementar de Lauren Bonavitacola e William Buerger (2022). Não é um módulo original de Linehan nem um protocolo com eficácia independente comprovada.</p>
        <ul>
          {(Object.keys(LIVE_LABEL) as LiveLetter[]).map((l) => <li key={l}><strong>{l} · {LIVE_LABEL[l].short}</strong>: {LIVE_LABEL[l].long}.</li>)}
        </ul>
        <p className="muted">O aplicativo sugere um ciclo de quatro semanas (uma letra por semana), mas nada é bloqueado e não existe pontuação de identidade.</p>
      </Card>

      <Card label="Virtudes cardeais">
        <h2>Virtudes cardeais</h2>
        <p>São práticas filosóficas, não conceitos clínicos. Relacioná-las à DBT é uma integração autoral deste aplicativo, não uma classificação de Linehan. Virtudes são formas de agir diante das emoções — não ausência de emoção nem condição para merecer amor.</p>
        <ul>
          {(Object.keys(VIRTUE_LABEL) as Virtue[]).map((v) => <li key={v}><strong>{VIRTUE_LABEL[v].name} ({VIRTUE_LABEL[v].verb})</strong>: {VIRTUE_LABEL[v].text}</li>)}
        </ul>
      </Card>

      <Card label="Missões">
        <h2>Missões</h2>
        <p>A biblioteca tem {MISSIONS.length} missões escritas para este aplicativo. Cada uma indica a virtude, a letra do LIVE e a habilidade DBT relacionadas, e se pratica diretamente uma habilidade descrita na fonte ({MISSIONS.filter((m) => m.source === 'original').length}) ou se é adaptação autoral ({MISSIONS.filter((m) => m.source === 'adaptacao').length}). As sugestões são escolhidas por regras fixas neste aparelho, sem inteligência artificial.</p>
        <p className="muted">O critério para sugerir um padrão (3 registros de “gostei” em pelo menos 2 datas) é uma escolha de produto, não um critério científico.</p>
      </Card>

      <Card label="Referências">
        <h2>Referências</h2>
        <ol>
          {REFERENCES.map((r) => (
            <li key={r.text}>
              <span className="eyebrow">{r.kind}</span><br />
              {r.text}{' '}
              {r.url && <a href={r.url} target="_blank" rel="noreferrer noopener">Abrir a fonte (site externo)</a>}
            </li>
          ))}
        </ol>
        <p className="muted small">Os autores citados não participaram deste aplicativo nem o endossam.</p>
      </Card>
      <Link className="btn btn-quiet" to="/config">Voltar às configurações</Link>
    </>
  );
}
