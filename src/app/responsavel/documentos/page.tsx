"use client";

import { useRouter } from "next/navigation";
import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  const router = useRouter();

  return (
    <div className="p-4">
      <button
        onClick={() => router.back()}
        className="mb-4 px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm font-medium transition text-black dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
      >
        ← Voltar
      </button>

      <ResponsavelModulePage
        title="Documentos"
        subtitle="Acesse documentos acadêmicos disponibilizados ao responsável."
        cards={[
          {
            title: "Boletim",
            description: "Período atual",
            status: "DISPONÍVEL",
          },
          {
            title: "Declaração de Matrícula",
            description: "Documento atualizado",
            status: "DISPONÍVEL",
          },
          {
            title: "Comprovante de Frequência",
            description: "Período atual",
            status: "DISPONÍVEL",
          },
          {
            title: "Calendário Escolar",
            description: "Ano letivo atual",
            status: "DISPONÍVEL",
          }
        ]}
      />
    </div>
  );
}
