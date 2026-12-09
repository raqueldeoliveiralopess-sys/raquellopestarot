# Meu Treino em Casa

Webapp de treino personalizado com halteres e bike, 7 dias por semana, com foco em hipertrofia,
recuperação de diástase e fortalecimento do quadril no pós-parto.

Site estático (HTML/CSS/JS, sem build). Para rodar localmente: `python3 -m http.server` e abrir `http://localhost:8000`.
Deploy na Netlify com `publish = "."` (ver `netlify.toml`).

- `data.js` — exercícios, planilha semanal e guia (edite aqui para mudar o plano)
- `app.js` — telas, marcação de séries, cronômetro e progresso (salvo no aparelho via localStorage)
- `img/` — fotos dos exercícios, de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domínio público / Unlicense)
