import Link from "next/link";
import {
  getPrioritizedDashboardAlerts,
  type DashboardAlertPriority,
} from "@/lib/dashboard/alerts-data";

const priorityLabels: Record<
  DashboardAlertPriority,
  string
> = {
  critica: "Crítica",
  alta: "Alta",
  atencao: "Atenção",
};

export function DashboardAlertasPriorizados() {
  const alerts =
    getPrioritizedDashboardAlerts();

  return (
    <section
      className="dashboard-alerts-section"
      aria-labelledby="dashboard-alerts-title"
    >
      <div className="dashboard-alerts-header">
        <div>
          <span className="dashboard-alerts-eyebrow">
            Priorização operacional
          </span>

          <h2 id="dashboard-alerts-title">
            Alertas priorizados
          </h2>

          <p>
            Situações ordenadas por nível de
            prioridade para apoiar a tomada de
            decisão do perfil gestor.
          </p>
        </div>

        <span className="dashboard-alerts-demo">
          Dados demonstrativos agregados
        </span>
      </div>

      <ol className="dashboard-alerts-list">
        {alerts.map((alert, index) => (
          <li
            key={alert.id}
            className={
              "dashboard-alert-item " +
              `dashboard-alert-item--${alert.priority}`
            }
          >
            <div className="dashboard-alert-rank">
              {index + 1}
            </div>

            <div className="dashboard-alert-content">
              <div className="dashboard-alert-meta">
                <span
                  className={
                    "dashboard-alert-priority " +
                    `dashboard-alert-priority--${alert.priority}`
                  }
                >
                  {priorityLabels[alert.priority]}
                </span>

                <span className="dashboard-alert-area">
                  {alert.area}
                </span>
              </div>

              <strong>
                {alert.title}
              </strong>

              <p>
                {alert.description}
              </p>
            </div>

            <div className="dashboard-alert-indicator">
              <span>
                Indicador
              </span>

              <strong>
                {alert.indicator}
              </strong>
            </div>

            <Link
              href={`/gestor/alertas/${encodeURIComponent(alert.id)}`}
              aria-label={`Ver evidências do alerta ${alert.id}`}
              style={{
                fontWeight: 600,
                color: "#174880",
                textDecoration: "underline",
              }}
            >
              Ver evidências
            </Link>
          </li>
        ))}
      </ol>

      <p className="dashboard-alerts-footnote">
        A lista usa somente informações agregadas
        de demonstração e não expõe dados pessoais
        de estudantes.
      </p>
    </section>
  );
}
