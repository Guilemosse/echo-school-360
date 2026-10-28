
import { alertasIntervencaoMock } from "./mock";
import type {
  AlertaIntervencao,
  DadosIntervencoes,
  RegistroHistoricoIntervencao,
  RegistroIntervencao,
  StatusAlerta,
} from "./types";

const STORAGE_KEY = "echo_school_intervencoes_v1";

function criarDadosIniciais(): DadosIntervencoes {
  return {
    alertas: alertasIntervencaoMock.map((alerta) => ({ ...alerta })),
    intervencoes: [],
    historico: [],
  };
}

export function carregarDadosIntervencoes(): DadosIntervencoes {
  if (typeof window === "undefined") {
    return criarDadosIniciais();
  }

  try {
    const armazenado = window.localStorage.getItem(STORAGE_KEY);

    if (!armazenado) {
      return criarDadosIniciais();
    }

    const dados: unknown = JSON.parse(armazenado);

    if (
      !dados ||
      typeof dados !== "object" ||
      !("alertas" in dados) ||
      !("intervencoes" in dados) ||
      !("historico" in dados) ||
      !Array.isArray(dados.alertas) ||
      !Array.isArray(dados.intervencoes) ||
      !Array.isArray(dados.historico)
    ) {
      return criarDadosIniciais();
    }

    return dados as DadosIntervencoes;
  } catch {
    return criarDadosIniciais();
  }
}

export function salvarDadosIntervencoes(dados: DadosIntervencoes): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

export function obterResponsavelAtual(): string {
  if (typeof document === "undefined") {
    return "Equipe escolar";
  }

  try {
    const cookie = document.cookie
      .split("; ")
      .find((item) => item.startsWith("echo_name="));

    const nomeCodificado = cookie?.split("=").slice(1).join("=");

    if (!nomeCodificado) {
      return "Equipe escolar";
    }

    return decodeURIComponent(nomeCodificado) || "Equipe escolar";
  } catch {
    return "Equipe escolar";
  }
}

export function atualizarStatusAlerta(
  dados: DadosIntervencoes,
  alertaId: string,
  novoStatus: StatusAlerta,
  responsavel: string,
): DadosIntervencoes {
  const alerta = dados.alertas.find((item) => item.id === alertaId);

  if (!alerta || alerta.status === novoStatus) {
    return dados;
  }

  const atualizado: AlertaIntervencao = {
    ...alerta,
    status: novoStatus,
  };

  const historico: RegistroHistoricoIntervencao = {
    id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    alertaId,
    tipo: "status",
    descricao: `Status alterado de "${alerta.status}" para "${novoStatus}".`,
    responsavel,
    registradoEm: new Date().toISOString(),
  };

  return {
    ...dados,
    alertas: dados.alertas.map((item) =>
      item.id === alertaId ? atualizado : item,
    ),
    historico: [...dados.historico, historico],
  };
}

export function registrarIntervencao(
  dados: DadosIntervencoes,
  entrada: Omit<RegistroIntervencao, "id" | "registradaEm">,
): DadosIntervencoes {
  const alerta = dados.alertas.find((item) => item.id === entrada.alertaId);

  if (!alerta) {
    return dados;
  }

  const intervencao: RegistroIntervencao = {
    ...entrada,
    id: `INT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    registradaEm: new Date().toISOString(),
  };

  const historico: RegistroHistoricoIntervencao = {
    id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    alertaId: entrada.alertaId,
    tipo: "intervencao",
    descricao: `Intervenção registrada: ${entrada.acao}`,
    responsavel: entrada.responsavel,
    registradoEm: new Date().toISOString(),
  };

  const alertaAtualizado: AlertaIntervencao = {
    ...alerta,
    status:
      alerta.status === "Novo" || alerta.status === "Reconhecido"
        ? "Em acompanhamento"
        : alerta.status,
  };

  const historicoAtualizado =
    alerta.status === "Novo" || alerta.status === "Reconhecido"
      ? [
          ...dados.historico,
          {
            id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            alertaId: entrada.alertaId,
            tipo: "status" as const,
            descricao: `Status alterado de "${alerta.status}" para "Em acompanhamento".`,
            responsavel: entrada.responsavel,
            registradoEm: new Date().toISOString(),
          },
          historico,
        ]
      : [...dados.historico, historico];

  return {
    ...dados,
    alertas: dados.alertas.map((item) =>
      item.id === entrada.alertaId ? alertaAtualizado : item,
    ),
    intervencoes: [...dados.intervencoes, intervencao],
    historico: historicoAtualizado,
  };
}

export function registrarClassificacao(
  dados: DadosIntervencoes,
  alertaId: string,
  classificacao: NonNullable<AlertaIntervencao["classificacao"]>,
  responsavel: string,
): DadosIntervencoes {
  const alerta = dados.alertas.find((item) => item.id === alertaId);

  if (!alerta || alerta.classificacao === classificacao) {
    return dados;
  }

  const historico: RegistroHistoricoIntervencao = {
    id: `HIST-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    alertaId,
    tipo: "classificacao",
    descricao: `Classificação definida como "${classificacao}".`,
    responsavel,
    registradoEm: new Date().toISOString(),
  };

  return {
    ...dados,
    alertas: dados.alertas.map((item) =>
      item.id === alertaId ? { ...item, classificacao } : item,
    ),
    historico: [...dados.historico, historico],
  };
}
