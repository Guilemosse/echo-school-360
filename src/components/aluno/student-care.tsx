"use client";

import Link from "next/link";
import { useMemo, useState, useSyncExternalStore } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";

const moods = [
  { value: "muito-bem", label: "Muito bem", icon: "😊" },
  { value: "bem", label: "Bem", icon: "🙂" },
  { value: "mais-ou-menos", label: "Mais ou menos", icon: "😐" },
  { value: "mal", label: "Mal", icon: "🙁" },
  { value: "muito-mal", label: "Muito mal", icon: "😞" },
] as const;

const periods = ["Manhã", "Tarde", "Noite"] as const;
const moodStorageKey = "echo_school_registros_humor";
const psychologyStorageKey = "echo_school_solicitacoes_psicologia";
const requestStatus = "Registrada localmente";
const storageChangedEvent = "echo-school-storage-changed";
const storageUnavailable = "__ECHO_SCHOOL_STORAGE_UNAVAILABLE__";

type MoodValue = (typeof moods)[number]["value"];
type Period = (typeof periods)[number];

function isPeriod(value: string): value is Period {
  return periods.some((period) => period === value);
}

type MoodRecord = {
  id: string;
  mood: MoodValue;
  createdAt: string;
  day: string;
};

type PsychologyRequest = {
  id: string;
  requestedDate: string;
  period: Period;
  status: typeof requestStatus;
  createdAt: string;
};

type Feedback = {
  message: string;
  type: "success" | "error";
};

type StoredRecords<T> = {
  records: T[];
  error: string | null;
};

function isMoodRecord(value: unknown): value is MoodRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "mood" in value &&
    moods.some((mood) => mood.value === value.mood) &&
    "createdAt" in value &&
    typeof value.createdAt === "string" &&
    "day" in value &&
    typeof value.day === "string"
  );
}

function isPsychologyRequest(value: unknown): value is PsychologyRequest {
  return (
    typeof value === "object" &&
    value !== null &&
    "id" in value &&
    typeof value.id === "string" &&
    "requestedDate" in value &&
    typeof value.requestedDate === "string" &&
    "period" in value &&
    periods.some((period) => period === value.period) &&
    "status" in value &&
    value.status === requestStatus &&
    "createdAt" in value &&
    typeof value.createdAt === "string"
  );
}

function subscribeToStorage(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(storageChangedEvent, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(storageChangedEvent, onStoreChange);
  };
}

function getServerSnapshot() {
  return null;
}

function useStoredRecords<T>(
  key: string,
  isRecord: (value: unknown) => value is T
): StoredRecords<T> {
  const stored = useSyncExternalStore(
    subscribeToStorage,
    () => {
      try {
        return window.localStorage.getItem(key);
      } catch {
        return storageUnavailable;
      }
    },
    getServerSnapshot
  );

  return useMemo(() => {
    if (stored === storageUnavailable) {
      return {
        records: [],
        error:
          "Não foi possível acessar o armazenamento local deste navegador.",
      };
    }

    try {
      return { records: parseRecords(stored, isRecord), error: null };
    } catch {
      return {
        records: [],
        error:
          "Não foi possível ler os registros salvos. Os dados podem estar inválidos.",
      };
    }
  }, [isRecord, stored]);
}

function parseRecords<T>(
  stored: string | null,
  isRecord: (value: unknown) => value is T
): T[] {
  if (!stored) return [];

  const parsed: unknown = JSON.parse(stored);
  if (!Array.isArray(parsed) || !parsed.every(isRecord)) {
    throw new Error("Os dados salvos possuem um formato inválido.");
  }

  return parsed;
}

function readRecords<T>(
  key: string,
  isRecord: (value: unknown) => value is T
) {
  return parseRecords(window.localStorage.getItem(key), isRecord);
}

function saveRecords<T>(key: string, records: T[]) {
  window.localStorage.setItem(key, JSON.stringify(records));
  window.dispatchEvent(new Event(storageChangedEvent));
}

function localDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function newId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

const cardStyle: React.CSSProperties = {
  padding: 24,
  background: "#FFFFFF",
  border: "1px solid #E2E8F0",
  borderRadius: 16,
  color: "#1E293B",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  marginBottom: 8,
  fontSize: 14,
  fontWeight: 600,
};

const fieldStyle: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "11px 12px",
  border: "1px solid #CBD5E1",
  borderRadius: 8,
  background: "#FFFFFF",
  color: "#1E293B",
  fontSize: 14,
};

