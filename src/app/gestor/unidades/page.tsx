import { ProfileShell } from "@/components/profile/profile-shell";
import { gestorMenu } from "@/lib/navigation/gestor";
import { UnidadesManager } from "@/components/unidades/unidades-manager";
export default function Page() { return <ProfileShell roleLabel="Gestor / Secretaria / Coordenação" userName="Mariana Oliveira" title="Unidades Escolares" subtitle="Gestão integrada das unidades da rede · dados demonstrativos" menu={gestorMenu}><UnidadesManager /></ProfileShell>; }
