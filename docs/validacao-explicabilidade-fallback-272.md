# Task #272 — Validação de explicabilidade e fallback

## Escopo e método

Os testes exercitam o contrato `1.0.0`, a simulação controlada, o explicador e a verificação de fallback existentes. Nenhum serviço de IA externo está habilitado ou foi consultado. Os cenários e rótulos são sintéticos; não foram usados dados de estudantes.

Foram executados 13 cenários: limites de score, ausência de indicador, indisponibilidade, timeout, resposta externa inválida, modo divergente e evidência incompatível com a entrada.

## Resultados

- 13/13 cenários produziram o estado esperado.
- Limiares verificados: score 29 → baixo; 30 → atenção; 59 → atenção; 60 → crítico.
- Nas respostas concluídas, a explicação preserva status, score, motivo e valores dos indicadores. Respostas sem conclusão não apresentam score, classificação ou evidências.
- Resposta externa com evidência diferente da entrada é rejeitada; falha e timeout não geram classificação.
- Timeout do provider é interrompido por `AbortSignal`; o estado retorna como indisponível sem score (10 ms no teste de unidade; 50 ms na suíte interativa).
- Serviço indisponível e erro deixam o fluxo em fallback, sem bloquear a interface com espera indefinida ou exibir score fictício.

## Métricas sintéticas

Somente os 7 cenários rotulados participaram da matriz. Estes números medem o comportamento nos exemplos construídos, não a qualidade de um modelo nem o desempenho com estudantes reais.

| Métrica | Resultado |
|---|---:|
| Verdadeiros positivos | 3 |
| Verdadeiros negativos | 2 |
| Falsos positivos sintéticos | 1 |
| Falsos negativos sintéticos | 1 |
| Precisão sintética | 75,0% |
| Sensibilidade sintética | 75,0% |
| Acurácia sintética | 71,4% |

O falso positivo e o falso negativo foram casos deliberadamente rotulados para demonstrar os limites de um score demonstrativo com apenas frequência e média. Não são ocorrências observadas.

## Limitações e execução

O projeto não integra um modelo preditivo validado. Os limiares e scores são demonstrativos, e todos os resultados exigem revisão humana. A validação não estima falsos positivos/negativos em produção.

Comando: `npm run test:diagnostico` — 39 testes passaram. Build de produção e ESLint dos arquivos alterados também passaram.

> O documento Google indicado na task não estava disponível para edição nesta sessão. Este relatório local está pronto para transcrição; ele não afirma que o documento remoto foi atualizado.
