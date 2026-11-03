"use client";

import Link from "next/link";
import {
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";

import { useSharedState } from "@/hooks/use-shared-state";
import {
  disciplinasMock,
  matrizesCurricularesMock,
} from "@/lib/academico/mock-data";
import {
  createDiaryRecordId,
  DIARY_STORAGE_KEY,
  loadDiaryRecords,
  upsertDiaryRecord,
} from "@/lib/academico/diary";
import type { DiaryRecord } from "@/lib/academico/diary";
import {
  ensureProfessorDemoSchedule,
  formatDateBR,
  getProfessorTurmas,
  isoDate,
  PROFESSOR_MOCK_ID,
} from "@/lib/professor/schedule";
import { turmasMock } from "@/lib/turmas/mock-data";
import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";

const EMPTY_DIARY_RECORDS: DiaryRecord[] = [];

type Props = {
  turmaId?: string;
  data?: string;
  aulaId?: string;
  disciplinaId?: string;
};

export function DiarioEletronico({
  turmaId,
  data,
  aulaId,
  disciplinaId,
}: Props) {
  const { value: storedTurmas } =
    useSharedState(
      TURMAS_STORAGE_KEY,
      loadTurmas,
      turmasMock
    );
  const turmas = useMemo(
    () => ensureProfessorDemoSchedule(storedTurmas),
    [storedTurmas]
  );
  const {
    value: diaryRecords,
    loading: diaryLoading,
    error: diaryLoadError,
  } = useSharedState(
    DIARY_STORAGE_KEY,
    loadDiaryRecords,
    EMPTY_DIARY_RECORDS
  );
  const [selectedDate, setSelectedDate] =
    useState(data ?? "");
  const [selectedSubjectId, setSelectedSubjectId] =
    useState(disciplinaId ?? "");
  const [presentCount, setPresentCount] =
    useState("");
  const [content, setContent] =
    useState("");
  const [assessmentName, setAssessmentName] =
    useState("");
  const [assessmentAverage, setAssessmentAverage] =
    useState("");
  const [error, setError] =
    useState<string | null>(null);
  const [success, setSuccess] =
    useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setSelectedDate(data ?? isoDate(new Date())),
      0
    );

    return () => window.clearTimeout(timer);
  }, [data]);

  const minhasTurmas = useMemo(
    () => getProfessorTurmas(turmas, PROFESSOR_MOCK_ID),
    [turmas]
  );

  const selected =
    minhasTurmas.find((turma) => turma.id === turmaId) ??
    null;
  const matriz = matrizesCurricularesMock.find(
    (item) => item.id === selected?.matrizId
  );
  const disciplinasDaTurma = matriz
    ? disciplinasMock.filter((item) =>
        matriz.disciplinaIds.includes(item.id)
      )
    : disciplinasMock;
  const activeSubjectId = disciplinasDaTurma.some(
    (item) => item.id === selectedSubjectId
  )
    ? selectedSubjectId
    : disciplinasDaTurma[0]?.id ?? "";
  const recordId = selected && selectedDate
    ? createDiaryRecordId(
        selected.id,
        selectedDate,
        aulaId,
        activeSubjectId
      )
    : null;
  const selectedRecord =
    recordId
      ? diaryRecords.find((record) => record.id === recordId) ??
        diaryRecords.find(
          (record) =>
            record.turmaId === selected?.id &&
            record.date === selectedDate &&
            record.aulaId === aulaId &&
            (!record.disciplinaId ||
              record.disciplinaId === activeSubjectId)
        ) ??
        null
      : null;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPresentCount(
        selectedRecord?.attendance
          ? String(selectedRecord.attendance.present)
          : ""
      );
      setContent(selectedRecord?.content ?? "");
    }, 0);

    return () => window.clearTimeout(timer);
  }, [recordId, selectedRecord]);

  function persistRecord(
    update: Partial<DiaryRecord>,
    successMessage: string
  ): boolean {
    setError(null);
    setSuccess(null);

    if (!selected || !selectedDate || !recordId) {
      setError("Selecione uma turma e a data da aula.");
      return false;
    }

    if (diaryLoading) {
      setError("Aguarde o carregamento dos registros do Diário.");
      return false;
    }

    if (diaryLoadError) {
      setError(
        "Corrija os registros locais inválidos antes de salvar novas informações."
      );
      return false;
    }

    const previous: DiaryRecord =
      selectedRecord ?? {
        id: recordId,
        turmaId: selected.id,
        date: selectedDate,
        aulaId,
        professorId: PROFESSOR_MOCK_ID,
        disciplinaId: activeSubjectId,
        assessments: [],
        updatedAt: new Date().toISOString(),
      };

    try {
      upsertDiaryRecord({
        ...previous,
        ...update,
        disciplinaId: activeSubjectId,
        updatedAt: new Date().toISOString(),
      });
      setSuccess(successMessage);
      return true;
    } catch (cause) {
      console.error(
        "Não foi possível salvar o registro do Diário.",
        cause
      );
      setError(
        cause instanceof Error
          ? cause.message
          : "Não foi possível salvar o registro do Diário."
      );
      return false;
    }
  }

  function handleAttendanceSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const present = Number(presentCount);
    const total = selected?.matriculados ?? 0;

    if (total <= 0) {
      setError(
        "A turma precisa ter alunos matriculados para registrar a frequência."
      );
      return;
    }

    if (
      presentCount.trim() === "" ||
      !Number.isInteger(present) ||
      present < 0 ||
      present > total
    ) {
      setError(
        `Informe uma quantidade inteira de presentes entre 0 e ${total}.`
      );
      return;
    }

    persistRecord(
      {
        attendance: {
          total,
          present,
          absent: total - present,
        },
      },
      "Frequência salva e indicadores da turma atualizados."
    );
  }

  function handleContentSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!content.trim()) {
      setError("Informe o conteúdo ministrado.");
      return;
    }

    persistRecord(
      { content: content.trim() },
      "Conteúdo salvo no Diário."
    );
  }

  function handleAssessmentSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    const average = Number(assessmentAverage);

    if (!assessmentName.trim()) {
      setError("Informe o nome da avaliação.");
      return;
    }

    if (
      assessmentAverage.trim() === "" ||
      !Number.isFinite(average) ||
      average < 0 ||
      average > 10
    ) {
      setError(
        "Informe uma média válida entre 0 e 10."
      );
      return;
    }

    const saved = persistRecord(
      {
        assessments: [
          ...(selectedRecord?.assessments ?? []),
          {
            id: crypto.randomUUID(),
            name: assessmentName.trim(),
            average,
          },
        ],
      },
      "Avaliação salva e indicador de desempenho atualizado."
    );

    if (saved) {
      setAssessmentName("");
      setAssessmentAverage("");
    }
  }

  return (
    <div className="diario-stack">
      {selected && (
        <section className="diario-context">
          <span className="turmas-kicker">
            AULA SELECIONADA
          </span>
          <h2>{selected.nome}</h2>
          <p>
            {selected.unidade}
            {" · Sala "}
            {selected.sala}
            {selectedDate
              ? ` · ${formatDateBR(selectedDate)}`
              : ""}
          </p>
          {aulaId && (
            <small>
              Referência da aula: {aulaId}
            </small>
          )}

          <div className="diario-context-actions" aria-label="Atalhos para registros relacionados">
            <Link className="diario-action-link" href={{ pathname: "/professor/frequencia", query: { turma: selected.id, ...(selectedDate ? { data: selectedDate } : {}) } }}>
              Registrar frequência detalhada
            </Link>
            <Link className="diario-action-link" href={{ pathname: "/professor/conteudo", query: { turma: selected.id, ...(selectedDate ? { data: selectedDate } : {}), ...(aulaId ? { aula: aulaId } : {}) } }}>
              Registrar conteúdo ministrado
            </Link>
            <Link className="diario-action-link" href={{ pathname: "/professor/avaliacoes", query: { turma: selected.id, ...(selectedDate ? { data: selectedDate } : {}) } }}>
              Lançar avaliação detalhada
            </Link>
          </div>

          <label className="diario-date-field">
            Data da aula
            <input
              type="date"
              value={selectedDate}
              onChange={(event) => {
                setSelectedDate(event.target.value);
                setError(null);
                setSuccess(null);
              }}
            />
          </label>

          <label className="diario-date-field">
            Disciplina
            <select
              value={activeSubjectId}
              onChange={(event) => {
                setSelectedSubjectId(event.target.value);
                setError(null);
                setSuccess(null);
              }}
            >
              {disciplinasDaTurma.map((disciplina) => (
                <option key={disciplina.id} value={disciplina.id}>
                  {disciplina.nome}
                </option>
              ))}
            </select>
          </label>

          {diaryLoadError && (
            <div className="turmas-message error" role="alert">
              {diaryLoadError}
            </div>
          )}
          {error && (
            <div className="turmas-message error" role="alert">
              {error}
            </div>
          )}
          {success && (
            <div className="turmas-message success" role="status">
              {success}
            </div>
          )}

          <div className="diario-entry-grid">
            <form
              className="diario-entry-form"
              onSubmit={handleAttendanceSubmit}
            >
              <h3>Frequência da turma</h3>
              <p>
                Total de matriculados: {selected.matriculados}
              </p>
              <label>
                Presentes *
                <input
                  type="number"
                  min={0}
                  max={selected.matriculados}
                  step={1}
                  value={presentCount}
                  onChange={(event) => {
                    setPresentCount(event.target.value);
                    setError(null);
                  }}
                  required
                />
              </label>
              <button type="submit">
                Salvar frequência
              </button>
            </form>

            <form
              className="diario-entry-form"
              onSubmit={handleContentSubmit}
            >
              <h3>Conteúdo ministrado</h3>
              <label>
                Conteúdo *
                <textarea
                  value={content}
                  onChange={(event) => {
                    setContent(event.target.value);
                    setError(null);
                  }}
                  required
                />
              </label>
              <button type="submit">
                Salvar conteúdo
              </button>
            </form>

            <form
              className="diario-entry-form"
              onSubmit={handleAssessmentSubmit}
            >
              <h3>Avaliação da turma</h3>
              <label>
                Avaliação *
                <input
                  value={assessmentName}
                  onChange={(event) => {
                    setAssessmentName(event.target.value);
                    setError(null);
                  }}
                  required
                />
              </label>
              <label>
                Média da turma (0 a 10) *
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={assessmentAverage}
                  onChange={(event) => {
                    setAssessmentAverage(event.target.value);
                    setError(null);
                  }}
                  required
                />
              </label>
              <button type="submit">
                Salvar avaliação
              </button>
            </form>
          </div>
        </section>
      )}

      <section className="diario-turmas">
        <div className="agenda-section-title">
          <div>
            <span className="turmas-kicker">
              MINHAS TURMAS
            </span>
            <h2>Diário Eletrônico</h2>
          </div>
        </div>

        <div className="diario-grid">
          {minhasTurmas.map((turma) => (
            <article
              key={turma.id}
              className={
                "diario-card" +
                (turma.id === turmaId ? " selected" : "")
              }
            >
              <span>{turma.turno}</span>
              <strong>{turma.nome}</strong>
              <p>{turma.unidade}</p>
              <small>Sala {turma.sala}</small>
              <Link
                className="diario-action-link"
                href={{
                  pathname: "/professor/diario",
                  query: { turma: turma.id },
                }}
              >
                Abrir diário da turma
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
