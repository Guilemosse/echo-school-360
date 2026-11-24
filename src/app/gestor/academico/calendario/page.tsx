import { AcademicBackLink } from "@/components/academico/academic-back-link";
import {
  AcademicCalendar,
} from "@/components/gestor/academic-calendar";

import {
  AcademicRemanejamentoSimulator,
} from "@/components/gestor/academic-remanejamento-simulator";

import {
  ProfileShell,
} from "@/components/profile/profile-shell";

import {
  gestorMenu,
} from "@/lib/navigation/gestor";

export default function AcademicCalendarPage() {
  return (
    <ProfileShell
      roleLabel="Gestor / Secretaria / Coordenação"
      userName="Mariana Oliveira"
      title="Calendário Acadêmico"
      subtitle="Visão administrativa das aulas, turmas, disciplinas e horários."
      menu={gestorMenu}
    >
      <AcademicBackLink />
      <AcademicRemanejamentoSimulator />
      <AcademicCalendar />
    </ProfileShell>
  );
}
