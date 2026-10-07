import type {
  StatusAjusteAula,
} from "@/lib/professor/schedule";

export const DECISION_HISTORY_STORAGE_KEY =
  "echo_school_ajustes_decision_history";

export type DecisionHistoryEntry = {
  id: string;

  ajusteId: string;

  fromStatus:
    StatusAjusteAula;

  toStatus:
    StatusAjusteAula;

  decidedAt: string;

  decidedBy: string;
};

function isStatus(
  value: unknown
): value is StatusAjusteAula {
  return (
    value === "Pendente" ||
    value === "Aprovada" ||
    value === "Rejeitada"
  );
}

function isHistoryEntry(
  value: unknown
): value is DecisionHistoryEntry {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return false;
  }

  const item =
    value as Partial<DecisionHistoryEntry>;

  return (
    typeof item.id ===
      "string" &&
    typeof item.ajusteId ===
      "string" &&
    isStatus(
      item.fromStatus
    ) &&
    isStatus(
      item.toStatus
    ) &&
    typeof item.decidedAt ===
      "string" &&
    typeof item.decidedBy ===
      "string"
  );
}

export function loadDecisionHistory():
  DecisionHistoryEntry[] {
  if (
    typeof window ===
    "undefined"
  ) {
    return [];
  }

  const raw =
    window.localStorage.getItem(
      DECISION_HISTORY_STORAGE_KEY
    );

  if (!raw) {
    return [];
  }

  try {
    const parsed =
      JSON.parse(raw);

    if (
      !Array.isArray(parsed)
    ) {
      return [];
    }

    return parsed.filter(
      isHistoryEntry
    );
  } catch {
    return [];
  }
}

export function saveDecisionHistory(
  entries:
    DecisionHistoryEntry[]
) {
  if (
    typeof window ===
    "undefined"
  ) {
    return;
  }

  window.localStorage.setItem(
    DECISION_HISTORY_STORAGE_KEY,
    JSON.stringify(entries)
  );
}

export function getCurrentDecisionActor() {
  if (
    typeof document ===
    "undefined"
  ) {
    return (
      "Gestão acadêmica"
    );
  }

  try {
    const cookie =
      document.cookie
        .split("; ")
        .find(
          (item) =>
            item.startsWith(
              "echo_name="
            )
        );

    const encodedName =
      cookie
        ?.split("=")
        .slice(1)
        .join("=");

    if (!encodedName) {
      return (
        "Gestão acadêmica"
      );
    }

    return (
      decodeURIComponent(
        encodedName
      ) ||
      "Gestão acadêmica"
    );
  } catch {
    return (
      "Gestão acadêmica"
    );
  }
}

export function appendDecisionHistory({
  ajusteId,
  fromStatus,
  toStatus,
  decidedBy,
}: {
  ajusteId: string;
  fromStatus:
    StatusAjusteAula;
  toStatus:
    StatusAjusteAula;
  decidedBy: string;
}) {
  const current =
    loadDecisionHistory();

  const entry:
    DecisionHistoryEntry = {
      id:
        `DEC-${ajusteId}-${Date.now()}`,
      ajusteId,
      fromStatus,
      toStatus,
      decidedAt:
        new Date()
          .toISOString(),
      decidedBy,
    };

  const next = [
    ...current,
    entry,
  ];

  saveDecisionHistory(
    next
  );

  return entry;
}

export function getDecisionHistoryFor(
  ajusteId: string
) {
  return loadDecisionHistory()
    .filter(
      (entry) =>
        entry.ajusteId ===
        ajusteId
    )
    .sort(
      (a, b) =>
        a.decidedAt
          .localeCompare(
            b.decidedAt
          )
    );
}

export function formatDecisionDateTime(
  value: string
) {
  const date =
    new Date(value);

  if (
    Number.isNaN(
      date.getTime()
    )
  ) {
    return value;
  }

  return new Intl.DateTimeFormat(
    "pt-BR",
    {
      dateStyle: "short",
      timeStyle: "short",
    }
  ).format(date);
}
