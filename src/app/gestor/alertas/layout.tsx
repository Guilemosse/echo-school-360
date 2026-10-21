import type { ReactNode } from "react";
import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";

export default function GestorAlertasLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Central de Alertas"
      subtitle="Monitoramento, evidências e acompanhamento de alertas."
      menu={gestorMenu}
      metrics={[
        {
          label: "Central",
          value: "Alertas",
          description: "Monitoramento da rede",
        },
      ]}
    >
      {children}
    </ProfileShell>
  );
}
