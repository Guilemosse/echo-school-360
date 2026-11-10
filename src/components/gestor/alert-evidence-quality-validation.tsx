"use client";

import { useState } from "react";

import {
  evaluateAlertEvidenceQuality,
  type AlertEvidenceQualityReport,
} from "@/lib/dashboard/alert-quality";

export function AlertEvidenceQualityValidation() {
  const [report, setReport] =
    useState<AlertEvidenceQualityReport | null>(null);

  function runValidation() {
    setReport(evaluateAlertEvidenceQuality());
  }

  return (
    <section className="turmas-panel risk-quality-panel">
      <header className="turmas-panel-header">
        <div>
          <span className="turmas-kicker">
            QUALIDADE DOS ALERTAS · TASK #266
          </span>
          <h2>Verificação de evidências dos alertas</h2>
          <p>
            Confere se os alertas demonstrativos preservam identidade,
            indicador, descrição, origem e limitações ao abrir seus detalhes.
          </p>
        </div>
        <button
          className="turmas-button primary"
          onClick={runValidation}
          type="button"
        >
          Verificar alertas
        </button>
      </header>

      <div className="risk-quality-disclaimer" role="note">
        A verificação avalia a consistência dos textos e evidências da base
        demonstrativa. Ela não valida alertas de produção nem comprova
        desempenho preditivo.
      </div>

      {report && (
        <div className="risk-quality-results" aria-live="polite">
          <div
            className={`risk-quality-run-status ${
              report.passed ? "passed" : "failed"
            }`}
            role={report.passed ? "status" : "alert"}
          >
            {report.passed
              ? `${report.evaluated} alertas verificados; evidências e limitações consistentes.`
              : "Há alertas com evidências ou limitações ausentes/inconsistentes."}
          </div>
          <ul className="alert-quality-results">
            {report.results.map((result) => (
              <li key={result.id}>
                <span
                  className={
                    result.passed ? "risk-quality-ok" : "risk-quality-error"
                  }
                >
                  {result.passed ? "Verificado" : "Revisar"}
                </span>
                <strong>{result.id} · {result.title}</strong>
                <span>
                  Identidade: {result.checks.identity ? "ok" : "falha"} ·
                  Evidências: {result.checks.descriptionEvidence ? "ok" : "falha"} ·
                  Origem: {result.checks.sourceDisclosure ? "ok" : "falha"} ·
                  Limitações: {result.checks.limitationDisclosure ? "ok" : "falha"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
