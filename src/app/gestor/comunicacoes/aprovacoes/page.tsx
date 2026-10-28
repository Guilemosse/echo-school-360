"use client";

import { useEffect, useState } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { gestorMenu } from "@/lib/navigation/gestor";


type ApprovalStatus =
  | "PENDENTE"
  | "APROVADA"
  | "REJEITADA"
  | "PUBLICADA NO PORTAL";

type ApprovalMessage = {
  id: string;
  event: string;
  recipient: string;
  subject: string;
  content: string;
  status: ApprovalStatus;
  createdAt: string;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  publishedAt?: string;
};

const STORAGE_KEY = "echo-school-message-approvals-v1";
const APPROVER_NAME = "Mariana Oliveira";

const sampleMessages: ApprovalMessage[] = [
  {
    id: "msg-demo-001",
    event: "Frequência abaixo do esperado",
    recipient: "Responsável — Ana Santos (perfil de demonstração)",
    subject: "Acompanhamento de frequência escolar",
    content:
      "Olá! Identificamos que a frequência escolar do(a) estudante está abaixo do esperado. Gostaríamos de conversar para compreender se há algo em que a escola possa ajudar. Por favor, entre em contato com a equipe escolar.",
    status: "PENDENTE",
    createdAt: "20/10/2026 09:30",
  },
  {
    id: "msg-demo-002",
    event: "Atividades escolares pendentes",
    recipient: "Responsável — Carlos Lima (perfil de demonstração)",
    subject: "Acompanhamento de atividades escolares",
    content:
      "Olá! Consta em nosso acompanhamento que há atividades escolares pendentes. Pedimos que converse com o(a) estudante e, se necessário, entre em contato com a escola para que possamos orientar os próximos passos.",
    status: "PENDENTE",
    createdAt: "20/10/2026 10:15",
  },
];

const statusColors: Record<ApprovalStatus, { background: string; color: string }> = {
  PENDENTE: { background: "#fff3d6", color: "#8a5a00" },
  APROVADA: { background: "#e8f1ff", color: "#175cd3" },
  REJEITADA: { background: "#fdecec", color: "#b42318" },
  "PUBLICADA NO PORTAL": { background: "#e5f6eb", color: "#16794b" },
};

function readMessages(): ApprovalMessage[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return sampleMessages;

    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return sampleMessages;
    // Mensagens que tinham sido apenas simuladas na versão anterior voltam
    // para APROVADA, pois ainda não foram publicadas no portal do Responsável.
    return (parsed as ApprovalMessage[]).map((message) => {
      const legacy = message as ApprovalMessage & { simulatedAt?: string };
      if ((message.status as string) === "SIMULAÇÃO CONCLUÍDA") {
        return { ...legacy, status: "APROVADA" as ApprovalStatus, simulatedAt: undefined };
      }
      return message;
    });
  } catch {
    return sampleMessages;
  }
}

