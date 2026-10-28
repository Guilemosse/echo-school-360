/** #134: contratos de demonstracao, sem dados clinicos ou envio real. */
export type SupportKind = 'psicologia' | 'tutoria';
export type SupportState = 'local' | 'pendente' | 'em-acompanhamento' | 'concluida' | 'cancelada';
export type SupportRequest = Readonly<{
  id: string;
  kind: SupportKind;
  studentId: string | null;
  state: SupportState;
  createdAt: string;
  preferredDate?: string;
  preferredPeriod?: 'Manhã' | 'Tarde' | 'Noite';
  subject?: string;
  description?: string;
  source: 'psychology-demo' | 'tutoring-demo';
}>;
export type SupportHistoryEvent = Readonly<{
  id: string;
  requestId: string;
  from: SupportState;
  to: SupportState;
  at: string;
  actorId: string;
}>;
const validStates: SupportState[] = ['local','pendente','em-acompanhamento','concluida','cancelada'];
const iso = (value: string) => !Number.isNaN(Date.parse(value));
const day = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + 'T00:00:00Z')) && new Date(value + 'T00:00:00Z').toISOString().slice(0,10) === value;
export function validateSupportRequest(value: SupportRequest): SupportRequest {
  if (!value || !value.id?.trim() || !validStates.includes(value.state) || !iso(value.createdAt)) throw new Error('Solicitacao invalida.');
  if (value.kind === 'psicologia') {
    if (value.source !== 'psychology-demo' || value.state !== 'local' || !value.preferredDate || !day(value.preferredDate) || !value.preferredPeriod || !['Manhã','Tarde','Noite'].includes(value.preferredPeriod)) throw new Error('Solicitacao de psicologia demonstrativa invalida.');
    if (value.description || value.subject) throw new Error('Nao persistir detalhes sensiveis de psicologia no modelo demonstrativo.');
  } else if (value.kind === 'tutoria') {
    if (value.source !== 'tutoring-demo' || !value.subject?.trim() || !value.description?.trim()) throw new Error('Solicitacao de tutoria invalida.');
  } else throw new Error('Tipo de solicitacao invalido.');
  return { ...value };
}
/** A transicao nao implica envio, autorizacao real ou acesso clinico. */
export function appendSupportEvent(history: readonly SupportHistoryEvent[], request: SupportRequest, event: SupportHistoryEvent): SupportHistoryEvent[] {
  validateSupportRequest(request);
  if (request.kind === 'psicologia') throw new Error('Fluxo clinico indisponivel no prototipo.');
  if (event.requestId !== request.id || !event.id?.trim() || !event.actorId?.trim() || !iso(event.at) || event.from === event.to || !validStates.includes(event.to)) throw new Error('Evento de acompanhamento invalido.');
  const current = history.filter(x=>x.requestId===request.id).at(-1)?.to ?? request.state;
  if (current !== event.from || history.some(x=>x.id===event.id)) throw new Error('Transicao inconsistente ou duplicada.');
  return [...history, {...event}];
}
