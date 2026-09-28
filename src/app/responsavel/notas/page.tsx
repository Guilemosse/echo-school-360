import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Notas e Desempenho'
      subtitle='Acompanhe notas e evolução acadêmica.'
      cards={[
        {
          title: 'Matemática',
          description: 'Média atual 8,2',
          status: 'BOM',
        },
        {
          title: 'Português',
          description: 'Média atual 7,5',
          status: 'NORMAL',
        },
        {
          title: 'Ciências',
          description: 'Média atual 7,1',
          status: 'NORMAL',
        },
        {
          title: 'História',
          description: 'Média atual 8,0',
          status: 'BOM',
        }
      ]}
    />
  );
}
