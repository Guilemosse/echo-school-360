import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import type {
  DiaryIndicatorView,
} from "@/components/academico/diary-indicators";

type ModuleCard = {
  title: string;
  description: string;
  status?: string;
};

type Props = {
  title: string;
  subtitle: string;
  cards: ModuleCard[];
  diaryView?: DiaryIndicatorView;
  diaryClassId?: string;
};

export function ResponsavelModulePage({
  title,
  subtitle,
  cards,
  diaryView,
  diaryClassId,
}: Props) {
  return (
    <ProfileShell
      roleLabel="Responsável"
      userName="Ana Santos"
      title={title}
      subtitle={subtitle}
      menu={responsavelMenu}
    >
      {diaryView ? (
        <DiaryIndicators
          view={diaryView}
          classId={diaryClassId}
        />
      ) : (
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
      )}
    </ProfileShell>
  );
}
