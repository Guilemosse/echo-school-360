"use client";

import { useState } from "react";
import { validateSupportRequest } from "@/lib/aluno/modelagem-134";

type Periodo = "Manhã" | "Tarde" | "Noite";

type Pedido = {
  id: string;
  data: string;
  periodo: Periodo;
  criadoEm: string;
  status: "Registrada localmente";
};

const KEY = "echo_school_solicitacoes_psicologia_demo";
const periodos: Periodo[] = ["Manhã", "Tarde", "Noite"];

function hoje(): string {
  const data = new Date();
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function dataValida(valor: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const data = new Date(`${valor}T00:00:00Z`);
  return (
    !Number.isNaN(data.getTime()) &&
    data.toISOString().slice(0, 10) === valor
  );
}

function lerPedidos(): Pedido[] {
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];

  const parsed: unknown = JSON.parse(raw);
  if (!Array.isArray(parsed)) {
    throw new Error("Registros inválidos.");
  }

  if (!parsed.every(
    (item): item is Pedido =>
      item !== null &&
      typeof item === "object" &&
      typeof item.id === "string" &&
      typeof item.data === "string" &&
      dataValida(item.data) &&
      periodos.includes(item.periodo) &&
      typeof item.criadoEm === "string" &&
      item.status === "Registrada localmente"
  )) {
    throw new Error("Registros inválidos.");
  }

  return parsed;
}

export function PsychologyRequestDemo() {
  const [data, setData] = useState("");
  const [periodo, setPeriodo] = useState<Periodo | "">("");
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");
  const [carregado, setCarregado] = useState(false);

  function carregar() {
    try {
      setPedidos(lerPedidos());
      setErro("");
    } catch {
      setErro("Não foi possível ler os pedidos locais.");
    }
    setCarregado(true);
  }

  function registrar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMensagem("");
    setErro("");

    if (!carregado) {
      setErro("Carregue os registros antes de continuar.");
      return;
    }

    if (!dataValida(data) || data < hoje()) {
      setErro("Selecione uma data válida, a partir de hoje.");
      return;
    }

    if (!periodo || !periodos.includes(periodo)) {
      setErro("Selecione um período válido.");
      return;
    }

    try {
      const atuais = lerPedidos();
      const pedido: Pedido = {
        id: crypto.randomUUID(),
        data,
        periodo,
        criadoEm: new Date().toISOString(),
        status: "Registrada localmente",
      };

      validateSupportRequest({
        id: pedido.id,
        kind: "psicologia",
        studentId: null,
        state: "local",
        createdAt: pedido.criadoEm,
        preferredDate: pedido.data,
        preferredPeriod: pedido.periodo,
        source: "psychology-demo",
      });
      const atualizados = [pedido, ...atuais];
      localStorage.setItem(KEY, JSON.stringify(atualizados));
      setPedidos(atualizados);
      setData("");
      setPeriodo("");
      setMensagem(
        "Pedido demonstrativo salvo neste navegador. " +
        "Não foi enviado à escola e não confirma agendamento."
      );
    } catch {
      setErro("Não foi possível armazenar o pedido demonstrativo.");
    }
  }

  const campo: React.CSSProperties = {
    width: "100%",
    padding: 12,
    border: "1px solid #cbd5e1",
    borderRadius: 8,
    background: "#fff",
    color: "#0f2041",
  };

  return (
    <section
      aria-labelledby="psychology-title"
      style={{
        padding: 24,
        borderRadius: 14,
        background: "#fff",
        border: "1px solid #dde4ee",
        marginBottom: 24,
      }}
    >
      <h2 id="psychology-title">Solicitar atendimento psicológico</h2>
      <p>
        Protótipo: escolha uma data e um período preferencial.
        Não informe dados clínicos ou informações pessoais sensíveis.
      </p>
      <p>
        Os pedidos ficam somente neste navegador. Não são enviados
        à equipe escolar e não representam agendamentos confirmados.
      </p>

      {!carregado && (
        <button type="button" onClick={carregar}>
          Carregar registros demonstrativos
        </button>
      )}

      <form
        onSubmit={registrar}
        style={{ display: "grid", gap: 14, marginTop: 18 }}
      >
        <label>
          Data preferencial
          <input
            type="date"
            min={hoje()}
            value={data}
            onChange={(event) => setData(event.target.value)}
            style={campo}
            required
          />
        </label>

        <label>
          Período preferencial
          <select
            value={periodo}
            onChange={(event) => {
              const value = event.target.value;
              setPeriodo(
                periodos.find((item) => item === value) ?? ""
              );
            }}
            style={campo}
            required
          >
            <option value="">Selecione</option>
            {periodos.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        {erro && <p role="alert">{erro}</p>}
        {mensagem && <p role="status">{mensagem}</p>}

        <button
          type="submit"
          disabled={!carregado}
          style={{
            padding: 12,
            background: "#0f2041",
            color: "#fff",
            border: 0,
            borderRadius: 8,
          }}
        >
          Registrar pedido demonstrativo
        </button>
      </form>

      {carregado && (
        <div style={{ marginTop: 24 }}>
          <h3>Histórico local demonstrativo</h3>
          {pedidos.length === 0 ? (
            <p>Nenhum pedido registrado neste navegador.</p>
          ) : (
            <ul>
              {pedidos.map((pedido) => (
                <li key={pedido.id}>
                  {pedido.data} — {pedido.periodo} — {pedido.status}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