export default function MessageApprovalsPage() {
  const [messages, setMessages] = useState<ApprovalMessage[]>(sampleMessages);
  const [selectedId, setSelectedId] = useState(sampleMessages[0].id);
  const [editedContent, setEditedContent] = useState(sampleMessages[0].content);
  const [rejectionReason, setRejectionReason] = useState("");
  const [notice, setNotice] = useState("");
  const [ready, setReady] = useState(false);
  const [confirmation, setConfirmation] = useState<{
  action: "approve" | "reject" | "publish";
  } | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const storedMessages = readMessages();
      setMessages(storedMessages);
      const firstPending = storedMessages.find(
        (message) => message.status === "PENDENTE"
      );
      const firstMessage = firstPending ?? storedMessages[0];

      if (firstMessage) {
        setSelectedId(firstMessage.id);
        setEditedContent(firstMessage.content);
      }

      setReady(true);
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const selectedMessage = messages.find((message) => message.id === selectedId);
  const pendingCount = messages.filter((message) => message.status === "PENDENTE").length;

  function persist(nextMessages: ApprovalMessage[]) {
    setMessages(nextMessages);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextMessages));
    } catch {
      setNotice("Não foi possível salvar no navegador. Verifique o armazenamento local.");
    }
  }

  function updateSelectedMessage(changes: Partial<ApprovalMessage>) {
    if (!selectedMessage) return;
    const nextMessages = messages.map((message) =>
      message.id === selectedMessage.id ? { ...message, ...changes } : message,
    );
    persist(nextMessages);
  }

  function saveReview() {
    if (!selectedMessage || selectedMessage.status !== "PENDENTE") return;
    if (!editedContent.trim()) {
      setNotice("O conteúdo da mensagem não pode ficar vazio.");
      return;
    }
    updateSelectedMessage({ content: editedContent.trim() });
    setNotice("Revisão salva. A mensagem continua aguardando aprovação.");
  }

  function approveMessage() {
    if (!selectedMessage || selectedMessage.status !== "PENDENTE") return;
    if (!editedContent.trim()) {
      setNotice("Escreva o conteúdo da mensagem antes de aprovar.");
      return;
    }
    const now = new Date().toLocaleString("pt-BR");
    updateSelectedMessage({
      content: editedContent.trim(),
      status: "APROVADA",
      approvedBy: APPROVER_NAME,
      approvedAt: now,
      rejectionReason: undefined,
    });
    setNotice("Mensagem aprovada. Nenhuma comunicação externa foi enviada.");
  }

  function rejectMessage() {
    if (!selectedMessage || selectedMessage.status !== "PENDENTE") return;
    if (!rejectionReason.trim()) {
      setNotice("Informe o motivo da rejeição para registrar a decisão.");
      return;
    }
    updateSelectedMessage({
      content: editedContent.trim() || selectedMessage.content,
      status: "REJEITADA",
      rejectionReason: rejectionReason.trim(),
    });
    setRejectionReason("");
    setNotice("Mensagem rejeitada. A simulação de envio foi bloqueada.");
  }

  function publishMessage() {
    if (!selectedMessage || selectedMessage.status !== "APROVADA") return;
    updateSelectedMessage({
      status: "PUBLICADA NO PORTAL",
      publishedAt: new Date().toLocaleString("pt-BR"),
    });
    // Notifica a página do Responsável quando ela está aberta no mesmo app.
    window.dispatchEvent(new Event("echo-school-messages-updated"));
    setNotice("Comunicado publicado no portal do Responsável. Nenhuma comunicação externa foi enviada.");
  }

  function executeConfirmedAction() {
  if (!confirmation) return;

  const action = confirmation.action;
  setConfirmation(null);

  if (action === "approve") {
    approveMessage();
  } else if (action === "reject") {
    rejectMessage();
  } else if (action === "publish") {
    publishMessage();
  }
  }

  function selectMessage(message: ApprovalMessage) {
    setSelectedId(message.id);
    setEditedContent(message.content);
    setRejectionReason("");
    setNotice("");
  }

  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName={APPROVER_NAME}
      title="Aprovação de Mensagens"
      subtitle="Revise, aprove e publique comunicados na página dos responsáveis dentro da plataforma."
      menu={gestorMenu}
    >
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 14, marginBottom: 20 }}>
        <MetricCard label="Aguardando aprovação" value={String(pendingCount)} detail="Mensagens pendentes" />
        <MetricCard label="Aprovadas" value={String(messages.filter((message) => message.status === "APROVADA").length)} detail="Aguardando publicação" />
        <MetricCard label="Concluídas" value={String(messages.filter((message) => message.status === "PUBLICADA NO PORTAL").length)} detail="Comunicados publicados" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(240px, 0.8fr) minmax(0, 1.6fr)", gap: 18, alignItems: "start" }}>
        <section style={panelStyle}>
          <h2 style={sectionTitleStyle}>Fila de aprovação</h2>
          <p style={mutedStyle}>Selecione uma mensagem para revisar.</p>
          {!ready ? (
            <p style={mutedStyle}>Carregando mensagens...</p>
          ) : messages.length === 0 ? (
            <p style={mutedStyle}>Nenhuma mensagem cadastrada.</p>
          ) : (
            <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
              {messages.map((message) => {
                const active = message.id === selectedId;
                return (
                  <button
                    key={message.id}
                    type="button"
                    onClick={() => selectMessage(message)}
                    style={{
                      width: "100%",
                      padding: 13,
                      border: active ? "1px solid #5272a4" : "1px solid #e0e6ee",
                      borderRadius: 10,
                      background: active ? "#f1f5fb" : "#fff",
                      color: "#172e55",
                      textAlign: "left",
                    }}
                  >
                    <strong style={{ display: "block", fontSize: 12, marginBottom: 7 }}>{message.event}</strong>
                    <span style={{ display: "block", fontSize: 11, color: "#667085", marginBottom: 9 }}>{message.recipient}</span>
                    <StatusBadge status={message.status} />
                  </button>
                );
              })}
            </div>
          )}
          <p style={{ margin: "18px 0 0", color: "#667085", fontSize: 10, lineHeight: 1.5 }}>
            Protótipo demonstrativo: as mensagens e os destinatários são dados de teste.
          </p>
        </section>

        <section style={panelStyle}>
          {!selectedMessage ? (
            <p style={mutedStyle}>Selecione uma mensagem na fila para visualizar os detalhes.</p>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <span style={eyebrowStyle}>REVISÃO HUMANA</span>
                  <h2 style={{ ...sectionTitleStyle, marginTop: 7 }}>{selectedMessage.subject}</h2>
                </div>
                <StatusBadge status={selectedMessage.status} />
              </div>

              <div style={{ display: "grid", gap: 12, marginTop: 18, marginBottom: 18 }}>
                <InfoRow label="Evento de atenção" value={selectedMessage.event} />
                <InfoRow label="Destinatário mockado" value={selectedMessage.recipient} />
                <InfoRow label="Criada em" value={selectedMessage.createdAt} />
              </div>

              <label style={{ display: "grid", gap: 8, color: "#344054", fontSize: 12, fontWeight: 700 }}>
                Conteúdo da mensagem
                <textarea
                  value={editedContent}
                  onChange={(event) => setEditedContent(event.target.value)}
                  disabled={selectedMessage.status !== "PENDENTE"}
                  rows={6}
                  style={{ width: "100%", resize: "vertical", padding: 12, border: "1px solid #d9e1eb", borderRadius: 9, color: "#20334f", background: selectedMessage.status === "PENDENTE" ? "#fff" : "#f8fafc", fontSize: 13, lineHeight: 1.6 }}
                />
              </label>

              {selectedMessage.status === "PENDENTE" ? (
                <>
                  <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 14 }}>
                    <ActionButton onClick={saveReview} variant="secondary">Salvar revisão</ActionButton>
                    <ActionButton
                      onClick={() => {
                        if (!editedContent.trim()) {
                          setNotice("Escreva o conteúdo da mensagem antes de aprovar.");
                          return;
                        }

                        setConfirmation({ action: "approve" });
                      }}
                      variant="primary"
                    >
                      Aprovar mensagem
                    </ActionButton>
                  </div>
                  <div style={{ marginTop: 20, paddingTop: 18, borderTop: "1px solid #e8edf3" }}>
                    <label style={{ display: "grid", gap: 8, color: "#344054", fontSize: 12, fontWeight: 700 }}>
                      Motivo da rejeição
                      <textarea
                        value={rejectionReason}
                        onChange={(event) => setRejectionReason(event.target.value)}
                        rows={2}
                        placeholder="Informe por que a mensagem não deve ser enviada..."
                        style={{ width: "100%", resize: "vertical", padding: 11, border: "1px solid #d9e1eb", borderRadius: 9, color: "#20334f", fontSize: 12 }}
                      />
                    </label>
                    <div style={{ marginTop: 10 }}>
                      <ActionButton
                          onClick={() => {
                            if (!rejectionReason.trim()) {
                              setNotice("Informe o motivo da rejeição para registrar a decisão.");
                              return;
                            }

                            setConfirmation({ action: "reject" });
                          }}
                          variant="danger"
                        >
                          Rejeitar mensagem
                      </ActionButton>
                    </div>
                  </div>
                </>
              ) : null}

              {selectedMessage.status === "APROVADA" ? (
                <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: "#f1f6ff", border: "1px solid #d6e5ff" }}>
                  <strong style={{ display: "block", color: "#174ea6", fontSize: 12 }}>Aprovação registrada</strong>
                  <p style={{ margin: "7px 0", color: "#475467", fontSize: 11 }}>Aprovada por {selectedMessage.approvedBy ?? APPROVER_NAME} em {selectedMessage.approvedAt ?? "data não disponível"}.</p>
                  <p style={{ margin: "7px 0 12px", color: "#475467", fontSize: 11 }}>A próxima etapa publica o comunicado na página do Responsável dentro do Echo School 360.</p>
                  <ActionButton
                    onClick={() => setConfirmation({ action: "publish" })}
                    variant="primary"
                  >
                    Publicar nos comunicados do Responsável
                  </ActionButton>
                </div>
              ) : null}

              {selectedMessage.status === "REJEITADA" ? (
                <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: "#fff5f5", border: "1px solid #f4cccc" }}>
                  <strong style={{ color: "#b42318", fontSize: 12 }}>Mensagem rejeitada</strong>
                  <p style={{ margin: "7px 0 0", color: "#7a271a", fontSize: 12 }}>Motivo: {selectedMessage.rejectionReason}</p>
                </div>
              ) : null}

              {selectedMessage.status === "PUBLICADA NO PORTAL" ? (
                <div style={{ marginTop: 18, padding: 14, borderRadius: 10, background: "#effaf3", border: "1px solid #c8ead2" }}>
                  <strong style={{ color: "#16794b", fontSize: 12 }}>Comunicado publicado no portal</strong>
                  <p style={{ margin: "7px 0 0", color: "#344054", fontSize: 12 }}>Publicado em {selectedMessage.publishedAt ?? "data não disponível"}. O comunicado está disponível na página do Responsável destinatário.</p>
                </div>
              ) : null}
            </>
          )}

          {notice ? (
            <p role="status" aria-live="polite" style={{ margin: "16px 0 0", padding: 12, borderRadius: 9, background: "#f4f7fb", color: "#344054", fontSize: 12, lineHeight: 1.5 }}>{notice}</p>
          ) : null}
        </section>
      </div>

      <p style={{ marginTop: 18, color: "#667085", fontSize: 11, lineHeight: 1.6 }}>
        Limite do protótipo: a publicação é compartilhada pelo armazenamento local deste navegador. Para que Coordenação e Responsável vejam os mesmos dados em dispositivos diferentes, será necessário um banco de dados compartilhado. Não há integração com e-mail ou WhatsApp.
      </p>
            <ConfirmDialog
        open={confirmation !== null}
        title={
          confirmation?.action === "approve"
            ? "Confirmar aprovação?"
            : confirmation?.action === "reject"
              ? "Confirmar rejeição?"
              : "Confirmar publicação?"
        }
        message={
          confirmation?.action === "approve"
            ? "A mensagem será marcada como aprovada. Isso não envia uma comunicação externa."
            : confirmation?.action === "reject"
              ? "A mensagem será marcada como rejeitada e a publicação será bloqueada."
              : "O comunicado ficará disponível no portal do Responsável destinatário."
        }
        confirmLabel={
          confirmation?.action === "approve"
            ? "Aprovar"
            : confirmation?.action === "reject"
              ? "Rejeitar"
              : "Publicar"
        }
        variant={confirmation?.action === "reject" ? "danger" : "primary"}
        onCancel={() => setConfirmation(null)}
        onConfirm={executeConfirmedAction}
      />
    </ProfileShell>
  );
}

