import type { RiskPrerequisiteResult } from "@/lib/risco-evasao/fallback";

type RiskFallbackNoticeProps = {
  result: Extract<RiskPrerequisiteResult, { status: "fallback" }>;
  onRetry?: () => void;
};

export function RiskFallbackNotice({
  result,
  onRetry,
}: RiskFallbackNoticeProps) {
  const serviceUnavailable = result.reason === "service-unavailable";

  return (
    <section
      role="status"
      aria-live="polite"
      style={{
        padding: 22,
        border: "1px solid #e0e6ee",
        borderLeft: "4px solid #bc863b",
        borderRadius: 12,
        background: "#fff",
        color: "#172033",
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "6px 10px",
          borderRadius: 20,
          background: "#fff3df",
          color: "#8a5517",
          fontWeight: 800,
          fontSize: 11,
        }}
      >
        AVALIAÇÃO NÃO DISPONÍVEL
      </span>

      <h2
        style={{
          fontSize: 19,
          color: "#14284c",
          margin: "16px 0 8px",
        }}
      >
        {serviceUnavailable
          ? "Serviço de avaliação indisponível"
          : "Dados insuficientes para avaliação"}
      </h2>

      <p style={{ fontSize: 14, lineHeight: 1.6, color: "#58677d", margin: 0 }}>
        {serviceUnavailable
          ? "Não foi possível consultar a análise de risco neste momento. A avaliação poderá ser tentada novamente quando o serviço estiver disponível."
          : "Não há informações suficientes para produzir uma avaliação de risco confiável. Confira os dados necessários antes de tentar novamente."}
      </p>

      {!serviceUnavailable && result.missingFields.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <strong style={{ fontSize: 13, color: "#14284c" }}>
            Informações pendentes:
          </strong>
          <ul style={{ margin: "8px 0 0", paddingLeft: 21, fontSize: 13, lineHeight: 1.8 }}>
            {result.missingFields.map((field, index) => (
              <li key={`${index}-${field}`}>{field}</li>
            ))}
          </ul>
        </div>
      )}

      <p
        style={{
          margin: "18px 0 0",
          padding: "10px 12px",
          background: "#f4f7fb",
          borderRadius: 8,
          color: "#52617a",
          fontSize: 12,
          lineHeight: 1.6,
        }}
      >
        Nenhum score ou nível de risco foi gerado. Este recurso é apenas apoio
        à decisão da equipe escolar, não uma decisão automática.
      </p>

      {serviceUnavailable && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            marginTop: 16,
            padding: "10px 16px",
            border: 0,
            borderRadius: 8,
            background: "#0f2041",
            color: "#fff",
            fontSize: 13,
            fontWeight: 700,
          }}
        >
          Tentar novamente
        </button>
      )}
    </section>
  );
}
