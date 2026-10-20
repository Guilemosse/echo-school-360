import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { professorMenu } from "@/lib/navigation/professor";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { studentFromCardTitle } from "@/lib/chat/chat-config";

type ModuleCard = {
  title: string;
  description: string;
  status?: string;
};

type Props = {
  title: string;
  subtitle: string;
  cards: ModuleCard[];
  chatWithGuardian?: boolean;
};

export function ProfessorModulePage({
  title,
  subtitle,
  cards,
  chatWithGuardian = false,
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
          >
            {chatWithGuardian && (
              <ChatLauncher
                viewer="professor"
                studentName={studentFromCardTitle(card.title)}
              />
            )}
            </ContentCard>
        ))}
      </div>
    </ProfileShell>
  );
}
