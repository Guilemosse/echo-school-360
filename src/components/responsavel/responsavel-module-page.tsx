import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { QuickMessageComposer } from "@/components/chat/quick-message-composer";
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
  quickMessagesCardTitle?: string;
};

export function ResponsavelModulePage({
  title,
  subtitle,
  cards,
  quickMessagesCardTitle,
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
            {card.title === quickMessagesCardTitle && (
              <QuickMessageComposer viewer="responsavel" studentName="João Pedro Santos" />
            )}
          </ContentCard>
        ))}
      </div>
    </ProfileShell>
  );
}
