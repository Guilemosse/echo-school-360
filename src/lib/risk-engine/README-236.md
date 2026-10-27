# Task #236 — Explicação/evidências do resultado

`explainRiskResult(input)` recebe um `RiskResult` do contrato versionado existente e retorna `RiskExplanation` validado e pronto para apresentação. Não recalcula `score` ou `level`; preserva `reason`, os valores observados, as unidades e as mensagens do motor. Identifica resultados sem dados e serviços indisponíveis sem inventar explicações.

Esta etapa não cria tela nem ativa integração externa: a auditoria inicial da `dev` não identificou consumidores efetivos do contrato do motor de risco fora do próprio módulo. Integração futura deve ser feita pelo consumidor autorizado, incluindo controle de acesso a dados de estudantes.

Os resultados de simulação continuam demonstrativos e exigem revisão humana. As evidências do contrato não incluem proveniência primária nem pesos por indicador, portanto a explicação não declara origem verificada, influência quantitativa individual ou causalidade.

Teste: `node --test tests/risk-explanation-236.test.mjs`.
