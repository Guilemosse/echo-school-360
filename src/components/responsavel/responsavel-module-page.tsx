import { ProfileShell } from "@/components/profile/profile-shell";
import { ContentCard } from "@/components/profile/content-card";
import { responsavelMenu } from "@/lib/navigation/responsavel";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CHAT_GUARDIAN_STUDENT } from "@/lib/chat/chat-config";
import { getEstudantePrincipal, responsavelMockProfile } from "@/lib/responsavel/mock-data";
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
  chatCardTitle?: string;
  diaryView?: DiaryIndicatorView;
  diaryClassId?: string;
};

export function ResponsavelModulePage({
  title,
  subtitle,
  cards,
  chatCardTitle,
  diaryView,
  diaryClassId,
}: Props) {
  const estudante = getEstudantePrincipal(responsavelMockProfile.identifier);
  const scopedSubtitle = estudante
    ? `Perfil vinculado a ${estudante.name}. ${subtitle}`
    : "Nenhum estudante associado a este perfil demonstrativo.";

  return (
    <ProfileShell
      roleLabel="Responsável"
      userName={responsavelMockProfile.name}
      title={title}
      subtitle={scopedSubtitle}
      menu={responsavelMenu}
    >
      {!estudante ? (
        <ContentCard
          title="Nenhum estudante vinculado"
          description="Este perfil não possui estudantes vinculados nos dados demonstrativos."
          status="SEM VÍNCULO"
        />
      ) : diaryView ? (
        <DiaryIndicators
          // Indicadores do Diário são agregados por turma, não notas individuais.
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
            >
              {chatCardTitle === card.title && (
                <ChatLauncher
                  viewer="responsavel"
                  studentName={estudante.name}
                />
              )}
            </ContentCard>
          ))}
        </div>
      )}
    </ProfileShell>
  );
}
