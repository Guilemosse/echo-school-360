"use client";

import { useRouter } from "next/navigation";

type Props = {
  destino?: string;
};

export default function BotaoRegressaoProfessor({ destino = "/professor" }: Props) {
  const router = useRouter();

  function voltar() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push(destino);
    }
  }

  return (
    <button
      type="button"
      onClick={voltar}
      aria-label="Voltar à funcionalidade anterior"
      style={{
        alignSelf: "flex-start",
        padding: "10px 14px",
        marginBottom: 16,
        borderRadius: 8,
        border: "1px solid #2b404a",
        background: "transparent",
        color: "#5fc3d6",
        fontWeight: 600,
        cursor: "pointer",
      }}
    >
      {"< Voltar"}
    </button>
  );
}
