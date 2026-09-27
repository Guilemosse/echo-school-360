import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Documentos'
      subtitle='Acesse documentos acadêmicos disponibilizados para você.'
      cards={[
        {
          title: 'Declaração de Matrícula',
          description: 'Documento disponível para consulta',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Boletim',
          description: 'Período atual',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Histórico Escolar',
          description: 'Versão acadêmica para consulta',
          status: 'DISPONÍVEL',
        },
        {
          title: 'Comprovante de Frequência',
          description: 'Período atual',
          status: 'DISPONÍVEL',
        }
      ]}
    />
  );
}
