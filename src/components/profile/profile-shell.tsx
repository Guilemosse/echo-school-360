"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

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
  children?: React.ReactNode;
};

export function ProfileShell({
  roleLabel,
  userName,
  title,
  subtitle,
  menu,
  metrics = [],
  children,
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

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
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "270px minmax(0, 1fr)",
        background: "#f4f7fb",
      }}
    >
      <aside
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

      <section
        style={{
          padding: "38px 42px",
        }}
      >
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

        {metrics.length > 0 && (
          <section
            style={{
              marginBottom: 28,
              display: "grid",
              gridTemplateColumns:
                "repeat(4,minmax(0,1fr))",
              gap: 14,
            }}
          >
            {metrics.map((metric) => (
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
