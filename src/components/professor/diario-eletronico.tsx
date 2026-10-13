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

  return (
    <div className="diario-stack">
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

            <button type="button">
              Registrar conteúdo
            </button>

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
                key={
                  turma.id
                }
                className={
                  "diario-card" +
                  (
                    turma.id ===
                      turmaId
                      ? " selected"
                      : ""
                  )
                }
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
              </article>
            )
          )}
        </div>
      </section>
    </div>
  );
}
