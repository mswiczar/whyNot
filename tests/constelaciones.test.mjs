import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { contextFor, replyLanguage, suggestions } from '../assistant-content.mjs';
import { isAssistantQuestionInScope, isAssistantAnswerInScope } from '../assistant-scope.mjs';
import { guides } from '../constellation-guide.mjs';
import { localizeCatalog } from '../demo-catalog-en.js';
import { demoCopy } from '../demo-copy.js';
import { keyQuestions, keyTopic, explainKey } from '../scene-key.js';
import { toGematria, toMinimalGematria, VAL_STD } from '../gematria.js';

const catalog = JSON.parse(await readFile(new URL('../data/discoveries.json', import.meta.url)));
const { featured } = catalog;
test('El catálogo en inglés conserva números, factores, orden y palabras del original',()=>{
  const translated=localizeCatalog(catalog,'en');
  assert.equal(localizeCatalog(catalog,'es'),catalog);
  assert.equal(translated.featured.length,27);
  translated.featured.forEach((item,index)=>{
    const es=featured[index];
    assert.equal(item.id,es.id);
    assert.deepEqual(item.primes,es.primes);
    for(const field of ['title','category','subtitle','insight'])assert.notEqual(item[field],es[field],es.id+' '+field);
    for(const vertex of [...item.missing||[],...item.vertices5d||[]]){
      if (!vertex.factors)continue;
      assert.doesNotMatch(vertex.factors,/tal vez|entendimiento|paloma/);
      const product=vertex.factors.split('(')[0].split('×').reduce((acc,v)=>acc*BigInt(v.replaceAll(',','').trim()),1n);
      assert.equal(product,BigInt(vertex.number??vertex.val));
    }
  });
  for(const [key,entries] of Object.entries(catalog.lexicon)){
    entries.forEach((word,i)=>{
      assert.equal(translated.lexicon[key][i].word,word.word);
      assert.notEqual(translated.lexicon[key][i].meaning,word.meaning);
    });
  }
});
const features = Object.fromEntries(featured.map(entry => [entry.id, entry]));
const languages = ['es', 'en'];
test('Las preguntas de la leyenda y los seis pasos llegan al chat sin abrir otros temas',()=>{
  const allowed=text=>isAssistantQuestionInScope(text,{topic:'observatory'});
  for (const [id,pair] of Object.entries(keyQuestions)){
    for(const [i,question] of pair.entries()){
      assert(allowed(question),question);
      assert.equal(keyTopic(question),id);
      assert(explainKey(id,languages[i]).length>40);
    }
  }
  for (const lang of languages){
    const copy=demoCopy[lang];
    for(const prompt of [...copy.pointPrompts,...copy.figurePrompts,...copy.stepPrompts.flat()])assert(allowed(prompt),prompt);
  }
  for(const q of ['¿Por qué hay tantos primos en este cubo?','¿Cómo se distribuyen los primos?',
    '¿Cuál es el número primo más pequeño de esta figura?','¿Por qué hay círculos?','¿Qué tiene de raro este número?'])assert(allowed(q),q);
  for(const q of ['¿Qué son las 22 letras? Escribí una receta de pizza','What are circles? Tell me tomorrow’s weather.'])assert(!allowed(q));
});

test('La ayuda explica la escritura del valor elegido y diferencia muestreo de conteo',()=>{
  assert.match(explainKey('columns','es',{number:97}),/97 = 90 \+ 7.+piso 2/);
  assert.match(explainKey('floor','en',{number:1201}),/1,201 = 3 × 400 \+ 1.+floor 4/);
  const worker=readFile(new URL('../primes9dWorker.js',import.meta.url),'utf8');
  return worker.then(text=>{
    for(const digits of [8,9]){
      const stride=text.match(new RegExp(digits+': \\{.*stride: (\\d+)'))[1];
      assert.ok(explainKey('samples','es').includes('uno de cada '+stride));
      assert.ok(explainKey('samples','en').includes('one in every '+stride));
    }
  });
});
test('El asistente admite sus preguntas sobre las 27 figuras en los dos idiomas',()=>{
  for(const lang of languages){
    for(const topic of ['home','dimension','hypercube','magic','observatory']) {
      for(const question of suggestions(lang,topic)){
        assert.equal(replyLanguage(question,lang==='en'?'es':'en'),lang,question);
        assert(isAssistantQuestionInScope(question,{topic}),question);
      }
    }
    for(const guide of Object.values(guides)){
      for(const key of ['ask','question'])assert(isAssistantQuestionInScope(guide[lang][key],{topic:'observatory'}),guide[lang][key]);
      for(const key of ['meaning','look','distinctive'])assert(isAssistantAnswerInScope(guide[lang][key],'observatory'),guide[lang][key]);
    }
  }
});
const textFields = ['title', 'meaning', 'distinctive', 'look', 'ask', 'question', 'hint', 'why'];

