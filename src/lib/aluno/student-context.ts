import {
  getEstudantesAssociados,
  responsavelMockProfile,
  type EstudanteAssociadoMock,
} from "@/lib/responsavel/mock-data";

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
    responsaveis: [
      {
        identifier: responsavelMockProfile.identifier,
        name: responsavelMockProfile.name,
      },
    ],
  };
}

export function getGuardianStudentsMock(
  guardianIdentifier: string
): readonly EstudanteAssociadoMock[] {
  return getEstudantesAssociados(guardianIdentifier);
}
