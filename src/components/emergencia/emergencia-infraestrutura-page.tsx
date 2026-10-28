"use client";

import { useState } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";

type MenuItem = {
  label: string;
  icon: string;
  href?: string;
};

type Props = {
  roleLabel: string;
  userName: string;
  menu: MenuItem[];
};

type EstadoEnvio = "idle" | "sending" | "success" | "error";

const contatosEmergencia = [
  {
    nome: "SAMU",
    descricao: "Atendimento de urgência e emergência médica",
    telefone: "192",
  },
  {
    nome: "Corpo de Bombeiros",
    descricao: "Incêndios, resgates e situações de risco",
    telefone: "193",
  },
  {
    nome: "Polícia Militar",
    descricao: "Emergências relacionadas à segurança",
    telefone: "190",
  },
  {
    nome: "Coordenação escolar",
    descricao: "Contato da unidade para situações que precisam de apoio imediato",
    telefone: "(79) 3000-0000",
    demonstracao: true,
  },
];

const categorias = [
  "Climatização",
  "Elétrica",
  "Hidráulica",
  "Acessibilidade",
  "Estrutural",
  "Limpeza",
  "Outro",
];

export function EmergenciaInfraestruturaPage({
  roleLabel,
  userName,
  menu,
}: Props) {
  const [categoria, setCategoria] = useState("");
  const [descricao, setDescricao] = useState("");
  const [estadoEnvio, setEstadoEnvio] = useState<EstadoEnvio>("idle");
  const [mensagem, setMensagem] = useState("");

  async function registrarOcorrencia(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!categoria || descricao.trim().length < 10) {
      setEstadoEnvio("error");
      setMensagem("Selecione uma categoria e informe uma descrição com pelo menos 10 caracteres.");
      return;
    }

    setEstadoEnvio("sending");
    setMensagem("Enviando ocorrência...");

    await new Promise<void>((resolve) => window.setTimeout(resolve, 350));

    try {
      const chave = "echo_school_ocorrencias_infraestrutura";
      const dadosSalvos = localStorage.getItem(chave);
      const ocorrencias = dadosSalvos ? JSON.parse(dadosSalvos) : [];

      if (!Array.isArray(ocorrencias)) {
        throw new Error("Formato de dados inválido");
      }

      const id = Date.now();
      const descricaoLimpa = descricao.trim();
      const resumo = descricaoLimpa.slice(0, 60);

      const novaOcorrencia = {
        id,
        titulo: `${categoria}: ${resumo}${descricaoLimpa.length > 60 ? "..." : ""}`,
        unidade: "Escola Municipal Modelo",
        categoria,
        descricao: descricaoLimpa,
        data: new Intl.DateTimeFormat("pt-BR").format(new Date()),
        responsavel: "Aguardando atendimento",
        status: "Aberta",
      };

      localStorage.setItem(
        chave,
        JSON.stringify([...ocorrencias, novaOcorrencia])
      );

      setCategoria("");
      setDescricao("");
      setEstadoEnvio("success");
      setMensagem(`Ocorrência enviada com sucesso. Protocolo #${id}.`);
    } catch {
      setEstadoEnvio("error");
      setMensagem("Não foi possível enviar a ocorrência. Tente novamente.");
    }
  }

  return (
    <ProfileShell
      roleLabel={roleLabel}
      userName={userName}
      title="Emergência e Infraestrutura"
      subtitle="Acesse contatos de emergência e relate problemas de infraestrutura da escola."
      menu={menu}
    >
      <div style={{ display: "grid", gap: 24 }}>
        <section>
          <div style={{ marginBottom: 14 }}>
            <h2 style={estiloTituloSecao}>Contatos de emergência</h2>
            <p style={estiloTextoSecao}>
              Utilize o canal adequado de acordo com a situação.
            </p>
          </div>

          <div style={estiloGradeContatos}>
            {contatosEmergencia.map((contato) => (
              <article key={contato.nome} style={estiloContato}>
                <span style={estiloEtiqueta}>EMERGÊNCIA</span>

                <h3 style={estiloTituloContato}>{contato.nome}</h3>

                <p style={estiloDescricaoContato}>{contato.descricao}</p>

                <a
                  href={`tel:${contato.telefone.replace(/\D/g, "")}`}
                  style={estiloTelefone}
                >
                  {contato.telefone}
                </a>

                {contato.demonstracao && (
                  <span style={estiloDemonstracao}>Contato de demonstração</span>
                )}
              </article>
            ))}
          </div>
        </section>

        <section style={estiloFormularioContainer}>
          <h2 style={estiloTituloSecao}>Relatar problema de infraestrutura</h2>
          <p style={estiloTextoSecao}>
            Informe a categoria e descreva o problema encontrado na escola.
          </p>

          <form onSubmit={registrarOcorrencia} style={estiloFormulario}>
            <div>
              <label htmlFor="categoria-infraestrutura" style={estiloLabel}>
                Categoria *
              </label>

              <select
                id="categoria-infraestrutura"
                value={categoria}
                onChange={(event) => setCategoria(event.target.value)}
                required
                disabled={estadoEnvio === "sending"}
                style={estiloCampo}
              >
                <option value="">Selecione uma categoria</option>
                {categorias.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="descricao-infraestrutura" style={estiloLabel}>
                Descrição *
              </label>

              <textarea
                id="descricao-infraestrutura"
                value={descricao}
                onChange={(event) => setDescricao(event.target.value)}
                placeholder="Descreva o problema e, se possível, informe onde ele está localizado."
                required
                minLength={10}
                maxLength={1000}
                rows={5}
                disabled={estadoEnvio === "sending"}
                style={{ ...estiloCampo, resize: "vertical" }}
              />
            </div>

            <button
              type="submit"
              disabled={estadoEnvio === "sending"}
              style={{
                ...estiloBotao,
                opacity: estadoEnvio === "sending" ? 0.7 : 1,
                cursor: estadoEnvio === "sending" ? "wait" : "pointer",
              }}
            >
              {estadoEnvio === "sending" ? "Enviando..." : "Enviar ocorrência"}
            </button>

            {mensagem && (
              <p
                role="status"
                aria-live="polite"
                style={estiloMensagem(estadoEnvio)}
              >
                {mensagem}
              </p>
            )}
          </form>
        </section>
      </div>
    </ProfileShell>
  );
}