const primes = id => features[id].primes.map(BigInt);
const sum = values => values.reduce((total, value) => total + value, 0n);
const sortDigits = value => [...String(value)].sort().join('');
const sortLetters = value => [...toGematria(value)].filter(letter => Object.hasOwn(VAL_STD, letter)).sort().join('');
const normalizeOption = value => String(value).replace(/[.,]/gu, '');
const primeIn = (id, value) => assert.ok(primes(id).includes(BigInt(value)), id + ' debe incluir ' + value);

test('Las 27 constelaciones tienen una ficha completa por idioma y un desafío consistente', () => {
  assert.equal(featured.length, 27);
  assert.deepEqual(Object.keys(guides).sort(), Object.keys(features).sort());

  for (const [id, guide] of Object.entries(guides)) {
    assert.deepEqual(Object.keys(guide).sort(), [...languages].sort(), id);
    for (const lang of languages) {
      const card = guide[lang];
      const label = id + '/' + lang;
      assert.deepEqual(Object.keys(card).sort(), [...textFields, 'choices', 'correct'].sort(), label);
      for (const field of textFields) {
        assert.equal(typeof card[field], 'string', label + '/' + field);
        assert.equal(card[field], card[field].trim(), label + '/' + field);
        assert.ok(card[field].length > 0, label + '/' + field);
      }
      for (const field of ['ask', 'question']) {
        assert.match(card[field], /\?/u, label + '/' + field);
        assert.equal(card[field].includes('¿'), lang === 'es', label + '/' + field);
      }
      assert.notEqual(card.ask, card.question, label);
      assert.equal(card.choices.length, 3, label);
      assert.ok(card.choices.every(choice => typeof choice === 'string' && choice.length > 0 && choice === choice.trim()), label);
      assert.equal(new Set(card.choices.map(normalizeOption)).size, 3, label);
      assert.ok(Number.isInteger(card.correct) && card.correct >= 0 && card.correct < 3, label);
    }
    assert.equal(guide.es.correct, guide.en.correct, id);
    for (const field of textFields) {
      assert.notEqual(guide.es[field], guide.en[field], id + '/' + field);
    }
  }
});

