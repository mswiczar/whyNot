import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const dir = new URL('../investigacion/guimel/historia-160/', import.meta.url);
const read = name => readFile(new URL(name, dir), 'utf8');
const csv = async name => (await read(name)).trim().split('\n').slice(1).map(line => line.split(','));

test('El ejemplo de la portada distingue llegar a otro primo de hallar el siguiente', async () => {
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
  assert.match(await read('../../../mobile-home.js'), /4\.003.*24\.809.*101 y 103/);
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
  }
});
