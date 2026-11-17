"use client";

import { useRouter } from "next/navigation";

type Props = {
  destino?: string;
  rotulo?: string;
};

export default function BotaoRegressao({ destino, rotulo = "Voltar" }: Props) {
  const router = useRouter();

  function voltar() {
    if (destino) {
      router.push(destino);
    } else {
      router.back();
    }
  }

  return (
    <button
      type="button"
      onClick={voltar}
      aria-label={rotulo}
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
      {"< " + rotulo}
    </button>
  );
}
