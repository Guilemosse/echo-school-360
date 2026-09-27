import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";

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
  return (
    <ProfileShell
      roleLabel="Responsável"
      userName="Ana Santos"
      title={title}
      subtitle={subtitle}
      menu={responsavelMenu}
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
