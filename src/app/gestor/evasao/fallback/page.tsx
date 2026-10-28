"use client";

import { useState } from "react";

import { RiskFallbackNotice } from "@/components/gestor/risk-fallback-notice";
import { ProfileShell } from "@/components/profile/profile-shell";
import { checkRiskPrerequisites } from "@/lib/risco-evasao/fallback";
import { gestorMenu } from "@/lib/navigation/gestor";

type DemonstrationScenario =
  | "insufficient-data"
  | "service-unavailable"
  | "ready";

const scenarios: { value: DemonstrationScenario; label: string }[] = [
  { value: "insufficient-data", label: "Dados insuficientes" },
  { value: "service-unavailable", label: "Serviço indisponível" },
  { value: "ready", label: "Dados disponíveis" },
];

export default function RiskFallbackDemonstrationPage() {
  const [scenario, setScenario] =
    useState<DemonstrationScenario>("insufficient-data");

  // Exemplos fictícios exclusivamente para demonstrar o fallback da #237.
  // Os campos reais serão definidos pelo contrato da task #233.
  const result = checkRiskPrerequisites({
    serviceAvailable: scenario !== "service-unavailable",
    requiredFields: [
      { label: "Registro de frequência", value: scenario === "insufficient-data" ? null : 80 },
      { label: "Registro de desempenho", value: 7.5 },
    ],
  });

  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Fallback da Avaliação de Risco"
      subtitle="Demonstração isolada da task #237: dados insuficientes e indisponibilidade."
      menu={gestorMenu}
    >
      <section
        style={{
          border: "1px solid #e0e6ee",
          borderRadius: 12,
          background: "#fff",
          padding: 20,
          marginBottom: 16,
        }}
      >
        <strong style={{ color: "#14284c", fontSize: 15 }}>
          Testar estados de fallback
        </strong>
        <p style={{ margin: "6px 0 14px", color: "#667085", fontSize: 12, lineHeight: 1.6 }}>
          Ambiente demonstrativo: não consulta IA, não utiliza dados reais e não calcula score.
          Escolha uma situação para verificar a mensagem apresentada.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
          {scenarios.map((option) => (
            <button
              key={option.value}
              type="button"
              aria-pressed={scenario === option.value}
              onClick={() => setScenario(option.value)}
              style={{
                padding: "10px 12px",
                border: "1px solid #d9e2ef",
                borderRadius: 8,
                background: scenario === option.value ? "#0f2041" : "#f4f7fb",
                color: scenario === option.value ? "#fff" : "#14284c",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      </section>

      {result.status === "fallback" ? (
        <RiskFallbackNotice result={result} />
      ) : (
        <section
          role="status"
          style={{
            padding: 22,
            border: "1px solid #e0e6ee",
            borderRadius: 12,
            background: "#fff",
          }}
        >
          <h2 style={{ margin: "0 0 8px", color: "#14284c", fontSize: 19 }}>
            Pré-requisitos demonstrativos atendidos
          </h2>
          <p style={{ margin: 0, color: "#58677d", fontSize: 13, lineHeight: 1.6 }}>
            Não há motivo de fallback neste exemplo. A análise de risco ainda
            dependeria do módulo responsável pelo cálculo; nenhum resultado foi gerado.
          </p>
        </section>
      )}
    </ProfileShell>
  );
}
