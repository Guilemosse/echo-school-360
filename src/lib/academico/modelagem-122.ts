/**
 * Task #122: projeções e validação cruzada de dados acadêmicos demonstrativos.
 * Aditivo: não altera storage, interfaces legadas, nem atribui ids/datas ausentes.
 * Não é serviço/backend e não deve ser tratado como persistência multiusuário.
 */
import type { DemoStudent, AssessmentRecord, AttendanceSession, AttendanceStatus } from "./records";
import type { ConteudoMinistrado } from "./conteudo-ministrado";
// Funções puras locais evitam acoplar a projeção ao localStorage e ao navegador.
function validarDataAula(data: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(data);
  if (!m) return false;
  const ano = Number(m[1]), mes = Number(m[2]), dia = Number(m[3]);
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() + 1 === mes && d.getUTCDate() === dia;
}
function isAttendanceStatus(v: unknown): v is AttendanceStatus {
  return v === "Presente" || v === "Ausente" || v === "Justificado" || v === "Atraso";
}
function validateGrade(n: number, max: number): string | null {
  return Number.isFinite(n) && n >= 0 && n <= max ? null : "Nota inválida";
}
function validateAssessment(title: string, max: number): string | null {
  return typeof title === "string" && title.trim().length > 0 && Number.isFinite(max) && max > 0 ? null : "Avaliação inválida";
}

export type AcademicIssue = { code: string; recordId: string; message: string };
export type AttendanceFact122 = {
  sessionId: string; turmaId: string; alunoId: string; data: string;
  status: AttendanceStatus; aulaId: string | null; disciplinaId: string | null;
};
export type ContentFact122 = {
  conteudoId: string; turmaId: string; professorId: string; data: string;
  descricao: string; aulaId: string | null; disciplinaId: string | null;
};
export type GradeFact122 = {
  avaliacaoId: string; turmaId: string; alunoId: string;
  disciplinaNome: string; disciplinaId: string | null; data: string | null;
  nota: number; notaMaxima: number;
};
export type ExtendedSession122 = AttendanceSession & { aulaId?: string; disciplinaId?: string };
export type ExtendedContent122 = ConteudoMinistrado & { disciplinaId?: string };
export type ExtendedAssessment122 = AssessmentRecord & { data?: string; disciplinaId?: string };
export type AcademicSnapshot122 = {
  frequencias: AttendanceFact122[];
  conteudos: ContentFact122[];
  notas: GradeFact122[];
  problemas: AcademicIssue[];
  lacunas: AcademicIssue[];
};

