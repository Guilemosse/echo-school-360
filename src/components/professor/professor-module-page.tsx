import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { QuickMessageComposer } from "@/components/chat/quick-message-composer";
import { professorMenu } from "@/lib/navigation/professor";

type ModuleCard = {
  title: string;
  description: string;
  status?: string;
};

type Props = {
  title: string;
  subtitle: string;
  cards: ModuleCard[];
  quickMessagesWithGuardian?: boolean;
};

export function ProfessorModulePage({
  title,
  subtitle,
  cards,
  quickMessagesWithGuardian = false,
}: Props) {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title={title}
      subtitle={subtitle}
      menu={professorMenu}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2,minmax(0,1fr))",
          gap: 14,
        }}
      >
        {cards.map((card) => (
          <ContentCard
            key={card.title}
            title={card.title}
            description={card.description}
            status={card.status}
          >
            {quickMessagesWithGuardian && (
              <QuickMessageComposer
                viewer="professor"
                studentName={card.title.split("·")[0].trim()}
              />
            )}
          </ContentCard>
        ))}
      </div>
    </ProfileShell>
  );
}
