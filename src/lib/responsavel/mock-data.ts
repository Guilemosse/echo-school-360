export type EstudanteAssociadoMock = {
  identifier: string;
  name: string;
  frequencia: string;
  media: string;
  faltas: string;
  atividadesPendentes: string;
};

export type ResponsavelProfileMock = {
  identifier: string;
  name: string;
  estudantes: readonly EstudanteAssociadoMock[];
};

export const responsavelMockProfile: ResponsavelProfileMock =
  {
    identifier: "responsavel",
    name: "Ana Santos",
    estudantes: [
      {
        identifier: "aluno",
        name: "João Pedro Santos",
        frequencia: "92%",
        media: "7,8",
        faltas: "6",
        atividadesPendentes: "3",
      },
    ],
  };

export function getEstudantesAssociados(
  responsavelIdentifier: string
): EstudanteAssociadoMock[] {
  if (
    responsavelIdentifier !==
    responsavelMockProfile.identifier
  ) {
    return [];
  }

  return [
    ...responsavelMockProfile.estudantes,
  ];
}

export function getEstudantePrincipal(
  responsavelIdentifier: string
): EstudanteAssociadoMock | null {
  return (
    getEstudantesAssociados(
      responsavelIdentifier
    )[0] ?? null
  );
}
