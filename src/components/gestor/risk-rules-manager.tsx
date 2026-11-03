"use client";

import { ErrorState } from "@/components/ui/error-state";

import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import {
  loadRiskRules,
  normalizeRuleName,
  riskSeverities,
  riskSignals,
  saveRiskRules,
  validateRiskRule,
} from "@/lib/diagnostico/risk-rules";

import type {
  RiskRule,
  RiskRuleInput,
  RiskSignal,
  RiskSeverity,
} from "@/lib/diagnostico/risk-rules";

type RiskRuleForm = Omit<
  RiskRuleInput,
  "threshold"
> & {
  threshold: string;
};

const emptyForm: RiskRuleForm = {
  name: "",
  signal: "absences",
  condition: ">=",
  threshold: "1",
  severity: "Média",
  active: true,
};

function formatCondition(rule: RiskRule) {
  if (rule.signal === "absences") {
    return `Ausências >= ${rule.threshold} ${
      rule.threshold === 1 ? "falta" : "faltas"
    }`;
  }

  return `Queda de desempenho >= ${rule.threshold} ${
    rule.threshold === 1 ? "ponto" : "pontos"
  }`;
}

export function RiskRulesManager() {
  const [rules, setRules] =
    useState<RiskRule[]>([]);
  const [form, setForm] =
    useState<RiskRuleForm>(emptyForm);
  const [loading, setLoading] =
    useState(true);
  const [loadError, setLoadError] =
    useState<string | null>(null);
  const [error, setError] =
    useState<string | null>(null);
  const [success, setSuccess] =
    useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setRules(
          loadRiskRules(window.localStorage)
        );
      } catch (cause) {
        console.error(
          "Não foi possível carregar as regras de risco.",
          cause
        );
        setLoadError(
          cause instanceof Error
            ? cause.message
            : "Não foi possível carregar as regras salvas."
        );
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);


  function handleToggleRule(id: string) {
    setError(null);
    setSuccess(null);

    if (loading || loadError) {
      return;
    }

    const currentRule = rules.find((rule) => rule.id === id);

    if (!currentRule) {
      setError("Regra não encontrada.");
      return;
    }

    const nextRules = rules.map((rule) =>
      rule.id === id
        ? { ...rule, active: !rule.active }
        : rule
    );

    try {
      saveRiskRules(nextRules, window.localStorage);
      setRules(nextRules);
      setSuccess(
        currentRule.active
          ? "Regra desativada com sucesso."
          : "Regra ativada com sucesso."
      );
    } catch (cause) {
      console.error(
        "Não foi possível alterar o status da regra.",
        cause
      );
      setError(
        "Não foi possível salvar a alteração no armazenamento local."
      );
    }
  }

  function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (loadError) {
      setError(
        "Corrija ou remova os dados locais inválidos antes de cadastrar novas regras."
      );
      return;
    }

    const input: RiskRuleInput = {
      ...form,
      threshold: Number(form.threshold),
    };
    const validationError =
      validateRiskRule(input);

    if (validationError) {
      setError(validationError);
      return;
    }

    const duplicate = rules.some(
      (rule) =>
        normalizeRuleName(rule.name) ===
        normalizeRuleName(input.name)
    );

    if (duplicate) {
      setError(
        "Já existe uma regra com esse nome."
      );
      return;
    }

    try {
      const newRule: RiskRule = {
        ...input,
        id: crypto.randomUUID(),
        name: input.name.trim(),
        condition: ">=",
      };
      const nextRules = [...rules, newRule];

      saveRiskRules(
        nextRules,
        window.localStorage
      );
      setRules(nextRules);
      setForm(emptyForm);
      setSuccess(
        "Regra cadastrada e salva com sucesso."
      );
    } catch (cause) {
      console.error(
        "Não foi possível salvar a regra de risco.",
        cause
      );
      setError(
        "Não foi possível salvar a regra no armazenamento local do navegador."
      );
    }
  }

  return (
    <div className="turmas-stack">
      <section className="turmas-panel" aria-label="Ativação de regras">
        <div className="turmas-panel-header">
          <div>
            <span className="turmas-kicker">
              CONTROLE DE REGRAS
            </span>
            <h2>Ativar ou desativar regras</h2>
            <p>
              Altere o status sem excluir a regra ou modificar seus parâmetros.
            </p>
          </div>
        </div>

        {loading ? (
          <p>Carregando regras...</p>
        ) : loadError ? (
          <ErrorState message={loadError} />
        ) : rules.length === 0 ? (
          <p>Nenhuma regra cadastrada.</p>
        ) : (
          <div className="turmas-table-wrap">
            <table className="turmas-table">
              <thead>
                <tr>
                  <th scope="col">Regra</th>
                  <th scope="col">Status</th>
                  <th scope="col">Ação</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td>{rule.name}</td>
                    <td>{rule.active ? "Ativa" : "Inativa"}</td>
                    <td>
                      <button
                        type="button"
                        className="turmas-button"
                        aria-label={`${rule.active ? "Desativar" : "Ativar"} regra ${rule.name}`}
                        aria-pressed={rule.active}
                        onClick={() => handleToggleRule(rule.id)}
                      >
                        {rule.active ? "Desativar" : "Ativar"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="turmas-panel">
        <div className="turmas-panel-header">
          <div>
            <span className="turmas-kicker">
              CONFIGURAÇÃO DE RISCO
            </span>
            <h2>Cadastrar regra</h2>
            <p>
              Defina um sinal, o limiar que o
              aciona e a severidade associada.
            </p>
          </div>
        </div>

        <form
          className="turmas-form"
          onSubmit={handleSubmit}
          noValidate
        >
          <label>
            Nome da regra *
            <input
              value={form.name}
              placeholder="Ex.: Alerta de ausências"
              aria-invalid={Boolean(error)}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  name: event.target.value,
                }))
              }
            />
          </label>

          <label>
            Sinal *
            <select
              value={form.signal}
              onChange={(event) => {
                const signal =
                  event.target.value as RiskSignal;
                setForm((current) => ({
                  ...current,
                  signal,
                  threshold: "1",
                }));
              }}
            >
              {Object.entries(riskSignals).map(
                ([value, label]) => (
                  <option
                    key={value}
                    value={value}
                  >
                    {label}
                  </option>
                )
              )}
            </select>
          </label>

          <label>
            Condição *
            <select
              value={form.condition}
              disabled
              aria-label="Condição de comparação"
            >
              <option value=">=">
                Atingiu ou ultrapassou (≥)
              </option>
            </select>
          </label>

          <label>
            Limiar *{" "}
            {form.signal === "absences"
              ? "(faltas)"
              : "(pontos de 0 a 10)"}
            <input
              type="number"
              min={
                form.signal === "absences"
                  ? 1
                  : 0.1
              }
              max={
                form.signal === "performanceDrop"
                  ? 10
                  : undefined
              }
              step={
                form.signal === "absences"
                  ? 1
                  : 0.1
              }
              value={form.threshold}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  threshold: event.target.value,
                }))
              }
            />
          </label>

          <label>
            Severidade *
            <select
              value={form.severity}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  severity:
                    event.target.value as RiskSeverity,
                }))
              }
            >
              {riskSeverities.map((severity) => (
                <option
                  key={severity}
                  value={severity}
                >
                  {severity}
                </option>
              ))}
            </select>
          </label>

          <label>
            Status *
            <select
              value={form.active ? "active" : "inactive"}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  active: event.target.value === "active",
                }))
              }
            >
              <option value="active">Ativa</option>
              <option value="inactive">Inativa</option>
            </select>
          </label>

          <div className="turmas-form-actions">
            {error && (
              <div
                className="turmas-message error"
                role="alert"
              >
                {error}
              </div>
            )}
            {success && (
              <div
                className="turmas-message success"
                role="status"
              >
                {success}
              </div>
            )}
            <button
              type="submit"
              className="turmas-button primary"
              disabled={loading || Boolean(loadError)}
            >
              Cadastrar regra
            </button>
          </div>
        </form>
      </section>

      <section className="turmas-panel">
        <div className="turmas-list-header">
          <div>
            <span className="turmas-kicker">
              REGRAS CONFIGURADAS
            </span>
            <h2>
              {rules.length} regra
              {rules.length === 1 ? "" : "s"}
            </h2>
          </div>
        </div>

        {loadError && (
          <div
            className="turmas-message error risk-rules-load-error"
            role="alert"
          >
            {loadError}
          </div>
        )}

        {loading ? (
          <p
            className="turmas-empty"
            role="status"
          >
            Carregando regras...
          </p>
        ) : rules.length === 0 && !loadError ? (
          <p className="turmas-empty">
            Nenhuma regra cadastrada ainda.
          </p>
        ) : (
          <div className="turmas-table-wrap">
            <table className="turmas-table">
              <thead>
                <tr>
                  <th>Regra</th>
                  <th>Sinal e condição</th>
                  <th>Severidade</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rules.map((rule) => (
                  <tr key={rule.id}>
                    <td>
                      <strong>{rule.name}</strong>
                    </td>
                    <td>
                      <span>
                        {formatCondition(rule)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`risk-rule-severity ${rule.severity.toLowerCase()}`}
                      >
                        {rule.severity}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`risk-rule-status ${
                          rule.active ? "active" : "inactive"
                        }`}
                      >
                        {rule.active ? "Ativa" : "Inativa"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="risk-rules-note">
        As regras são configurações para novas avaliações
        simuladas e não alteram avaliações anteriores.
        Nesta versão, a tela salva e lista os parâmetros;
        não existe um fluxo de simulação integrado para
        executá-los.
      </p>
    </div>
  );
}
