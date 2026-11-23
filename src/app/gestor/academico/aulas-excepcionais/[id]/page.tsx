import { AcademicBackLink } from "@/components/academico/academic-back-link";
import {
  SolicitacaoDetail,
} from "@/components/gestor/solicitacao-detail";

import {
  ProfileShell,
} from "@/components/profile/profile-shell";

import {
  gestorMenu,
} from "@/lib/navigation/gestor";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SolicitacaoPage({
  params,
}: PageProps) {
  const { id } =
    await params;

  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Detalhe da Solicitação"
      subtitle="Consulte os dados enviados pelo professor antes da decisão administrativa."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <SolicitacaoDetail
        solicitacaoId={
          decodeURIComponent(
            id
          )
        }
      />
    </ProfileShell>
  );
}
