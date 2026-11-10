"use client";

import { FormEvent, useEffect, useState } from "react";

import {
  createRiskObservation,
  loadRiskObservations,
  saveRiskObservations,
  type RiskObservation,
} from "@/lib/diagnostico/risk-observations";

function formatRisk(value: boolean) {
  return value ? "Risco esperado/alertado" : "Sem risco";
}

function exportRecords(records: RiskObservation[]) {
  const content = JSON.stringify(
    {
      task: 271,
      exportedAt: new Date().toISOString(),
      records,
    },
    null,
    2
  );
  const url = URL.createObjectURL(
    new Blob([content], { type: "application/json" })
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "observacoes-falsos-alertas-271.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function RiskObservationsRegistry() {
  const [records, setRecords] = useState<RiskObservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [caseReference, setCaseReference] = useState("");
  const [observedAt, setObservedAt] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [expectedRisk, setExpectedRisk] = useState("false");
  const [actualRisk, setActualRisk] = useState("true");
  const [sourceReference, setSourceReference] = useState("");
  const [evidenceSummary, setEvidenceSummary] = useState("");
  const [reviewed, setReviewed] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setRecords(loadRiskObservations(window.localStorage));
      } catch (cause) {
        console.error(
          "Não foi possível carregar o registro da task #271.",
          cause
        );
        setError(
          cause instanceof Error
            ? cause.message
            : "Não foi possível carregar os registros salvos."
        );
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    try {
      const newRecord = createRiskObservation({
        caseReference,
        observedAt,
        expectedRisk: expectedRisk === "true",
        actualRisk: actualRisk === "true",
        sourceReference,
        evidenceSummary,
        reviewed,
      });
      const updatedRecords = [newRecord, ...records];
      saveRiskObservations(updatedRecords, window.localStorage);
      setRecords(updatedRecords);
      setCaseReference("");
      setSourceReference("");
      setEvidenceSummary("");
      setReviewed(false);
      setSuccess(
        `Caso registrado como ${
          newRecord.type === "false-positive"
            ? "falso positivo"
            : "falso negativo"
        }.`
      );
    } catch (cause) {
      console.error("Não foi possível registrar a observação da task #271.", cause);
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o registro."
      );
    }
  }

  return (
    <section className="turmas-panel risk-quality-panel">
      <header className="turmas-panel-header">
        <div>
          <span className="turmas-kicker">
            OBSERVAÇÕES DE FALSOS ALERTAS · TASK #271
          </span>
          <h2>Registro de falsos positivos e negativos</h2>
          <p>
            Registre somente casos observados, revisados e referenciados.
            Nenhum caso real foi pré-carregado.
          </p>
        </div>
        <button
          className="turmas-button"
          disabled={loading || records.length === 0}
          onClick={() => exportRecords(records)}
          type="button"
        >
          Exportar registros
        </button>
      </header>

      <div className="risk-quality-disclaimer" role="note">
        Armazenamento local neste navegador. Use uma referência anonimizada;
        não inclua nomes, matrículas, documentos, contatos ou outros dados
        pessoais nas referências ou evidências. Os dados devem ser transferidos
        ao documento oficial conforme o processo da equipe.
      </div>

      {error && (
        <div className="turmas-message error" role="alert">
          {error}
        </div>
      )}
      {success && (
        <div className="risk-quality-run-status passed" role="status">
          {success}
        </div>
      )}

      <form className="risk-observation-form" onSubmit={handleSubmit}>
        <label>
          Referência técnica anonimizada
          <input
            maxLength={64}
            onChange={(event) => setCaseReference(event.target.value)}
            placeholder="ex.: QA-2026-001"
            required
            value={caseReference}
          />
        </label>
        <label>
          Data observada
          <input
            onChange={(event) => setObservedAt(event.target.value)}
            required
            type="date"
            value={observedAt}
          />
        </label>
        <label>
          Resultado esperado após revisão
          <select
            onChange={(event) => setExpectedRisk(event.target.value)}
            value={expectedRisk}
          >
            <option value="false">Sem risco</option>
            <option value="true">Risco</option>
          </select>
        </label>
        <label>
          Resultado/alerta observado
          <select
            onChange={(event) => setActualRisk(event.target.value)}
            value={actualRisk}
          >
            <option value="false">Sem alerta</option>
            <option value="true">Alerta de risco</option>
          </select>
        </label>
        <label className="risk-observation-wide">
          Referência da fonte de avaliação (sem identificação pessoal)
          <input
            maxLength={120}
            onChange={(event) => setSourceReference(event.target.value)}
            placeholder="ex.: revisão QA-266-03"
            required
            value={sourceReference}
          />
        </label>
        <label className="risk-observation-wide">
          Evidências e justificativa da classificação
          <textarea
            maxLength={1000}
            onChange={(event) => setEvidenceSummary(event.target.value)}
            required
            rows={3}
            value={evidenceSummary}
          />
        </label>
        <label className="risk-observation-review">
          <input
            checked={reviewed}
            onChange={(event) => setReviewed(event.target.checked)}
            required
            type="checkbox"
          />
          Confirmei que a classificação foi revisada por uma pessoa e que o
          texto não contém dados pessoais.
        </label>
        <button className="turmas-button primary" type="submit">
          Registrar caso observado
        </button>
      </form>

      <div className="risk-observation-counts" aria-live="polite">
        <strong>{records.filter((item) => item.type === "false-positive").length}</strong>
        <span>falsos positivos</span>
        <strong>{records.filter((item) => item.type === "false-negative").length}</strong>
        <span>falsos negativos</span>
      </div>

      {loading ? (
        <p role="status">Carregando registros locais…</p>
      ) : records.length === 0 ? (
        <p role="status">
          Nenhuma ocorrência real revisada foi registrada neste navegador.
          Os casos sintéticos da validação não são contabilizados aqui.
        </p>
      ) : (
        <div className="turmas-table-wrap">
          <table className="turmas-table risk-quality-table">
            <thead>
              <tr>
                <th>Referência / data</th>
                <th>Classificação</th>
                <th>Esperado × observado</th>
                <th>Fonte e evidência revisadas</th>
              </tr>
            </thead>
            <tbody>
              {records.map((record) => (
                <tr key={record.id}>
                  <td>
                    <strong>{record.caseReference}</strong>
                    <span>{record.observedAt}</span>
                  </td>
                  <td>
                    {record.type === "false-positive"
                      ? "Falso positivo observado"
                      : "Falso negativo observado"}
                  </td>
                  <td>
                    {formatRisk(record.expectedRisk)} →{" "}
                    {formatRisk(record.actualRisk)}
                  </td>
                  <td>
                    {record.sourceReference}
                    <span>{record.evidenceSummary}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