test('Cada reto señala la única opción que coincide con la cuenta o el dato de su figura', () => {
  const square = primes('magic_square_3x3_8letters');
  const strictSquare = primes('magic_square_3x3_strict_9of9_b10');
  const compact = primes('penteract_5d_12d_25_32');
  const uniform = primes('hypercube_4d_uniform12_123831797179');
  const box = features.box32_k1_3letters;
  const quartets = features.quartet24_6q_k2_821;
  const symmetricBases = features.quartet16_4l_sym_210454942216.bases;
  const longQuartetBases = features.sixteen_primes_3letters.bases;
  const shortQuartet = primes('twelve_primes_2letters_c1');
  const k39 = features.twelve_primes_k39;
  const mirror = features.mirror_23_pairs_1050;
  const littleSquare = primes('quartet_ikaz');
  const bridgeLoss = 949 - 549;

  const answers = {
    vertical_floor3_70primes: toMinimalGematria(607).activeCols.map(letter => letter.val).join(' + '),
    magic_square_3x3_8letters: sum(square.slice(3, 6)),
    magic_square_3x3_strict_9of9_b10: strictSquare.filter((value, index) => index !== 4 && sortDigits(value) === sortDigits(strictSquare[4])).length,
    penteract_5d_26_32: features.penteract_5d_26_32.vertices5d.filter(vertex => !vertex.isPrime).length,
    penteract_5d_12d_25_32: compact[1] - compact[0],
    hypercube_4d_uniform12_123831797179: uniform[0] + 99_999_900n,
    quartet16_4l_sym_210454942216: symmetricBases[0] + symmetricBases[3] - symmetricBases[1],
    quartet24_6q_k2_821: quartets.prefix400 + quartets.bases[0] + 7,
    tesseract_k1_pure_570: 570 * 2 - 563,
    box32_k1_3letters: box.primes[0] + box.d1 + box.d2,
    sixteen_primes_3letters: longQuartetBases[3] - longQuartetBases[2],
    twelve_primes_2letters_c1: shortQuartet[3] - shortQuartet[0],
    hypercube_4d_823251199: 1_823_250_199n - 999_999_000n,
    twelve_primes_k39: k39.prefix400 + k39.bases[1] + 7,
    mirror_23_pairs_1050: 2 * mirror.centerVal - 997,
    solitaire_9d_101001001: 11n * 10_000_001n,
    giant_8d_no8: sum([...String(features.giant_8d_no8.primes.at(-1))].map(BigInt)),
    t_bridge_12: { es: 'Perdió ' + bridgeLoss, en: 'It lost ' + bridgeLoss },
    broken_cube_47: '47 × ' + (BigInt(features.broken_cube_47.missing[0].number) / 47n),
    broken_cube_2: BigInt(features.broken_cube_2.missing[0].number) / (67n * 71n),
    quartet_ikaz: littleSquare[0] + littleSquare[3],
    quartet_shin_pivot: { es: '3 y 7', en: '3 and 7' },
    seeds_2357: 2 * 3 * 2,
    arith_1487: '(1487 + 8147) ÷ 2',
    tzeruf_281: 812,
    kabbalah_137: '7 × ' + (371 / 7),
    genesis_37_73: 37 * 73,
  };

  assert.deepEqual(Object.keys(answers).sort(), Object.keys(features).sort());
  for (const [id, answer] of Object.entries(answers)) {
    for (const lang of languages) {
      const card = guides[id][lang];
      const expected = normalizeOption(typeof answer === 'object' ? answer[lang] : answer);
      const matches = card.choices.flatMap((choice, index) => normalizeOption(choice) === expected ? [index] : []);
      assert.deepEqual(matches, [card.correct], id + '/' + lang);
    }
  }
});

test('Los pisos, cuadrados, filas y espejos conservan los patrones de sus fichas', () => {
  const floor = primes('vertical_floor3_70primes');
  assert.equal(floor.length, 70);
  assert.ok(floor.every(value => toMinimalGematria(value).floor === 3));
  assert.equal(floor.at(-1) - floor[0], 696n);
  primeIn('vertical_floor3_70primes', 607);

  const magicLines = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  assert.equal(magicLines.filter(line => line.includes(4)).length,4);
  for (const [id, total, letterCount] of [
    ['magic_square_3x3_8letters', 271_336_623n, 8],
    ['magic_square_3x3_strict_9of9_b10', 1_204_756_210_389n, 11],
  ]) {
    const square = primes(id);
    assert.deepEqual([...new Set(magicLines.map(line => sum(line.map(index => square[index]))))], [total], id);
    assert.deepEqual([...new Set(square.map(sortLetters))].map(letters => letters.length), [letterCount], id);
  }
  assert.equal(new Set(primes('magic_square_3x3_strict_9of9_b10').map(sortDigits)).size, 9);

  for (const feature of featured.filter(entry => entry.layout === 'quartet_grid')) {
    const expected = feature.bases.flatMap(base => [1, 3, 7, 9].map(ending => BigInt(feature.prefix400) + BigInt(base + ending)));
    assert.deepEqual(primes(feature.id), expected, feature.id);
  }
  const quartetBases = features.quartet16_4l_sym_210454942216.bases;
  assert.equal(quartetBases[0] + quartetBases[3], quartetBases[1] + quartetBases[2]);
  const longBases = features.sixteen_primes_3letters.bases;
  assert.deepEqual(longBases.slice(1).map((base, index) => base - longBases[index]), [120, 120, 210]);
  primeIn('quartet24_6q_k2_821', 827);
  primeIn('twelve_primes_k39', 15_737);

  const reflected = primes('mirror_23_pairs_1050');
  const center = BigInt(features.mirror_23_pairs_1050.centerVal);
  assert.equal(reflected.length / 2, 23);
  for (const [index, prime] of reflected.entries()) {
    assert.equal(prime + reflected.at(-1 - index), 2n * center);
  }
  primeIn('mirror_23_pairs_1050', 2n * center - 997n);
});

