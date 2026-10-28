"use client";

import { useEffect, useState } from "react";
import {
  contatosEmergenciaMock,
  ocorrenciasMock,
  type Ocorrencia,
} from "@/lib/ocorrencias/mock-data";

const STORAGE_KEY = "echo-school-ocorrencias";

export function OcorrenciasManager() {
  const [ocorrencias, setOcorrencias] = useState<Ocorrencia[]>(ocorrenciasMock);
  const [categoria, setCategoria] = useState("Infraestrutura");
  const [descricao, setDescricao] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const salvas = localStorage.getItem(STORAGE_KEY);

        if (salvas) {
          setOcorrencias(
            JSON.parse(salvas) as Ocorrencia[]
          );
        }
      } catch {
        setErro(
          "Não foi possível carregar as ocorrências salvas."
        );
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function registrarOcorrencia(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setMensagem("");

    if (!descricao.trim()) {
      setErro("Informe a descrição do problema.");
      return;
    }

    const novaOcorrencia: Ocorrencia = {
      id: Date.now(),
      categoria,
      descricao: descricao.trim(),
      status: "Pendente",
      data: new Date().toISOString().slice(0, 10),
    };

    const atualizadas = [novaOcorrencia, ...ocorrencias];

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(atualizadas));
      setOcorrencias(atualizadas);
      setDescricao("");
      setMensagem("Ocorrência registrada com sucesso!");
    } catch {
      setErro("Não foi possível salvar. Tente novamente.");
    }
  }

  return (
    <div style={{ display: "grid", gap: 24 }}>
      <section
        style={{
          background: "white",
          padding: 24,
          borderRadius: 12,
          border: "1px solid #dde4ee",
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
          Contatos de emergência
        </h2>

        <div style={{ display: "grid", gap: 12 }}>
          {contatosEmergenciaMock.map((contato) => (
            <div
              key={contato.id}
              style={{
                padding: 16,
                border: "1px solid #dde4ee",
                borderRadius: 8,
              }}
            >
              <strong>{contato.nome}</strong>
              <p style={{ margin: "6px 0" }}>{contato.descricao}</p>
              <p>Telefone: {contato.telefone}</p>
            </div>
          ))}
        </div>
      </section>

      <section
        style={{
          background: "white",
          padding: 24,
          borderRadius: 12,
          border: "1px solid #dde4ee",
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
          Relatar problema na escola
        </h2>

        <form
          onSubmit={registrarOcorrencia}
          style={{ display: "grid", gap: 14 }}
        >
          <label style={{ display: "grid", gap: 6 }}>
            Categoria
            <select
              value={categoria}
              onChange={(event) => setCategoria(event.target.value)}
              style={{
                padding: 10,
                border: "1px solid #dde4ee",
                borderRadius: 8,
              }}
            >
              <option>Infraestrutura</option>
              <option>Elétrica</option>
              <option>Limpeza</option>
              <option>Segurança</option>
              <option>Outro</option>
            </select>
          </label>

          <label style={{ display: "grid", gap: 6 }}>
            Descrição do problema
            <textarea
              value={descricao}
              onChange={(event) => setDescricao(event.target.value)}
              placeholder="Descreva o problema encontrado..."
              rows={4}
              style={{
                padding: 10,
                border: "1px solid #dde4ee",
                borderRadius: 8,
                resize: "vertical",
              }}
            />
          </label>

          {erro && <p style={{ color: "#c93636" }}>{erro}</p>}
          {mensagem && <p style={{ color: "#16794b" }}>{mensagem}</p>}

          <button
            type="submit"
            style={{
              background: "#0f2041",
              color: "white",
              padding: "12px 18px",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Registrar ocorrência
          </button>
        </form>
      </section>

      <section
        style={{
          background: "white",
          padding: 24,
          borderRadius: 12,
          border: "1px solid #dde4ee",
        }}
      >
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
          Ocorrências registradas
        </h2>

        {ocorrencias.length === 0 ? (
          <p>Nenhuma ocorrência registrada.</p>
        ) : (
          <div style={{ display: "grid", gap: 12 }}>
            {ocorrencias.map((ocorrencia) => (
              <article
                key={ocorrencia.id}
                style={{
                  padding: 16,
                  border: "1px solid #dde4ee",
                  borderRadius: 8,
                }}
              >
                <strong>{ocorrencia.categoria}</strong>
                <p style={{ margin: "8px 0" }}>{ocorrencia.descricao}</p>
                <p>Data: {ocorrencia.data}</p>
                <p>Status: {ocorrencia.status}</p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}