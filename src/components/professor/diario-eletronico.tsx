"use client";

import Link from "next/link";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  PROFESSOR_MOCK_ID,
  ensureProfessorDemoSchedule,
  formatDateBR,
  getProfessorTurmas,
} from "@/lib/professor/schedule";

import {
  turmasMock,
} from "@/lib/turmas/mock-data";

import type {
  Turma,
} from "@/lib/turmas/types";

const STORAGE_KEY =
  "echo_school_turmas";

type Props = {
  turmaId?: string;
  data?: string;
  aulaId?: string;
};

function loadTurmas(): Turma[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return turmasMock;
  }

  const raw =
    window.localStorage.getItem(
      STORAGE_KEY
    );

  if (!raw) {
    return turmasMock;
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !Array.isArray(parsed)
    ) {
      return turmasMock;
    }

    return parsed.map(
      (turma) => ({
        ...turma,
        horarios:
          Array.isArray(
            turma.horarios
          )
            ? turma.horarios
            : [],
      })
    );
  } catch {
    return turmasMock;
  }
}

export function DiarioEletronico({
  turmaId,
  data,
  aulaId,
}: Props) {
  const [turmas, setTurmas] =
    useState<Turma[]>(
      turmasMock
    );

  const [selectedTurmaId, setSelectedTurmaId] =
    useState(turmaId ?? "");

  const [selectedDate, setSelectedDate] =
    useState(() => {
      if (data) return data;

      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, "0");
      const day = String(today.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    });

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setTurmas(
            ensureProfessorDemoSchedule(
              loadTurmas()
            )
          );
        },
        0
      );

    return () => {
      window.clearTimeout(
        timer
      );
    };
  }, []);

  const minhasTurmas =
    useMemo(
      () =>
        getProfessorTurmas(
          turmas,
          PROFESSOR_MOCK_ID
        ),
      [turmas]
    );

  const selected =
    minhasTurmas.find(
      (turma) =>
        turma.id ===
        turmaId
    ) ?? null;

  const validDate = (() => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(selectedDate)) {
      return false;
    }

    const parsed = new Date(`${selectedDate}T00:00:00Z`);

    return (
      !Number.isNaN(parsed.getTime()) &&
      parsed.toISOString().slice(0, 10) === selectedDate
    );
  })();

  const validTurma = minhasTurmas.some(
    (turma) => turma.id === selectedTurmaId
  );

  return (
    <div className="diario-stack">
      <section className="diario-context">
        <span className="turmas-kicker">
          SELEÇÃO DA AULA
        </span>

        <h2>Selecionar turma e data</h2>
        <p>Escolha uma turma vinculada ao professor e a data do registro.</p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 16,
          marginTop: 16,
          marginBottom: 16
        }}>
          <label style={{ display: "grid", gap: 6 }}>
            <span>Turma</span>
            <select
              aria-label="Selecionar turma"
              value={selectedTurmaId}
              onChange={(event) => setSelectedTurmaId(event.target.value)}
              style={{ padding: 12, border: "1px solid #e2e8f0", borderRadius: 8 }}
            >
              <option value="">Selecione uma turma</option>
              {minhasTurmas.map((turma) => (
                <option key={turma.id} value={turma.id}>
                  {turma.nome} — {turma.unidade}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Data da aula</span>
            <input
              aria-label="Selecionar data da aula"
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              style={{ padding: 12, border: "1px solid #e2e8f0", borderRadius: 8 }}
            />
          </label>
        </div>

        {validTurma && validDate ? (
          <Link
            className="diario-action-link"
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "12px 20px",
              backgroundColor: "#0f2041",
              color: "#ffffff",
              borderRadius: "10px",
              fontWeight: 700,
              textDecoration: "none",
              cursor: "pointer",
              minHeight: "44px"
            }}
            href={{
              pathname: "/professor/diario",
              query: {
                turma: selectedTurmaId,
                data: selectedDate
              }
            }}
          >
            Abrir diário da turma
          </Link>
        ) : (
          <p role="status">
            Selecione uma turma e uma data válida para continuar.
          </p>
        )}
      </section>

      {selected && (
        <section className="diario-context">
          <span className="turmas-kicker">
            AULA SELECIONADA
          </span>

          <h2>
            {selected.nome}
          </h2>

          <p>
            {selected.unidade}
            {" · Sala "}
            {selected.sala}
            {data
              ? ` · ${formatDateBR(
                data
              )}`
              : ""}
          </p>

          {aulaId && (
            <small>
              Referência da aula:{" "}
              {aulaId}
            </small>
          )}

          <div className="diario-context-actions">
            <Link
              href={{
                pathname: "/professor/frequencia",
                query: {
                  turma: selected.id,
                  ...(data ? { data } : {}),
                },
              }}
              className="diario-action-link"
            >
              Registrar frequência
            </Link>

            <Link
              href={{
                pathname: "/professor/conteudo",
                query: {
                  turma: selected.id,
                  ...(data ? { data } : {}),
                  ...(aulaId ? { aula: aulaId } : {}),
                },
              }}
              className="diario-action-link"
            >
              Registrar conteúdo
            </Link>

            <Link
              href={{
                pathname: "/professor/avaliacoes",
                query: { turma: selected.id },
              }}
              className="diario-action-link"
            >
              Lançar avaliação
            </Link>
          </div>
        </section>
      )}

      <section className="diario-turmas">
        <div className="agenda-section-title">
          <div>
            <span className="turmas-kicker">
              MINHAS TURMAS
            </span>

            <h2>
              Diário Eletrônico
            </h2>
          </div>
        </div>

        <div className="diario-grid">
          {minhasTurmas.map(
            (turma) => (
              <article
                key={turma.id}
                className={
                  "diario-card" +
                  (turma.id === selectedTurmaId ? " selected" : "")
                }
              >
                <button
                  type="button"
                  aria-label={`Selecionar turma ${turma.nome}`}
                  aria-pressed={turma.id === selectedTurmaId}
                  onClick={() => setSelectedTurmaId(turma.id)}
                  style={{
                    display: "block",
                    width: "100%",
                    textAlign: "left",
                    border: 0,
                    background: "transparent",
                    cursor: "pointer",
                    font: "inherit",
                    color: "inherit",
                    padding: 0
                  }}
                >
                <span>
                  {turma.turno}
                </span>

                <strong>
                  {
                    turma.nome
                  }
                </strong>

                <p>
                  {
                    turma.unidade
                  }
                </p>

                <small>
                  Sala{" "}
                  {turma.sala}
                </small>
                </button>
              </article>
            )
          )}
        </div>
      </section>
    </div>
  );
}
