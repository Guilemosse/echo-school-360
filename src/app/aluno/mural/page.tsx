import Link from "next/link";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";

const publicacoes = [
  {
    id: "feira-ciencias",
    tipo: "EVENTO",
    titulo: "Feira de Ciências",
    resumo: "Inscrições abertas até 05/10",
    detalhe: "Consulte os comunicados oficiais para acompanhar as orientações da escola sobre a Feira de Ciências.",
    href: "/aluno/comunicados",
    acao: "Consultar comunicados",
  },
  {
    id: "reuniao-representantes",
    tipo: "AVISO",
    titulo: "Reunião de Representantes",
    resumo: "Encontro marcado para 03/10",
    detalhe: "Confira o calendário escolar e os comunicados para informações sobre a reunião.",
    href: "/aluno/calendario",
    acao: "Consultar calendário",
  },
  {
    id: "semana-cultural",
    tipo: "NOVIDADE",
    titulo: "Semana Cultural",
    resumo: "Programação disponível para consulta",
    detalhe: "Acompanhe os comunicados da escola para informações e atualizações sobre a programação.",
    href: "/aluno/comunicados",
    acao: "Consultar comunicados",
  },
  {
    id: "olimpiada-matematica",
    tipo: "RESULTADO",
    titulo: "Olimpíada de Matemática",
    resumo: "Resultado da primeira fase publicado",
    detalhe: "Para informações oficiais sobre o resultado, consulte os comunicados escolares.",
    href: "/aluno/comunicados",
    acao: "Consultar comunicados",
  },
] as const;

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title="Mural"
      subtitle="Acompanhe eventos, notícias e acontecimentos da escola."
      menu={alunoMenu}
    >
      <section aria-label="Eventos e notícias" style={{ display: "grid", gap: 16 }}>
        <p style={{ color: "#64748b", fontSize: 14 }}>
          Publicações demonstrativas. Consulte os canais oficiais da escola para confirmar datas e informações.
        </p>
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 290px), 1fr))",
          gap: 16,
        }}>
          {publicacoes.map((item) => (
            <article key={item.id} style={{
              background: "#fff",
              border: "1px solid #dde4ee",
              borderRadius: 14,
              padding: 22,
            }}>
              <span style={{
                color: "#245c91",
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: 1,
              }}>
                {item.tipo}
              </span>
              <h2 style={{ margin: "12px 0 8px", fontSize: 20 }}>
                {item.titulo}
              </h2>
              <p style={{ color: "#475569", marginBottom: 16 }}>
                {item.resumo}
              </p>
              <details>
                <summary style={{
                  cursor: "pointer",
                  color: "#0f2041",
                  fontWeight: 700,
                }}>
                  Ver detalhes
                </summary>
                <div style={{ marginTop: 14, display: "grid", gap: 12 }}>
                  <p style={{ color: "#475569" }}>{item.detalhe}</p>
                  <Link href={item.href} style={{
                    display: "inline-block",
                    width: "fit-content",
                    background: "#0f2041",
                    color: "#fff",
                    padding: "10px 14px",
                    borderRadius: 8,
                    textDecoration: "none",
                    fontWeight: 600,
                  }}>
                    {item.acao}
                  </Link>
                </div>
              </details>
            </article>
          ))}
        </div>
      </section>
    </ProfileShell>
  );
}