const estiloTituloSecao: React.CSSProperties = {
  margin: "0 0 6px",
  color: "#14284c",
  fontSize: 20,
};

const estiloTextoSecao: React.CSSProperties = {
  margin: 0,
  color: "#667085",
  fontSize: 13,
  lineHeight: 1.6,
};

const estiloGradeContatos: React.CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
  gap: 14,
};

const estiloContato: React.CSSProperties = {
  padding: 20,
  border: "1px solid #e0e6ee",
  borderRadius: 12,
  background: "#fff",
};

const estiloEtiqueta: React.CSSProperties = {
  display: "inline-block",
  marginBottom: 12,
  padding: "5px 8px",
  borderRadius: 20,
  background: "#FEF2F2",
  color: "#B42318",
  fontSize: 9,
  fontWeight: 800,
};

const estiloTituloContato: React.CSSProperties = {
  margin: "0 0 8px",
  color: "#14284c",
  fontSize: 16,
};

const estiloDescricaoContato: React.CSSProperties = {
  minHeight: 42,
  margin: "0 0 14px",
  color: "#718096",
  fontSize: 12,
  lineHeight: 1.6,
};

const estiloTelefone: React.CSSProperties = {
  display: "inline-block",
  color: "#0056B3",
  fontSize: 18,
  fontWeight: 800,
  textDecoration: "none",
};

const estiloDemonstracao: React.CSSProperties = {
  display: "block",
  marginTop: 8,
  color: "#98A2B3",
  fontSize: 10,
};

const estiloFormularioContainer: React.CSSProperties = {
  width: "100%",
  maxWidth: 760,
  boxSizing: "border-box",
  padding: 24,
  border: "1px solid #E2E8F0",
  borderRadius: 16,
  background: "#FFFFFF",
  color: "#1E293B",
};

const estiloFormulario: React.CSSProperties = {
  display: "grid",
  gap: 18,
  marginTop: 24,
};

const estiloLabel: React.CSSProperties = {
  display: "block",
  marginBottom: 8,
  fontWeight: 600,
};

const estiloCampo: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #CBD5E1",
  borderRadius: 8,
  padding: "11px 12px",
  background: "#FFFFFF",
  color: "#1E293B",
  fontSize: 14,
};

const estiloBotao: React.CSSProperties = {
  border: "none",
  borderRadius: 10,
  padding: "13px 18px",
  background: "#0056B3",
  color: "#FFFFFF",
  fontSize: 15,
  fontWeight: 600,
};

function estiloMensagem(estado: EstadoEnvio): React.CSSProperties {
  const erro = estado === "error";
  const sucesso = estado === "success";

  return {
    margin: 0,
    padding: 12,
    borderRadius: 8,
    background: erro ? "#FEF2F2" : sucesso ? "#F0FDF4" : "#EFF6FF",
    color: erro ? "#991B1B" : sucesso ? "#166534" : "#1D4ED8",
    fontSize: 14,
  };
}
