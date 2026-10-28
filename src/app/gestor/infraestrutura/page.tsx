
"use client";

import { useEffect, useState } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { gestorMenu } from "@/lib/navigation/gestor";
import { normalizeInfrastructureCase } from "@/lib/infraestrutura/modelagem-135";

type Status =
  | "Aberta"
  | "Em análise"
  | "Em andamento"
  | "Resolvida";

type Ocorrencia = {
  id: number;
  titulo: string;
  unidade: string;
  categoria: string;
  data: string;
  responsavel: string;
  status: Status;
};

const ocorrenciasIniciais: Ocorrencia[] = [
  {
    id: 1,
    titulo: "Ar-condicionado sem funcionar",
    unidade: "Escola Municipal Modelo",
    categoria: "Climatização",
    data: "10/10/2026",
    responsavel: "Mariana Oliveira",
    status: "Em análise",
  },
  {
    id: 2,
    titulo: "Lâmpadas queimadas nas salas",
    unidade: "Escola Municipal Esperança",
    categoria: "Elétrica",
    data: "09/10/2026",
    responsavel: "Equipe de manutenção",
    status: "Em andamento",
  },
  {
    id: 3,
    titulo: "Rampa de acesso danificada",
    unidade: "Escola Municipal Central",
    categoria: "Acessibilidade",
    data: "08/10/2026",
    responsavel: "Mariana Oliveira",
    status: "Aberta",
  },
  {
    id: 4,
    titulo: "Reparo de vazamento no banheiro",
    unidade: "Escola Municipal Modelo",
    categoria: "Hidráulica",
    data: "06/10/2026",
    responsavel: "Equipe de manutenção",
    status: "Resolvida",
  },
];

const statusDisponiveis: Status[] = [
  "Aberta",
  "Em análise",
  "Em andamento",
  "Resolvida",
];

const coresStatus: Record<Status, string> = {
  Aberta: "#B45309",
  "Em análise": "#1D4ED8",
  "Em andamento": "#7C3AED",
  Resolvida: "#047857",
};

