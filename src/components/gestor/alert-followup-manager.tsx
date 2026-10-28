"use client";

import { useEffect, useState } from "react";
import {
  dashboardAlertsMock,
} from "@/lib/dashboard/alerts-data";
import {
  appendAlertAction,
  getAlertStatus,
  loadAlertHistory,
  statusLabels,
  type AlertAction,
  type AlertHistoryEntry,
  type AlertStatus,
} from "@/lib/dashboard/alert-lifecycle";

const actionLabels: Record<AlertAction, string> = {
  iniciar_acompanhamento: "Iniciar acompanhamento",
  registrar_acompanhamento: "Registrar acompanhamento",
  encerrar: "Encerrar alerta",
  reabrir: "Reabrir alerta",
};

function availableActions(status: AlertStatus): AlertAction[] {
  if (status === "aberto") {
    return ["iniciar_acompanhamento", "encerrar"];
  }

  if (status === "em_acompanhamento") {
    return ["registrar_acompanhamento", "encerrar"];
  }

  return ["reabrir"];
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function AlertFollowupManager() {
  const [selectedId, setSelectedId] = useState(
    dashboardAlertsMock[0]?.id ?? ""
  );
  const [entries, setEntries] = useState<AlertHistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [reason, setReason] = useState("");
  const [action, setAction] =
    useState<AlertAction>("iniciar_acompanhamento");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setEntries(loadAlertHistory());
        setError("");
      } catch {
        setError(
          "O histórico demonstrativo não pôde ser validado. " +
          "Nenhuma alteração será realizada."
        );
      }
      setLoaded(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const selectedAlert = dashboardAlertsMock.find(
    (item) => item.id === selectedId
  );

  let status: AlertStatus = "aberto";
  let historyValid = !error || Boolean(message);

  try {
    status = getAlertStatus(selectedId, entries);
  } catch {
    historyValid = false;
  }

  const options = availableActions(status);
  const selectedAction = options.includes(action)
    ? action
    : options[0];

  const history = entries
    .filter((entry) => entry.alertId === selectedId)
    .slice()
    .reverse();

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!loaded || !historyValid) {
      setError("O histórico precisa estar válido.");
      return;
    }

    try {
      const updated = appendAlertAction({
        alertId: selectedId,
        action: selectedAction,
        reason,
        actor: "Gestor demonstrativo",
      });

      setEntries(updated);
      setReason("");
      setMessage(
        "Ação registrada no histórico demonstrativo deste navegador."
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Falha ao registrar ação."
      );
    }
  }

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: 12,
    border: "1px solid #cbd5e1",
    borderRadius: 9,
    background: "#fff",
    color: "#0f2041",
  };

  return (
    <section
      aria-labelledby="alert-followup-title"
      style={{
        padding: 24,
        background: "#fff",
        border: "1px solid #dce4ee",
        borderRadius: 14,
        display: "grid",
        gap: 18,
      }}
    >
      <div>
        <h2 id="alert-followup-title">
          Histórico e ciclo de vida dos alertas
        </h2>
        <p>
          Tasks #224 e #225 — acompanhamento, encerramento
          e reabertura demonstrativos.
        </p>
        <p>
          Este protótipo não envia ações à escola,
          não aplica autorização real por perfil e
          não deve receber informações pessoais de alunos.
        </p>
      </div>

      <label style={{ display: "grid", gap: 6 }}>
        Alerta
        <select
          value={selectedId}
          style={fieldStyle}
          onChange={(event) => {
            setSelectedId(event.target.value);
            setReason("");
            setError("");
            setMessage("");
          }}
        >
          {dashboardAlertsMock.map((alert) => (
            <option key={alert.id} value={alert.id}>
              {alert.id} — {alert.title}
            </option>
          ))}
        </select>
      </label>

      {selectedAlert && (
        <div>
          <strong>{selectedAlert.title}</strong>
          <p>
            Área: {selectedAlert.area} | Prioridade:{" "}
            {selectedAlert.priority}
          </p>
          <p>Status: {statusLabels[status]}</p>
        </div>
      )}

      <form
        onSubmit={submit}
        style={{ display: "grid", gap: 14 }}
      >
        <label style={{ display: "grid", gap: 6 }}>
          Ação permitida
          <select
            value={selectedAction}
            style={fieldStyle}
            onChange={(event) => {
              setAction(event.target.value as AlertAction);
              setMessage("");
            }}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {actionLabels[option]}
              </option>
            ))}
          </select>
        </label>

        <label style={{ display: "grid", gap: 6 }}>
          Justificativa obrigatória
          <textarea
            rows={3}
            minLength={5}
            maxLength={1000}
            required
            value={reason}
            placeholder="Descreva a ação demonstrativa, sem dados pessoais."
            onChange={(event) => setReason(event.target.value)}
            style={fieldStyle}
          />
        </label>

        {error && <p role="alert">{error}</p>}
        {message && <p role="status">{message}</p>}

        <button
          type="submit"
          disabled={!loaded || !historyValid}
          style={{
            padding: "12px 18px",
            background: "#0f2041",
            color: "#fff",
            border: 0,
            borderRadius: 9,
            cursor: "pointer",
          }}
        >
          Confirmar ação demonstrativa
        </button>
      </form>

      <div>
        <h3>Histórico cronológico de acompanhamento</h3>
        {history.length === 0 ? (
          <p>Nenhuma ação registrada para este alerta.</p>
        ) : (
          <ol style={{ display: "grid", gap: 12 }}>
            {history.map((entry) => (
              <li key={entry.id}>
                <strong>{actionLabels[entry.action]}</strong>
                <div>
                  {statusLabels[entry.previousStatus]} →{" "}
                  {statusLabels[entry.nextStatus]}
                </div>
                <div>{formatDate(entry.createdAt)}</div>
                <div>Responsável: {entry.actor}</div>
                <p style={{ whiteSpace: "pre-wrap" }}>
                  {entry.reason}
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
