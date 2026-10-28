/** #131/#132: projecao demo, sem persistencia ou autorizacao real. */
import { getEstudantesAssociados, responsavelMockProfile } from "@/lib/responsavel/mock-data";
import { guardiansForStudent, validateStudentGuardianLinks } from "./modelagem-131";
import { validateEmergencyContacts, type EmergencyContact } from "./emergency-contacts";

export function getDemoStudentGuardianView131(studentId: string, emergencyContacts: unknown = []) {
  const links = validateStudentGuardianLinks(
    getEstudantesAssociados(responsavelMockProfile.identifier).map((student) => ({
      studentId: student.identifier, guardianId: responsavelMockProfile.identifier,
    }))
  );
  if (!links.some((item) => item.studentId === studentId)) {
    throw new Error("Estudante fora do contexto demonstrativo.");
  }
  const responsaveis = guardiansForStudent(links, studentId).map((guardianId) => ({
    identifier: guardianId,
    name: responsavelMockProfile.name,
  }));
  const validContacts: EmergencyContact[] = validateEmergencyContacts(studentId, emergencyContacts);
  return {studentId, responsaveis, emergencyContacts: validContacts.map((item) => ({...item}))};
}
