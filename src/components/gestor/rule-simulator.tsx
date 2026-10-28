"use client";

import { useState } from "react";
import {
  defaultSimulationRule,
  simulateRule,
  validateSimulationInput,
  validateSimulationRule,
  type SimulationRule,
  type SimulationResult,
} from "@/lib/rules/rule-simulation";

type NumericRuleKey =
  | "frequencyAttention"
  | "frequencyCritical"
  | "gradeAttention"
  | "gradeCritical";

type RuleForm = Record<NumericRuleKey, string> & {
  enabled: boolean;
};

const initialRule: RuleForm = {
  enabled: defaultSimulationRule.enabled,
  frequencyAttention: String(
    defaultSimulationRule.frequencyAttention
  ),
  frequencyCritical: String(
    defaultSimulationRule.frequencyCritical
  ),
  gradeAttention: String(
    defaultSimulationRule.gradeAttention
  ),
  gradeCritical: String(
    defaultSimulationRule.gradeCritical
  ),
};

type RecordedSimulation = {
  id: number;
  result: SimulationResult;
};

const fieldStyle: React.CSSProperties = {
  border: "1px solid #cbd5e1",
  borderRadius: 9,
  background: "#fff",
  color: "#10213c",
  padding: 11,
  width: "100%",
};

const labelStyle: React.CSSProperties = {
  display: "grid",
  gap: 6,
};

function toNumber(value: string): number {
  return value.trim() === "" ? Number.NaN : Number(value);
}

function parseRule(form: RuleForm): SimulationRule {
  return {
    enabled: form.enabled,
    frequencyAttention: toNumber(form.frequencyAttention),
    frequencyCritical: toNumber(form.frequencyCritical),
    gradeAttention: toNumber(form.gradeAttention),
    gradeCritical: toNumber(form.gradeCritical),
  };
}

const severityLabels = {
  normal: "Sem sinal",
  atencao: "Atenção",
  critica: "Crítica",
  inativa: "Regra inativa",
};

