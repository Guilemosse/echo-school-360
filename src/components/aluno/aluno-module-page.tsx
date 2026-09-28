import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { alunoMenu } from "@/lib/navigation/aluno";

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

export function AlunoModulePage({
  title,
  subtitle,
  cards,
}: Props) {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title={title}
      subtitle={subtitle}
      menu={alunoMenu}
    >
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
    </ProfileShell>
  );
}
