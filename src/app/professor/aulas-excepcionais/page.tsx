import { ProfessorModulePage } from "@/components/professor/professor-module-page";

export default function Page() {
  return (
    <ProfessorModulePage
      title='Aulas Excepcionais'
      subtitle='Solicite reposições, aulas adicionais ou alterações excepcionais.'
      cards={[
        {
          title: 'SOL-021',
          description: 'Reposição · 8º Ano A · 03/10 · 14:00',
          status: 'EM ANÁLISE',
        },
        {
          title: 'SOL-018',
          description: 'Aula adicional · 9º Ano A · 30/09 · 15:30',
          status: 'DEFERIDA',
        },
        {
          title: 'SOL-014',
          description: 'Reposição · 7º Ano C · 28/09 · 08:00',
          status: 'DEFERIDA',
        },
        {
          title: 'Nova solicitação',
          description: 'Crie uma nova solicitação de aula excepcional',
          status: 'AÇÃO',
        }
      ]}
    />
  );
}
