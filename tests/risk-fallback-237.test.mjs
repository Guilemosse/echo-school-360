import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkRiskPrerequisites } from '../src/lib/risco-evasao/fallback.ts';
const fields=(a,b)=>[{label:'Frequência',value:a},{label:'Nota',value:b}];
test('servico indisponivel bloqueia avaliacao mesmo com dados completos',()=>{
 assert.deepEqual(checkRiskPrerequisites({serviceAvailable:false,requiredFields:fields(100,10)}),
 {status:'fallback',reason:'service-unavailable',missingFields:[]});
});
test('dados faltantes identificam campos sem inventar escore',()=>{
 const r=checkRiskPrerequisites({serviceAvailable:true,requiredFields:fields(null,' ')});
 assert.deepEqual(r,{status:'fallback',reason:'insufficient-data',missingFields:['Frequência','Nota']});
});
test('zero e dado valido; NaN e invalido',()=>{
 assert.deepEqual(checkRiskPrerequisites({serviceAvailable:true,requiredFields:fields(0,0)}),{status:'ready'});
 assert.deepEqual(checkRiskPrerequisites({serviceAvailable:true,requiredFields:fields(Number.NaN,3)}),
 {status:'fallback',reason:'insufficient-data',missingFields:['Frequência']});
});
test('retomada do servico permite nova checagem sem score presumido',()=>{
 const x={requiredFields:fields(82,7.5)};
 assert.equal(checkRiskPrerequisites({...x,serviceAvailable:false}).status,'fallback');
 assert.deepEqual(checkRiskPrerequisites({...x,serviceAvailable:true}),{status:'ready'});
});
