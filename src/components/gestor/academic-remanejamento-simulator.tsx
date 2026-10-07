"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import type {
  FormEvent,
} from "react";

import {
  academicDays,
  buildAcademicCalendarEvents,
  loadAcademicTurmas,
} from "@/lib/academico/calendar";

import {
  validateAcademicCalendarCandidate,
} from "@/lib/academico/calendar-conflicts";

import { turmasMock } from "@/lib/turmas/mock-data";

import type {
  DiaSemana,
  Turma,
} from "@/lib/turmas/types";

type SimulationResult =
  | {
      type: "available";
      title: string;
      message: string;
    }
  | {
      type: "conflict";
      title: string;
      message: string;
    }
  | {
      type: "invalid";
      title: string;
      message: string;
    };

export function AcademicRemanejamentoSimulator() {
  const [
    turmas,
    setTurmas,
  ] = useState<Turma[]>(
    turmasMock
  );

  const [
    eventId,
    setEventId,
  ] = useState("");

  const [
    diaSemana,
    setDiaSemana,
  ] = useState<DiaSemana>(
    "Segunda-feira"
  );

  const [
    inicio,
    setInicio,
  ] = useState("");

  const [
    fim,
    setFim,
  ] = useState("");

  const [
    result,
    setResult,
  ] =
    useState<
      SimulationResult | null
    >(null);

  useEffect(() => {
    const timer =
      window.setTimeout(
        () => {
          setTurmas(
            loadAcademicTurmas()
          );
        },
        0
      );

    return () =>
      window.clearTimeout(
        timer
      );
  }, []);

  const eventos =
    useMemo(
      () =>
        buildAcademicCalendarEvents(
          turmas
        ),
      [turmas]
    );

  const selectedEvent =
    useMemo(
      () =>
        eventos.find(
          (evento) =>
            evento.id ===
            eventId
        ) ?? null,
      [
        eventId,
        eventos,
      ]
    );

  function selectEvent(
    value: string
  ) {
    setEventId(value);
    setResult(null);

    const event =
      eventos.find(
        (item) =>
          item.id === value
      );

    if (!event) {
      setInicio("");
      setFim("");
      return;
    }

    setDiaSemana(
      event.diaSemana
    );

    setInicio(
      event.inicio
    );

    setFim(
      event.fim
    );
  }

  function simulate(
    event:
      FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setResult(null);

    if (!selectedEvent) {
      setResult({
        type: "invalid",
        title:
          "Selecione uma aula",
        message:
          "Escolha uma aula existente antes de executar a simulação.",
      });

      return;
    }

    if (
      !inicio ||
      !fim
    ) {
      setResult({
        type: "invalid",
        title:
          "Horário incompleto",
        message:
          "Informe início e fim para o remanejamento.",
      });

      return;
    }

    if (fim <= inicio) {
      setResult({
        type: "invalid",
        title:
          "Horário inválido",
        message:
          "O horário final deve ser posterior ao horário inicial.",
      });

      return;
    }

    const turma =
      turmas.find(
        (item) =>
          item.id ===
          selectedEvent.turmaId
      );

    if (!turma) {
      setResult({
        type: "invalid",
        title:
          "Turma não localizada",
        message:
          "Não foi possível localizar a turma associada à aula.",
      });

      return;
    }

    const horarioId =
      selectedEvent.id.slice(
        selectedEvent.turmaId
          .length + 1
      );

    const validation =
      validateAcademicCalendarCandidate({
        turma,
        turmas,
        candidate: {
          diaSemana,
          inicio,
          fim,
          professorId:
            selectedEvent.professorId,
        },
        ignoreHorarioId:
          horarioId,
      });

    if (
      !validation.valid &&
      validation.conflict
    ) {
      setResult({
        type: "conflict",
        title:
          "Remanejamento com conflito",
        message:
          validation.conflict
            .message,
      });

      return;
    }

    setResult({
      type: "available",
      title:
        "Remanejamento disponível",
      message:
        "A simulação não encontrou conflito de turma, sala ou professor.",
    });
  }

  function clearSimulation() {
    setEventId("");
    setInicio("");
    setFim("");
    setResult(null);
  }

  return (
    <section className="academic-remanejamento">
      <div className="academic-remanejamento-heading">
        <div>
          <span className="turmas-kicker">
            SIMULAÇÃO
          </span>

          <h2>
            Remanejamento de aula
          </h2>

          <p>
            Teste uma mudança de dia e horário antes
            de qualquer confirmação. Esta simulação
            não altera o calendário.
          </p>
        </div>

        {eventId && (
          <button
            type="button"
            className="academic-remanejamento-clear"
            onClick={
              clearSimulation
            }
          >
            Limpar
          </button>
        )}
      </div>

      <form
        className="academic-remanejamento-form"
        onSubmit={simulate}
      >
        <label className="academic-remanejamento-event">
          Aula atual
          <select
            value={eventId}
            onChange={(
              event
            ) =>
              selectEvent(
                event.target
                  .value
              )
            }
          >
            <option value="">
              Selecione uma aula
            </option>

            {eventos.map(
              (evento) => (
                <option
                  key={
                    evento.id
                  }
                  value={
                    evento.id
                  }
                >
                  {evento.turmaNome}
                  {" · "}
                  {
                    evento.disciplinaNome
                  }
                  {" · "}
                  {
                    evento.diaSemana
                  }
                  {" "}
                  {evento.inicio}
                  –
                  {evento.fim}
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Novo dia
          <select
            value={
              diaSemana
            }
            disabled={
              !selectedEvent
            }
            onChange={(
              event
            ) => {
              setDiaSemana(
                event.target
                  .value as
                  DiaSemana
              );

              setResult(null);
            }}
          >
            {academicDays.map(
              (day) => (
                <option
                  key={day}
                  value={day}
                >
                  {day}
                </option>
              )
            )}
          </select>
        </label>

        <label>
          Novo início
          <input
            type="time"
            value={inicio}
            disabled={
              !selectedEvent
            }
            onChange={(
              event
            ) => {
              setInicio(
                event.target
                  .value
              );

              setResult(null);
            }}
          />
        </label>

        <label>
          Novo fim
          <input
            type="time"
            value={fim}
            disabled={
              !selectedEvent
            }
            onChange={(
              event
            ) => {
              setFim(
                event.target
                  .value
              );

              setResult(null);
            }}
          />
        </label>

        <button
          type="submit"
          className="turmas-button primary"
          disabled={
            !selectedEvent
          }
        >
          Simular remanejamento
        </button>
      </form>

      {selectedEvent && (
        <div className="academic-remanejamento-current">
          <span>
            Situação atual
          </span>

          <strong>
            {
              selectedEvent
                .turmaNome
            }
            {" · "}
            {
              selectedEvent
                .disciplinaNome
            }
          </strong>

          <small>
            {
              selectedEvent
                .diaSemana
            }
            {" · "}
            {
              selectedEvent
                .inicio
            }
            –
            {
              selectedEvent
                .fim
            }
            {" · "}
            Professor:{" "}
            {
              selectedEvent
                .professorNome
            }
          </small>
        </div>
      )}

      {result && (
        <div
          className={
            `academic-remanejamento-result ${result.type}`
          }
          role={
            result.type ===
            "available"
              ? "status"
              : "alert"
          }
          aria-live="polite"
        >
          <div className="academic-remanejamento-feedback-heading">
            <span
              className="academic-remanejamento-feedback-icon"
              aria-hidden="true"
            >
              {result.type ===
              "available"
                ? "✓"
                : result.type ===
                    "conflict"
                  ? "!"
                  : "i"}
            </span>

            <div>
              <small>
                {result.type ===
                "available"
                  ? "SUCESSO"
                  : result.type ===
                      "conflict"
                    ? "IMPEDIMENTO"
                    : "ATENÇÃO"}
              </small>

              <strong>
                {result.title}
              </strong>
            </div>
          </div>

          <span>
            {result.message}
          </span>

          {selectedEvent && (
            <div className="academic-remanejamento-feedback-context">
              <span>
                Simulação:
              </span>

              <strong>
                {selectedEvent.turmaNome}
                {" · "}
                {diaSemana}
                {" · "}
                {inicio}
                –
                {fim}
              </strong>
            </div>
          )}

          <small className="academic-remanejamento-feedback-note">
            {result.type ===
            "available"
              ? "Simulação concluída com sucesso. Nenhuma alteração foi gravada no calendário."
              : result.type ===
                  "conflict"
                ? "A alteração está impedida enquanto existir conflito. Ajuste o dia ou horário e simule novamente."
                : "Revise os dados informados e execute uma nova simulação."}
          </small>
        </div>
      )}
    </section>
  );
}
