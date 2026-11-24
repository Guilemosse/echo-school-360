import Link from "next/link";

export function AcademicBackLink() {
  return (
    <div style={{ marginBottom: 18 }}>
      <Link
        href="/gestor/academico"
        className="turmas-button secondary"
        style={{
          display: "inline-grid",
          placeItems: "center",
          textDecoration: "none",
        }}
      >
        ← Gestão Acadêmica
      </Link>
    </div>
  );
}
