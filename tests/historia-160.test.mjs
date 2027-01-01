import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {ALEFBET_KEYS} from '../gematria.js';

const dir = new URL('../investigacion/guimel/historia-160/', import.meta.url);
const read = name => readFile(new URL(name, dir), 'utf8');
const csv = async name => (await read(name)).trim().split('\n').slice(1).map(line => line.split(','));

test('Los ejemplos de columnas y saltos de la portada son correctos', async () => {
  function primo(n) {
    for (let d = 2; d*d <= n; d++) if (n % d === 0) return false;
    return n > 1;
  }
  assert.equal(4003 + 798, 4801);
  assert.deepEqual([4003,4004,4005,4006,4007,4801,4803].filter(primo), [4003,4007,4801]);
  assert.equal(4003 + 20806, 24809);
  assert.ok(primo(24809));
  assert.equal(4591 + 20806, 109 * 233);
  assert.ok(primo(4591));
  assert.match(await read('../../../mobile-home.js'), /403, 803 y 1\.203 comparten la columna guímel/);
  assert.ok([403,803,1203].every(n => n % 400 === 3));
  assert.ok(primo(601) && primo(701));
  assert.equal(301, 7*43);
});

test('Las sumas sin repetir letras cubren del 1 al 1.495 y el nuevo ancho admite 1.056 restos', () => {
  const valores = [...new Set(ALEFBET_KEYS.map(letra => letra.val))];
  assert.equal(valores.length, 22);
  const sumas = new Set([0]);
  for (const valor of valores) {
    for (const suma of [...sumas]) sumas.add(suma+valor);
  }
  const total = 1495;
  assert.equal(valores.reduce((suma, valor) => suma+valor, 0), total);
  assert.equal(sumas.size, total+1);
  for (let n = 1; n <= total; n++) assert.ok(sumas.has(n));
  assert.equal(total % 400, 295);
  assert.equal(total, 5*13*23);
  const columnaAdmisible = r => [5,13,23].every(p => r % p !== 0);
  assert.equal(Array.from({length:total}, (_, r) => r).filter(columnaAdmisible).length, 1056);
});

