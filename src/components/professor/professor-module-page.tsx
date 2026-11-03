import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { professorMenu } from "@/lib/navigation/professor";
import { DiaryIndicators } from "@/components/academico/diary-indicators";
import type {
  DiaryIndicatorView,
} from "@/components/academico/diary-indicators";
import { PROFESSOR_MOCK_ID } from "@/lib/professor/schedule";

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

export function ProfessorModulePage({
  title,
  subtitle,
  cards,
  diaryView,
  diaryClassId,
}: Props) {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title={title}
      subtitle={subtitle}
      menu={professorMenu}
    >
      {diaryView ? (
        <DiaryIndicators
          view={diaryView}
          classId={diaryClassId}
          professorId={PROFESSOR_MOCK_ID}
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
