import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Comunicados'
      subtitle='Consulte mensagens oficiais da escola.'
      cards={[
        {
          title: 'Secretaria',
          description: 'Atualização do calendário escolar',
          status: 'NOVO',
        },
        {
          title: 'Coordenação',
          description: 'Orientações para avaliações do período',
          status: 'LIDO',
        },
        {
          title: 'Direção',
          description: 'Comunicado sobre evento escolar',
          status: 'NOVO',
        },
        {
          title: 'Biblioteca',
          description: 'Novo horário de funcionamento',
          status: 'LIDO',
        }
      ]}
    />
  );
}
