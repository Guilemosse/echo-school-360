import {
  evaluateRisk,
  simulateRisk,
  type RiskProvider,
} from "../risk-engine/adapter.ts";
import type { RiskInput, RiskResult } from "../risk-engine/contract.ts";
import {
  explainRiskResult,
  type RiskExplanation,
} from "../risk-engine/explanation.ts";
import {
  checkRiskPrerequisites,
  type RiskPrerequisiteResult,
} from "../risco-evasao/fallback.ts";

export type RiskValidationOutcome =
  | "correto"
  | "falso positivo"
  | "falso negativo"
  | "inconclusivo";

export type RiskValidationCase = {
  id: string;
  name: string;
  purpose: string;
  input: RiskInput;
  expectedRisk: boolean | null;
  expectedStatus?: RiskResult["status"];
  provider?: RiskProvider;
  externalService: boolean;
  timeoutMs?: number;
  expectedOutcome?: RiskValidationOutcome;
};

export type RiskValidationResult = {
  scenario: RiskValidationCase;
  result: RiskResult;
  explanation: RiskExplanation;
  fallback: RiskPrerequisiteResult;
  outcome: RiskValidationOutcome;
  explanationConsistent: boolean;
  passed: boolean;
};

export type RiskValidationMetrics = {
  truePositives: number;
  trueNegatives: number;
  falsePositives: number;
  falseNegatives: number;
  precision: number | null;
  recall: number | null;
  accuracy: number | null;
  labeledCases: number;
};

export type RiskValidationReport = {
  executedAt: string;
  results: RiskValidationResult[];
  metrics: RiskValidationMetrics;
  passed: boolean;
};

function createInput(
  requestId: string,
  indicators: RiskInput["indicators"]
): RiskInput {
  return {
    contractVersion: "1.0.0",
    requestId: `qa-${requestId}`,
    subjectId: `qa-subject-${requestId}`,
    period: "2026.2",
    indicators,
  };
}

const timeoutProvider: RiskProvider = ({}, { signal }) =>
  new Promise((_, reject) => {
    signal.addEventListener(
      "abort",
      () => reject(new Error("Provider cancelado após timeout.")),
      { once: true }
    );
  });

const invalidProvider: RiskProvider = async () => ({});

const mismatchedProvider: RiskProvider = async (input) =>
  simulateRisk(input);

const inconsistentEvidenceProvider: RiskProvider = async (input) => {
  const result = simulateRisk(input);
  return {
    ...result,
    mode: "external_service",
    modelVersion: "qa/inconsistent-evidence",
    evidence: result.evidence.map((item) =>
      item.indicator === "frequency"
        ? { ...item, observed: item.observed + 1 }
        : item
    ),
  };
};