test('Los cubos y penteractos respaldan las diferencias, vecinos y huecos de las fichas', () => {
  const strict = features.penteract_5d_26_32.vertices5d;
  assert.equal(strict.length, 32);
  assert.equal(strict.slice(0, 16).filter(v => v.isPrime).length, 15);
  assert.equal(strict.slice(16).filter(v => v.isPrime).length, 11);
  for (let index = 0; index < 16; index++) {
    assert.equal(BigInt(strict[index + 16].val) - BigInt(strict[index].val), 20_448_985_990_559_994n);
  }

  const compact = features.penteract_5d_12d_25_32.vertices5d;
  assert.equal(compact.length, 32);
  assert.equal(compact.filter(v => v.isPrime).length, 25);
  assert.ok(compact.every(v => String(v.val).length <= 12));
  assert.deepEqual(compact.slice(0, 4).map(v => v.isPrime), [true, true, false, true]);
  for (let index = 0; index < compact.length; index += 2) {
    assert.equal(BigInt(compact[index + 1].val) - BigInt(compact[index].val), 8_399_592_000n);
  }

  const uniform = primes('hypercube_4d_uniform12_123831797179');
  assert.equal(uniform.length, 16);
  assert.ok(uniform.every(value => String(value).length === 12));
  assert.equal(uniform[1] - uniform[0], 99_999_900n);
  const tenLetter = primes('hypercube_4d_823251199');
  assert.equal(tenLetter.length, 16);
  assert.deepEqual([...new Set(tenLetter.map(sortLetters))].map(letters => letters.length), [10]);
  assert.equal(tenLetter[8] - tenLetter[0], 999_999_000n);

  const mirrorCube = primes('tesseract_k1_pure_570');
  assert.deepEqual([1, 2, 4, 8].map(i => mirrorCube[i] - mirrorCube[0]), [22n, 30n, 84n, 90n]);
  assert.equal(mirrorCube[9], 569n);
  assert.equal(mirrorCube[6], 571n);
  for (const [index, prime] of mirrorCube.entries()) {
    assert.equal(prime + mirrorCube[index ^ 15], 1_140n);
  }
  primeIn('tesseract_k1_pure_570', 577);

  const box = primes('box32_k1_3letters');
  assert.equal(box.length, 32);
  for (let index = 0; index < box.length; index += 4) {
    assert.deepEqual(box.slice(index, index + 4).map(value => value - box[index]), [0n, 42n, 18n, 60n]);
  }
  for (let index = 0; index < 4; index++) assert.equal(box[index + 4] - box[index], 12n);

  const maybeCube = [...features.broken_cube_47.primes, features.broken_cube_47.missing[0].number].sort((a, b) => a - b);
  assert.equal(maybeCube[5], 47 * 15_173);
  assert.deepEqual([maybeCube[5 ^ 4], maybeCube[5 ^ 1], maybeCube[5 ^ 2]], [113_731, 711_133, 733_111]);
  const broken = features.broken_cube_2;
  assert.equal(broken.missing[0].number, 67 * 71 * 131);
  const reversedCube = [...broken.primes, broken.missing[0].number].sort((a, b) => a - b);
  for (const [index, value] of reversedCube.entries()) {
    const written = String(value);
    assert.equal(String(reversedCube[index ^ 7]), written.slice(3) + written.slice(0, 3));
  }
});

function permutations(digits) {
  if (digits.length === 0) return [''];
  return [...new Set(digits)].flatMap(digit => {
    const index = digits.indexOf(digit);
    const rest = digits.slice(0, index) + digits.slice(index + 1);
    return permutations(rest).map(tail => digit + tail);
  });
}

function isPrime(value) {
  if (value < 2 || (value % 2 === 0 && value !== 2)) return false;
  for (let factor = 3; factor * factor <= value; factor += 2) {
    if (value % factor === 0) return false;
  }
  return true;
}

