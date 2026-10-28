import { EmergenciaInfraestruturaPage } from "@/components/emergencia/emergencia-infraestrutura-page";
import { responsavelMenu } from "@/lib/navigation/responsavel";

export default function Page() {
  return (
    <EmergenciaInfraestruturaPage
      roleLabel="Responsável"
      userName="Ana Santos"
      menu={responsavelMenu}
    />
  );
}
