import {
  DATE_MAX_YEAR,
  DATE_MIN_YEAR,
  cleanLabel,
  isPlausibleIsoDate,
  textProblem,
} from "@/lib/validation/field-rules";

export type FieldIssue = {
  element: HTMLElement;
  label: string;
  message: string;
};

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const TEXT_TYPES = new Set([
  "text",
  "search",
  "email",
  "url",
  "tel",
  "password",
]);

const SKIPPED_INPUT_TYPES = new Set([
  "hidden",
  "button",
  "submit",
  "reset",
  "image",
  "file",
]);

// Campos para os quais ESTA camada definiu mensagem personalizada (para limpá-la depois
// sem interferir em qualquer setCustomValidity feito por outro código).
const flagged = new WeakSet<Control>();

function isControl(el: Element): el is Control {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLSelectElement ||
    el instanceof HTMLTextAreaElement
  );
}

export function isGuardIgnored(el: Element | null) {
  return Boolean(el?.closest("[data-no-guard]"));
}

// Texto do rótulo sem o conteúdo dos próprios controles (ex.: opções de um <select>).
export function labelOf(el: Control): string {
  const aria = el.getAttribute("aria-label");
  if (aria) return cleanLabel(aria);

  const label = el.labels?.[0] ?? el.closest("label");
  if (label) {
    const clone = label.cloneNode(true) as HTMLElement;
    clone
      .querySelectorAll("input, select, textarea, button, option")
      .forEach((node) => node.remove());
    const text = cleanLabel(clone.textContent ?? "");
    if (text) return text;
  }

  return cleanLabel(
    el.getAttribute("placeholder") || el.name || el.id || "Campo"
  );
}

// Regras além das nativas do navegador. Retorna a mensagem do problema ou null.
function extraProblem(el: Control): string | null {
  if (el instanceof HTMLTextAreaElement) {
    return textProblem(el.value, {
      required: el.required,
      multiline: true,
      maxLength: el.maxLength,
    });
  }

  if (el instanceof HTMLSelectElement) {
    return null;
  }

  if (TEXT_TYPES.has(el.type)) {
    return textProblem(el.value, {
      required: el.required,
      multiline: false,
      maxLength: el.maxLength,
    });
  }

  if (el.type === "date" && el.value && !isPlausibleIsoDate(el.value)) {
    return `data inválida ou fora do intervalo permitido (${DATE_MIN_YEAR} a ${DATE_MAX_YEAR})`;
  }

  if (el.type === "number" && el.value !== "" && !Number.isFinite(el.valueAsNumber)) {
    return "número inválido";
  }

  return null;
}

function nativeProblem(el: Control): string | null {
  const v = el.validity;
  if (v.valid) return null;

  if (v.customError) return el.validationMessage || "valor inválido";
  if (v.valueMissing) {
    return el instanceof HTMLSelectElement
      ? "selecione uma opção"
      : "preenchimento obrigatório";
  }
  if (v.typeMismatch || v.patternMismatch) return "formato inválido";
  if (v.badInput) return "valor inválido";
  if (v.tooLong) return "texto acima do tamanho máximo";
  if (v.tooShort) return "texto abaixo do tamanho mínimo";
  if (v.rangeUnderflow) return `valor abaixo do mínimo permitido (${(el as HTMLInputElement).min})`;
  if (v.rangeOverflow) return `valor acima do máximo permitido (${(el as HTMLInputElement).max})`;
  if (v.stepMismatch) return "valor fora dos incrementos permitidos";
  return "valor inválido";
}

function controlsOf(form: HTMLFormElement): Control[] {
  return Array.from(form.elements).filter(
    (el): el is Control =>
      isControl(el) &&
      !(el instanceof HTMLInputElement && SKIPPED_INPUT_TYPES.has(el.type)) &&
      !el.disabled &&
      !(el instanceof HTMLInputElement && el.readOnly) &&
      !(el instanceof HTMLTextAreaElement && el.readOnly) &&
      !isGuardIgnored(el)
  );
}

// Aplica as regras extras como "custom validity", para que a validação do navegador
// (e o evento "invalid") também as enxergue. Só mexe nas mensagens que a guarda criou.
export function syncCustomValidity(form: HTMLFormElement) {
  for (const el of controlsOf(form)) {
    const problem = extraProblem(el);

    if (problem) {
      el.setCustomValidity(problem);
      flagged.add(el);
    } else if (flagged.has(el)) {
      el.setCustomValidity("");
      flagged.delete(el);
    }
  }
}

export function issueOf(el: Control): FieldIssue | null {
  const message = nativeProblem(el);
  return message ? { element: el, label: labelOf(el), message } : null;
}

export function scanForm(form: HTMLFormElement): FieldIssue[] {
  const issues: FieldIssue[] = [];
  for (const el of controlsOf(form)) {
    const issue = issueOf(el);
    if (issue) issues.push(issue);
  }
  return issues;
}

export function isGuardedControl(el: EventTarget | null): el is Control {
  return el instanceof Element && isControl(el) && !isGuardIgnored(el);
}
