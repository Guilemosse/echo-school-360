"use client";

import { useMemo } from "react";

import { useSharedState } from "@/hooks/use-shared-state";
import {
  DIARY_STORAGE_KEY,
  getDiaryClassSummaries,
  loadDiaryRecords,
} from "@/lib/academico/diary";
import type { DiaryRecord } from "@/lib/academico/diary";
import {
  ensureProfessorDemoSchedule,
  formatDateBR,
  getProfessorTurmas,
} from "@/lib/professor/schedule";
import { turmasMock } from "@/lib/turmas/mock-data";
import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";

const EMPTY_DIARY_RECORDS: DiaryRecord[] = [];

export type DiaryIndicatorView =
  | "frequency"
  | "assessments"
  | "content"
  | "summary";

type Props = {
  view: DiaryIndicatorView;
  classId?: string;
  professorId?: string;
};

const viewTitles: Record<DiaryIndicatorView, string> = {
  frequency: "Frequência registrada no Diário",
  assessments: "Avaliações registradas no Diário",
  content: "Conteúdo ministrado registrado no Diário",
  summary: "Indicadores acadêmicos atualizados pelo Diário",
};

export function DiaryIndicators({
  view,
  classId,
  professorId,
}: Props) {
  const recordsState = useSharedState(
    DIARY_STORAGE_KEY,
    loadDiaryRecords,
    EMPTY_DIARY_RECORDS
  );
  const turmasState = useSharedState(
    TURMAS_STORAGE_KEY,
    loadTurmas,
    turmasMock
  );

  const summaries = useMemo(
    () => {
      const visibleClassIds = professorId
        ? new Set(
            getProfessorTurmas(
              ensureProfessorDemoSchedule(
                turmasState.value
              ),
              professorId
            ).map((turma) => turma.id)
          )
        : null;

      return getDiaryClassSummaries(
        recordsState.value,
        turmasState.value
      ).filter(
        (summary) =>
          (!classId || summary.turma.id === classId) &&
          (!visibleClassIds ||
            visibleClassIds.has(summary.turma.id))
      );
    },
    [
      classId,
      professorId,
      recordsState.value,
      turmasState.value,
    ]
  );

  const assessments = summaries.flatMap((summary) =>
    summary.records.flatMap((record) =>
      record.assessments.map((assessment) => ({
        ...assessment,
        className: summary.turma.nome,
        date: record.date,
      }))
    )
  );
  const contents = summaries.flatMap((summary) =>
    summary.records
      .filter(
        (record) =>
          typeof record.content === "string" &&
          record.content.trim().length > 0
      )
      .map((record) => ({
        className: summary.turma.nome,
        date: record.date,
        content: record.content ?? "",
      }))
  );
  const selectedClassName =
    summaries[0]?.turma.nome ?? "turma selecionada";

  const loading =
    recordsState.loading || turmasState.loading;
  const error =
    recordsState.error ?? turmasState.error;

  const hasEntries =
    view === "frequency"
      ? summaries.some(
          (summary) =>
            summary.attendanceRecords > 0 &&
            summary.attendancePercent !== null
        )
      : view === "assessments"
        ? assessments.length > 0
        : view === "content"
          ? contents.length > 0
          : summaries.some(
              (summary) =>
                summary.attendanceRecords > 0 ||
                summary.assessments.length > 0
            );

  return (
    <section className="diary-indicators">
      <header>
        <span className="turmas-kicker">
          DADOS COMPARTILHADOS DO DIÁRIO
        </span>
        <h2>{viewTitles[view]}</h2>
        {classId && (
          <p>
            Exibindo dados agregados de{" "}
            {selectedClassName}.
            Eles não representam a frequência ou as notas
            individuais do estudante.
          </p>
        )}
      </header>

      {error && (
        <div className="turmas-message error" role="alert">
          Não foi possível carregar os dados acadêmicos:{" "}
          {error}
        </div>
      )}

      {loading ? (
        <p className="turmas-empty" role="status">
          Carregando dados acadêmicos...
        </p>
      ) : !error && !hasEntries ? (
        <p className="turmas-empty">
          Ainda não há registros do Diário para exibir.
        </p>
      ) : view === "frequency" ? (
        <div className="diary-indicator-grid">
          {summaries
            .filter(
              (summary) =>
                summary.attendanceRecords > 0 &&
                summary.attendancePercent !== null
            )
            .map((summary) => (
              <article
                className="diary-indicator-card"
                key={summary.turma.id}
              >
                <span>{summary.turma.nome}</span>
                <strong>
                  {summary.attendancePercent}%
                </strong>
                <p>
                  {summary.totalPresent} presentes em{" "}
                  {summary.totalAttendance} registros de
                  chamada; {summary.totalAbsent} ausências
                  acumuladas em {summary.attendanceRecords}{" "}
                  aula(s).
                </p>
              </article>
            ))}
        </div>
      ) : view === "assessments" ? (
        <div className="diary-indicator-list">
          {assessments.map((assessment) => (
            <article
              className="diary-indicator-card"
              key={assessment.id}
            >
              <span>
                {assessment.className} ·{" "}
                {formatDateBR(assessment.date)}
              </span>
              <strong>{assessment.name}</strong>
              <p>
                Média agregada da turma:{" "}
                {assessment.average.toFixed(1).replace(".", ",")}
                {" / 10"}
              </p>
            </article>
          ))}
        </div>
      ) : view === "content" ? (
        <div className="diary-indicator-list">
          {contents.map((entry, index) => (
            <article
              className="diary-indicator-card"
              key={`${entry.className}-${entry.date}-${index}`}
            >
              <span>
                {entry.className} · {formatDateBR(entry.date)}
              </span>
              <p>{entry.content}</p>
            </article>
          ))}
        </div>
      ) : (
        <div className="diary-indicator-grid">
          {summaries
            .filter(
              (summary) =>
                summary.attendanceRecords > 0 ||
                summary.assessments.length > 0
            )
            .map((summary) => (
              <article
                className="diary-indicator-card"
                key={summary.turma.id}
              >
                <span>{summary.turma.nome}</span>
                {summary.attendancePercent !== null && (
                  <p>
                    Frequência agregada:{" "}
                    <strong>{summary.attendancePercent}%</strong>
                    {" · "}
                    {summary.totalAbsent} ausência(s)
                  </p>
                )}
                {summary.performanceAverage !== null && (
                  <p>
                    Média das avaliações registradas:{" "}
                    <strong>
                      {summary.performanceAverage
                        .toFixed(1)
                        .replace(".", ",")}
                    </strong>
                  </p>
                )}
              </article>
            ))}
        </div>
      )}
    </section>
  );
}
