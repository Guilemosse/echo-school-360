/** #135: normalizacao de leitura que preserva origem e valor original. */
export type InfrastructureStatus = 'aberta' | 'em-analise' | 'em-andamento' | 'resolvida';
export type SourceSystem = 'gestor' | 'ocorrencias';
export type InfrastructureCase = Readonly<{
  id: string;
  source: SourceSystem;
  sourceId: string | number;
  category: string;
  description: string;
  status: InfrastructureStatus;
  originalStatus: string;
  date: string;
}>;
export type InfrastructureEvent = Readonly<{
  eventId: string;
  caseId: string;
  from: InfrastructureStatus;
  to: InfrastructureStatus;
  at: string;
  actorId: string;
  note?: string;
}>;
const statuses: Record<SourceSystem, Record<string,InfrastructureStatus>> = {
  gestor: {'Aberta':'aberta','Em análise':'em-analise','Em andamento':'em-andamento','Resolvida':'resolvida'},
  ocorrencias: {'Pendente':'aberta','Em andamento':'em-andamento','Concluída':'resolvida'},
};
export function normalizeInfrastructureCase(source: SourceSystem, record: Record<string,unknown>): InfrastructureCase {
  if (!statuses[source]) throw new Error('Origem desconhecida.');
  const sourceId = record.id;
  if (!((typeof sourceId==='string' && sourceId.trim()) || (typeof sourceId==='number' && Number.isSafeInteger(sourceId) && sourceId>=0))) throw new Error('ID invalido.');
  const originalStatus = record.status;
  if (typeof originalStatus !== 'string' || !Object.hasOwn(statuses[source],originalStatus)) throw new Error('Status nao reconhecido; nao migrar automaticamente.');
  const category = record.categoria;
  const description = record.descricao ?? record.titulo;
  const date = record.data;
  if (typeof category!=='string' || !category.trim() || typeof description!=='string' || !description.trim() || typeof date!=='string' || !date.trim()) throw new Error('Campos obrigatorios ausentes.');
  return {id:`${source}:${sourceId}`,source,sourceId,category,description,status:statuses[source][originalStatus],originalStatus,date};
}
export function appendInfrastructureEvent(history: readonly InfrastructureEvent[], item: InfrastructureCase, event: InfrastructureEvent): InfrastructureEvent[] {
  if (event.caseId!==item.id || !event.eventId?.trim() || !event.actorId?.trim() || Number.isNaN(Date.parse(event.at)) || event.from===event.to) throw new Error('Evento invalido.');
  const current = history.filter(x=>x.caseId===item.id).at(-1)?.to ?? item.status;
  if (current!==event.from || history.some(x=>x.eventId===event.eventId)) throw new Error('Historico inconsistente ou duplicado.');
  return [...history,{...event}];
}
