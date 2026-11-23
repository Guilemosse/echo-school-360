"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { FeatureSearch } from "@/components/profile/feature-search";
import { usePathname, useRouter } from "next/navigation";
import { useSharedState } from "@/hooks/use-shared-state";
import {
  DIARY_STORAGE_KEY,
  getDiaryClassSummaries,
  loadDiaryRecords,
} from "@/lib/academico/diary";
import type { DiaryRecord } from "@/lib/academico/diary";
import { turmasMock } from "@/lib/turmas/mock-data";
import {
  loadTurmas,
  TURMAS_STORAGE_KEY,
} from "@/lib/turmas/storage";

// Tasks #420–#425: somente estas páginas exibem o retorno.
const BACK_ROUTES: Record<string, string> = {
  "/professor/planejamento": "/professor",
  "/professor/ocorrencias": "/professor",
  "/aluno/apoio": "/aluno",
  "/aluno/horarios": "/aluno",
  "/aluno/comunicados": "/aluno",
  "/aluno/documentos": "/aluno",
  "/responsavel/atividades": "/responsavel",
  "/responsavel/calendario": "/responsavel",
  "/responsavel/comunicados": "/responsavel",
  "/responsavel/ocorrencias": "/responsavel",
  "/responsavel/feedback": "/responsavel",
  "/responsavel/documentos": "/responsavel",
};

const EMPTY_DIARY_RECORDS: DiaryRecord[] = [];

type MenuItem = {
  label: string;
  icon: string;
  href?: string;
};

type Metric = {
  label: string;
  value: string;
  description: string;
};

type Props = {
  roleLabel: string;
  userName: string;
  title: string;
  subtitle: string;
  menu: MenuItem[];
  metrics?: Metric[];
  academicSummaryClassId?: string;
  children?: React.ReactNode;
};

