import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar | Echo School 360°",
  description:
    "Acesso à plataforma Echo School 360°",
};

type LoginPageProps = {
  searchParams: Promise<{
    reason?: string;
  }>;
};

export default async function LoginPage({
  searchParams,
}: LoginPageProps) {
  const params = await searchParams;

  const initialMessage =
    params.reason === "session-required"
      ? "Sua sessão não foi identificada. Entre novamente para acessar esta área."
      : undefined;

  return (
    <main className="login-page">
      <section className="login-brand-panel">
        <div className="login-brand-content">
          <div
            className="brand-mark"
            aria-hidden="true"
          >
            <span>ES</span>
          </div>

          <div>
            <p className="brand-eyebrow">
              GESTÃO EDUCACIONAL INTEGRADA
            </p>

            <h1>
              Echo School
              <strong>360°</strong>
            </h1>

            <p className="brand-description">
              Uma única visão para conectar
              escola, aprendizagem,
              infraestrutura, família e gestão.
            </p>
          </div>

          <div className="brand-pillars">
            <div className="brand-pillar">
              <span className="pillar-number">
                01
              </span>

              <div>
                <strong>
                  Dados conectados
                </strong>

                <p>
                  Informações acadêmicas e
                  operacionais em um único
                  ambiente.
                </p>
              </div>
            </div>

            <div className="brand-pillar">
              <span className="pillar-number">
                02
              </span>

              <div>
                <strong>
                  Decisão com contexto
                </strong>

                <p>
                  Indicadores para apoiar a
                  análise e o acompanhamento.
                </p>
              </div>
            </div>

            <div className="brand-pillar">
              <span className="pillar-number">
                03
              </span>

              <div>
                <strong>
                  Acesso por perfil
                </strong>

                <p>
                  Experiências específicas para
                  gestor, professor, aluno e
                  responsável.
                </p>
              </div>
            </div>
          </div>
        </div>

        <footer className="brand-footer">
          Echo School 360° · Educação conectada
        </footer>
      </section>

      <section className="login-access-panel">
        <div className="login-card">
          <div className="mobile-brand">
            <div
              className="brand-mark brand-mark-small"
              aria-hidden="true"
            >
              <span>ES</span>
            </div>

            <strong>
              Echo School 360°
            </strong>
          </div>

          <div className="login-heading">
            <span className="login-kicker">
              ACESSO SEGURO
            </span>

            <h2>Bem-vindo</h2>

            <p>
              Acesse sua conta para continuar.
            </p>
          </div>

          <LoginForm
            initialMessage={initialMessage}
          />

          <div className="login-support">
            <span>
              Problemas para acessar?
            </span>

            <button type="button">
              Fale com o suporte
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}