export default function Page() {
  const [ocorrencias, setOcorrencias] =
    useState<Ocorrencia[]>(ocorrenciasIniciais);
  const [filtro, setFiltro] = useState("Todas");
  const [carregado, setCarregado] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const dadosSalvos = localStorage.getItem(
          "echo_school_ocorrencias_infraestrutura"
        );

        if (dadosSalvos) {
          const dados = JSON.parse(dadosSalvos);

          if (Array.isArray(dados)) {
            setOcorrencias(dados);
          }
        }
      } catch {
        console.error("Não foi possível carregar as ocorrências.");
      } finally {
        setCarregado(true);
      }
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!carregado) return;

    localStorage.setItem(
      "echo_school_ocorrencias_infraestrutura",
      JSON.stringify(ocorrencias)
    );
  }, [ocorrencias, carregado]);

  function atualizarStatus(id: number, novoStatus: Status) {
    setOcorrencias((anteriores) =>
      anteriores.map((ocorrencia) =>
        ocorrencia.id === id
          ? { ...ocorrencia, status: novoStatus }
          : ocorrencia
      )
    );
  }

  // Projeção de leitura. Uma origem inválida não é migrada nem descartada.
  const ocorrenciasNormalizadas = ocorrencias.flatMap((ocorrencia) => {
    try {
      return [normalizeInfrastructureCase("gestor", {
        id: ocorrencia.id,
        categoria: ocorrencia.categoria,
        titulo: ocorrencia.titulo,
        status: ocorrencia.status,
        data: ocorrencia.data,
      })];
    } catch {
      return [];
    }
  });
  const casosNaoNormalizados = ocorrencias.length - ocorrenciasNormalizadas.length;

  const ocorrenciasFiltradas = ocorrencias.filter(
    (ocorrencia) =>
      filtro === "Todas" || ocorrencia.status === filtro
  );

  const totalAbertas = ocorrencias.filter(
    (ocorrencia) => ocorrencia.status === "Aberta"
  ).length;

  const totalEmAndamento = ocorrencias.filter(
    (ocorrencia) =>
      ocorrencia.status === "Em andamento" ||
      ocorrencia.status === "Em análise"
  ).length;

  const totalResolvidas = ocorrencias.filter(
    (ocorrencia) => ocorrencia.status === "Resolvida"
  ).length;

  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Infraestrutura Escolar"
      subtitle="Monitoramento preventivo das condições físicas da rede."
      menu={gestorMenu}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 14,
          marginBottom: 24,
        }}
      >
        <ContentCard
          title="Ocorrências abertas"
          description={`${totalAbertas} aguardando atendimento`}
          status="ATENÇÃO"
        />

        <ContentCard
          title="Em atendimento"
          description={`${totalEmAndamento} em análise ou execução`}
          status="ACOMPANHAMENTO"
        />

        <ContentCard
          title="Resolvidas"
          description={`${totalResolvidas} concluídas`}
          status="CONCLUÍDO"
        />
      </div>

      <section
        style={{
          border: "1px solid #D3D3D3",
          borderRadius: 12,
          padding: 20,
          backgroundColor: "#FFFFFF",
          color: "#333333",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <div>
            <h2 style={{ margin: 0, fontSize: 20 }}>
              Acompanhamento de ocorrências
            </h2>
            <p style={{ marginBottom: 0, color: "#666666" }}>
              Consulte os registros e atualize o andamento.
            </p>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
            }}
          >
            Filtrar:
            <select
              value={filtro}
              onChange={(evento) => setFiltro(evento.target.value)}
              style={{
                padding: "10px",
                borderRadius: 8,
                border: "1px solid #D3D3D3",
                backgroundColor: "#FFFFFF",
                color: "#333333",
              }}
            >
              <option value="Todas">Todas</option>
              {statusDisponiveis.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p style={{ fontSize: 12, color: "#64748B" }}>
          {ocorrenciasNormalizadas.length} ocorrência(s) com status normalizado para acompanhamento.
          {casosNaoNormalizados > 0 && ` ${casosNaoNormalizados} registro(s) com dados não reconhecidos; nenhuma migração foi executada.`}
        </p>
        {ocorrenciasFiltradas.length === 0 ? (
          <p>Nenhuma ocorrência encontrada para esse status.</p>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            {ocorrenciasFiltradas.map((ocorrencia) => (
              <article
                key={ocorrencia.id}
                style={{
                  border: "1px solid #E5E7EB",
                  borderRadius: 10,
                  padding: 16,
                  display: "grid",
                  gridTemplateColumns: "minmax(0, 1fr) auto",
                  gap: 16,
                  alignItems: "center",
                }}
              >
                <div>
                  <h3 style={{ margin: "0 0 8px", fontSize: 17 }}>
                    {ocorrencia.titulo}
                  </h3>

                  <p style={{ margin: "4px 0", color: "#555555" }}>
                    <strong>Unidade:</strong> {ocorrencia.unidade}
                  </p>

                  <p style={{ margin: "4px 0", color: "#555555" }}>
                    <strong>Categoria:</strong> {ocorrencia.categoria}
                  </p>

                  <p style={{ margin: "4px 0", color: "#555555" }}>
                    <strong>Data:</strong> {ocorrencia.data}
                  </p>

                  <p style={{ margin: "4px 0", color: "#555555" }}>
                    <strong>Responsável:</strong> {ocorrencia.responsavel}
                  </p>

                  <span
                    style={{
                      display: "inline-block",
                      marginTop: 8,
                      padding: "5px 10px",
                      borderRadius: 20,
                      backgroundColor: "#F3F4F6",
                      color: coresStatus[ocorrencia.status],
                      fontSize: 13,
                      fontWeight: 700,
                    }}
                  >
                    {ocorrencia.status}
                  </span>
                </div>

                <label
                  style={{
                    display: "grid",
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 600,
                  }}
                >
                  Atualizar status
                  <select
                    value={ocorrencia.status}
                    onChange={(evento) =>
                      atualizarStatus(
                        ocorrencia.id,
                        evento.target.value as Status
                      )
                    }
                    style={{
                      padding: 10,
                      border: "1px solid #D3D3D3",
                      borderRadius: 8,
                      backgroundColor: "#FFFFFF",
                      color: "#333333",
                      maxWidth: "100%",
                    }}
                  >
                    {statusDisponiveis.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </label>
              </article>
            ))}
          </div>
        )}

        <p
          style={{
            fontSize: 12,
            color: "#777777",
            marginTop: 20,
            marginBottom: 0,
          }}
        >
          Demonstração com dados fictícios. As atualizações ficam salvas
          somente neste navegador.
        </p>
      </section>
    </ProfileShell>
  );
}
