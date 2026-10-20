import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CHAT_GUARDIAN_STUDENT } from "@/lib/chat/chat-config";

type ModuleCard = {
  title: string;
  description: string;
  status?: string;
};

type Props = {
  title: string;
  subtitle: string;
  cards: ModuleCard[];
  chatCardTitle?: string;
};

export function ResponsavelModulePage({
  title,
  subtitle,
  cards,
  chatCardTitle,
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
          >
            {card.title === chatCardTitle && (
              <ChatLauncher
                viewer="responsavel"
                studentName={CHAT_GUARDIAN_STUDENT}
              />
            )}
          </ContentCard>
        ))}
      </div>
    </ProfileShell>
  );
}