export function RuleSimulator() {
  const [ruleForm, setRuleForm] =
    useState<RuleForm>(initialRule);

  const [frequency, setFrequency] = useState("82");
  const [grade, setGrade] = useState("6.5");

  const [results, setResults] =
    useState<RecordedSimulation[]>([]);

  const [error, setError] = useState("");
  const [nextId, setNextId] = useState(1);

  const rule = parseRule(ruleForm);

  const input = {
    frequency: toNumber(frequency),
    grade: toNumber(grade),
  };

  const validationErrors = [
    ...validateSimulationRule(rule),
    ...validateSimulationInput(input),
  ];

  function updateRule(
    key: NumericRuleKey,
    value: string
  ) {
    setRuleForm((previous) => ({
      ...previous,
      [key]: value,
    }));
    setError("");
  }

  function executeSimulation(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError("");

    try {
      const result = simulateRule(rule, input);

      setResults((previous) => [
        {
          id: nextId,
          result,
        },
        ...previous,
      ]);

      setNextId((current) => current + 1);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível simular."
      );
    }
  }

  return (
    <section
      aria-labelledby="rule-simulator-title"
      style={{
        display: "grid",
        gap: 22,
        padding: 24,
        background: "#fff",
        border: "1px solid #dce4ee",
        borderRadius: 14,
        color: "#10213c",
      }}
    >
      <header>
        <h2 id="rule-simulator-title">
          Validação e simulação de regras
        </h2>
        <p>
          Task #218 — ambiente demonstrativo de
          frequência e desempenho.
        </p>
        <p>
          Os parâmetros são provisórios. Nenhuma
          configuração real ou dado de estudante
          é alterado.
        </p>
      </header>

      <form
        onSubmit={executeSimulation}
        style={{ display: "grid", gap: 20 }}
      >
        <fieldset
          style={{
            display: "grid",
            gap: 14,
            border: "1px solid #dce4ee",
            borderRadius: 10,
            padding: 16,
          }}
        >
          <legend>
            <strong>Configuração da regra</strong>
          </legend>

          <label>
            <input
              type="checkbox"
              checked={ruleForm.enabled}
              onChange={(event) => {
                setRuleForm((previous) => ({
                  ...previous,
                  enabled: event.target.checked,
                }));
                setError("");
              }}
            />{" "}
            Regra ativa
          </label>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
            }}
          >
            {(
              [
                ["frequencyAttention", "Atenção: frequência (%)"],
                ["frequencyCritical", "Crítica: frequência (%)"],
                ["gradeAttention", "Atenção: nota (0 a 10)"],
                ["gradeCritical", "Crítica: nota (0 a 10)"],
              ] as const
            ).map(([key, label]) => (
              <label key={key} style={labelStyle}>
                {label}
                <input
                  type="number"
                  step="any"
                  value={ruleForm[key]}
                  onChange={(event) =>
                    updateRule(key, event.target.value)
                  }
                  style={fieldStyle}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset
          style={{
            display: "grid",
            gap: 14,
            border: "1px solid #dce4ee",
            borderRadius: 10,
            padding: 16,
          }}
        >
          <legend>
            <strong>Cenário de teste</strong>
          </legend>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(180px, 1fr))",
              gap: 14,
            }}
          >
            <label style={labelStyle}>
              Frequência simulada (%)
              <input
                type="number"
                step="any"
                value={frequency}
                onChange={(event) =>
                  setFrequency(event.target.value)
                }
                style={fieldStyle}
              />
            </label>

            <label style={labelStyle}>
              Nota simulada (0 a 10)
              <input
                type="number"
                step="any"
                value={grade}
                onChange={(event) =>
                  setGrade(event.target.value)
                }
                style={fieldStyle}
              />
            </label>
          </div>
        </fieldset>

        {validationErrors.length > 0 && (
          <div role="alert">
            <strong>
              Corrija os parâmetros antes de simular:
            </strong>
            <ul>
              {validationErrors.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        {error && <p role="alert">{error}</p>}

        <button
          type="submit"
          disabled={validationErrors.length > 0}
          style={{
            background: "#10213c",
            color: "#fff",
            border: 0,
            borderRadius: 10,
            padding: 14,
            cursor:
              validationErrors.length > 0
                ? "not-allowed"
                : "pointer",
            opacity:
              validationErrors.length > 0 ? 0.5 : 1,
          }}
        >
          Executar nova simulação
        </button>
      </form>

      <section aria-labelledby="simulation-results-title">
        <h3 id="simulation-results-title">
          Resultados das simulações
        </h3>

        <p>
          Cada execução mantém uma cópia dos parâmetros
          utilizados. Alterar os campos acima não
          recalcula resultados anteriores.
        </p>

        {results.length === 0 ? (
          <p>Nenhuma simulação executada nesta sessão.</p>
        ) : (
          <ol
            style={{
              display: "grid",
              gap: 14,
              paddingLeft: 24,
            }}
          >
            {results.map(({ id, result }) => (
              <li
                key={id}
                style={{
                  border: "1px solid #dce4ee",
                  padding: 14,
                  borderRadius: 10,
                }}
              >
                <strong>
                  Simulação #{id} —{" "}
                  {severityLabels[result.severity]}
                </strong>

                <p>{result.message}</p>

                <p>
                  Frequência:{" "}
                  {result.inputSnapshot.frequency}%
                  {" | "}
                  Nota: {result.inputSnapshot.grade}
                </p>

                <p>
                  Configuração usada: frequência
                  {" "}
                  {result.ruleSnapshot.frequencyCritical}%
                  {" / "}
                  {result.ruleSnapshot.frequencyAttention}%
                  ; nota
                  {" "}
                  {result.ruleSnapshot.gradeCritical}
                  {" / "}
                  {result.ruleSnapshot.gradeAttention}
                </p>

                {result.evidence.length > 0 && (
                  <ul>
                    {result.evidence.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>
    </section>
  );
}