function MetricCard({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article style={{ padding: 17, border: "1px solid #e0e6ee", borderRadius: 12, background: "#fff" }}>
      <span style={{ color: "#78869c", fontSize: 10 }}>{label}</span>
      <strong style={{ display: "block", margin: "8px 0 4px", color: "#172e55", fontSize: 25 }}>{value}</strong>
      <span style={{ color: "#98a2b3", fontSize: 10 }}>{detail}</span>
    </article>
  );
}

function StatusBadge({ status }: { status: ApprovalStatus }) {
  const colors = statusColors[status];
  return (
    <span style={{ display: "inline-block", padding: "5px 8px", borderRadius: 20, background: colors.background, color: colors.color, fontSize: 9, fontWeight: 800, letterSpacing: ".02em" }}>
      {status}
    </span>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "140px minmax(0, 1fr)", gap: 10, fontSize: 11 }}>
      <span style={{ color: "#667085" }}>{label}</span>
      <strong style={{ color: "#344054", fontWeight: 600 }}>{value}</strong>
    </div>
  );
}

function ActionButton({ children, onClick, variant }: { children: React.ReactNode; onClick: () => void; variant: "primary" | "secondary" | "danger" }) {
  const variants = {
    primary: { background: "#0f2041", color: "#fff", border: "1px solid #0f2041" },
    secondary: { background: "#fff", color: "#344054", border: "1px solid #d0d5dd" },
    danger: { background: "#fff", color: "#b42318", border: "1px solid #f0b8b8" },
  };
  return (
    <button type="button" onClick={onClick} style={{ minHeight: 39, padding: "0 14px", borderRadius: 8, fontSize: 11, fontWeight: 800, ...variants[variant] }}>
      {children}
    </button>
  );
}

const panelStyle: React.CSSProperties = {
  padding: 20,
  border: "1px solid #e0e6ee",
  borderRadius: 14,
  background: "#fff",
  minWidth: 0,
};

const sectionTitleStyle: React.CSSProperties = {
  margin: 0,
  color: "#10254a",
  fontSize: 18,
};

const mutedStyle: React.CSSProperties = {
  margin: "7px 0 0",
  color: "#7a8799",
  fontSize: 12,
  lineHeight: 1.5,
};

const eyebrowStyle: React.CSSProperties = {
  color: "#5272a4",
  fontSize: 9,
  fontWeight: 800,
  letterSpacing: ".15em",
};
