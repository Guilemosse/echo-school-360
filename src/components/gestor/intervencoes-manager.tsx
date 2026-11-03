"use client";

import { LoadingState } from "@/components/ui/loading-state";

import { useEffect, useMemo, useState } from "react";
import {
  atualizarStatusAlerta,
  carregarDadosIntervencoes,
  obterResponsavelAtual,
  registrarClassificacao,
  registrarIntervencao,
  salvarDadosIntervencoes,
} from "@/lib/intervencoes/storage";
import type {
  AlertaIntervencao,
  ClassificacaoIntervencao,
  DadosIntervencoes,
  StatusAlerta,
} from "@/lib/intervencoes/types";

const statusDisponiveis: StatusAlerta[] = [
  "Novo",
  "Reconhecido",
  "Em acompanhamento",
  "Concluído",
];

const classificacoes: ClassificacaoIntervencao[] = [
  "Frequência",
  "Desempenho acadêmico",
  "Socioemocional",
  "Outro",
];

function formatarData(valor: string) {
  const data = new Date(valor);

  if (Number.isNaN(data.getTime())) {
    return valor;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}

function classePrioridade(prioridade: AlertaIntervencao["prioridade"]) {
  switch (prioridade) {
    case "critica":
      return "intervencao-prioridade critica";
    case "alta":
      return "intervencao-prioridade alta";
    default:
      return "intervencao-prioridade atencao";
  }
}

export default function IntervencoesManager() {
  const [dados, setDados] = useState<DadosIntervencoes | null>(null);
  const [alertaSelecionadoId, setAlertaSelecionadoId] = useState("");
  const [filtroStatus, setFiltroStatus] = useState("Todos");
  const [filtroBusca, setFiltroBusca] = useState("");
  const [classificacao, setClassificacao] =
    useState<ClassificacaoIntervencao>("Frequência");
  const [acao, setAcao] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [proximoAcompanhamento, setProximoAcompanhamento] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    const carregar = () => {
      const dadosCarregados = carregarDadosIntervencoes();
      setDados(dadosCarregados);
      setAlertaSelecionadoId(dadosCarregados.alertas[0]?.id ?? "");
    };

    const id = window.setTimeout(carregar, 0);
    return () => window.clearTimeout(id);
  }, []);

  const alertasFiltrados = useMemo(() => {
    if (!dados) {
      return [];
    }

    const busca = filtroBusca.trim().toLocaleLowerCase("pt-BR");

    return dados.alertas.filter((alerta) => {
      const correspondeStatus =
        filtroStatus === "Todos" || alerta.status === filtroStatus;

      const texto = [
        alerta.id,
        alerta.estudante,
        alerta.turma,
        alerta.titulo,
        alerta.descricao,
      ]
        .join(" ")
        .toLocaleLowerCase("pt-BR");

      return correspondeStatus && (!busca || texto.includes(busca));
    });
  }, [dados, filtroStatus, filtroBusca]);

  const alertaSelecionado = dados?.alertas.find(
    (alerta) => alerta.id === alertaSelecionadoId,
  );

  const intervencoesDoAlerta = dados?.intervencoes.filter(
    (item) => item.alertaId === alertaSelecionadoId,
  ) ?? [];

  const historicoDoAlerta = dados?.historico
    .filter((item) => item.alertaId === alertaSelecionadoId)
    .slice()
    .sort(
      (a, b) =>
        new Date(b.registradoEm).getTime() -
        new Date(a.registradoEm).getTime(),
    ) ?? [];

  function aplicarAlteracao(novosDados: DadosIntervencoes, sucesso: string) {
    try {
      salvarDadosIntervencoes(novosDados);
      setDados(novosDados);
      setMensagem(sucesso);
    } catch {
      setMensagem(
        "Não foi possível salvar. Verifique se o armazenamento do navegador está disponível.",
      );
    }
  }

  function reconhecerAlerta() {
    if (!dados || !alertaSelecionado) {
      return;
    }

    const responsavel = obterResponsavelAtual();
    const novosDados = atualizarStatusAlerta(
      dados,
      alertaSelecionado.id,
      "Reconhecido",
      responsavel,
    );

    if (novosDados === dados) {
      setMensagem("Este alerta já está com esse status.");
      return;
    }

    aplicarAlteracao(novosDados, "Alerta reconhecido e histórico atualizado.");
  }

  function salvarClassificacao() {
    if (!dados || !alertaSelecionado) {
      return;
    }

    const novosDados = registrarClassificacao(
      dados,
      alertaSelecionado.id,
      classificacao,
      obterResponsavelAtual(),
    );

    if (novosDados === dados) {
      setMensagem("Essa classificação já está registrada.");
      return;
    }

    aplicarAlteracao(novosDados, "Classificação registrada no histórico.");
  }

  function salvarIntervencao(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!dados || !alertaSelecionado) {
      return;
    }

    if (!acao.trim()) {
      setMensagem("Descreva a ação realizada antes de salvar.");
      return;
    }

    const responsavel = obterResponsavelAtual();

    const novosDados = registrarIntervencao(dados, {
      alertaId: alertaSelecionado.id,
      acao: acao.trim(),
      observacoes: observacoes.trim(),
      responsavel,
      proximoAcompanhamento: proximoAcompanhamento || undefined,
    });

    if (novosDados === dados) {
      setMensagem("Não foi possível localizar o alerta selecionado.");
      return;
    }

    aplicarAlteracao(novosDados, "Intervenção registrada com sucesso.");
    setAcao("");
    setObservacoes("");
    setProximoAcompanhamento("");
  }

  if (!dados) {
    return (
      <section className="intervencoes-manager">
        <LoadingState message="Carregando alertas e registros..." compact />
      </section>
    );
  }

  const quantidadeNovos = dados.alertas.filter(
    (alerta) => alerta.status === "Novo",
  ).length;

  const quantidadeAcompanhamento = dados.alertas.filter(
    (alerta) => alerta.status === "Em acompanhamento",
  ).length;

  const quantidadeConcluidos = dados.alertas.filter(
    (alerta) => alerta.status === "Concluído",
  ).length;

  return (
    <section className="intervencoes-manager">
      <div className="intervencoes-resumo">
        <article className="intervencoes-indicador">
          <span>Alertas novos</span>
          <strong>{quantidadeNovos}</strong>
        </article>
        <article className="intervencoes-indicador">
          <span>Em acompanhamento</span>
          <strong>{quantidadeAcompanhamento}</strong>
        </article>
        <article className="intervencoes-indicador">
          <span>Concluídos</span>
          <strong>{quantidadeConcluidos}</strong>
        </article>
      </div>

      <div className="intervencoes-filtros">
        <label>
          Buscar alerta
          <input
            type="search"
            value={filtroBusca}
            onChange={(event) => setFiltroBusca(event.target.value)}
            placeholder="Estudante, turma ou descrição"
          />
        </label>

        <label>
          Filtrar por status
          <select
            value={filtroStatus}
            onChange={(event) => setFiltroStatus(event.target.value)}
          >
            <option value="Todos">Todos os status</option>
            {statusDisponiveis.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
      </div>

      {mensagem && (
        <div className="intervencoes-mensagem" role="status">
          <span>{mensagem}</span>
          <button type="button" onClick={() => setMensagem("")}>
            Fechar
          </button>
        </div>
      )}

      <div className="intervencoes-layout">
        <section className="intervencoes-lista" aria-label="Lista de alertas">
          <h2>Alertas identificados</h2>
          <p className="intervencoes-texto-ajuda">
            Os alertas abaixo são demonstrativos e foram gerados
            automaticamente a partir de indicadores fictícios.
          </p>

          {alertasFiltrados.length === 0 ? (
            <p>Nenhum alerta corresponde aos filtros selecionados.</p>
          ) : (
            alertasFiltrados.map((alerta) => (
              <button
                type="button"
                key={alerta.id}
                className={`intervencoes-alerta ${
                  alertaSelecionadoId === alerta.id ? "selecionado" : ""
                }`}
                onClick={() => {
                  setAlertaSelecionadoId(alerta.id);
                  setMensagem("");
                }}
              >
                <span className={classePrioridade(alerta.prioridade)}>
                  {alerta.prioridade === "critica"
                    ? "Crítica"
                    : alerta.prioridade === "alta"
                      ? "Alta"
                      : "Atenção"}
                </span>
                <strong>{alerta.titulo}</strong>
                <span>{alerta.estudante}</span>
                <span>
                  {alerta.turma} · {alerta.status}
                </span>
              </button>
            ))
          )}
        </section>

        <div className="intervencoes-detalhes">
          {!alertaSelecionado ? (
            <section className="intervencoes-painel">
              <h2>Detalhes do alerta</h2>
              <p>Selecione um alerta para consultar as evidências e agir.</p>
            </section>
          ) : (
            <>
              <section className="intervencoes-painel">
                <div className="intervencoes-cabecalho-alerta">
                  <div>
                    <span className="intervencoes-id">
                      {alertaSelecionado.id} · Origem automática
                    </span>
                    <h2>{alertaSelecionado.titulo}</h2>
                  </div>
                  <span
                    className={classePrioridade(alertaSelecionado.prioridade)}
                  >
                    {alertaSelecionado.prioridade === "critica"
                      ? "Crítica"
                      : alertaSelecionado.prioridade === "alta"
                        ? "Alta"
                        : "Atenção"}
                  </span>
                </div>

                <p>{alertaSelecionado.descricao}</p>

                <dl className="intervencoes-dados-alerta">
                  <div>
                    <dt>Estudante</dt>
                    <dd>{alertaSelecionado.estudante}</dd>
                  </div>
                  <div>
                    <dt>Turma</dt>
                    <dd>{alertaSelecionado.turma}</dd>
                  </div>
                  <div>
                    <dt>Status atual</dt>
                    <dd>{alertaSelecionado.status}</dd>
                  </div>
                </dl>

                <h3>Evidências que motivaram o alerta</h3>
                <ul className="intervencoes-evidencias">
                  {alertaSelecionado.evidencias.map((evidencia, indice) => (
                    <li key={`${alertaSelecionado.id}-evidencia-${indice}`}>
                      <span>{evidencia.descricao}</span>
                      <strong>{evidencia.valor}</strong>
                      <small>
                        Referência: {evidencia.dataReferencia}
                      </small>
                    </li>
                  ))}
                </ul>

                <p className="intervencoes-texto-ajuda">
                  A sinalização automática é um indicativo para análise, não
                  uma conclusão sobre o estudante.
                </p>

                <div className="intervencoes-acoes-alerta">
                  <label>
                    Atualizar status
                    <select
                      value={alertaSelecionado.status}
                      onChange={(event) => {
                        const novoStatus = event.target.value as StatusAlerta;
                        const novosDados = atualizarStatusAlerta(
                          dados,
                          alertaSelecionado.id,
                          novoStatus,
                          obterResponsavelAtual(),
                        );

                        if (novosDados === dados) {
                          setMensagem("O status não foi alterado.");
                          return;
                        }

                        aplicarAlteracao(
                          novosDados,
                          "Status atualizado e registrado no histórico.",
                        );
                      }}
                    >
                      {statusDisponiveis.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="intervencoes-botao-secundario"
                    onClick={reconhecerAlerta}
                    disabled={alertaSelecionado.status === "Reconhecido"}
                  >
                    Reconhecer alerta
                  </button>
                </div>

                <div className="intervencoes-classificacao">
                  <label>
                    Classificação humana
                    <select
                      value={classificacao}
                      onChange={(event) =>
                        setClassificacao(
                          event.target.value as ClassificacaoIntervencao,
                        )
                      }
                    >
                      {classificacoes.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>

                  <button
                    type="button"
                    className="intervencoes-botao-secundario"
                    onClick={salvarClassificacao}
                  >
                    Salvar classificação
                  </button>

                  {alertaSelecionado.classificacao && (
                    <p>
                      Classificação registrada:{" "}
                      <strong>{alertaSelecionado.classificacao}</strong>
                    </p>
                  )}
                </div>
              </section>

              <section className="intervencoes-painel">
                <h2>Registrar intervenção humana</h2>
                <p className="intervencoes-texto-ajuda">
                  Registre uma ação realizada pela equipe. O responsável e o
                  horário serão incluídos no histórico.
                </p>

                <form
                  className="intervencoes-formulario"
                  onSubmit={salvarIntervencao}
                >
                  <label>
                    Ação realizada *
                    <textarea
                      value={acao}
                      onChange={(event) => setAcao(event.target.value)}
                      placeholder="Descreva o contato, reunião ou ação realizada"
                      rows={3}
                      required
                    />
                  </label>

                  <label>
                    Observações
                    <textarea
                      value={observacoes}
                      onChange={(event) => setObservacoes(event.target.value)}
                      placeholder="Registre informações relevantes para o acompanhamento"
                      rows={3}
                    />
                  </label>

                  <label>
                    Próximo acompanhamento
                    <input
                      type="date"
                      value={proximoAcompanhamento}
                      onChange={(event) =>
                        setProximoAcompanhamento(event.target.value)
                      }
                    />
                  </label>

                  <button type="submit" className="intervencoes-botao-principal">
                    Registrar intervenção
                  </button>
                </form>
              </section>

              <section className="intervencoes-painel">
                <h2>Histórico de ações</h2>

                {intervencoesDoAlerta.length === 0 ? (
                  <p>Nenhuma intervenção foi registrada para este alerta.</p>
                ) : (
                  <ul className="intervencoes-registros">
                    {intervencoesDoAlerta
                      .slice()
                      .reverse()
                      .map((item) => (
                        <li key={item.id}>
                          <strong>{item.acao}</strong>
                          {item.observacoes && <p>{item.observacoes}</p>}
                          <span>Responsável: {item.responsavel}</span>
                          <span>
                            Registrada em: {formatarData(item.registradaEm)}
                          </span>
                          {item.proximoAcompanhamento && (
                            <span>
                              Próximo acompanhamento:{" "}
                              {item.proximoAcompanhamento}
                            </span>
                          )}
                        </li>
                      ))}
                  </ul>
                )}

                <h3>Histórico de alterações</h3>

                {historicoDoAlerta.length === 0 ? (
                  <p>Nenhuma alteração foi registrada até o momento.</p>
                ) : (
                  <ul className="intervencoes-registros">
                    {historicoDoAlerta.map((item) => (
                      <li key={item.id}>
                        <strong>{item.descricao}</strong>
                        <span>Responsável: {item.responsavel}</span>
                        <span>
                          Data: {formatarData(item.registradoEm)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </>
          )}
        </div>
      </div>

      <p className="intervencoes-aviso-demo">
        Ambiente demonstrativo: os registros ficam armazenados apenas neste
        navegador. Para uso real, será necessário persistir os dados em um
        serviço central com autenticação, autorização e auditoria no servidor.
      </p>
    </section>
  );
}
