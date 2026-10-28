import {
  getEstudantesAssociados,
  responsavelMockProfile,
  type EstudanteAssociadoMock,
} from "@/lib/responsavel/mock-data";
import { getDemoStudentGuardianView131 } from "./student-guardian-bridge-131";

export type StudentMockContext = {
  identifier: string;
  name: string;
  estudante: EstudanteAssociadoMock;
  responsaveis: readonly {
    identifier: string;
    name: string;
  }[];
};

export function getStudentMockContext(
  studentIdentifier: string
): StudentMockContext | null {
  if (!studentIdentifier.trim()) {
    return null;
  }

  const estudante = getEstudantesAssociados(
    responsavelMockProfile.identifier
  ).find((item) => item.identifier === studentIdentifier);

  if (!estudante) {
    return null;
  }

  return {
    identifier: estudante.identifier,
    name: estudante.name,
    estudante,
    responsaveis: getDemoStudentGuardianView131(
      estudante.identifier
    ).responsaveis,
  };
}

export function getGuardianStudentsMock(
  guardianIdentifier: string
): readonly EstudanteAssociadoMock[] {
  return getEstudantesAssociados(guardianIdentifier);
}
