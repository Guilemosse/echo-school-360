
"use client";

import { useState } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";
import { alunoMenu } from "@/lib/navigation/aluno";
import { validateSupportRequest } from "@/lib/aluno/modelagem-134";

export default function TutoriaPage() {
  const [disciplina, setDisciplina] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [dificuldade, setDificuldade] = useState("");
  const [disponibilidade, setDisponibilidade] = useState("");
  const [mensagem, setMensagem] = useState("");

  function solicitarTutoria(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    try {
      const chave = "echo_school_solicitacoes_tutoria";
      const dadosSalvos = localStorage.getItem(chave);
      const solicitacoes = dadosSalvos
        ? JSON.parse(dadosSalvos)
        : [];

      const novaSolicitacao = {
        id: `TUT-${Date.now()}`,
        disciplina,
        conteudo,
        dificuldade,
        disponibilidade,
        status: "Pendente",
        criadaEm: new Date().toISOString(),
      };

      validateSupportRequest({
        id: novaSolicitacao.id,
        kind: "tutoria",
        studentId: null,
        state: "pendente",
        createdAt: novaSolicitacao.criadaEm,
        subject: novaSolicitacao.disciplina,
        description: novaSolicitacao.dificuldade,
        source: "tutoring-demo",
      });

      localStorage.setItem(
        chave,
        JSON.stringify([...solicitacoes, novaSolicitacao])
      );

      setMensagem("Solicitação demonstrativa salva neste navegador; não foi enviada à escola.");

      setDisciplina("");
      setConteudo("");
      setDificuldade("");
      setDisponibilidade("");
    } catch {
      setMensagem(
        "Não foi possível salvar o pedido local. Confira os campos."
      );
    }
  }

  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title="Solicitação de Tutoria"
      subtitle="Peça ajuda para compreender melhor as disciplinas."
      menu={alunoMenu}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          justifyContent: "center",
          boxSizing: "border-box",
        }}
      >
        <section
          style={{
            width: "100%",
            maxWidth: 700,
            boxSizing: "border-box",
            padding: 24,
            background: "#FFFFFF",
            border: "1px solid #E2E8F0",
            borderRadius: 16,
            color: "#1E293B",
          }}
        >
          <h2
            style={{
              fontSize: 20,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Solicitar reforço escolar
          </h2>

          <p
            style={{
              color: "#64748B",
              fontSize: 14,
              marginBottom: 24,
            }}
          >
            Informe em qual disciplina você precisa de ajuda.
          </p>

          <form
            onSubmit={solicitarTutoria}
            style={{
              display: "grid",
              gap: 18,
            }}
          >
            <div>
              <label htmlFor="disciplina" style={estiloLabel}>
                Disciplina *
              </label>

              <select
                id="disciplina"
                value={disciplina}
                onChange={(e) => setDisciplina(e.target.value)}
                required
                style={estiloCampo}
              >
                <option value="">Selecione uma disciplina</option>
                <option value="Matemática">Matemática</option>
                <option value="Português">Português</option>
                <option value="Ciências">Ciências</option>
                <option value="História">História</option>
                <option value="Geografia">Geografia</option>
                <option value="Inglês">Inglês</option>
                <option value="Física">Física</option>
                <option value="Química">Química</option>
                <option value="Biologia">Biologia</option>
                <option value="Outra">Outra</option>
              </select>
            </div>

            <div>
              <label htmlFor="conteudo" style={estiloLabel}>
                Conteúdo em que precisa de ajuda *
              </label>

              <input
                id="conteudo"
                value={conteudo}
                onChange={(e) => setConteudo(e.target.value)}
                placeholder="Ex.: frações, equações ou interpretação de texto"
                required
                maxLength={150}
                style={estiloCampo}
              />
            </div>

            <div>
              <label htmlFor="dificuldade" style={estiloLabel}>
                Descreva sua dificuldade *
              </label>

              <textarea
                id="dificuldade"
                value={dificuldade}
                onChange={(e) => setDificuldade(e.target.value)}
                placeholder="Explique o que você tem dificuldade para entender..."
                required
                minLength={10}
                maxLength={1000}
                rows={4}
                style={{
                  ...estiloCampo,
                  resize: "vertical",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="disponibilidade"
                style={estiloLabel}
              >
                Disponibilidade preferencial *
              </label>

              <select
                id="disponibilidade"
                value={disponibilidade}
                onChange={(e) =>
                  setDisponibilidade(e.target.value)
                }
                required
                style={estiloCampo}
              >
                <option value="">Selecione um período</option>
                <option value="Manhã">Manhã</option>
                <option value="Tarde">Tarde</option>
                <option value="Noite">Noite</option>
              </select>
            </div>

            <button
              type="submit"
              style={{
                background: "#0056B3",
                color: "#FFFFFF",
                border: "none",
                borderRadius: 10,
                padding: "13px 18px",
                fontSize: 15,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Solicitar tutoria
            </button>

            {mensagem && (
              <p
                role="status"
                style={{
                  color: mensagem.startsWith("Não")
                    ? "#991B1B"
                    : "#166534",
                  background: mensagem.startsWith("Não")
                    ? "#FEF2F2"
                    : "#F0FDF4",
                  padding: 12,
                  borderRadius: 8,
                  fontSize: 14,
                }}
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

const estiloLabel: React.CSSProperties = {
  display: "block",
  fontWeight: 600,
  marginBottom: 8,
};

const estiloCampo: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #CBD5E1",
  borderRadius: 8,
  padding: "11px 12px",
  fontSize: 14,
  background: "#FFFFFF",
  color: "#1E293B",
};
