import assert from "node:assert/strict";
import test from "node:test";
import { projetarModeloAcademico122 } from "../src/lib/academico/modelagem-122.ts";
const alunos = [
  {id:"A1",name:"Aluno 1",classId:"T1"},
  {id:"A2",name:"Aluno 2",classId:"T2"},
];
const valid = () => ({
  alunos,
  frequencias:[{id:"F1",classId:"T1",className:"Turma 1",date:"2026-10-27",records:{A1:"Presente"},aulaId:"L1",disciplinaId:"D1"}],
  conteudos:[{id:"C1",turmaId:"T1",professorId:"P1",data:"2026-10-27",descricao:"Matemática",aulaId:"L1",disciplinaId:"D1",criadoEm:"now",atualizadoEm:"now"}],
  avaliacoes:[{id:"V1",title:"Prova",classId:"T1",className:"Turma 1",subject:"Matemática",maxScore:10,grades:{A1:0},data:"2026-10-27",disciplinaId:"D1"}],
});
test("#122 projeta frequência, conteúdo e nota zero sem alteração nos dados",()=>{
 const input=valid(); const old=JSON.stringify(input); const output=projetarModeloAcademico122(input);
 assert.equal(output.problemas.length,0);assert.equal(output.lacunas.length,0);
 assert.equal(output.frequencias.length,1);assert.equal(output.conteudos.length,1);
 assert.equal(output.notas[0].nota,0);assert.equal(JSON.stringify(input),old);
});
test("#122 trata vínculos antigos ausentes como lacunas, não inventa IDs ou datas",()=>{
 const input=valid(); delete input.frequencias[0].aulaId;delete input.conteudos[0].disciplinaId;
 delete input.avaliacoes[0].data;delete input.avaliacoes[0].disciplinaId;
 const o=projetarModeloAcademico122(input);
 assert.equal(o.problemas.length,0);assert.equal(o.lacunas.length,3);
 assert.equal(o.notas[0].data,null);assert.equal(o.notas[0].disciplinaId,null);
});
test("#122 rejeita nota fora do intervalo e aluno de outra turma",()=>{
 const input=valid(); input.avaliacoes[0].grades={A1:11,A2:5}; input.frequencias[0].records={A2:"Presente"};
 const o=projetarModeloAcademico122(input);
 assert.equal(o.notas.length,0);assert.equal(o.frequencias.length,0);
 assert.deepEqual(o.problemas.map(x=>x.code).sort(),["ALUNO_FORA_DA_TURMA","NOTA_ALUNO_FORA_DA_TURMA","NOTA_INVALIDA"].sort());
});
test("#122 rejeita datas inválidas e evita duplicidade de identificadores",()=>{
 const input=valid(); input.frequencias.push({...input.frequencias[0]});
 input.conteudos[0].data="2026-02-30";input.avaliacoes[0].data="2026-13-01";
 const o=projetarModeloAcademico122(input);
 assert.ok(o.problemas.some(x=>x.code==="FREQUENCIA_DUPLICADA"));
 assert.ok(o.problemas.some(x=>x.code==="CONTEUDO_INVALIDO"));
 assert.ok(o.problemas.some(x=>x.code==="AVALIACAO_INVALIDA"));
});
test("#122 não faz IO e preserva contratos legados",()=>{
 const o=projetarModeloAcademico122({alunos,frequencias:[],conteudos:[],avaliacoes:[]});
 assert.deepEqual(o,{frequencias:[],conteudos:[],notas:[],problemas:[],lacunas:[]});
});