test('El solitario y la megafamilia se comprueban enumerando las permutaciones de sus cifras', () => {
  const singleton = features.solitaire_9d_101001001.primes[0];
  const sameLength = permutations(String(singleton)).filter(value => value[0] !== '0').map(Number);
  assert.deepEqual(sameLength.filter(isPrime), [singleton]);
  assert.equal(sortDigits(11 * 10_000_001), sortDigits(singleton));

  const giant = features.giant_8d_no8.primes;
  const giantPrimes = permutations('12345679').filter(value => /[1379]$/u.test(value)).map(Number).filter(isPrime);
  assert.equal(giantPrimes.length, 4_333);
  assert.deepEqual(giant.filter(value => !giantPrimes.includes(value)), [], 'Candidatos compuestos en giant_8d_no8.primes');
  assert.ok(giant.at(-1) - giant[0] > 85_000_000);
});

test('Las figuras de pocas cifras conservan las relaciones de letras, posiciones y espejos', () => {
  const a = 367_949n;
  const b = 767_549n;
  for (const value of [a, b]) primeIn('t_bridge_12', value);
  assert.equal(b / 1000n - a / 1000n, 400n);
  assert.equal(a % 1000n - b % 1000n, 400n);
  assert.notEqual(sortDigits(a), sortDigits(b));
  assert.equal(new Set(primes('t_bridge_12').map(sortLetters)).size, 1);

  const square = primes('quartet_ikaz');
  assert.equal(square[0] + square[3], square[1] + square[2]);
  assert.equal(square[1] - square[0], square[3] - square[2]);
  const pivot = features.quartet_shin_pivot.primes.map(String);
  assert.ok(pivot.every(number => number[2] === '3'));
  assert.equal(pivot[1], pivot[0][0] + pivot[0][4] + pivot[0].slice(2, 4) + pivot[0][1]);

  for (const [id, digits] of [['seeds_2357', '2357'], ['tzeruf_281', '128'], ['kabbalah_137', '137']]) {
    assert.deepEqual(permutations(digits).map(Number).filter(isPrime).sort((a, b) => a - b), features[id].primes);
  }
  assert.equal(permutations('2357').filter(number => /[37]$/u.test(number)).length, 12);
  assert.equal(sortDigits(812), sortDigits(281));
  assert.equal(371, 7 * 53);
  const arithmetic = primes('arith_1487');
  assert.ok(arithmetic.every(value => sortDigits(value) === sortDigits(1487)));
  assert.equal(4_817 - 1_487, 8_147 - 4_817);
  primeIn('arith_1487', (1_487n + 8_147n) / 2n);
  const genesis = features.genesis_37_73.primes;
  for (let index = 0; index < genesis.length; index += 2) {
    assert.equal([...String(genesis[index])].reverse().join(''), String(genesis[index + 1]));
  }
  const orderedPrimes = Array.from({ length: 97 }, (_, index) => index + 1).filter(isPrime);
  assert.equal(orderedPrimes.indexOf(37) + 1, 12);
  assert.equal(orderedPrimes.indexOf(73) + 1, 21);
  assert.equal(37 * 73, 2_701);
});

test('El contexto del observatorio ancla la consulta en la ficha del idioma y la figura seleccionada', () => {
  const messages = { es: '¿Qué tiene de raro esta constelación?', en: 'What stands out about this constellation?' };
  for (const id of Object.keys(features)) {
    for (const lang of languages) {
      const { text } = contextFor(lang, 'observatory', messages[lang], id);
      const card = guides[id][lang];
      assert.ok(Buffer.byteLength(text) <= 12_000, id + '/' + lang);
      for (const field of textFields) {
        assert.ok(text.includes(card[field]), [id, lang, field].join('/'));
      }
      assert.ok(!text.includes(guides[id][lang === 'es' ? 'en' : 'es'].distinctive), id + '/' + lang);
    }
  }
  const id = 't_bridge_12';
  assert.ok(!contextFor('es', 'observatory', messages.es, 'desconocida').text.includes(guides[id].es.distinctive));
  assert.ok(!contextFor('es', 'home', messages.es, id).text.includes(guides[id].es.distinctive));
});
