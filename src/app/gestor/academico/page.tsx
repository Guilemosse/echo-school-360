import Link from "next/link";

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
          marginBottom: 18,
          display: "flex",
          justifyContent: "flex-end",
          minWidth: 0,
          maxWidth: "100%",
        }}
      >
        <div
          className="academic-mobile-actions"
          style={{
            display: "flex",
            gap: 10,
          }}
        >
          <Link
            href="/gestor/academico/cursos"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Cursos / modalidades
          </Link>

          <Link
            href="/gestor/academico/matrizes"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Matrizes curriculares
          </Link>

          <Link
            href="/gestor/academico/calendario"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Calendário acadêmico
          </Link>

          <Link
            href="/gestor/academico/grade"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Grade curricular
          </Link>

          <Link
            href="/gestor/academico/disciplinas"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Gerenciar disciplinas
          </Link>

          <Link
            href="/gestor/academico/aulas-excepcionais"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Aulas excepcionais
          </Link>

          <Link
            href="/gestor/academico/ementas"
            className="turmas-button secondary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Ementas
          </Link>

          <Link
            href="/gestor/academico/turmas"
            className="turmas-button primary"
            style={{
              textDecoration: "none",
              display: "grid",
              placeItems: "center",
            }}
          >
            Gerenciar turmas
          </Link>
        </div>
      </div>

      <div
        className="academic-mobile-cards"
        style={{
          display: "grid",
          gap: 14,
        }}
      >
        <ContentCard
          title="Cursos"
          description="Cadastro e manutenção de cursos e modalidades."
          status="ATIVO"
        />

        <ContentCard
          title="Matrizes Curriculares"
          description="Organização das disciplinas por períodos."
          status="ATIVO"
        />

        <ContentCard
          title="Disciplinas"
          description="Ementas, cargas horárias e pré-requisitos."
          status="ATIVO"
        />

        <ContentCard
          title="Turmas"
          description="Cadastro, edição e organização das turmas."
          status="ATIVO"
        />

        <ContentCard
          title="Aulas Excepcionais"
          description="Análise das solicitações docentes."
          status="8 PENDENTES"
        />
      </div>
    </ProfileShell>
  );
}
