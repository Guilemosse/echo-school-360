/** Task #132: modelo de dados de contato de emergência, sem persistência ou UI. */
export type EmergencyContact = {
  id: string;
  studentId: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary: boolean;
};

const allowedKeys = new Set(["id", "studentId", "name", "relationship", "phone", "isPrimary"]);
const identifier = /^[A-Za-z0-9_.:-]{1,128}$/;
function object(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
}
function safeText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.trim().length <= max &&
    !/[\x00-\x1f\x7f]/.test(value);
}
export function validateEmergencyContact(value: unknown): EmergencyContact {
  if (!object(value) || Object.keys(value).some(k => !allowedKeys.has(k))) {
    throw new Error("Contato de emergência inválido ou com campos não previstos.");
  }
  if (typeof value.id !== "string" || !identifier.test(value.id) ||
      typeof value.studentId !== "string" || !identifier.test(value.studentId)) {
    throw new Error("Identificadores de contato ou estudante inválidos.");
  }
  if (!safeText(value.name, 120) || !safeText(value.relationship, 80)) {
    throw new Error("Nome ou vínculo inválido.");
  }
  if (typeof value.phone !== "string" || !/^\+?[0-9() .-]{8,24}$/.test(value.phone) ||
      !/^[0-9]{8,15}$/.test(value.phone.replace(/\D/g, ""))) {
    throw new Error("Telefone inválido.");
  }
  if (typeof value.isPrimary !== "boolean") {
    throw new Error("Indicador de contato principal inválido.");
  }
  return value as EmergencyContact;
}

/** Verifica integridade da lista de contatos vinculados a um estudante. */
export function validateEmergencyContacts(studentId: string, contacts: unknown): EmergencyContact[] {
  if (!identifier.test(studentId) || !Array.isArray(contacts)) throw new Error("Lista inválida.");
  const parsed = contacts.map(validateEmergencyContact);
  const ids = new Set<string>();
  let primaries = 0;
  for (const contact of parsed) {
    if (contact.studentId !== studentId || ids.has(contact.id)) throw new Error("Associação ou contato duplicado.");
    ids.add(contact.id);
    if (contact.isPrimary) primaries++;
  }
  if (primaries > 1) throw new Error("Mais de um contato principal.");
  return parsed;
}
