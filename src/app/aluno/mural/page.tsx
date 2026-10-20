import { AlunoModulePage } from "@/components/aluno/aluno-module-page";

export default function Page() {
  return (
    <AlunoModulePage
      title='Mural'
      subtitle='Acompanhe novidades e acontecimentos da escola.'
      cards={[
        {
          title: 'Feira de Ciências',
          description: 'Inscrições abertas até 05/10',
          status: 'EVENTO',
        },
        {
          title: 'Reunião de Representantes',
          description: 'Encontro marcado para 03/10',
          status: 'AVISO',
        },
        {
          title: 'Semana Cultural',
          description: 'Programação disponível para consulta',
          status: 'NOVIDADE',
        },
        {
          title: 'Olimpíada de Matemática',
          description: 'Resultado da primeira fase publicado',
          status: 'RESULTADO',
        }
      ]}
    />
  );
}
