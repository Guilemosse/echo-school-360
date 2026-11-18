import { StudentConditionsDashboard } from "@/components/academico/student-conditions-dashboard";
import { ChatLauncher } from "@/components/chat/chat-launcher";
import { CHAT_GUARDIAN_STUDENT } from "@/lib/chat/chat-config";
import { ProfileShell } from "@/components/profile/profile-shell";
import { professorMenu } from "@/lib/navigation/professor";

export default function Page() {
  return (
    <ProfileShell
      roleLabel="Professor"
      userName="Carlos Almeida"
      title="Alunos em Atenção"
      subtitle="Acompanhe condições de frequência e desempenho calculadas pelas chamadas e notas registradas."
      menu={professorMenu}
    >
      <StudentConditionsDashboard />
      <ChatLauncher viewer="professor" studentName={CHAT_GUARDIAN_STUDENT} floating />
    </ProfileShell>
  );
}
