# Tasks #380 e #381 — Gráficos acadêmicos no perfil do professor

## Entrega

O painel do professor apresenta gráficos de notas e frequência para o estudante selecionado, com atualização após alterações no diário acadêmico.

- **#380 — Notas:** pontos por avaliação, ordenados por data. As notas são normalizadas proporcionalmente para uma escala de 0 a 10 para permitir comparação entre avaliações com valores máximos diferentes; os detalhes exibem também nota original, máximo, avaliação e disciplina.
- **#381 — Frequência:** ponto por chamada, ordenado por data. O status “Presente” representa 100%; Ausente, Justificado e Atraso representam 0% de presença, seguindo a convenção do cálculo acadêmico existente.

Ambos os gráficos filtram pela turma do estudante, ignoram registros inválidos, possuem estado vazio e exibem os dados tabulares junto ao SVG para contexto e acessibilidade. Os dados são lidos do mesmo armazenamento local que alimenta o diário e atualizados pelo evento acadêmico compartilhado.

## Validação

Cinco testes unitários verificam normalização de notas, ordenação cronológica, isolamento por estudante/turma, filtros de valores inválidos e cálculo de frequência. ESLint, TypeScript e build de produção também passaram.

Comando: `npm run test:graficos-academicos` — 5 testes aprovados.
