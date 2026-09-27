"use client";

import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";
import { authenticate } from "@/lib/auth/login";

type FormState = {
  identifier: string;
  password: string;
  rememberMe: boolean;
};

const demoProfiles = [
  {
    label: "Gestor",
    identifier: "gestor",
    description: "Direção / Secretaria",
  },
  {
    label: "Professor",
    identifier: "professor",
    description: "Área docente",
  },
  {
    label: "Aluno",
    identifier: "aluno",
    description: "Área acadêmica",
  },
  {
    label: "Responsável",
    identifier: "responsavel",
    description: "Acompanhamento",
  },
];

type LoginFormProps = {
  initialMessage?: string;
};

export function LoginForm({
  initialMessage,
}: LoginFormProps) {
  const router = useRouter();

  const [form, setForm] =
    useState<FormState>({
      identifier: "",
      password: "",
      rememberMe: false,
    });

  const [showPassword, setShowPassword] =
    useState(false);

  const [isSubmitting, setIsSubmitting] =
    useState(false);

  const [error, setError] =
    useState<string | null>(
      initialMessage ?? null
    );

  useEffect(() => {
    const saved =
      localStorage.getItem("echo_identifier");

    if (!saved) {
      return;
    }

    const restoreSavedAccess = () => {
      setForm((current) => ({
        ...current,
        identifier: saved,
        rememberMe: true,
      }));
    };

    const timer = window.setTimeout(
      restoreSavedAccess,
      0
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, []);

  function selectDemo(identifier: string) {
    setError(null);

    setForm({
      identifier,
      password: "1234",
      rememberMe: false,
    });
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setError(null);

    if (!form.identifier.trim()) {
      setError(
        "Informe seu e-mail, usuário ou matrícula."
      );
      return;
    }

    if (!form.password) {
      setError("Informe sua senha.");
      return;
    }

    try {
      setIsSubmitting(true);

      const result = await authenticate({
        identifier: form.identifier,
        password: form.password,
        rememberMe: form.rememberMe,
      });

      router.replace(result.redirectTo);
      router.refresh();
    } catch {
      setError("Usuário ou senha inválidos.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <>
      <div
        style={{
          marginBottom: 24,
          padding: 14,
          border: "1px solid #dde4ee",
          borderRadius: 12,
          background: "#fff",
        }}
      >
        <div
          style={{
            marginBottom: 10,
            color: "#475467",
            fontSize: 12,
            fontWeight: 800,
          }}
        >
          Acessos de demonstração
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(2, minmax(0, 1fr))",
            gap: 8,
          }}
        >
          {demoProfiles.map((profile) => (
            <button
              key={profile.identifier}
              type="button"
              onClick={() =>
                selectDemo(profile.identifier)
              }
              style={{
                padding: "9px 8px",
                border: "1px solid #d6dfea",
                borderRadius: 8,
                background: "#f8fafc",
                color: "#0f2041",
                textAlign: "left",
              }}
            >
              <strong
                style={{
                  display: "block",
                  fontSize: 11,
                }}
              >
                {profile.label}
              </strong>

              <span
                style={{
                  color: "#8a97aa",
                  fontSize: 9,
                }}
              >
                {profile.description}
              </span>
            </button>
          ))}
        </div>

        <small
          style={{
            display: "block",
            marginTop: 9,
            color: "#98a2b3",
            fontSize: 10,
          }}
        >
          Senha demonstrativa: 1234
        </small>
      </div>

      <form
        className="login-form"
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="field-group">
          <label htmlFor="identifier">
            E-mail, usuário ou matrícula
          </label>

          <input
            id="identifier"
            name="identifier"
            type="text"
            autoComplete="username"
            placeholder="Digite seu acesso"
            value={form.identifier}
            aria-invalid={Boolean(error)}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                identifier:
                  event.target.value,
              }))
            }
          />
        </div>

        <div className="field-group">
          <div className="field-label-row">
            <label htmlFor="password">
              Senha
            </label>

            <button
              className="text-button"
              type="button"
              onClick={() =>
                setShowPassword(
                  (current) => !current
                )
              }
            >
              {showPassword
                ? "Ocultar"
                : "Mostrar"}
            </button>
          </div>

          <input
            id="password"
            name="password"
            type={
              showPassword
                ? "text"
                : "password"
            }
            autoComplete="current-password"
            placeholder="Digite sua senha"
            value={form.password}
            aria-invalid={Boolean(error)}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                password:
                  event.target.value,
              }))
            }
          />
        </div>

        <div className="login-options">
          <label className="remember-option">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  rememberMe:
                    event.target.checked,
                }))
              }
            />
            <span>Lembrar acesso</span>
          </label>

          <button
            className="forgot-password"
            type="button"
          >
            Esqueci minha senha
          </button>
        </div>

        {error && (
          <div
            className="login-error"
            role="alert"
          >
            <span
              className="login-error-icon"
              aria-hidden="true"
            >
              !
            </span>
            <span>{error}</span>
          </div>
        )}

        <button
          className="login-submit"
          type="submit"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? "Entrando..."
            : "Entrar"}
        </button>

        <p className="login-security-note">
          O acesso ao Echo School é restrito
          a usuários autorizados.
        </p>
      </form>
    </>
  );
}