test('El texto público coincide con los destinos, la réplica y los tiempos medidos', async () => {
  for (const [file, locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html = await read(file);
    const num = (n, digits=0) => Number(n).toLocaleString(locale, {minimumFractionDigits:digits,maximumFractionDigits:digits});
    const cells = [...html.matchAll(/<tr><th scope="row">\+(\d+)<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
    assert.equal(cells.length,3);
    for (const [step,total,survivors,hits] of await csv('contrastes.csv')) {
      const row = cells.find(c=>c[1]===step);
      assert.ok(html.includes(num(total)));
      assert.equal(row[2],num(hits));
      assert.equal(row[3].replace(/\s/g,''),num(100*hits/total,2)+'%');
      assert.equal(row[4].replace(/\s/g,''),num(100*hits/survivors,2)+'%');
    }
    const diagonales = new Map([...html.matchAll(/<tr data-diagonal-20806="(\d+)"><th scope="row">[^<]+<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)]
      .map(([, criba, salto, control]) => [criba, [salto, control]]));
    assert.equal(diagonales.size, 3);
    for (const row of await csv('../diagonales-cribadas/replica-diagonales.csv')) {
      if (row[1] !== '20806' || row[2] !== 'separados') continue;
      const [salto, control] = diagonales.get(row[0]);
      assert.equal(salto.replace(/\s/g,''), num(100*row[7],3)+'%');
      assert.equal(control.replace(/\s/g,''), num(100*row[8],3)+'%');
    }
    assert.ok(html.includes(num(1230377)));
    for (const row of await csv('../diagonales-cribadas/resumen-pronostico.csv')) {
      if (row[1] === 'criba' && ['97','997'].includes(row[0])) assert.ok(html.includes(num(100*row[4],2)));
    }
    for (const row of await csv('../diagonales-cribadas/resumen-tiempos.csv')) {
      if (row[0] === '1000' && row[1] !== 'proth') assert.ok(html.includes(num(row[4],2)));
    }
    const escala = [...html.matchAll(/<tr data-sieve-scale="([^"]+)"><th scope="row">[^<]+<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>[^<]+<\/td><\/tr>/g)];
    const filas = new Map(escala.map(([, caso, recalcular, reutilizar]) => [caso, [recalcular, reutilizar]]));
    assert.equal(filas.size, 4);
    const mil = new Map((await csv('../criba-escala/comparacion-mil.csv')).map(([escenario, a, b]) => [escenario, [a,b]]));
    for (const [key, escenario] of [['1000-cold','frio_estimado'],['1000-batch','tanda_de_8']]) {
      assert.deepEqual(filas.get(key), mil.get(escenario).map(n=>num(n,2)+' ms'));
    }
    const cincoMil = await csv('../criba-escala/comparacion-cinco-mil.csv');
    for (const [key, col] of [['5000-cold',10],['5000-batch',11]]) {
      const tiempos = ['directa','fases'].map(metodo => cincoMil.filter(row => row[1] === metodo));
      const medias = tiempos.map(rows => rows.reduce((suma,row)=>suma+Number(row[col]),0)/rows.length);
      assert.deepEqual(filas.get(key), medias.map(n=>num(n/1000,3)+' s'));
    }
  }
});

test('Las tres tablas y el primo de 613 coinciden con sus datos publicados', async () => {
  const resultados = new Map((await csv('../tablas-400-1495/resumen-613.csv')).map(row => [row[0], row]));
  const certificado = (await csv('../tablas-400-1495/columna-1-613.csv')).find(row => row[0] === '5000');
  const [, exponente, , , coeficiente, , , testigo] = certificado;
  assert.equal(testigo,'3');
  const cifras = (await read('../tablas-400-1495/primo-613-5000.txt')).trim();
  const primo = BigInt(coeficiente) * 3n ** BigInt(exponente) + 1n;
  assert.match(cifras,/^\d{5000}$/);
  assert.equal(BigInt(cifras),primo);
  assert.equal(primo%613n,1n);

  for (const [archivo, locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html = await read(archivo);
    const num = (n, digits=0) => Number(n).toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits});
    const filas = [...html.matchAll(/<tr data-grid-wheel="(400|1495|613)"><th scope="row">[^<]+<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
    assert.equal(filas.length,3);
    for (const [, ancho, aciertos, tasa] of filas) {
      const row = resultados.get(ancho);
      assert.ok(html.includes(num(row[1])));
      assert.equal(aciertos,num(row[2]));
      assert.equal(tasa.replace(/\s/g,''),num(100*row[3],2)+'%');
    }
    assert.ok(html.includes(num(resultados.get('97+613')[2]-resultados.get('97')[2])));
    assert.ok(html.includes(num(100*resultados.get('997')[3],2)));
    assert.ok(html.includes('data-prime-coefficient="613">'+num(coeficiente)+'</span>'));
    assert.ok(html.includes('<sup>'+num(exponente)+'</sup>'));
    assert.match(html,/href="[^"]*\/tablas-400-1495\/primo-613-5000\.txt"/);
  }
});

test('La comparación de restos 1 y 7 y el primo de 5000 cifras reproducen el banco', async () => {
  const ruta = '../613-columnas/';
  const [frio] = (await csv(ruta+'resumen.csv')).filter(row => row[0] === 'frio_estimado');
  const pares = await csv(ruta+'pares.csv');
  assert.equal(pares.length,6);
  const [corte] = pares.filter(row => row[0] === '5');
  const [dato] = (await csv(ruta+'certificados.csv')).filter(row => row[0] === 'reserva' && row[1] === '5' && row[2] === '7');
  const [, , , , coeficiente, exponente, testigo] = dato;
  assert.equal(testigo,'5');
  const decimal = (await read(ruta+'primo-resto-7-5000.txt')).trim();
  const primo = BigInt(coeficiente) * 3n ** BigInt(exponente) + 1n;
  assert.match(decimal,/^\d{5000}$/);
  assert.equal(BigInt(decimal),primo);
  assert.equal(primo%613n,7n);

  for (const [archivo, locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html = await read(archivo);
    const num = (n, digits=0) => Number(n).toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits});
    const filas = [...html.matchAll(/<tr data-613-residue="(1|7)"><th scope="row">[^<]+<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
    assert.equal(filas.length,2);
    for (const [, resto, media, pruebas, ganadas] of filas) {
      const lado = resto==='1'?0:1;
      const evaluados = pares.reduce((suma, row)=>suma+Number(row[5+lado]),0)/pares.length;
      const victorias = pares.filter(row=>Number(row[7+lado])<Number(row[8-lado])).length;
      assert.equal(media,num(frio[1+lado],2)+' s');
      assert.equal(pruebas,num(evaluados));
      assert.equal(ganadas,`${victorias}/${pares.length}`);
    }
    assert.ok(html.includes(num(corte[8],2)+' s'));
    assert.ok(html.includes('data-prime-coefficient="resto-7">'+num(coeficiente)+'</span>'));
    assert.match(html,/href="[^"]*\/613-columnas\/primo-resto-7-5000\.txt"/);
  }
});

test('Las medianas y los tiempos por lote de verificación coinciden con los datos', async () => {
  const ruta='../verificador-pocklington/';
  const tiempos=await csv(ruta+'tiempos.csv');
  const lotes=await csv(ruta+'lotes.csv');
  assert.deepEqual(lotes.map(row=>row[1]),['16','16']);
  for (const [archivo,locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html=await read(archivo);
    const num=(n,digits)=>Number(n).toLocaleString(locale,{minimumFractionDigits:digits,maximumFractionDigits:digits});
    const medianas={};
    for (const motor of ['python','flint']) {
      const ns=tiempos.filter(row=>row[6]===motor).map(row=>Number(row[7])).sort((a,b)=>a-b);
      assert.equal(ns.length,8);
      medianas[motor]=(ns[3]+ns[4])/2;
      assert.ok(html.includes('data-pocklington-median="'+motor+'">'+num(medianas[motor]/1e9,3)+' s</span>'));
    }
    assert.ok(html.includes(num(medianas.python/medianas.flint,2)));
    assert.ok(html.includes('data-pocklington-batch="16">'+num(lotes[0][2],2)+' s</span>'));
    assert.ok(html.includes('data-pocklington-repeat="16">'+num(lotes[1][2],2)+' s</span>'));
  }
});

test('Los líderes de la tabla de 613 coinciden con el censo y se preservan los empates', async () => {
  const ranking = await csv('../ranking-613/ranking.csv');
  const mitades = await csv('../ranking-613/mitades.csv');
  assert.equal(ranking.length, 4 * 612);
  assert.equal(ranking.reduce((total,row) => total + Number(row[3]),0),3230165);
  assert.equal(mitades.length,4);
  assert.ok(mitades.every(row=>Number(row[2])===0));

  for (const [archivo, locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html=await read(archivo);
    const filas=[...html.matchAll(/<tr data-ranking-613="(\d+)"><th scope="row">.*?<\/th><td>(\d+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
    assert.deepEqual(filas.map(([, escala])=>escala), ['8','10','12','14']);
    for (const [, escala, resto, conteo, siguientes] of filas) {
      const columnas=ranking.filter(row=>row[0]===escala);
      const [, , lider, primos]=columnas[0];
      const tercero=Number(columnas[2][3]);
      assert.equal(resto,lider);
      assert.equal(conteo,Number(primos).toLocaleString(locale));
      for (const [, , otro, n] of columnas.slice(1).filter(row=>Number(row[3])>=tercero)) {
        assert.match(siguientes,new RegExp('\\b'+otro+'\\b'));
        assert.ok(siguientes.includes(Number(n).toLocaleString(locale)));
      }
    }
  }
});

test('La comparación de 400, 1495 y 613 publica los líderes del mismo censo', async () => {
  const base='../ranking-400-1495-613/';
  const lideres=await csv(base+'lideres.csv');
  const ranking=await csv(base+'ranking.csv');
  assert.equal(lideres.length,12);
  assert.deepEqual(ranking.filter(r=>r[0]==='400'&&r[3]==='299').map(r=>Number(r[2])),[25,3,9,5]);
  for (const [archivo,locale] of [['index.html','es-AR'],['en/index.html','en-US']]) {
    const html=await read(archivo);
    const filas=[...html.matchAll(/<tr data-ranking-comparado="(\d+)"><th scope="row">.*?<\/th><td>([^<]+)<\/td><td>([^<]+)<\/td><td>([^<]+)<\/td><\/tr>/g)];
    assert.deepEqual(filas.map(([, escala])=>escala),['8','10','12','14']);
    for (const [,escala,...celdas] of filas) {
      assert.deepEqual(celdas,['400','1495','613'].map(ancho=>{
        const f=lideres.find(r=>r[0]===ancho&&r[1]===escala);
        return Number(f[2]).toLocaleString(locale)+' ('+Number(f[4]).toLocaleString(locale)+')';
      }));
    }
    assert.match(html,/<section id="ranking-comparado"[\s\S]*?>[\s\S]*?299[\s\S]*?<\/section>/);
  }
});
