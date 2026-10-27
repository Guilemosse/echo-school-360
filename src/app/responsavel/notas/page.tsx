import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Notas e Desempenho'
      subtitle='Consulte as médias agregadas da turma registradas no Diário; elas não representam notas individuais.'
      cards={[]}
      diaryView="assessments"
      diaryClassId="TUR-001"
    />
  );
}
