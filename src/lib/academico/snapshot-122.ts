/**
 * Task #122 — snapshot de leitura sobre os registros reais já existentes.
 * Não modifica chaves de armazenamento, contratos, eventos ou persistência.
 * Somente chamar no client; no SSR os loaders existentes retornam fallback.
 */
import { demoStudents, loadAssessments, loadAttendanceSessions } from "./records";
import { carregarConteudosMinistrados } from "./conteudo-ministrado";
import { projetarModeloAcademico122 } from "./modelagem-122";

export function carregarSnapshotAcademico122() {
  return projetarModeloAcademico122({
    alunos: demoStudents,
    frequencias: loadAttendanceSessions(),
    conteudos: carregarConteudosMinistrados(),
    avaliacoes: loadAssessments(),
  });
}