const buttonStyle: React.CSSProperties = {
  width: "100%",
  padding: "13px 18px",
  border: 0,
  borderRadius: 10,
  background: "#0056B3",
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: 600,
};

export function StudentCare() {
  const [mood, setMood] = useState<MoodValue | "">("");
  const [requestedDate, setRequestedDate] = useState("");
  const [period, setPeriod] = useState<Period | "">("");
  const moodData = useStoredRecords(moodStorageKey, isMoodRecord);
  const psychologyData = useStoredRecords(
    psychologyStorageKey,
    isPsychologyRequest
  );
  const moodRecords = moodData.records;
  const psychologyRequests = psychologyData.records;
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function recordMood(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!mood) return;

    try {
      const records = readRecords(moodStorageKey, isMoodRecord);
      const now = new Date();
      const nextRecords = [
        {
          id: newId("HUM"),
          mood,
          createdAt: now.toISOString(),
          day: localDateString(now),
        },
        ...records,
      ];

      saveRecords(moodStorageKey, nextRecords);
      setMood("");
      setFeedback({
        message: "Check-in de humor registrado neste navegador.",
        type: "success",
      });
    } catch {
      setFeedback({
        message:
          "Não foi possível registrar seu humor. Verifique o armazenamento local e tente novamente.",
        type: "error",
      });
    }
  }

  function requestPsychology(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!requestedDate || !period) return;

    const today = localDateString(new Date());
    if (requestedDate < today) {
      setFeedback({
        message: "Escolha uma data de hoje em diante.",
        type: "error",
      });
      return;
    }

    try {
      const requests = readRecords(
        psychologyStorageKey,
        isPsychologyRequest
      );
      const newRequest: PsychologyRequest = {
        id: newId("PSI"),
        requestedDate,
        period,
        status: requestStatus,
        createdAt: new Date().toISOString(),
      };
      saveRecords(psychologyStorageKey, [newRequest, ...requests]);
      setRequestedDate("");
      setPeriod("");
      setFeedback({
        message:
          "Pedido de atendimento registrado neste navegador. Ele não foi enviado à equipe e não confirma um agendamento.",
        type: "success",
      });
    } catch {
      setFeedback({
        message:
          "Não foi possível registrar o pedido. Verifique o armazenamento local e tente novamente.",
        type: "error",
      });
    }
  }

  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title="Cuidado estudantil"
      subtitle="Acompanhe como você está e encontre caminhos para pedir apoio."
      menu={alunoMenu}
    >
      <div style={{ display: "grid", gap: 18 }}>
        <section style={cardStyle} aria-labelledby="humor-title">
          <h2 id="humor-title" style={{ margin: "0 0 8px", fontSize: 20 }}>
            Como você está se sentindo?
          </h2>
          <p style={{ margin: "0 0 20px", color: "#64748B", fontSize: 14 }}>
            Seu check-in é opcional e ajuda você a acompanhar seu próprio
            bem-estar.
          </p>

          <form onSubmit={recordMood} style={{ display: "grid", gap: 16 }}>
            <fieldset style={{ margin: 0, padding: 0, border: 0 }}>
              <legend style={labelStyle}>Escolha uma opção *</legend>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(112px, 1fr))",
                  gap: 10,
                }}
              >
                {moods.map((option) => (
                  <label
                    key={option.value}
                    style={{
                      minHeight: 72,
                      padding: 10,
                      display: "grid",
                      justifyItems: "center",
                      alignContent: "center",
                      gap: 5,
                      border: `1px solid ${
                        mood === option.value ? "#0056B3" : "#CBD5E1"
                      }`,
                      borderRadius: 10,
                      background: mood === option.value ? "#EFF6FF" : "#FFFFFF",
                      cursor: "pointer",
                      fontSize: 13,
                    }}
                  >
                    <input
                      type="radio"
                      name="mood"
                      value={option.value}
                      checked={mood === option.value}
                      onChange={() => setMood(option.value)}
                      required
                      style={{
                        width: 16,
                        height: 16,
                        margin: 0,
                        accentColor: "#0056B3",
                      }}
                    />
                    <span aria-hidden="true" style={{ fontSize: 22 }}>
                      {option.icon}
                    </span>
                    <span>{option.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" style={buttonStyle}>
              Registrar meu humor
            </button>
          </form>
        </section>

        <section style={cardStyle} aria-labelledby="psychology-title">
          <h2
            id="psychology-title"
            style={{ margin: "0 0 8px", fontSize: 20 }}
          >
            Solicitar atendimento psicológico
          </h2>
          <p style={{ margin: "0 0 20px", color: "#64748B", fontSize: 14 }}>
            Informe uma data e um período preferidos para solicitar contato da
            equipe de apoio.
          </p>

          <form
            onSubmit={requestPsychology}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <div>
              <label htmlFor="psychology-date" style={labelStyle}>
                Data preferencial *
              </label>
              <input
                id="psychology-date"
                type="date"
                value={requestedDate}
                min={localDateString(new Date())}
                onChange={(event) => setRequestedDate(event.target.value)}
                required
                style={fieldStyle}
              />
            </div>

            <div>
              <label htmlFor="psychology-period" style={labelStyle}>
                Período preferencial *
              </label>
              <select
                id="psychology-period"
                value={period}
                onChange={(event) =>
                  setPeriod(
                    isPeriod(event.target.value) ? event.target.value : ""
                  )
                }
                required
                style={fieldStyle}
              >
                <option value="">Selecione um período</option>
                {periods.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ gridColumn: "1 / -1" }}>
              <button type="submit" style={buttonStyle}>
                Registrar pedido de atendimento
              </button>
            </div>
          </form>
        </section>

        <section
          style={{
            ...cardStyle,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
          aria-labelledby="tutoria-title"
        >
          <div>
            <h2 id="tutoria-title" style={{ margin: "0 0 8px", fontSize: 20 }}>
              Apoio com os estudos
            </h2>
            <p style={{ margin: 0, color: "#64748B", fontSize: 14 }}>
              Precisa de ajuda em uma disciplina? Solicite tutoria escolar.
            </p>
          </div>
          <Link
            href="/aluno/tutoria"
            style={{
              display: "inline-block",
              padding: "12px 18px",
              borderRadius: 10,
              background: "#0F2041",
              color: "#FFFFFF",
              fontSize: 14,
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Ir para tutoria
          </Link>
        </section>

        {feedback && (
          <p
            role="status"
            aria-live={feedback.type === "error" ? "assertive" : "polite"}
            style={{
              margin: 0,
              padding: 12,
              borderRadius: 8,
              background: feedback.type === "error" ? "#FEF2F2" : "#F0FDF4",
              color: feedback.type === "error" ? "#991B1B" : "#166534",
              fontSize: 14,
            }}
          >
            {feedback.message}
          </p>
        )}

        {!feedback && (moodData.error || psychologyData.error) && (
          <p
            role="alert"
            style={{
              margin: 0,
              padding: 12,
              borderRadius: 8,
              background: "#FEF2F2",
              color: "#991B1B",
              fontSize: 14,
            }}
          >
            {moodData.error || psychologyData.error}
          </p>
        )}

        <section style={cardStyle} aria-labelledby="history-title">
          <h2 id="history-title" style={{ margin: "0 0 16px", fontSize: 20 }}>
            Registros neste navegador
          </h2>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
              gap: 18,
            }}
          >
            <div>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>
                Check-ins de humor
              </h3>
              {moodRecords.length === 0 ? (
                <p style={{ margin: 0, color: "#64748B", fontSize: 14 }}>
                  Nenhum check-in registrado.
                </p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                  {moodRecords.slice(0, 5).map((record) => {
                    const selectedMood = moods.find(
                      (option) => option.value === record.mood
                    );
                    return (
                      <li key={record.id} style={{ marginBottom: 8 }}>
                        {record.day} — {selectedMood?.icon}{" "}
                        {selectedMood?.label}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            <div>
              <h3 style={{ margin: "0 0 10px", fontSize: 15 }}>
                Pedidos de atendimento
              </h3>
              {psychologyRequests.length === 0 ? (
                <p style={{ margin: 0, color: "#64748B", fontSize: 14 }}>
                  Nenhum pedido registrado.
                </p>
              ) : (
                <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14 }}>
                  {psychologyRequests.slice(0, 5).map((request) => (
                    <li key={request.id} style={{ marginBottom: 8 }}>
                      {request.requestedDate} — {request.period} (
                      {request.status})
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
          <p
            style={{
              margin: "18px 0 0",
              padding: 12,
              borderRadius: 8,
              background: "#F8FAFC",
              color: "#475569",
              fontSize: 13,
              lineHeight: 1.5,
            }}
          >
            Protótipo: os registros ficam apenas neste navegador e não são
            enviados à escola. O pedido de atendimento não é um agendamento
            confirmado. Para combinar um horário real, procure a equipe da
            escola por um canal oficial. Evite usar este protótipo para guardar
            informações pessoais ou sensíveis.
          </p>
        </section>
      </div>
    </ProfileShell>
  );
}
