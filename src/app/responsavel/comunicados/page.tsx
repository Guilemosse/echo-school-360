"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

const STORAGE_KEY = "echo-school-message-approvals-v1";
const RESPONSAVEL_NAME = "Ana Santos";

type PublishedMessage = {
  id: string;
  recipient: string;
  subject: string;
  content: string;
  status: string;
  publishedAt?: string;
};

const initialCards = [
  {
    title: "Secretaria",
    description: "Atualização do calendário escolar",
    status: "NOVO",
  },
  {
    title: "Coordenação",
    description: "Orientações para o período de avaliações",
    status: "NOVO",
  },
  {
    title: "Direção",
    description: "Convite para reunião de responsáveis",
    status: "IMPORTANTE",
  },
  {
    title: "Biblioteca",
    description: "Novo horário de funcionamento",
    status: "LIDO",
  },
];

export default function Page() {
  const router = useRouter();
  const [publishedCards, setPublishedCards] = useState<
    { title: string; description: string; status: string }[]
  >([]);

  useEffect(() => {
    function loadPublishedMessages() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
          setPublishedCards([]);
          return;
        }

        const messages: PublishedMessage[] = JSON.parse(saved);
        if (!Array.isArray(messages)) {
          setPublishedCards([]);
          return;
        }

        const cards = messages
          .filter(
            (message) =>
              message.status === "PUBLICADA NO PORTAL" &&
              message.recipient.includes(RESPONSAVEL_NAME),
          )
          .map((message) => ({
            title: message.subject || "Comunicado da Coordenação",
            description: message.content,
            status: "NOVO",
          }));

        setPublishedCards(cards);
      } catch {
        setPublishedCards([]);
      }
    }

    loadPublishedMessages();
    window.addEventListener("storage", loadPublishedMessages);
    window.addEventListener("echo-school-messages-updated", loadPublishedMessages);
    window.addEventListener("focus", loadPublishedMessages);

    return () => {
      window.removeEventListener("storage", loadPublishedMessages);
      window.removeEventListener("echo-school-messages-updated", loadPublishedMessages);
      window.removeEventListener("focus", loadPublishedMessages);
    };
  }, []);

  return (
    <div className="p-4">
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition text-black dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
      >
        ← Voltar
      </button>

      <ResponsavelModulePage
        title="Comunicados"
        subtitle="Consulte informações oficiais enviadas pela escola."
        cards={[...publishedCards, ...initialCards]}
      />
    </div>
  );
}

