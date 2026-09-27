import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Gestão Acadêmica"
      subtitle="Administração da estrutura acadêmica da rede."
      menu={gestorMenu}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(2,minmax(0,1fr))",
          gap: 14,
        }}
      >
        <ContentCard
          title="Cursos"
          description="Cadastro e manutenção de cursos e modalidades"
          status="ATIVO"
        />
<ContentCard
          title="Matrizes Curriculares"
          description="Organização das disciplinas por períodos"
          status="ATIVO"
        />
<ContentCard
          title="Disciplinas"
          description="Ementas, cargas horárias e pré-requisitos"
          status="ATIVO"
        />
<ContentCard
          title="Turmas"
          description="Vagas, professores, horários e salas"
          status="ATIVO"
        />
<ContentCard
          title="Aulas Excepcionais"
          description="Análise e decisão das solicitações docentes"
          status="8 PENDENTES"
        />
      </div>
    </ProfileShell>
  );
}
