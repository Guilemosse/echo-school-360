import { StudentCare } from "@/components/aluno/student-care";
import { PsychologyRequestDemo } from "@/components/aluno/psychology-request-demo";
import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { OcorrenciasManager } from "@/components/ocorrencias/ocorrencias-manager";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="Estudante"
      title="Apoio ao Aluno"
      subtitle="Acesse os contatos de emergência e registre problemas encontrados na escola."
      menu={alunoMenu}
    >

      <section aria-label="Acompanhamento e acolhimento do estudante" style={{ marginBottom: 24 }}>
        <StudentCare />
      </section>
      <section aria-labelledby="servicos-apoio-titulo" style={{ marginBottom: 24 }}>
        <h2 id="servicos-apoio-titulo" style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
          Serviços de apoio
        </h2>
        <p style={{ color: "#64748b", marginBottom: 16 }}>
          Escolha o atendimento ou serviço que você precisa.
        </p>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 250px), 1fr))",
          gap: 16,
        }}>
          {[
            {
              title: "Tutoria e reforço",
              description: "Acesse o acompanhamento e as solicitações de tutoria.",
              href: "/aluno/tutoria",
              action: "Acessar tutoria",
            },
            {
              title: "Emergência escolar",
              description: "Consulte os canais de apoio para situações de emergência.",
              href: "/aluno/emergencia",
              action: "Ver emergência",
            },
            {
              title: "Registro de ocorrências",
              description: "Relate problemas encontrados na escola.",
              href: "#registro-ocorrencias",
              action: "Registrar ocorrência",
            },
          ].map((servico) => (
            <article key={servico.href} style={{
              background: "#fff",
              padding: 22,
              border: "1px solid #dde4ee",
              borderRadius: 14,
              display: "grid",
              gap: 12,
              alignContent: "space-between",
            }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>
                  {servico.title}
                </h3>
                <p style={{ color: "#475569" }}>{servico.description}</p>
              </div>
              <Link href={servico.href} style={{
                display: "inline-block",
                background: "#0f2041",
                color: "#fff",
                padding: "11px 14px",
                borderRadius: 8,
                fontWeight: 600,
                textDecoration: "none",
                textAlign: "center",
              }}>
                {servico.action}
              </Link>
            </article>
          ))}
        </div>
      </section>
      <div id="registro-ocorrencias" style={{ scrollMarginTop: 24 }}>
        <PsychologyRequestDemo />
      <OcorrenciasManager />
      </div>
    </ProfileShell>
  );
}