export function createRiskValidationCases(
  timeoutMs = 50
): RiskValidationCase[] {
  return [
    {
      id: "low-risk",
      name: "Valores sem alerta",
      purpose: "Verifica uma saída de baixo risco com evidências disponíveis.",
      input: createInput("low", {
        frequencyPercent: 100,
        averageGrade: 10,
      }),
      expectedRisk: false,
      externalService: false,
    },
    {
      id: "domain-minimum",
      name: "Limites mínimos válidos",
      purpose:
        "Exercita os menores valores aceitos pelo contrato para frequência e média.",
      input: createInput("domain-minimum", {
        frequencyPercent: 0,
        averageGrade: 0,
      }),
      expectedRisk: true,
      externalService: false,
    },
    {
      id: "domain-maximum",
      name: "Limites máximos válidos",
      purpose:
        "Exercita os maiores valores aceitos pelo contrato para frequência e média.",
      input: createInput("domain-maximum", {
        frequencyPercent: 100,
        averageGrade: 10,
      }),
      expectedRisk: false,
      externalService: false,
    },
    {
      id: "below-attention-boundary",
      name: "Logo abaixo do limiar de atenção",
      purpose: "Confere o resultado imediatamente abaixo do score 30.",
      input: createInput("attention-below", {
        frequencyPercent: 71,
        averageGrade: 7.1,
      }),
      expectedRisk: false,
      externalService: false,
    },
    {
      id: "attention-boundary",
      name: "Limite exato de atenção",
      purpose: "Confere que o score 30 já é classificado como atenção.",
      input: createInput("attention", {
        frequencyPercent: 70,
        averageGrade: 7,
      }),
      expectedRisk: true,
      externalService: false,
    },
    {
      id: "below-critical-boundary",
      name: "Logo abaixo do limiar crítico",
      purpose: "Confere que score 59 permanece no nível de atenção.",
      input: createInput("critical-below", {
        frequencyPercent: 41,
        averageGrade: 4.1,
      }),
      expectedRisk: true,
      externalService: false,
    },
    {
      id: "critical-boundary",
      name: "Limite exato crítico",
      purpose: "Confere que o score 60 já é classificado como crítico.",
      input: createInput("critical", {
        frequencyPercent: 40,
        averageGrade: 4,
      }),
      expectedRisk: true,
      externalService: false,
    },
    {
      id: "synthetic-false-positive",
      name: "Falso positivo sintético",
      purpose:
        "Demonstra uma previsão positiva para a qual o rótulo sintético é negativo.",
      input: createInput("false-positive", {
        frequencyPercent: 70,
        averageGrade: 6,
      }),
      expectedRisk: false,
      expectedOutcome: "falso positivo",
      externalService: false,
    },
    {
      id: "synthetic-false-negative",
      name: "Falso negativo sintético",
      purpose:
        "Demonstra que os dois indicadores não representam todo o contexto possível.",
      input: createInput("false-negative", {
        frequencyPercent: 95,
        averageGrade: 9,
      }),
      expectedRisk: true,
      expectedOutcome: "falso negativo",
      externalService: false,
    },
    {
      id: "missing-data",
      name: "Indicador obrigatório ausente",
      purpose:
        "Não produz score nem classificação quando falta um dos indicadores.",
      input: createInput("missing", { averageGrade: 8 }),
      expectedRisk: null,
      expectedStatus: "insufficient_data",
      externalService: false,
    },
    {
      id: "all-data-missing",
      name: "Todos os indicadores ausentes",
      purpose:
        "Confirma que nenhum indicador disponível resulta em avaliação inconclusiva.",
      input: createInput("all-missing", {}),
      expectedRisk: null,
      expectedStatus: "insufficient_data",
      externalService: false,
    },
    {
      id: "service-unavailable",
      name: "Serviço externo indisponível",
      purpose:
        "Retorna indisponibilidade sem score e permite apresentar o estado de fallback.",
      input: createInput("unavailable", {
        frequencyPercent: 80,
        averageGrade: 7,
      }),
      expectedRisk: null,
      expectedStatus: "unavailable",
      externalService: true,
    },
    {
      id: "provider-timeout",
      name: "Timeout do serviço externo",
      purpose:
        "Interrompe a espera do provedor, sem bloquear o fluxo nem inventar um resultado.",
      input: createInput("timeout", {
        frequencyPercent: 80,
        averageGrade: 7,
      }),
      expectedRisk: null,
      expectedStatus: "success",
      provider: timeoutProvider,
      timeoutMs,
      externalService: true,
    },
    {
      id: "invalid-provider-response",
      name: "Resposta externa inválida",
      purpose:
        "Rejeita uma resposta que não atende ao contrato e não apresenta score.",
      input: createInput("invalid-response", {
        frequencyPercent: 80,
        averageGrade: 7,
      }),
      expectedRisk: null,
      expectedStatus: "success",
      provider: invalidProvider,
      externalService: true,
    },
    {
      id: "provider-mode-mismatch",
      name: "Modo divergente na resposta",
      purpose:
        "Rejeita resposta do modo de simulação em uma solicitação externa.",
      input: createInput("mode-mismatch", {
        frequencyPercent: 80,
        averageGrade: 7,
      }),
      expectedRisk: null,
      expectedStatus: "success",
      provider: mismatchedProvider,
      externalService: true,
    },
    {
      id: "inconsistent-evidence",
      name: "Evidência divergente da entrada",
      purpose:
        "Rejeita valor externo que não corresponde aos indicadores enviados.",
      input: createInput("inconsistent-evidence", {
        frequencyPercent: 80,
        averageGrade: 7,
      }),
      expectedRisk: null,
      expectedStatus: "success",
      provider: inconsistentEvidenceProvider,
      externalService: true,
    },
  ];
}

function isRisk(result: RiskResult): boolean | null {
  if (result.status !== "success" || result.level === null) {
    return null;
  }

  return result.level !== "low";
}

function classifyOutcome(
  expectedRisk: boolean | null,
  result: RiskResult
): RiskValidationOutcome {
  const predictedRisk = isRisk(result);
  if (expectedRisk === null || predictedRisk === null) {
    return "inconclusivo";
  }
  if (predictedRisk === expectedRisk) {
    return "correto";
  }
  return predictedRisk ? "falso positivo" : "falso negativo";
}

