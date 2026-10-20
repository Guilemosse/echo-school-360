
"use client";

import { useEffect, useState } from "react";
import { AlertFollowupManager } from "@/components/gestor/alert-followup-manager";
import { getPrioritizedDashboardAlerts } from "@/lib/dashboard/alerts-data";

type Classification = "critica" | "alta" | "atencao";
type AlertAction = {
  id: string;
  alertId: string;
  alertTitle: string;
  action: string;
  classification: Classification;
  createdAt: string;
};

const priorityLabels: Record<Classification, string> = {
  critica: "Crítica",
  alta: "Alta",
  atencao: "Atenção",
};

const storageKey = "echo_school_alert_inbox_v1";

export default function CaixaDeAlertasPage() {
  const alerts = getPrioritizedDashboardAlerts();
  const [classifications, setClassifications] = useState<
    Record<string, Classification>
  >({});
  const [acknowledged, setAcknowledged] = useState<string[]>([]);
  const [history, setHistory] = useState<AlertAction[]>([]);
  const [loaded, setLoaded] = useState(false);
  /* eslint-disable react-hooks/set-state-in-effect */

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const data = JSON.parse(saved);
        setClassifications(data.classifications ?? {});
        setAcknowledged(data.acknowledged ?? []);
        setHistory(data.history ?? []);
          /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      // Se os dados demonstrativos estiverem inválidos,
      // a caixa começa vazia.
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(
      storageKey,
      JSON.stringify({ classifications, acknowledged, history }),
    );
  }, [classifications, acknowledged, history, loaded]);

  function recordAction(
    alertId: string,
    action: string,
    classification: Classification,
  ) {
    const alert = alerts.find((item) => item.id === alertId);
    if (!alert) return;

    const entry: AlertAction = {
      id: crypto.randomUUID(),
      alertId,
      alertTitle: alert.title,
      action,
      classification,
      createdAt: new Date().toISOString(),
    };

    setHistory((current) => [entry, ...current]);
  }

  function classifyAlert(alertId: string, value: Classification) {
    setClassifications((current) => ({ ...current, [alertId]: value }));
    recordAction(alertId, "Classificação humana atualizada", value);
  }

  function acknowledgeAlert(alertId: string) {
    if (acknowledged.includes(alertId)) return;

    const classification =
      classifications[alertId] ??
      alerts.find((item) => item.id === alertId)?.priority ??
      "atencao";

    setAcknowledged((current) => [...current, alertId]);
    recordAction(alertId, "Alerta reconhecido por usuário demonstrativo", classification);
  }

  const getClassification = (alertId: string): Classification =>
    classifications[alertId] ??
    alerts.find((item) => item.id === alertId)?.priority ??
    "atencao";

  return (
    <main className="dashboard-alerts-section">
      <header className="dashboard-alerts-header">
        <div>
          <span className="dashboard-alerts-eyebrow">Echo School 360</span>
          <h1>Caixa de alertas</h1>
          <p>
            Analise as evidências, reconheça os sinais e registre
            uma classificação humana para cada alerta.
          </p>
        </div>
        <span className="dashboard-alerts-demo">Ambiente demonstrativo</span>
      </header>

      <section aria-label="Resumo dos alertas">
        <h2>Resumo</h2>
        <p>Total de alertas: {alerts.length}</p>
        <p>Críticos: {alerts.filter((a) => getClassification(a.id) === "critica").length}</p>
        <p>Prioridade alta: {alerts.filter((a) => getClassification(a.id) === "alta").length}</p>
        <p>Em atenção: {alerts.filter((a) => getClassification(a.id) === "atencao").length}</p>
        <p>Reconhecidos: {acknowledged.length}</p>
      </section>

      <section aria-labelledby="alert-list-title">
        <h2 id="alert-list-title">Alertas identificados</h2>
        <ol className="dashboard-alerts-list">
          {alerts.map((alert) => {
            const classification = getClassification(alert.id);
            const isAcknowledged = acknowledged.includes(alert.id);

            return (
              <li
                key={alert.id}
                className={
                  "dashboard-alert-item " +
                  `dashboard-alert-item--${classification}`
                }
              >
                <div className="dashboard-alert-content">
                  <div className="dashboard-alert-meta">
                    <span
                      className={
                        "dashboard-alert-priority " +
                        `dashboard-alert-priority--${classification}`
                      }
                    >
                      {priorityLabels[classification]}
                    </span>
                    <span className="dashboard-alert-area">{alert.area}</span>
                  </div>

                  <strong>{alert.title}</strong>
                  <p>{alert.description}</p>
                  <p><strong>Evidência disponível:</strong> {alert.indicator}</p>
                  <p><strong>Origem:</strong> sinal automático baseado em indicadores demonstrativos.</p>

                  <label htmlFor={`classification-${alert.id}`}>
                    Classificação humana
                  </label>
                  <select
                    id={`classification-${alert.id}`}
                    value={classification}
                    onChange={(event) =>
                      classifyAlert(alert.id, event.target.value as Classification)
                    }
                  >
                    <option value="critica">Crítica</option>
                    <option value="alta">Alta</option>
                    <option value="atencao">Atenção</option>
                  </select>

                  <p>
                    <strong>Reconhecimento:</strong>{" "}
                    {isAcknowledged ? "Reconhecido" : "Pendente"}
                  </p>
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(alert.id)}
                    disabled={isAcknowledged}
                  >
                    {isAcknowledged ? "Alerta reconhecido" : "Reconhecer alerta"}
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="inbox-history-title">
        <h2 id="inbox-history-title">Histórico de classificação e reconhecimento</h2>
        {history.length === 0 ? (
          <p>Nenhuma ação registrada nesta caixa de alertas.</p>
        ) : (
          <ol>
            {history.map((entry) => (
              <li key={entry.id}>
                <strong>{entry.alertTitle}</strong>
                <p>{entry.action}</p>
                <p>Classificação: {priorityLabels[entry.classification]}</p>
                <time dateTime={entry.createdAt}>
                  {new Date(entry.createdAt).toLocaleString("pt-BR")}
                </time>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section aria-labelledby="followup-title">
        <h2 id="followup-title">Registro de intervenções e status</h2>
        <p>
          O alerta automático é um sinal para análise, não uma decisão humana.
          As intervenções demonstrativas são registradas separadamente.
        </p>
        <AlertFollowupManager />
      </section>

      <p className="dashboard-alerts-footnote">
        Dados fictícios e agregados. O histórico desta caixa fica salvo
        apenas no navegador atual. Não insira dados pessoais de estudantes.
      </p>
    </main>
  );
}
