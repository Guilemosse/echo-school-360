# Contrato e adaptador do motor de risco (tasks #233 e #234)

- `contract.ts`: contrato versionado `1.0.0`, tipos de entrada/saída e validação em execução. Dados permitidos: identificadores técnicos, período, frequência e média. Identificadores devem ser pseudonimizados.
- `adapter.ts`: simulação determinística sem rede; adaptação para serviço externo apenas com `externalEnabled: true` **e** `provider` configurado explicitamente. Nenhuma chamada real está configurada.
- Estados: `success`, `insufficient_data`, `unavailable`, `error`. Nenhum status produz decisão escolar definitiva; `requiresHumanReview` é obrigatório.
- O score e os limiares nesta etapa são **demonstrativos**, não são modelo preditivo validado. Task #235 definirá score/classificação do produto. Task #237 deverá tratar fallback oficial.
- O adaptador não grava dados, não modifica regras existentes e não envia informações pessoais para serviços externos.

Exemplo:

```ts
const outcome = await evaluateRisk({ contractVersion: "1.0.0", requestId: "req-001", subjectId: "pseudonym-001", period: "2026.2", indicators: { frequencyPercent: 82, averageGrade: 7.5 } });
```

**Pendente para integração:** validar critérios completos das tasks no Taiga e decidir onde o motor será consumido (rota/serviço de backend), sem antecipar os escopos das tasks #235–#238.
