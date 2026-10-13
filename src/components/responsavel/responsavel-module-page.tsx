import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import {
  getEstudantePrincipal,
  responsavelMockProfile,
} from "@/lib/responsavel/mock-data";

type ModuleCard = {
  title: string;
  description: string;
  status?: string;
};

type Props = {
  title: string;
  subtitle: string;
  cards: ModuleCard[];
};

export function ResponsavelModulePage({
  title,
  subtitle,
  cards,
}: Props) {
  const estudante =
    getEstudantePrincipal(
      responsavelMockProfile.identifier
    );

  const scopedSubtitle = estudante
    ? `Acompanhando ${estudante.name}. ${subtitle}`
    : "Nenhum estudante está associado a este perfil mockado.";

  return (
    <ProfileShell
      roleLabel="Responsável"
      userName={responsavelMockProfile.name}
      title={title}
      subtitle={scopedSubtitle}
      menu={responsavelMenu}
    >
      {estudante ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns:
              "repeat(2,minmax(0,1fr))",
            gap: 14,
          }}
        >
          {cards.map((card) => (
            <ContentCard
              key={card.title}
              title={card.title}
              description={card.description}
              status={card.status}
            />
          ))}
        </div>
      ) : (
        <ContentCard
          title="Nenhum estudante vinculado"
          description="Este perfil de responsável não possui estudantes associados nos dados demonstrativos."
          status="SEM VÍNCULO"
        />
      )}
    </ProfileShell>
  );
}
