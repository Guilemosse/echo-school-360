// Regras puras (sem DOM) usadas pela guarda de formulários.

export const DATE_MIN_YEAR = 2000;
export const DATE_MAX_YEAR = 2100;
export const DEFAULT_TEXT_MAX_LENGTH = 200;
export const DEFAULT_TEXTAREA_MAX_LENGTH = 5000;

const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u202A-\u202E\u2066-\u2069]/;

export function hasInvalidControlChars(value: string) {
  return CONTROL_CHARS.test(value);
}


export function isPlausibleIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < DATE_MIN_YEAR || year > DATE_MAX_YEAR) return false;

  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

type TextOptions = {
  required: boolean;
  multiline: boolean;
  maxLength?: number;
};


export function textProblem(value: string, options: TextOptions): string | null {
  if (options.required && value.trim() === "") {
    return "preenchimento obrigatório (não pode conter apenas espaços)";
  }

  if (hasInvalidControlChars(value)) {
    return "contém caracteres inválidos";
  }

  const max =
    options.maxLength && options.maxLength > 0
      ? options.maxLength
      : options.multiline
        ? DEFAULT_TEXTAREA_MAX_LENGTH
        : DEFAULT_TEXT_MAX_LENGTH;

  if (value.length > max) {
    return `texto muito longo (máximo de ${max} caracteres)`;
  }

  return null;
}


export function cleanLabel(raw: string) {
  return raw
    .replace(/\s+/g, " ")
    .replace(/[\s*:]+$/g, "")
    .trim();
}