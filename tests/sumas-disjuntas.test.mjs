import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { solves } from '../sumas-disjuntas/play.js';

const certificate = await readFile(new URL('../sumas-disjuntas/certificate.csv', import.meta.url), 'utf8');
const challenges = certificate.split('\n').filter(line => line.startsWith('prime_minimum,')).map(line => {
  const [, n, length, , , a, b] = line.split(',');
  return { value: Number(n), length: Number(length), left: a.split('+').map(Number),
    right: b.split('+').map(Number) };
});

test('Los siete desafíos aceptan las parejas certificadas en cualquier orden', () => {
  assert.deepEqual(challenges.map(p => p.value), [11, 13, 17, 113, 613, 617, 911]);
  for (const problem of challenges) {
    assert.equal(problem.left.length, problem.length);
    assert.equal(problem.left.reduce((a,b) => a+b, 0), problem.value);
    assert.ok(solves(problem, problem.right));
    assert.ok(solves(problem, [...problem.right].reverse()));
    assert.equal(solves(problem, problem.left), false);
    assert.equal(solves(problem, []), false);
  }
});

test('Se permiten soluciones alternativas y repeticiones dentro de una sola suma', () => {
  const p = challenges.find(({value}) => value === 613);
  assert.ok(solves(p, [300, 8, 5, 300]));
  assert.equal(solves(p, [300, 300, 10, 3]), false);
  assert.equal(solves(p, [300, 300, 8, 4]), false);
  assert.equal(solves(p, [300, 300, 6, 6, 1]), false);
  assert.equal(solves(p, [300, 300, 12, 1]), false);
});