export function ProfileShell({
  roleLabel,
  userName,
  title,
  subtitle,
  menu,
  metrics = [],
  academicSummaryClassId,
  children,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
    menuButtonRef.current?.focus();
  }

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const sidebar = sidebarRef.current;
    const focusableSelector =
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const firstLink = sidebar?.querySelector<HTMLAnchorElement>(
      'nav a[href]'
    );

    function focusFirstLink() {
      if (
        sidebar &&
        firstLink &&
        getComputedStyle(sidebar).visibility === "visible"
      ) {
        firstLink.focus();
      }
    }

    focusFirstLink();

    function handleTransitionEnd(event: TransitionEvent) {
      if (event.target === sidebar) {
        focusFirstLink();
      }
    }

    sidebar?.addEventListener("transitionend", handleTransitionEnd);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMobileMenu();
        return;
      }

      if (event.key !== "Tab" || !sidebar) return;

      const focusable = Array.from(
        sidebar.querySelectorAll<HTMLElement>(focusableSelector)
      ).filter((element) => element.getClientRects().length > 0);

      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      sidebar?.removeEventListener("transitionend", handleTransitionEnd);
    };
  }, [mobileMenuOpen]);
  const diaryState =
    useSharedState(
      DIARY_STORAGE_KEY,
      loadDiaryRecords,
      EMPTY_DIARY_RECORDS
    );
  const turmasState =
    useSharedState(
      TURMAS_STORAGE_KEY,
      loadTurmas,
      turmasMock
    );
  const { value: diaryRecords } = diaryState;
  const { value: turmas } = turmasState;
  const academicSummary =
    academicSummaryClassId
      ? getDiaryClassSummaries(
          diaryRecords,
          turmas
        ).find(
          (summary) =>
            summary.turma.id ===
            academicSummaryClassId
        )
      : undefined;

  const currentMetrics = metrics.map((metric) => {
    if (!academicSummaryClassId) {
      return metric;
    }

    const label = metric.label.toLocaleLowerCase("pt-BR");
    const isFrequency = label === "frequência";
    const isAverage = label.includes("média");
    const isAbsence =
      label.includes("falta") || label.includes("ausência");

    if (!isFrequency && !isAverage && !isAbsence) {
      return metric;
    }

    if (diaryState.error || turmasState.error) {
      return {
        ...metric,
        value: "Indisponível",
        description:
          "Não foi possível carregar os dados acadêmicos do Diário.",
      };
    }

    const turmaName =
      academicSummary?.turma.nome ??
      turmas.find(
        (turma) => turma.id === academicSummaryClassId
      )?.nome ??
      academicSummaryClassId;

    if (isFrequency) {
      return {
        ...metric,
        value:
          academicSummary?.attendancePercent === null ||
          academicSummary?.attendancePercent === undefined
            ? "—"
            : `${academicSummary.attendancePercent}%`,
        description: academicSummary?.attendanceRecords
          ? `Dado agregado da turma ${turmaName}; ` +
            `${academicSummary.attendanceRecords} chamada(s)`
          : `Sem chamadas registradas no Diário para a turma ${turmaName}.`,
      };
    }

    if (isAverage) {
      return {
        ...metric,
        value:
          academicSummary?.performanceAverage === null ||
          academicSummary?.performanceAverage === undefined
            ? "—"
            : academicSummary.performanceAverage
                .toFixed(1)
                .replace(".", ","),
        description: academicSummary?.assessments.length
          ? `Média agregada da turma ${turmaName}; ` +
            `${academicSummary.assessments.length} avaliação(ões)`
          : `Sem avaliações registradas no Diário para a turma ${turmaName}.`,
      };
    }

    if (isAbsence) {
      return {
        ...metric,
        value: academicSummary?.attendanceRecords
          ? String(academicSummary.totalAbsent)
          : "—",
        description: academicSummary?.attendanceRecords
          ? `Ausências agregadas da turma ${turmaName}; ` +
            `${academicSummary.attendanceRecords} chamada(s)`
          : `Sem chamadas registradas no Diário para a turma ${turmaName}.`,
      };
    }

    return metric;
  });

  const backFallback = BACK_ROUTES[pathname];

  function navigateBack() {
    if (!backFallback) return;
    // Só volta pelo histórico se a origem conhecida for interna e do mesmo perfil.
    // Caso contrário, navega ao painel do próprio perfil.
    let safeHistory = false;
    try {
      const previous = document.referrer ? new URL(document.referrer) : null;
      safeHistory = Boolean(
        previous &&
        previous.origin === window.location.origin &&
        (previous.pathname === backFallback ||
          previous.pathname.startsWith(`${backFallback}/`)) &&
        previous.pathname !== pathname &&
        window.history.length > 1
      );
    } catch {
      safeHistory = false;
    }
    if (safeHistory) router.back();
    else router.push(backFallback);
  }

  function logout() {
    document.cookie =
      "echo_role=; Path=/; Max-Age=0";

    document.cookie =
      "echo_name=; Path=/; Max-Age=0";

    router.replace("/login");
    router.refresh();
  }

  return (
    <main
      className="profile-shell-layout"
      style={{
        minHeight: "100vh",
        display: "grid",
        background: "#f4f7fb",
      }}
    >
      {mobileMenuOpen && (
        <button
          type="button"
          className="profile-shell-backdrop"
          aria-label="Fechar menu de navegação"
          onClick={closeMobileMenu}
        />
      )}
      <aside
        ref={sidebarRef}
        id="echo-profile-navigation"
        className={`profile-shell-sidebar${mobileMenuOpen ? " profile-shell-sidebar-open" : ""}`}
        style={{
          minHeight: "100vh",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          background: "#0f2041",
          color: "#fff",
        }}
      >
        <div
          style={{
            padding: "0 10px 24px",
            borderBottom:
              "1px solid rgba(255,255,255,.12)",
          }}
        >
          <strong
            style={{
              display: "block",
              fontSize: 18,
            }}
          >
            Echo School 360°
          </strong>

          <span
            style={{
              display: "block",
              marginTop: 4,
              color: "#98afd0",
              fontSize: 11,
            }}
          >
            {roleLabel}
          </span>
        </div>

        <nav
          style={{
            flex: 1,
            paddingTop: 22,
            display: "grid",
            alignContent: "start",
            gap: 6,
          }}
        >
          {menu.map((item) => {
            const active = Boolean(
              item.href &&
                (
                  pathname === item.href ||
                  (
                    item.href !== "/gestor" &&
                    item.href !== "/professor" &&
                    item.href !== "/aluno" &&
                    item.href !== "/responsavel" &&
                    pathname.startsWith(
                      `${item.href}/`
                    )
                  )
                )
            );

            const itemStyle = {
              minHeight: 44,
              padding: "0 12px",
              display: "grid",
              gridTemplateColumns: "28px 1fr",
              alignItems: "center",
              border: 0,
              borderRadius: 8,
              background: active
                ? "rgba(103,232,214,.14)"
                : "transparent",
              boxShadow: active
                ? "inset 3px 0 0 #67e8d6"
                : "none",
              color: active
                ? "#fff"
                : "#c3cee0",
              textDecoration: "none",
              textAlign: "left" as const,
              fontSize: 12,
              fontWeight: 600,
              cursor: item.href
                ? "pointer"
                : "default",
            };

            if (item.href) {
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  style={itemStyle}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            }

            return (
              <div
                key={item.label}
                style={itemStyle}
                aria-disabled="true"
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </div>
            );
          })}
        </nav>

        <div
          style={{
            paddingTop: 16,
            borderTop:
              "1px solid rgba(255,255,255,.12)",
          }}
        >
          <strong
            style={{
              display: "block",
              fontSize: 11,
            }}
          >
            {userName}
          </strong>

          <span
            style={{
              display: "block",
              marginTop: 3,
              color: "#8fa4c4",
              fontSize: 9,
            }}
          >
            {roleLabel}
          </span>

          <button
            type="button"
            onClick={logout}
            style={{
              marginTop: 12,
              border: 0,
              background: "transparent",
              color: "#67e8d6",
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            Sair
          </button>
        </div>
      </aside>

<section className="profile-shell-main">
          <div className="profile-shell-mobile-header">
            <strong>Echo School 360°</strong>
            <button
              type="button"
              className="profile-shell-menu-toggle"
              ref={menuButtonRef}
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              aria-controls="echo-profile-navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              <span aria-hidden="true">{mobileMenuOpen ? "✕" : "☰"}</span>
              <span>Menu</span>
            </button>
          </div>
          <FeatureSearch menu={menu} pathname={pathname} />

          {backFallback && (
            <button
              type="button"
              onClick={navigateBack}
              aria-label="Voltar"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 18,
                padding: "9px 14px",
                border: "1px solid #cbd5e1",
                borderRadius: 8,
                background: "#fff",
                color: "#0f2041",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              <span aria-hidden="true">←</span> Voltar
            </button>
          )}



        <header
          style={{
            marginBottom: 28,
          }}
        >
          <span
            style={{
              color: "#5272a4",
              fontSize: 10,
              fontWeight: 800,
              letterSpacing: ".15em",
            }}
          >
            {roleLabel.toUpperCase()}
          </span>

          <h1
            style={{
              margin: "8px 0 7px",
              color: "#0f2041",
              fontSize: 32,
            }}
          >
            {title}
          </h1>

          <p
            style={{
              margin: 0,
              color: "#667085",
              fontSize: 13,
            }}
          >
            {subtitle}
          </p>
        </header>

        {currentMetrics.length > 0 && (
          <section
            className="profile-shell-metrics"
            style={{
              marginBottom: 28,
            }}
          >
            {currentMetrics.map((metric) => (
              <article
                key={metric.label}
                style={{
                  padding: 18,
                  border: "1px solid #e0e6ee",
                  borderRadius: 12,
                  background: "#fff",
                }}
              >
                <span
                  style={{
                    color: "#78869c",
                    fontSize: 10,
                  }}
                >
                  {metric.label}
                </span>

                <strong
                  style={{
                    margin: "8px 0 4px",
                    display: "block",
                    color: "#172e55",
                    fontSize: 26,
                  }}
                >
                  {metric.value}
                </strong>

                <p
                  style={{
                    margin: 0,
                    color: "#98a2b3",
                    fontSize: 10,
                  }}
                >
                  {metric.description}
                </p>
              </article>
            ))}
          </section>
        )}

        {children}
      </section>
    </main>
  );
}
