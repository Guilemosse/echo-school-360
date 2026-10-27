import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { alunoMenu } from "@/lib/navigation/aluno";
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

export function AlunoModulePage({
  title,
  subtitle,
  cards,
  diaryView,
  diaryClassId,
}: Props) {
  return (
    <ProfileShell
      roleLabel="Aluno"
      userName="João Pedro Santos"
      title={title}
      subtitle={subtitle}
      menu={alunoMenu}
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
