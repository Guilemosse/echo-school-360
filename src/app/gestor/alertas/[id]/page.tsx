import Link from "next/link";
import { notFound } from "next/navigation";
import { dashboardAlertsMock } from "@/lib/dashboard/alerts-data";
import { getAlertEvidence } from "@/lib/dashboard/alert-evidence";

const priorityLabels = {
  critica: "Crítica",
  alta: "Alta",
  atencao: "Atenção",
};

type Props = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return dashboardAlertsMock.map((alert) => ({
    id: alert.id,
  }));
}

export default async function AlertEvidencePage({
  params,
}: Props) {
  const { id } = await params;

  const alert = dashboardAlertsMock.find(
    (item) => item.id === id
  );

  if (!alert) {
    notFound();
  }

  const detail = getAlertEvidence(alert);

  return (
    <>
      <section
        aria-labelledby="alert-evidence-title"
        style={{
          background: "#fff",
          border: "1px solid #dbe3ef",
          borderRadius: 16,
          padding: 24,
          display: "grid",
          gridTemplateColumns: "minmax(0, 1fr)",
          minWidth: 0,
          maxWidth: "100%",
          boxSizing: "border-box",
          gap: 18,
          color: "#17253d",
        }}
      >
        <Link
          href="/gestor"
          style={{
            color: "#174880",
            fontWeight: 600,
          }}
        >
          ← Voltar ao dashboard
        </Link>

        <div>
          <p style={{ margin: "0 0 8px" }}>
            {detail.id} · {detail.area} ·
            {" "}{priorityLabels[detail.priority]}
          </p>

          <h2
            id="alert-evidence-title"
            style={{ margin: 0 }}
          >
            {detail.title}
          </h2>
        </div>

        <div>
          <h3>Evidências descritivas disponíveis</h3>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "minmax(0, 1fr)",
              minWidth: 0,
              maxWidth: "100%",
              gap: 12,
            }}
          >
            {detail.evidences.map((evidence) => (
              <article
                key={evidence.kind}
                style={{
                  padding: 16,
                  border: "1px solid #dbe3ef",
                  borderRadius: 10,
                  background: "#f8fafc",
                  minWidth: 0,
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  overflowWrap: "anywhere",
                }}
              >
                <h4 style={{ margin: "0 0 8px" }}>
                  {evidence.label}
                </h4>

                <p style={{ margin: 0 }}>
                  {evidence.value}
                </p>
              </article>
            ))}
          </div>
        </div>

        <section aria-label="Origem do sinal">
          <h3>Origem do sinal</h3>
          <p>{detail.source}</p>
          <p>
            Os indicadores acima representam sinais
            demonstrativos. Não são decisões de
            intervenção, reconhecimento, encerramento
            ou reabertura tomadas por um gestor.
          </p>
        </section>

        <section
          aria-label="Limitações das evidências"
          style={{
            padding: 16,
            background: "#fff7e8",
            borderRadius: 10,
            border: "1px solid #ead6a5",
          }}
        >
          <h3 style={{ marginTop: 0 }}>
            Limitações da demonstração
          </h3>
          <p style={{ marginBottom: 0 }}>
            {detail.limitations}
          </p>
        </section>
      </section>
    </>
  );
}
