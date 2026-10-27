import { validateRiskResult, type RiskEvidence, type RiskResult } from "./contract.ts";

export type ExplainedEvidence = {
  indicator: RiskEvidence["indicator"];
  label: string;
  observed: number;
  unit: RiskEvidence["unit"];
  formattedValue: string;
  message: string;
};

export type RiskExplanation = {
  contractVersion: RiskResult["contractVersion"];
  requestId: string;
  status: RiskResult["status"];
  mode: RiskResult["mode"];
  modelVersion: string;
  title: string;
  summary: string;
  score: number | null;
  level: RiskResult["level"];
  evidence: ExplainedEvidence[];
  limitations: string[];
  requiresHumanReview: true;
};

const INDICATOR_LABEL: Record<RiskEvidence["indicator"], string> = {
  frequency: "Frequência",
  grade: "Média acadêmica",
};

const STATUS_TITLE: Record<RiskResult["status"], string> = {
  success: "Resultado disponível para análise",
  insufficient_data: "Dados insuficientes para avaliação",
  unavailable: "Avaliação indisponível",
  error: "Não foi possível concluir a avaliação",
};

function formatObserved(evidence: RiskEvidence): string {
  const value = String(evidence.observed);
  if (evidence.unit === "percent") return `${value}%`;
  return `${value} / 10`;
}

/**
 * #236: explica APENAS os dados fornecidos pelo contrato validado.
 * Não executa cálculo, não inventa pesos/causalidade e não busca dados externos.
 * O consumidor deve validar permissões antes de expor informações do estudante.
 */
export function explainRiskResult(input: unknown): RiskExplanation {
  const result = validateRiskResult(input);
  const evidence = result.evidence.map((item) => ({
    indicator: item.indicator,
    label: INDICATOR_LABEL[item.indicator],
    observed: item.observed,
    unit: item.unit,
    formattedValue: formatObserved(item),
    message: item.message,
  }));

  const limitations = [
    "O resultado exige revisão humana e não é uma decisão escolar automatizada.",
    "As evidências mostram valores informados pelo avaliador; não comprovam causalidade nem a origem primária dos dados.",
  ];
  if (result.mode === "controlled_simulation") {
    limitations.push("O resultado é uma simulação demonstrativa, sem validade preditiva comprovada.");
  }
  if (evidence.length === 0) {
    limitations.push("Nenhuma evidência quantitativa foi disponibilizada neste resultado.");
  }
  if (result.status !== "success") {
    limitations.push("Sem resultado concluído, não há pontuação nem classificação a interpretar.");
  }

  return {
    contractVersion: result.contractVersion,
    requestId: result.requestId,
    status: result.status,
    mode: result.mode,
    modelVersion: result.modelVersion,
    title: STATUS_TITLE[result.status],
    summary: result.reason,
    score: result.score,
    level: result.level,
    evidence,
    limitations,
    requiresHumanReview: true,
  };
}
