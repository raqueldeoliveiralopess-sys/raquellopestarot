import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, Chips, PageTitle } from '../components/ui';
import { EXERCISES, type Exercise } from '../content/exercises';
import { MODULE_LABEL, MODULE_ORDER, SKILLS, type SkillModule } from '../content/skills';

export function ExerciseItem({ e }: { e: Exercise }) {
  return (
    <li>
      <strong>{e.title}</strong> <span className="meta">· {e.minutes} min</span>
      <p>{e.how}</p>
      {e.caution && <p className="caution" role="note"><strong>Cuidado: </strong>{e.caution}</p>}
    </li>
  );
}

const MODULES = MODULE_ORDER.map((m) => ({ value: m, label: MODULE_LABEL[m].name }));

export function Exercises() {
  const [module, setModule] = useState<SkillModule>('mindfulness');
  const skills = SKILLS.filter((s) => !s.onDemand && s.module === module && EXERCISES.some((e) => e.skill === s.id));
  return (
    <>
      <PageTitle sub={`${EXERCISES.length} exercícios de prática, reunidos na leitura do manual de treinamento de habilidades e reescritos para fazer sozinha. Escolha um; nenhum é obrigatório. Os exercícios das ferramentas que só aparecem quando você procura ficam dentro delas.`}>Exercícios</PageTitle>
      <Chips label="Módulo" options={MODULES} value={module} allowClear={false} onChange={(v) => v && setModule(v)} />
      {skills.map((s) => {
        const list = EXERCISES.filter((e) => e.skill === s.id);
        return (
          <Card key={s.id} label={s.title}>
            <details>
              <summary>{s.title} ({list.length})</summary>
              <ul className="list">{list.map((e) => <ExerciseItem key={e.id} e={e} />)}</ul>
              <Link className="btn btn-quiet" to={`/ferramentas/${s.id}`}>Abrir a ferramenta: {s.title}</Link>
            </details>
          </Card>
        );
      })}
      <Link className="btn btn-quiet" to="/ferramentas">Voltar às ferramentas</Link>
    </>
  );
}
