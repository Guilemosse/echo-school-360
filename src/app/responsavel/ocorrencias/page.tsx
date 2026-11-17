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
        title="Ocorrências"
        subtitle="Consulte registros permitidos para acompanhamento familiar."
        cards={[
          {
            title: "Período atual",
            description: "Nenhuma ocorrência disciplinar aberta",
            status: "SEM PENDÊNCIAS",
          },
          {
            title: "Registro pedagógico",
            description: "Acompanhamento de atividade pendente",
            status: "ACOMPANHAMENTO",
          },
          {
            title: "Frequência",
            description: "Nenhuma ausência consecutiva crítica",
            status: "NORMAL",
          },
        ]}
      />
    </div>
  );
}
