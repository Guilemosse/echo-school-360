"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type AccessStateProps = {
  code: string;
  title: string;
  description: string;
  primaryLabel?: string;
  primaryHref?: string;
  allowBack?: boolean;
};

export function AccessState({
  code,
  title,
  description,
  primaryLabel = "Ir para o login",
  primaryHref = "/login",
  allowBack = true,
}: AccessStateProps) {
  const router = useRouter();

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: 24,
        display: "grid",
        placeItems: "center",
        background:
          "linear-gradient(145deg,#f7f9fc 0%,#eef3f9 100%)",
      }}
    >
      <section
        style={{
          width: "min(480px, 100%)",
          padding: "44px 38px",
          border: "1px solid #dde5ef",
          borderRadius: 20,
          background: "#ffffff",
          boxShadow:
            "0 24px 60px rgba(15,32,65,.08)",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: 64,
            height: 64,
            margin: "0 auto 22px",
            display: "grid",
            placeItems: "center",
            borderRadius: 18,
            background: "#eef3fa",
            color: "#0f2041",
            fontSize: 15,
            fontWeight: 900,
          }}
        >
          {code}
        </div>

        <span
          style={{
            color: "#5272a4",
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: ".16em",
          }}
        >
          ECHO SCHOOL 360°
        </span>

        <h1
          style={{
            margin: "10px 0 12px",
            color: "#10254a",
            fontSize: 28,
            letterSpacing: "-.03em",
          }}
        >
          {title}
        </h1>

        <p
          style={{
            margin:
              "0 auto 28px",
            maxWidth: 390,
            color: "#718096",
            fontSize: 13,
            lineHeight: 1.65,
          }}
        >
          {description}
        </p>

        <div
          style={{
            display: "grid",
            gap: 10,
          }}
        >
          <Link
            href={primaryHref}
            style={{
              minHeight: 46,
              padding: "0 18px",
              display: "grid",
              placeItems: "center",
              borderRadius: 10,
              background: "#0f2041",
              color: "#ffffff",
              textDecoration: "none",
              fontSize: 12,
              fontWeight: 800,
            }}
          >
            {primaryLabel}
          </Link>

          {allowBack && (
            <button
              type="button"
              onClick={() =>
                router.back()
              }
              style={{
                minHeight: 44,
                border:
                  "1px solid #dde4ee",
                borderRadius: 10,
                background: "#ffffff",
                color: "#45556f",
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              Voltar
            </button>
          )}
        </div>

        <p
          style={{
            margin: "24px 0 0",
            color: "#a0aabc",
            fontSize: 10,
          }}
        >
          O acesso às áreas do sistema depende
          do perfil associado ao usuário.
        </p>
      </section>
    </main>
  );
}
