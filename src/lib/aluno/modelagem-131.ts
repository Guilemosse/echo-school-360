/** #131: vinculos demonstrativos. Nao implementa autorizacao de backend. */
export type StudentGuardianLink = Readonly<{
  studentId: string;
  guardianId: string;
  relationship?: string;
}>;
const identifier = /^[A-Za-z0-9_.:-]{1,128}$/;
export function validateStudentGuardianLinks(links: readonly StudentGuardianLink[]): StudentGuardianLink[] {
  const seen = new Set<string>();
  return links.map((link) => {
    if (!link || !identifier.test(link.studentId) || !identifier.test(link.guardianId)) {
      throw new Error('Identificadores de estudante ou responsavel invalidos.');
    }
    if (link.relationship !== undefined && (!link.relationship.trim() || link.relationship.length > 80)) {
      throw new Error('Vinculo familiar invalido.');
    }
    const key = JSON.stringify([link.studentId, link.guardianId]);
    if (seen.has(key)) throw new Error('Vinculo duplicado.');
    seen.add(key);
    return { ...link };
  });
}
export function studentsForGuardian(links: readonly StudentGuardianLink[], guardianId: string): string[] {
  if (!identifier.test(guardianId)) throw new Error('Responsavel invalido.');
  return [...new Set(validateStudentGuardianLinks(links).filter(x => x.guardianId === guardianId).map(x => x.studentId))];
}
export function guardiansForStudent(links: readonly StudentGuardianLink[], studentId: string): string[] {
  if (!identifier.test(studentId)) throw new Error('Estudante invalido.');
  return [...new Set(validateStudentGuardianLinks(links).filter(x => x.studentId === studentId).map(x => x.guardianId))];
}
/** IDs de fontes diferentes nunca sao associados por nome ou por semelhanca. */
export function resolveExplicitStudentIdentity(
  sourceId: string, mapping: Readonly<Record<string, string>>
): string | null {
  if (!identifier.test(sourceId)) throw new Error('Identificador de origem invalido.');
  if (!Object.hasOwn(mapping, sourceId)) return null;
  const target = mapping[sourceId];
  if (!identifier.test(target)) throw new Error('Mapeamento de identificador invalido.');
  return target;
}
