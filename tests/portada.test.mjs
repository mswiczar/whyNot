import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { question, cubeSections } from '../assistant-games.js';
import { ceilings, finalPrimes, contextFor, directAction, localReply, sourceFor } from '../assistant-content.mjs';
import { isAssistantQuestionInScope } from '../assistant-scope.mjs';

const catalog = JSON.parse(await readFile(new URL('../data/discoveries.json', import.meta.url)));
test('Los cubos del chat conservan cada vértice, su clasificación y los pasos exactos', () => {
  for (const [id, expected] of [
    ['broken_cube_47',[7]], ['hypercube_4d_823251199',[8,8]],
    ['penteract_5d_12d_25_32',[6,7,5,7]], ['penteract_5d_26_32',[7,8,6,5]]
  ]) {
    const feature = catalog.featured.find(f => f.id === id);
    const cubes = cubeSections(feature);
    assert.deepEqual(cubes.map(c => c.filter(v=>v.isPrime).length),expected);
    const values = cubes.flat().map(v=>BigInt(v.val));
    assert.equal(new Set(values).size, expected.length*8);
    const primes = new Set(feature.primes.map(BigInt));
    for (const [i,n] of values.entries()) {
      const sum = [1,2,4,8,16].reduce((s,bit)=>s+(i&bit ? values[bit]-values[0] : 0n),values[0]);
      assert.equal(n,sum);
      assert.equal(cubes.flat()[i].isPrime,primes.has(n));
    }
  }
});
test('La herramienta de cuartetos muestra los máximos del censo',async()=>{
  const table = await readFile(new URL('../investigacion/ley-cuartetos/resumen.csv', import.meta.url),'utf8');
  const rows=table.trim().split('\n').slice(2).map(row=>row.split(','));
  assert.deepEqual(ceilings,rows.map(row=>Number(row[2])));
  assert.deepEqual(finalPrimes,rows.map(row=>Number(row[5])));
  assert.equal(directAction('es','home','¿Cuántos cuartetos hay con 7 letras?').action,'mostrar_cuartetos');
});
const isPrime = n => {
  for (let i = 2; i*i <= n; ++i) if (n%i === 0) return false;
  return n > 1;
};

test('Los retos tienen tres opciones distintas y una sola correcta', () => {
  for (const lang of ['es','en']) {
    for(let i=0;i<100;i++){
      const q = question('recta',0,lang,i);
      assert.equal(q.solution,i);
      assert.equal(new Set(q.options).size,3);
      assert(q.options.every(x=>x>=0 && x<=99));
    }
    for(let i=0;i<5;i++){
      const q = question('cuarteto',i,lang);
      const group = start => [0,2,6,8].map(d=>start+d);
      assert.deepEqual(q.options.filter(x=>group(x).every(isPrime)),[q.solution]);
      assert(q.options.filter(x=>x!==q.solution).every(x=>group(x).some(n=>n%3===0)));
      const cube = question('cubo',i,lang);
      const all = [...cube.front,...cube.front.map(n=>n+cube.shift)];
      assert.equal(new Set(all).size,8);
      assert(all.every(isPrime));
      assert.equal(all[7],cube.solution);
      assert.equal(new Set(cube.options).size,3);
    }
  }
});

test('Cada referencia abre un resultado del catálogo o un archivo real',async()=>{
  for (const lang of ['es','en']) for (const topic of ['home','dimension','magic','hypercube']) {
    const ctx=contextFor(lang,topic);
    assert(Buffer.byteLength(ctx.text)<12000);
    assert.equal(ctx.actions.includes('eje_a'),topic==='hypercube');
    for(const id of ctx.sources) {
      const url = new URL('../'+sourceFor(lang,id).href,import.meta.url);
      const feature=url.searchParams.get('feat');
      if (feature) assert(catalog.featured.some(f=>f.id===feature),feature);
      const target=url.pathname.endsWith('/') ? new URL('index.html',url): url;
      assert((await readFile(target)).length>0);
    }
  }
  assert.equal(sourceFor('es','unknown'),null);
});

test('Consultas y acciones naturales ES/EN pasan el filtro',()=>{
  const cases = [
    ['Mostrame el 37 en la recta','ver_recta'], ['Ahora separá sus cifras','ver_plano'],
    ['Activá el eje A','eje_a'], ['Turn off axis A','eje_a'],
    ['Quiero un cuarteto','cuarteto'], ['Dame un reto de cubos','cubo'],
    ['Show 37 on the grid','ver_plano'], ['Mostrame el 16/16','mostrar_16'],
    ['Mostrame el 25/32','mostrar_25'], ['Show the 26/32','mostrar_26'],
    ['Quiero proponer una investigación','proponer'],['I want to suggest research','proponer']
  ];
  for(const [s,action] of cases){
    const topic = action==='eje_a'?'hypercube':'home';
    assert(isAssistantQuestionInScope(s,{topic}),s);
    assert.equal(directAction('es',topic,s)?.action,action,s);
  }
  for(const s of ['Where can I find the 16 primes?', '¿Qué hicimos con la IA?', '¿Por qué el 13 rompe la progresión de los cuartetos?', 'Tengo curiosidad por los números primos', '¿Qué efecto tienen los saltos entre los cuatro cuartetos?', 'What rule can I use to solve this challenge?']) {
    assert(isAssistantQuestionInScope(s,{topic:'home'}),s);
    assert.equal(directAction('es','home',s),null,s);
  }
  assert.match(localReply('es','home','¿Qué significa desaplanar?').answer,/recta/);
  assert.match(localReply('en','home','What did AI help with?').answer,/AI/);
});
