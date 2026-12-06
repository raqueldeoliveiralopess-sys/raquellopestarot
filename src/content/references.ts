export interface Reference {
  text: string;
  url?: string;
  kind: string;
}

export const REFERENCES: Reference[] = [
  { kind: 'DBT — fonte original das habilidades', text: 'Linehan, M. M. (2015). DBT Skills Training Manual, 2nd ed. Guilford Press.' },
  { kind: 'DBT — edição brasileira usada na auditoria das ferramentas', text: 'Linehan, M. M. (2018). Treinamento de habilidades em DBT: manual de terapia comportamental dialética para o terapeuta, 2. ed. Artmed.' },
  { kind: 'DBT — edição brasileira usada na auditoria das ferramentas', text: 'Linehan, M. M. (2018). Treinamento de habilidades em DBT: manual de terapia comportamental dialética para o paciente, 2. ed. Artmed.' },
  { kind: 'DBT — histórico e evolução', text: 'Linehan, M. M.; Wilks, C. R. (2015). The Course and Evolution of Dialectical Behavior Therapy. American Journal of Psychotherapy, 69(2), 97–110.', url: 'https://doi.org/10.1176/appi.psychotherapy.2015.69.2.97' },
  { kind: 'LIVE — proposta clínica complementar', text: 'Bonavitacola, L.; Buerger, W. (2022). Identity Disturbance: Clinical Implications for DBT Treatment of Self Dysfunction in BPD. DBT Bulletin, 6(2), pp. 20–25.', url: 'https://static1.squarespace.com/static/62e933212ea2a15419c196cd/t/63763102725422641fc7b7c8/1668690179847/DBTBulletin_V7.pdf#page=20' },
  { kind: 'Virtudes cardeais — contexto filosófico', text: 'Platão, República, livro IV; Aristóteles, Ética a Nicômaco, livros II, III, V e VI.' },
];
