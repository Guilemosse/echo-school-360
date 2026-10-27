import { ResponsavelModulePage } from "@/components/responsavel/responsavel-module-page";

export default function Page() {
  return (
    <ResponsavelModulePage
      title='Frequência'
      subtitle='Consulte os dados agregados de frequência da turma registrados no Diário; eles não representam dados individuais.'
      cards={[]}
      diaryView="frequency"
      diaryClassId="TUR-001"
    />
  );
}
