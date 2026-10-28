import Link from "next/link";

import {
  dashboardMacroIndicators,
  type DashboardIndicatorStatus,
} from "@/lib/dashboard/mock-data";

type StatusStyle = {
  background: string;
  color: string;
};

const statusStyles: Record<DashboardIndicatorStatus, StatusStyle> = {
  informativo: {
    background: "#f1f4f8",
    color: "#5d6b7f",
  },
  positivo: {
    background: "#edf8f3",
    color: "#28765a",
  },
  atencao: {
    background: "#fff7e5",
    color: "#956811",
  },
  critico: {
    background: "#fff0f0",
    color: "#a33434",
  },
};

function getTrendSymbol(direction?: "up" | "down" | "stable") {
  if (direction === "up") return "↑";
  if (direction === "down") return "↓";
  if (direction === "stable") return "→";
  return null;
}

export function DashboardMacroIndicators() {
  return (
    <section aria-labelledby="macro-indicadores-title">
      <div className="dashboard-section-heading">
        <div>
          <span className="dashboard-section-kicker">
            INDICADORES MACRO
          </span>
          <h2 id="macro-indicadores-title">Visão consolidada da rede</h2>
          <p>
            Indicadores acadêmicos e operacionais para priorização de ações.
          </p>
        </div>

        <span className="dashboard-section-note">
          Dados consolidados · 2026
        </span>
      </div>

      <div className="dashboard-macro-grid">
        {dashboardMacroIndicators.map((indicator) => {
          const status = statusStyles[indicator.status];
          const trendSymbol = getTrendSymbol(indicator.trendDirection);

          const content = (
            <article
              className={`dashboard-macro-card dashboard-macro-card-${indicator.status}`}
              aria-label={`${indicator.label}: ${indicator.value}`}
            >
              <div className="dashboard-macro-card-top">
                <span className="dashboard-macro-label">
                  {indicator.label}
                </span>
                <span
                  className="dashboard-macro-status"
                  style={{
                    background: status.background,
                    color: status.color,
                  }}
                >
                  {indicator.statusLabel}
                </span>
              </div>

              <strong className="dashboard-macro-value">
                {indicator.value}
              </strong>

              <p className="dashboard-macro-description">
                {indicator.description}
              </p>

              {indicator.trend && (
                <div
                  className={`dashboard-macro-trend dashboard-macro-trend-${indicator.status}`}
                >
                  <span aria-hidden="true">{trendSymbol}</span>
                  <span>{indicator.trend}</span>
                </div>
              )}

              {indicator.href && (
                <span className="dashboard-macro-link">
                  Ver recorte <span aria-hidden="true">→</span>
                </span>
              )}
            </article>
          );

          if (!indicator.href) return content;

          return (
            <Link
              key={indicator.id}
              href={indicator.href}
              className="dashboard-macro-card-link"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