function optionalId(value: string | undefined): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}
function requiredId(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
function issue(code: string, recordId: string, message: string): AcademicIssue {
  return { code, recordId, message };
}

/** Retorna problemas de integridade separados das lacunas de modelagem legada. */
export function projetarModeloAcademico122(input: {
  alunos: readonly DemoStudent[];
  frequencias: readonly ExtendedSession122[];
  conteudos: readonly ExtendedContent122[];
  avaliacoes: readonly ExtendedAssessment122[];
}): AcademicSnapshot122 {
  const result: AcademicSnapshot122 = { frequencias: [], conteudos: [], notas: [], problemas: [], lacunas: [] };
  const alunos = new Map(input.alunos.map((aluno) => [aluno.id, aluno]));
  const uniqueSessions = new Set<string>();
  const uniqueContents = new Set<string>();
  const uniqueAssessments = new Set<string>();
  for (const sessao of input.frequencias) {
    const id = sessao.id;
    if (!requiredId(id) || !requiredId(sessao.classId) || !validarDataAula(sessao.date)) {
      result.problemas.push(issue("FREQUENCIA_INVALIDA", String(id), "Sessão sem identificador, turma ou data válida."));
      continue;
    }
    if (uniqueSessions.has(id)) {
      result.problemas.push(issue("FREQUENCIA_DUPLICADA", id, "Identificador de chamada duplicado."));
      continue;
    }
    uniqueSessions.add(id);
    const aulaId = optionalId(sessao.aulaId);
    const disciplinaId = optionalId(sessao.disciplinaId);
    if (!aulaId || !disciplinaId) result.lacunas.push(issue("VINCULO_FREQUENCIA_AUSENTE", id, "Aula e/ou disciplina não identificada no registro legado."));
    if (!sessao.records || typeof sessao.records !== "object" || Array.isArray(sessao.records)) {
      result.problemas.push(issue("REGISTROS_FREQUENCIA_INVALIDOS", id, "Mapa de presença inválido."));
      continue;
    }
    for (const [alunoId, status] of Object.entries(sessao.records)) {
      const aluno = alunos.get(alunoId);
      if (!aluno || aluno.classId !== sessao.classId) {
        result.problemas.push(issue("ALUNO_FORA_DA_TURMA", id, `Aluno ${alunoId} não pertence à turma da chamada.`));
        continue;
      }
      if (!isAttendanceStatus(status)) {
        result.problemas.push(issue("STATUS_FREQUENCIA_INVALIDO", id, `Status inválido para ${alunoId}.`));
        continue;
      }
      result.frequencias.push({ sessionId: id, turmaId: sessao.classId, alunoId, data: sessao.date, status, aulaId, disciplinaId });
    }
  }
  for (const conteudo of input.conteudos) {
    const id = conteudo.id;
    if (!requiredId(id) || !requiredId(conteudo.turmaId) || !requiredId(conteudo.professorId) ||
        !validarDataAula(conteudo.data) || !requiredId(conteudo.descricao)) {
      result.problemas.push(issue("CONTEUDO_INVALIDO", String(id), "Conteúdo sem identificadores, data ou descrição válida."));
      continue;
    }
    if (uniqueContents.has(id)) {
      result.problemas.push(issue("CONTEUDO_DUPLICADO", id, "Identificador de conteúdo duplicado."));
      continue;
    }
    uniqueContents.add(id);
    const aulaId = optionalId(conteudo.aulaId);
    const disciplinaId = optionalId(conteudo.disciplinaId);
    if (!aulaId || !disciplinaId) result.lacunas.push(issue("VINCULO_CONTEUDO_AUSENTE", id, "Aula e/ou disciplina não identificada no conteúdo legado."));
    result.conteudos.push({ conteudoId: id, turmaId: conteudo.turmaId, professorId: conteudo.professorId,
      data: conteudo.data, descricao: conteudo.descricao, aulaId, disciplinaId });
  }
  for (const avaliacao of input.avaliacoes) {
    const id = avaliacao.id;
    const invalid = !requiredId(id) || !requiredId(avaliacao.classId) || !requiredId(avaliacao.subject) ||
      validateAssessment(avaliacao.title, avaliacao.maxScore) !== null ||
      (avaliacao.data !== undefined && !validarDataAula(avaliacao.data));
    if (invalid) {
      result.problemas.push(issue("AVALIACAO_INVALIDA", String(id), "Dados ou data da avaliação inválidos."));
      continue;
    }
    if (uniqueAssessments.has(id)) {
      result.problemas.push(issue("AVALIACAO_DUPLICADA", id, "Identificador de avaliação duplicado."));
      continue;
    }
    uniqueAssessments.add(id);
    const disciplinaId = optionalId(avaliacao.disciplinaId);
    if (!disciplinaId || !avaliacao.data) result.lacunas.push(issue("VINCULO_AVALIACAO_AUSENTE", id, "Data e/ou ID de disciplina não informado na avaliação legada."));
    if (!avaliacao.grades || typeof avaliacao.grades !== "object" || Array.isArray(avaliacao.grades)) {
      result.problemas.push(issue("MAPA_NOTAS_INVALIDO", id, "Mapa de notas inválido."));
      continue;
    }
    for (const [alunoId, nota] of Object.entries(avaliacao.grades)) {
      const aluno = alunos.get(alunoId);
      if (!aluno || aluno.classId !== avaliacao.classId) {
        result.problemas.push(issue("NOTA_ALUNO_FORA_DA_TURMA", id, `Aluno ${alunoId} não pertence à turma da avaliação.`));
        continue;
      }
      if (validateGrade(nota, avaliacao.maxScore) !== null) {
        result.problemas.push(issue("NOTA_INVALIDA", id, `Nota inválida para ${alunoId}.`));
        continue;
      }
      result.notas.push({ avaliacaoId: id, turmaId: avaliacao.classId, alunoId,
        disciplinaNome: avaliacao.subject, disciplinaId, data: avaliacao.data ?? null,
        nota, notaMaxima: avaliacao.maxScore });
    }
  }
  return result;
}
