import { EmergenciaInfraestruturaPage } from "@/components/emergencia/emergencia-infraestrutura-page";
import { alunoMenu } from "@/lib/navigation/aluno";

export default function Page() {
  return (
    <EmergenciaInfraestruturaPage
      roleLabel="Aluno"
      userName="João Pedro Santos"
      menu={alunoMenu}
    />
  );
}
