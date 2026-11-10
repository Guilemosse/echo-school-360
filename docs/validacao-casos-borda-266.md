# Task #266 — Validação de casos de borda e qualidade dos alertas

## Escopo

A validação exercita o contrato existente do motor de risco e os alertas atualmente apresentados no dashboard. Não consulta IA externa nem dados de estudantes; scores de referência e rótulos são sintéticos.

## Cenários e resultados

A suíte automatizada cobre 16 cenários do motor:

- Scores nos limites e imediatamente ao redor dos limiares de atenção e criticidade (29, 30, 59 e 60).
- Valores mínimos e máximos permitidos para frequência e média.
- Frequência/desempenho ausentes parcialmente ou por completo.
- Entrada inválida, resposta externa inválida ou divergente, evidência fora do domínio e evidência que não corresponde à entrada.
- Serviço indisponível e timeout com abort do provider, sem score fictício.
- Falso positivo e falso negativo sintéticos, identificados como tais.

Uma verificação adicional examina os cinco alertas da base demonstrativa. Confere a preservação de identidade/prioridade, a correspondência entre indicador/descrição e os dados de origem, e a apresentação da origem e limitações. Também reprova evidências vazias e uma validação sem alertas para avaliar.

Resultado: 16/16 cenários do motor e 5/5 alertas demonstrativos aprovados; 4 testes específicos verificam a qualidade das evidências dos alertas.

## Métricas sintéticas

Somente 9 cenários rotulados entraram na matriz: 4 verdadeiros positivos, 3 verdadeiros negativos, 1 falso positivo sintético e 1 falso negativo sintético. Precisão e sensibilidade sintéticas: 80%; acurácia sintética: 77,8%. Os casos de FP/FN são construídos para testar a avaliação e não constituem ocorrências reais nem avaliação de modelo preditivo.

## Limitações

Os alertas do dashboard são demonstrativos, agregados e sem vínculo com medições primárias. Os testes verificam consistência interna dos dados e das explicações disponíveis, não a correção de alertas de produção. Todo resultado requer revisão humana.

Comando: `npm run test:diagnostico` — 51 testes passaram. ESLint, TypeScript e build de produção também passaram após a integração das tasks #266 e #271.

> O Google Doc indicado nas tasks não foi editado nesta sessão. Este relatório local está pronto para transcrição.
