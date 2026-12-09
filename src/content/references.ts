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
];
