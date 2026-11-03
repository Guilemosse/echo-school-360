"use client";

import { LoadingState } from "@/components/ui/loading-state";

import { useEffect, useMemo, useState } from "react";
import { subscribeAcademicDataChanged } from "@/lib/academico/state-events";
import {
  carregarConteudosMinistrados,
  salvarConteudosMinistrados,
  validarConteudoMinistrado,
  type ConteudoMinistrado,
} from "@/lib/academico/conteudo-ministrado";
import { turmasMock } from "@/lib/turmas/mock-data";
import type { Turma } from "@/lib/turmas/types";
import {
  ensureProfessorDemoSchedule,
  getProfessorTurmas,
} from "@/lib/professor/schedule";

const PROFESSOR_ID = "PROF-001";
const TURMAS_STORAGE_KEY = "echo_school_turmas";

function todayLocal(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type Props = {
  turmaId?: string;
  data?: string;
  aulaId?: string;
};

export function ConteudoMinistradoManager({
  turmaId,
  data,
  aulaId,
}: Props) {
  const [turmas, setTurmas] = useState<Turma[]>(turmasMock);
  const [selectedTurmaId, setSelectedTurmaId] = useState(turmaId ?? "");
  const [selectedDate, setSelectedDate] = useState(
    data ?? todayLocal(),
  );
  const [descricao, setDescricao] = useState("");
  const [registros, setRegistros] = useState<ConteudoMinistrado[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    function refreshData() {
      try {
        const raw = window.localStorage.getItem(TURMAS_STORAGE_KEY);
        const parsed = raw ? (JSON.parse(raw) as Turma[]) : turmasMock;

        setTurmas(
          ensureProfessorDemoSchedule(
            Array.isArray(parsed) ? parsed : turmasMock,
          ),
        );
      } catch {
        setTurmas(ensureProfessorDemoSchedule(turmasMock));
      }

      try {
        setRegistros(carregarConteudosMinistrados());
      } catch {
        setErro("Não foi possível carregar os conteúdos armazenados.");
      }

      setReady(true);
    }

    refreshData();

    return subscribeAcademicDataChanged(
      refreshData
    );
  }, []);

  const minhasTurmas = useMemo(
    () => getProfessorTurmas(turmas, PROFESSOR_ID),
    [turmas],
  );

  const turmaValida = minhasTurmas.some(
    (turma) => turma.id === selectedTurmaId,
  );

  const registrosVisiveis = registros.filter(
    (registro) =>
      registro.professorId === PROFESSOR_ID &&
      registro.turmaId === selectedTurmaId &&
      registro.data === selectedDate,
  );

  function limparEdicao() {
    setEditingId(null);
    setDescricao("");
  }

  function salvar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setMensagem("");

    if (!ready) {
      setErro("Aguarde o carregamento dos registros.");
      return;
    }

    if (!turmaValida) {
      setErro("Selecione uma turma vinculada ao professor.");
      return;
    }

    const validationError = validarConteudoMinistrado(
      selectedTurmaId,
      selectedDate,
      descricao,
    );

    if (validationError) {
      setErro(validationError);
      return;
    }

    const now = new Date().toISOString();
    const texto = descricao.trim();

    const existentes = editingId
      ? registros.find(
          (registro) =>
            registro.id === editingId &&
            registro.professorId === PROFESSOR_ID &&
            registro.turmaId === selectedTurmaId &&
            registro.data === selectedDate,
        )
      : null;

    if (editingId && !existentes) {
      setErro("O registro selecionado não pertence à aula atual.");
      return;
    }

    const atualizados: ConteudoMinistrado[] =
      editingId && existentes
        ? registros.map((registro) =>
            registro.id === editingId
              ? {
                  ...registro,
                  descricao: texto,
                  atualizadoEm: now,
                }
              : registro,
          )
        : [
            {
              id: crypto.randomUUID(),
              professorId: PROFESSOR_ID,
              turmaId: selectedTurmaId,
              data: selectedDate,
              descricao: texto,
              ...(aulaId ? { aulaId } : {}),
              criadoEm: now,
              atualizadoEm: now,
            },
            ...registros,
          ];

    try {
      salvarConteudosMinistrados(atualizados);
      setRegistros(atualizados);
      limparEdicao();
      setMensagem(
        editingId
          ? "Conteúdo atualizado com sucesso."
          : "Conteúdo ministrado registrado com sucesso.",
      );
    } catch {
      setErro("Não foi possível salvar o conteúdo. Tente novamente.");
    }
  }

  const fieldStyle: React.CSSProperties = {
    width: "100%",
    padding: "12px 14px",
    border: "1px solid #dce4ee",
    borderRadius: 10,
    background: "#ffffff",
    color: "#0f2041",
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <section className="diario-context">
        <span className="turmas-kicker">REGISTRO DE AULA</span>
        <h2>Conteúdo ministrado</h2>
        <p>
          Registre as atividades realizadas com a turma.
          Os dados são demonstrativos e ficam salvos neste navegador.
        </p>

        <form onSubmit={salvar} style={{ display: "grid", gap: 16, marginTop: 20 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: 16,
            }}
          >
            <label style={{ display: "grid", gap: 6 }}>
              <span>Turma</span>
              <select
                value={selectedTurmaId}
                style={fieldStyle}
                onChange={(event) => {
                  setSelectedTurmaId(event.target.value);
                  limparEdicao();
                  setErro("");
                  setMensagem("");
                }}
              >
                <option value="">Selecione a turma</option>
                {minhasTurmas.map((turma) => (
                  <option key={turma.id} value={turma.id}>
                    {turma.nome} — {turma.unidade}
                  </option>
                ))}
              </select>
            </label>

            <label style={{ display: "grid", gap: 6 }}>
              <span>Data da aula</span>
              <input
                type="date"
                value={selectedDate}
                style={fieldStyle}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  limparEdicao();
                  setErro("");
                  setMensagem("");
                }}
              />
            </label>
          </div>

          <label style={{ display: "grid", gap: 6 }}>
            <span>Descrição do conteúdo ministrado</span>
            <textarea
              rows={5}
              value={descricao}
              maxLength={4000}
              placeholder="Ex.: Introdução às equações do 1º grau, resolução de exercícios e discussão em grupo."
              style={{ ...fieldStyle, resize: "vertical" }}
              onChange={(event) => setDescricao(event.target.value)}
            />
          </label>

          {erro && (
            <p role="alert" style={{ color: "#b42318" }}>
              {erro}
            </p>
          )}
          {mensagem && (
            <p role="status" style={{ color: "#16794b" }}>
              {mensagem}
            </p>
          )}

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <button
              type="submit"
              disabled={!ready}
              style={{
                padding: "12px 20px",
                background: "#0f2041",
                color: "#ffffff",
                border: 0,
                borderRadius: 10,
                cursor: ready ? "pointer" : "not-allowed",
                fontWeight: 700,
              }}
            >
              {editingId ? "Salvar alterações" : "Registrar conteúdo"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  limparEdicao();
                  setErro("");
                  setMensagem("");
                }}
                style={{
                  padding: "12px 20px",
                  border: "1px solid #dce4ee",
                  borderRadius: 10,
                  cursor: "pointer",
                }}
              >
                Cancelar edição
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="diario-context">
        <span className="turmas-kicker">HISTÓRICO DA AULA</span>
        <h2>Registros existentes</h2>

        {!turmaValida ? (
          <p>Selecione uma turma para consultar os registros.</p>
        ) : !ready ? (
          <LoadingState message="Carregando registros..." compact />
        ) : registrosVisiveis.length === 0 ? (
          <p>Nenhum conteúdo registrado para esta turma e data.</p>
        ) : (
          <div style={{ display: "grid", gap: 12, marginTop: 18 }}>
            {registrosVisiveis.map((registro) => (
              <article
                key={registro.id}
                style={{
                  padding: 16,
                  border: "1px solid #dce4ee",
                  borderRadius: 10,
                }}
              >
                <p style={{ whiteSpace: "pre-wrap" }}>
                  {registro.descricao}
                </p>
                <small>
                  Atualizado em{" "}
                  {new Date(registro.atualizadoEm).toLocaleString("pt-BR")}
                </small>
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(registro.id);
                      setDescricao(registro.descricao);
                      setErro("");
                      setMensagem("");
                    }}
                    style={{
                      padding: "8px 14px",
                      border: "1px solid #dce4ee",
                      borderRadius: 8,
                      cursor: "pointer",
                      background: "#ffffff",
                      color: "#0f2041",
                    }}
                  >
                    Editar registro
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