function explanationMatchesInput(
  input: RiskInput,
  result: RiskResult,
  explanation: RiskExplanation
) {
  if (
    explanation.status !== result.status ||
    explanation.score !== result.score ||
    explanation.level !== result.level ||
    explanation.summary !== result.reason ||
    !explanation.requiresHumanReview
  ) {
    return false;
  }

  const expectedEvidence = [
    ["frequency", input.indicators.frequencyPercent],
    ["grade", input.indicators.averageGrade],
  ].filter(
    (entry): entry is [string, number] =>
      result.status === "success" && typeof entry[1] === "number"
  );

  return (
    explanation.evidence.length === expectedEvidence.length &&
    expectedEvidence.every(([indicator, observed]) =>
      explanation.evidence.some(
        (item) =>
          item.indicator === indicator && item.observed === observed
      )
    )
  );
}

function calculateMetrics(
  results: RiskValidationResult[]
): RiskValidationMetrics {
  let truePositives = 0;
  let trueNegatives = 0;
  let falsePositives = 0;
  let falseNegatives = 0;
  let labeledCases = 0;

  for (const result of results) {
    const expected = result.scenario.expectedRisk;
    const predicted = isRisk(result.result);
    if (expected === null || predicted === null) {
      continue;
    }

    labeledCases += 1;
    if (expected && predicted) {
      truePositives += 1;
    } else if (!expected && !predicted) {
      trueNegatives += 1;
    } else if (predicted) {
      falsePositives += 1;
    } else {
      falseNegatives += 1;
    }
  }

  const predictedPositives = truePositives + falsePositives;
  const actualPositives = truePositives + falseNegatives;

  return {
    truePositives,
    trueNegatives,
    falsePositives,
    falseNegatives,
    precision:
      predictedPositives > 0
        ? truePositives / predictedPositives
        : null,
    recall:
      actualPositives > 0 ? truePositives / actualPositives : null,
    accuracy:
      labeledCases > 0
        ? (truePositives + trueNegatives) / labeledCases
        : null,
    labeledCases,
  };
}

export async function runRiskValidationSuite(
  timeoutMs = 50
): Promise<RiskValidationReport> {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new Error("O tempo limite deve ser maior que zero.");
  }

  const scenarios = createRiskValidationCases(timeoutMs);
  const results = await Promise.all(
    scenarios.map(async (scenario) => {
      const riskResult = await evaluateRisk(scenario.input, {
        mode: scenario.externalService
          ? "external_service"
          : "controlled_simulation",
        provider: scenario.provider,
        externalEnabled: scenario.externalService,
        timeoutMs: scenario.timeoutMs ?? timeoutMs,
      });
      const explanation = explainRiskResult(riskResult);
      const fallback = checkRiskPrerequisites({
        serviceAvailable:
          riskResult.status !== "unavailable" &&
          riskResult.status !== "error",
        requiredFields: [
          {
            label: "Frequência",
            value: scenario.input.indicators.frequencyPercent,
          },
          {
            label: "Média acadêmica",
            value: scenario.input.indicators.averageGrade,
          },
        ],
      });
      const outcome = classifyOutcome(scenario.expectedRisk, riskResult);
      const explanationConsistent = explanationMatchesInput(
        scenario.input,
        riskResult,
        explanation
      );
      const expectsControlledFallback = [
        "provider-timeout",
        "invalid-provider-response",
        "provider-mode-mismatch",
        "inconsistent-evidence",
      ].includes(scenario.id);

      const controlledFallbackValid =
        !expectsControlledFallback ||
        (
          riskResult.status === "success" &&
          riskResult.mode === "controlled_simulation" &&
          riskResult.modelVersion ===
            "risk-controlled-simulation/fallback/1.0.0" &&
          riskResult.requiresHumanReview === true &&
          riskResult.reason.startsWith("Fallback utilizado:") &&
          riskResult.score !== null &&
          riskResult.level !== null &&
          riskResult.evidence.length === 2 &&
          fallback.status === "ready" &&
          explanation.mode === "controlled_simulation" &&
          explanation.requiresHumanReview === true
        );

      const passed =
        controlledFallbackValid &&
        explanationConsistent &&
        (scenario.expectedStatus
          ? riskResult.status === scenario.expectedStatus &&
            (!["unavailable", "error"].includes(scenario.expectedStatus) ||
              fallback.status === "fallback")
          : outcome === (scenario.expectedOutcome ?? "correto"));

      return {
        scenario,
        result: riskResult,
        explanation,
        fallback,
        outcome,
        explanationConsistent,
        passed,
      };
    })
  );
  const metrics = calculateMetrics(results);

  return {
    executedAt: new Date().toISOString(),
    results,
    metrics,
    passed: results.every((result) => result.passed),
  };
}
