"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { disciplinasMock } from "@/lib/academico/mock-data";
import type { Disciplina } from "@/lib/academico/mock-data";

const STORAGE_KEY = "echo_school_disciplinas";

type FormData = {
  codigo: string;
  nome: string;
  cargaHoraria: string;
  curso: string;
  etapa: string;
  status: "Ativa" | "Inativa";
  ementa: string;
  conteudos: string;
  preRequisitos: string;
};

const emptyForm: FormData = {
  codigo: "",
  nome: "",
  cargaHoraria: "",
  curso: "Ensino Fundamental",
  etapa: "6º Ano",
  status: "Ativa",
  ementa: "",
  conteudos: "",
  preRequisitos: "",
};

function loadDisciplinas(): Disciplina[] {
  if (typeof window === "undefined") return disciplinasMock;
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (!stored) return disciplinasMock;
  try {
    const parsed = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed : disciplinasMock;
  } catch {
    return disciplinasMock;
  }
}

export function DisciplinasManager() {
  const [disciplinas, setDisciplinas] = useState<Disciplina[]>(disciplinasMock);
  const [form, setForm] = useState<FormData>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setDisciplinas(loadDisciplinas()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return disciplinas;
    return disciplinas.filter((item) =>
      [item.codigo, item.nome, item.curso, item.etapa]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(term))
    );
  }, [disciplinas, search]);

  const selected = disciplinas.find((item) => item.id === selectedId) ?? null;

  function persist(next: Disciplina[]) {
    setDisciplinas(next);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }

  function clearMessages() {
    setError(null);
    setSuccess(null);
  }

  function validate() {
    if (!form.codigo.trim()) return "Informe o código da disciplina.";
    if (!/^[A-Za-z0-9-]{3,20}$/.test(form.codigo.trim())) {
      return "O código deve ter de 3 a 20 caracteres, usando letras, números ou hífen.";
    }
    if (!form.nome.trim()) return "Informe o nome da disciplina.";
    if (!form.curso.trim()) return "Informe o curso ou modalidade.";
    if (!form.etapa.trim()) return "Informe a etapa/período.";
    const carga = Number(form.cargaHoraria);
    if (!Number.isInteger(carga) || carga <= 0 || carga > 1000) {
      return "Informe uma carga horária inteira entre 1 e 1000 horas.";
    }
    if (!form.ementa.trim()) return "Informe a ementa.";
    if (!form.conteudos.trim()) return "Informe os conteúdos programáticos.";
    const duplicate = disciplinas.some((item) =>
      item.id !== editingId &&
      String(item.codigo ?? "").toLowerCase() === form.codigo.trim().toLowerCase()
    );
    if (duplicate) return "Já existe uma disciplina com esse código.";
    return null;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearMessages();
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const base = {
      codigo: form.codigo.trim().toUpperCase(),
      nome: form.nome.trim(),
      cargaHoraria: Number(form.cargaHoraria),
      curso: form.curso.trim(),
      etapa: form.etapa.trim(),
      status: form.status,
      ementa: form.ementa.trim(),
      conteudos: form.conteudos.trim(),
      preRequisitos: form.preRequisitos.trim(),
    } satisfies Omit<Disciplina, "id">;

    if (editingId) {
      const current = disciplinas.find((item) => item.id === editingId);
      if (!current) {
        setError("Não foi possível localizar a disciplina para edição.");
        return;
      }
      persist(disciplinas.map((item) => item.id === editingId ? { ...current, ...base } : item));
      setSuccess("Disciplina atualizada com sucesso.");
    } else {
      persist([...disciplinas, { id: `DISC-${Date.now()}`, ...base }]);
      setSuccess("Disciplina cadastrada com sucesso.");
    }
    setForm(emptyForm);
    setEditingId(null);
  }

  function edit(item: Disciplina) {
    clearMessages();
    setEditingId(item.id);
    setForm({
      codigo: item.codigo ?? "",
      nome: item.nome,
      cargaHoraria: String(item.cargaHoraria),
      curso: item.curso ?? "Ensino Fundamental",
      etapa: item.etapa ?? "6º Ano",
      status: item.status ?? "Ativa",
      ementa: item.ementa ?? "",
      conteudos: item.conteudos ?? "",
      preRequisitos: item.preRequisitos ?? "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(emptyForm);
    clearMessages();
  }

  return (
    <div className="disciplinas-stack">
      <section className="disciplinas-panel">
        <div className="disciplinas-panel-header">
          <div>
            <span className="turmas-kicker">{editingId ? "EDIÇÃO" : "NOVA DISCIPLINA"}</span>
            <h2>{editingId ? "Editar disciplina" : "Cadastrar disciplina"}</h2>
            <p>Organize a disciplina, sua matriz curricular e seus conteúdos programáticos.</p>
          </div>
          {editingId && <button type="button" className="turmas-button secondary" onClick={cancelEdit}>Cancelar edição</button>}
        </div>

        <form className="disciplinas-form" onSubmit={handleSubmit} noValidate>
          <label>Código *<input value={form.codigo} placeholder="Ex.: MAT-001" aria-invalid={!!error && !form.codigo} onChange={(e) => setForm((v) => ({ ...v, codigo: e.target.value }))} /></label>
          <label>Nome da disciplina *<input value={form.nome} placeholder="Ex.: Matemática" onChange={(e) => setForm((v) => ({ ...v, nome: e.target.value }))} /></label>
          <label>Curso / Modalidade *<select value={form.curso} onChange={(e) => setForm((v) => ({ ...v, curso: e.target.value }))}><option>Ensino Fundamental</option><option>Educação Infantil</option><option>Educação de Jovens e Adultos</option><option>Ensino Médio</option></select></label>
          <label>Etapa / Período *<input value={form.etapa} placeholder="Ex.: 6º Ano" onChange={(e) => setForm((v) => ({ ...v, etapa: e.target.value }))} /></label>
          <label>Carga horária (h) *<input type="number" min="1" max="1000" value={form.cargaHoraria} placeholder="Ex.: 80" onChange={(e) => setForm((v) => ({ ...v, cargaHoraria: e.target.value }))} /></label>
          <label>Status *<select value={form.status} onChange={(e) => setForm((v) => ({ ...v, status: e.target.value as FormData["status"] }))}><option>Ativa</option><option>Inativa</option></select></label>
          <label className="disciplinas-full">Ementa *<textarea value={form.ementa} placeholder="Descreva a finalidade e os principais objetivos da disciplina." onChange={(e) => setForm((v) => ({ ...v, ementa: e.target.value }))} /></label>
          <label className="disciplinas-full">Conteúdos programáticos *<textarea value={form.conteudos} placeholder="Liste os conteúdos que serão trabalhados." onChange={(e) => setForm((v) => ({ ...v, conteudos: e.target.value }))} /></label>
          <label className="disciplinas-full">Pré-requisitos (opcional)<textarea value={form.preRequisitos} placeholder="Ex.: Conhecimentos básicos de aritmética." onChange={(e) => setForm((v) => ({ ...v, preRequisitos: e.target.value }))} /></label>
          <div className="turmas-form-actions">
            {error && <div className="turmas-message error" role="alert">{error}</div>}
            {success && <div className="turmas-message success" role="status">{success}</div>}
            <button type="submit" className="turmas-button primary">{editingId ? "Salvar alterações" : "Cadastrar disciplina"}</button>
          </div>
        </form>
      </section>

      <section className="disciplinas-panel">
        <div className="turmas-list-header">
          <div><span className="turmas-kicker">ESTRUTURA ACADÊMICA</span><h2>Disciplinas cadastradas</h2><p>{filtered.length} registro(s) encontrado(s).</p></div>
          <input className="turmas-search" value={search} placeholder="Buscar disciplina..." onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="turmas-table-wrap">
          <table className="turmas-table">
            <thead><tr><th>Código</th><th>Disciplina</th><th>Curso / modalidade</th><th>Etapa</th><th>Carga</th><th>Status</th><th>Ações</th></tr></thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.codigo ?? item.id}</strong></td>
                  <td><strong>{item.nome}</strong></td>
                  <td>{item.curso ?? "Não definido"}</td>
                  <td>{item.etapa ?? "Não definida"}</td>
                  <td>{item.cargaHoraria}h</td>
                  <td><span className={`disciplinas-status ${item.status === "Inativa" ? "inactive" : "active"}`}>{item.status ?? "Ativa"}</span></td>
                  <td><div className="turmas-row-actions"><button type="button" className="text-button" onClick={() => setSelectedId(item.id)}>Ementa</button><button type="button" className="text-button" onClick={() => edit(item)}>Editar</button></div></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && <div className="disciplinas-empty">Nenhuma disciplina encontrada.</div>}
        </div>
      </section>

      {selected && (
        <section className="disciplinas-panel disciplinas-detail">
          <div className="turmas-list-header"><div><span className="turmas-kicker">DETALHAMENTO</span><h2>{selected.codigo} · {selected.nome}</h2><p>{selected.curso} · {selected.etapa} · {selected.cargaHoraria}h</p></div><button type="button" className="turmas-button secondary" onClick={() => setSelectedId(null)}>Fechar</button></div>
          <div className="disciplinas-detail-grid">
            <article><span>Ementa</span><p>{selected.ementa || "Ementa não cadastrada."}</p></article>
            <article><span>Conteúdos programáticos</span><p>{selected.conteudos || "Conteúdos não cadastrados."}</p></article>
            <article><span>Pré-requisitos</span><p>{selected.preRequisitos || "Não possui pré-requisitos informados."}</p></article>
          </div>
        </section>
      )}
    </div>
  );
}
