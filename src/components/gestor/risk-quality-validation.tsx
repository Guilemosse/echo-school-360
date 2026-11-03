"use client";

import { useState } from "react";

import {
  runRiskValidationSuite,
  type RiskValidationReport,
  type RiskValidationResult,
} from "@/lib/diagnostico/risk-quality-suite";

function formatPercent(value: number | null) {
  if (value === null) {
    return "Não mensurável";
  }

  return `${(value * 100).toFixed(1).replace(".", ",")}%`;
}

function formatLevel(level: RiskValidationResult["result"]["level"]) {
  switch (level) {
    case "critical":
      return "Crítico";
    case "attention":
      return "Atenção";
    case "low":
      return "Baixo";
    default:
      return "Sem classificação";
  }
}

function formatStatus(status: RiskValidationResult["result"]["status"]) {
  switch (status) {
    case "success":
      return "Resultado disponível";
    case "insufficient_data":
      return "Dados insuficientes";
    case "unavailable":
      return "Serviço indisponível";
    case "error":
      return "Falha na avaliação";
  }
}

function formatFallback(result: RiskValidationResult["fallback"]) {
  if (result.status === "ready") {
    return "Fluxo disponível; não significa que houve avaliação.";
  }

  if (result.reason === "service-unavailable") {
    return "Fallback: serviço indisponível; sem score.";
  }

  return `Fallback: dados insuficientes (${result.missingFields.join(", ")}).`;
}

export function RiskQualityValidation() {
  const [report, setReport] =
    useState<RiskValidationReport | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runValidation() {
    setRunning(true);
    setError(null);

    try {
      setReport(await runRiskValidationSuite());
    } catch (cause) {
      console.error("Não foi possível executar a validação de risco.", cause);
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível executar a validação de risco."
      );
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="turmas-panel risk-quality-panel">
      <header className="turmas-panel-header">
        <div>
          <span className="turmas-kicker">
            QUALIDADE, EXPLICABILIDADE E FALLBACK
          </span>
          <h2>Validação do motor de risco</h2>
          <p>
            Execute cenários de limite, dados ausentes, indisponibilidade,
            timeout e resposta externa inválida no contrato existente.
          </p>
        </div>
        <button
          className="turmas-button primary"
          disabled={running}
          onClick={runValidation}
          type="button"
        >
          {running ? "Executando..." : "Executar validações"}
        </button>
      </header>

      <div className="risk-quality-disclaimer" role="note">
        O projeto não tem um modelo de IA externo habilitado. Os cenários e
        rótulos são sintéticos e exercitam o motor demonstrativo; falsos
        positivos/negativos não representam observações de estudantes reais.
      </div>

      {error && (
        <div className="turmas-message error" role="alert">
          Não foi possível concluir os testes: {error}
        </div>
      )}

      {report && (
        <div className="risk-quality-results" aria-live="polite">
          <div
            className={`risk-quality-run-status ${
              report.passed ? "passed" : "failed"
            }`}
            role={report.passed ? "status" : "alert"}
          >
            {report.passed
              ? `${report.results.length} cenários executados com resultado esperado.`
              : "Um ou mais cenários não produziram o resultado esperado."}
            {" · "}
            {new Date(report.executedAt).toLocaleString("pt-BR")}
          </div>

          <div className="risk-quality-metrics">
            <article>
              <span>Verdadeiros positivos</span>
              <strong>{report.metrics.truePositives}</strong>
            </article>
            <article>
              <span>Verdadeiros negativos</span>
              <strong>{report.metrics.trueNegatives}</strong>
            </article>
            <article>
              <span>Falsos positivos sintéticos</span>
              <strong>{report.metrics.falsePositives}</strong>
            </article>
            <article>
              <span>Falsos negativos sintéticos</span>
              <strong>{report.metrics.falseNegatives}</strong>
            </article>
            <article>
              <span>Precisão sintética</span>
              <strong>{formatPercent(report.metrics.precision)}</strong>
            </article>
            <article>
              <span>Sensibilidade sintética</span>
              <strong>{formatPercent(report.metrics.recall)}</strong>
            </article>
            <article>
              <span>Acurácia sintética</span>
              <strong>{formatPercent(report.metrics.accuracy)}</strong>
            </article>
            <article>
              <span>Cenários rotulados</span>
              <strong>{report.metrics.labeledCases}</strong>
            </article>
          </div>

          <div className="turmas-table-wrap">
            <table className="turmas-table risk-quality-table">
              <thead>
                <tr>
                  <th>Cenário</th>
                  <th>Referência</th>
                  <th>Resultado</th>
                  <th>Estado do fluxo</th>
                  <th>Explicação e evidências</th>
                </tr>
              </thead>
              <tbody>
                {report.results.map((item) => (
                  <tr key={item.scenario.id}>
                    <td>
                      <strong>{item.scenario.name}</strong>
                      <span>{item.scenario.purpose}</span>
                    </td>
                    <td>
                      {item.scenario.expectedRisk === null
                        ? "Inconclusivo"
                        : item.scenario.expectedRisk
                          ? "Risco esperado"
                          : "Sem risco esperado"}
                    </td>
                    <td>
                      <span
                        className={
                          item.outcome === "falso positivo" ||
                          item.outcome === "falso negativo"
                            ? "risk-quality-error"
                            : "risk-quality-ok"
                        }
                      >
                        {item.outcome}
                      </span>
                      <span>
                        {formatStatus(item.result.status)} ·{" "}
                        {formatLevel(item.result.level)}
                      </span>
                    </td>
                    <td>
                      <span>
                        {item.result.mode === "external_service"
                          ? "Serviço externo"
                          : "Simulação controlada"}
                      </span>
                      <span>{formatFallback(item.fallback)}</span>
                    </td>
                    <td>
                      {item.explanation.summary}
                      {item.explanation.evidence.length > 0 && (
                        <span>
                          Evidências:{" "}
                          {item.explanation.evidence
                            .map(
                              (evidence) =>
                                `${evidence.label}: ${evidence.formattedValue} — ${evidence.message}`
                            )
                            .join("; ")}
                        </span>
                      )}
                      <span>
                        {item.explanation.limitations.join(" ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
