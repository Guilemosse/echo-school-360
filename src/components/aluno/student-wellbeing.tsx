"use client";

import { EmptyState } from "@/components/ui/empty-state";

import { useState, type FormEvent } from "react";
import {
  MOODS,
  getAllowedStudentHistory,
  registerStudentMood,
  type AllowedHistoryItem,
  type MoodValue,
} from "@/lib/aluno/wellbeing-records";

type Props = {
  studentId: string | null;
};

const moodLabels: Record<MoodValue, string> = {
  "muito-bem": "Muito bem",
  bem: "Bem",
  neutro: "Mais ou menos",
  triste: "Triste",
  ansioso: "Ansioso",
};

export function StudentWellbeing({ studentId }: Props) {
  const [mood, setMood] = useState<MoodValue>("bem");
  const [history, setHistory] = useState<AllowedHistoryItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function loadHistory() {
    setError("");
    setMessage("");

    if (!studentId) {
      setError("Estudante nao identificado.");
      return;
    }

    try {
      const records = getAllowedStudentHistory(
        studentId,
        window.localStorage
      );
      setHistory(records);
      setLoaded(true);
    } catch {
      setError("Nao foi possivel consultar o historico.");
    }
  }

  function saveMood(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    if (!studentId) {
      setError("Estudante nao identificado.");
      return;
    }

    try {
      registerStudentMood(
        studentId,
        mood,
        window.localStorage
      );

      setHistory(
        getAllowedStudentHistory(
          studentId,
          window.localStorage
        )
      );
      setLoaded(true);
      setMessage("Humor registrado com sucesso!");
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Nao foi possivel salvar o registro."
      );
    }
  }

  return (
    <div style={{ display: "grid", gap: 20, maxWidth: 820 }}>
      <section style={{
        padding: 24, border: "1px solid #dbe3ef",
        background: "white", borderRadius: 14
      }}>
        <h2 style={{ fontSize: 21, fontWeight: 700 }}>
          Como voce esta se sentindo hoje?
        </h2>
        <p style={{ marginTop: 8, marginBottom: 18 }}>
          Escolha a opcao que melhor representa seu dia.
          Voce pode registrar uma vez por dia.
        </p>

        <form onSubmit={saveMood} style={{ display: "grid", gap: 14 }}>
          <label htmlFor="student-mood">Meu humor hoje</label>
          <select
            id="student-mood"
            value={mood}
            onChange={(event) => setMood(event.target.value as MoodValue)}
            disabled={!studentId}
            style={{
              padding: 12, border: "1px solid #cbd5e1",
              borderRadius: 8, fontSize: 16
            }}
          >
            {MOODS.map((value) => (
              <option key={value} value={value}>
                {moodLabels[value]}
              </option>
            ))}
          </select>

          {message && (
            <p role="status" style={{ color: "#166534" }}>{message}</p>
          )}
          {error && (
            <p role="alert" style={{ color: "#b91c1c" }}>{error}</p>
          )}

          <button type="submit" disabled={!studentId} style={{
            background: "#0f2041", color: "white",
            padding: "12px 18px", border: 0,
            borderRadius: 8, cursor: "pointer", fontWeight: 700
          }}>
            Registrar meu humor
          </button>
        </form>
      </section>

      <section style={{
        padding: 24, border: "1px solid #dbe3ef",
        background: "white", borderRadius: 14
      }}>
        <h2 style={{ fontSize: 21, fontWeight: 700 }}>
          Meu historico permitido
        </h2>
        <p style={{ marginTop: 8, marginBottom: 18 }}>
          Esta demonstracao mostra apenas seus registros de humor.
          Detalhes de atendimento psicologico nao sao exibidos aqui.
        </p>

        <button type="button" onClick={loadHistory}
          disabled={!studentId}
          style={{
            padding: "10px 16px", border: "1px solid #94a3b8",
            borderRadius: 8, background: "white",
            cursor: "pointer", fontWeight: 600
          }}>
          Consultar meu historico
        </button>

        {loaded && history.length === 0 && (
          <EmptyState title="Nenhum registro encontrado." />
        )}

        {loaded && history.length > 0 && (
          <ul style={{
            listStyle: "none", padding: 0,
            display: "grid", gap: 10, marginTop: 18
          }}>
            {history.map((item) => (
              <li key={item.id} style={{
                padding: 14, border: "1px solid #e2e8f0",
                borderRadius: 10
              }}>
                <strong>{item.label}</strong>
                <p style={{ marginTop: 6 }}>Data: {item.day}</p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <p style={{ fontSize: 13, color: "#64748b" }}>
        Ambiente demonstrativo. Nao utilize informacoes reais de saude.
      </p>
    </div>
  );
}
