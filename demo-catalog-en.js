// English copy for the original explorer. Keep all geometry, exact integers
// (including decimal strings beyond Number.MAX_SAFE_INTEGER) and IDs in the JSON.
const card = (title, category, subtitle, insight) => ({ title, category, subtitle, insight });
const cards = {
  vertical_floor3_70primes: card(
    'Floor 3 holds the record with 70 primes',
    '22 columns · Additive gematria',
    'From 113 (קיג) to 809 (תתט), all 70 need three letters. For 49, the shortest combination is unique. Columns ד, ו and ח are empty.',
    'Add the letter values regardless of order. For N = 400q + r, the shortest spelling takes L = q + w(r) letters, where w(r) is the minimum for the remainder. Each floor from L = 3 on contains 400 integers and 160 candidates coprime to 10. Floor 3 had the most primes in the search below one billion.'
  ),
  magic_square_3x3_8letters: card(
    'Nine primes, eight letters and a 3×3 magic square',
    'Magic square · Below one billion',
    'The same eight letters (אהממצקתת) spell all nine primes. Each of the three rows, three columns and two diagonals adds up to 271,336,623.',
    'Only four of those eight lines pass through the center. Among 50,847,534 primes below one billion, the search found three such squares in classical gematria and none in Sofit. This square has the smallest sum. The classical spelling of 800 uses two copies of ת, so one can move at a time. Sofit uses a single ף.'
  ),
  magic_square_3x3_strict_9of9_b10: card(
    'A 3×3 magic square in nine decimal families',
    'Moving one ת at a time · 11 letters',
    'Every cell uses the same eleven letters (אגגהספקתתתת). Every row, column and main diagonal adds up to 1,204,756,210,389.',
    'The two steps that generate the nine numbers, +399,600,000 and +399,999,999,600, each move one ת (400) between blocks. All nine numbers share one Hebrew letter family, yet rearranging the decimal digits of any cell never produces another cell.'
  ),
  penteract_5d_26_32: card(
    '5D cube · 26/32 prime corners',
    '5D record in this search · Five fixed moves',
    'Five moves rearrange the same 14 letters (אבזטיכמצקרשתתת). The numbers range from 21,619,742,597 to about 20.45 quadrillion.',
    'With the fifth switch off, 15 of the 16 corners are prime and have 11 or 12 digits. Add 20,448,985,990,559,994 to each number and 11 of the 16 new corners are prime. Together that makes 26 out of 32 (81.25%). The 32 numbers belong to nine decimal digit families.'
  ),
  penteract_5d_12d_25_32: card(
    'Compact 5D cube · 25/32 prime corners',
    'Four blocks · A combined move',
    'From 11,023,959,677 to 959,673,011,027, each corner uses the same 13 letters (אגזטיכנעקרתתת) and at most 12 digits.',
    'With four blocks, moving hundreds separately from tens and ones gives a ceiling of 24 prime corners. Moving ת (400) together with the pair א and ט on one axis gives a step of 8,399,592,000 and reaches 25 primes. The 32 corners span nine decimal digit families.'
  ),
  hypercube_4d_uniform12_123831797179: card(
    '4D cube · 16/16 corners are 12-digit primes',
    '4D cube · Four fixed moves',
    'From 123,831,797,179 to 729,173,591,437, all 16 primes share 14 letters (אגזטכלעצקקשתתת) across six decimal digit families.',
    'The search found no all-prime tesseract with four fixed moves and exactly ten digits at every corner. It found eleven with twelve digits. This one has the smallest starting value. The one from 271,593,364,817 to 591,667,714,073 has the smallest upper endpoint.'
  ),
  quartet16_4l_sym_210454942216: card(
    'Sixteen symmetric primes with four ending letters',
    '4D cube · Four quartets',
    'Start with 210,454,942,216 copies of ת. The row bases 30, 240, 630 and 840 rise by 210, then 390, then 210 again.',
    'With three ending letters, the search found no match in 56 symmetric families up to k = 10¹⁵. With four, the bases satisfy 30 + 840 = 240 + 630 = 870. The same 16 primes form four quartets and an additive 4D cube centered on 84,181,976,886,840.'
  ),
  quartet24_6q_k2_821: card(
    'Six complete quartets from 821 to 3,469',
    '24 primes · Two copies of ת and nine more letters',
    'The row bases are 20, 680, 1,070, 1,280, 2,450 and 2,660. The last quartet adds 3,461, 3,463, 3,467 and 3,469.',
    'With four ending letters, the search found no five-quartet case in 20 trillion prefixes. The Hardy–Littlewood estimate was 0.004 cases. With eight ending letters, k = 2 already gives five quartets from 821 to 3,259. A ninth letter allows six quartets at the same k.'
  ),
  tesseract_k1_pure_570: card(
    'A symmetric 4D cube centered on 570',
    'One initial ת · No extra ת',
    'Start with 400 and add three letters worth less than 400 in total. Four steps of 22, 30, 84 and 90 give 16 prime corners from 457 to 683.',
    'Allowing endings beyond the usual quartet pattern of 1, 3, 7 and 9 gave 142,502 admissible 4D patterns without an extra ת. This example appears at k = 1. The twin primes 569 and 571 are opposite corners, one unit on either side of 570.'
  ),
  box32_k1_3letters: card(
    'An 8×2×2 box of 32 primes',
    'One initial ת · Three ending letters',
    'Eight parallel rectangles have the same two steps, +18 and +42. Their prime corners range from 449 to 881.',
    'Add each of 49, 61, 199, 201, 291, 301, 369 and 421 to 400. From each starting point, take either step, both steps or neither. The eight rectangles give 32 distinct primes.'
  ),
  sixteen_primes_3letters: card(
    'Sixteen primes with three ending letters',
    'Four quartets · 16 digits',
    'Start with 3,215,009,637,779 copies of ת. The four row bases are 20 (י + י), 140 (מ + ק), 260 (ס + ר) and 470 (ע + ת).',
    'This was the only case in the first 20 trillion prefixes. Two jumps of 120 put the first 12 primes symmetrically around 1,286,003,855,111,745. The fourth row jumps by 210 = 2 × 3 × 5 × 7. Since 470 = 400 + 70, it uses one more ת, then ע and one of א, ג, ז or ט.'
  ),
  twelve_primes_2letters_c1: card(
    'Twelve primes with two ending letters',
    'Three quartets · Proven maximum for two letters',
    'After 3,925,939,957,153 copies of ת, choose ס, צ or ש (60, 90 or 300), then one of א, ג, ז or ט.',
    'The possible remainders modulo 21 rule out a fourth quartet in this pattern. The search across 20 trillion prefixes found seven cases, with 84 verified primes up to 7,892,638,744,630,309. This is the first case and neither ending letter is ת.'
  ),
  hypercube_4d_823251199: card(
    '4D cube · 16/16 prime corners',
    'Tesseract · Ten letters',
    'Four independent moves rearrange the same ten letters (אגטכנצקרתת) to give 16 primes from 823,251,199 to 1,999,020,253.',
    'Swap ג and ט, rotate כ, נ and צ, swap ק and ר, or move א from the thousands block to the billions block (+999,999,000). Each move can be on or off. The 2 × 2 × 2 × 2 combinations form the 16 corners of a tesseract.'
  ),
  twelve_primes_k39: card(
    'Twelve primes with just 39 copies of ת',
    'Three ending letters · Five digits',
    'Start with 39 × 400 = 15,600. Add יל, לק or סת and then one of א, ג, ז or ט to form three complete quartets.',
    'Here k is only 39. The quartets run from 15,641 to 15,649, from 15,731 to 15,739 and from 16,061 to 16,069. Across all possible three-letter endings for this prefix, there are 57 primes.'
  ),
  mirror_23_pairs_1050: card(
    'Twenty-three prime pairs mirrored around 1,050',
    '46 primes · Each pair sums to 2,100',
    'Two copies of ת give 800. Add three letters to find prime pairs at equal distances on either side of 1,050.',
    'Each pair adds up to 2,100 = 10 × 210, a multiple of 2, 3, 5 and 7. If a number avoids all four divisors, its reflection does too. The reflection could still have a larger divisor, so each prime needs checking.'
  ),
  solitaire_9d_101001001: card(
    'The first solitary nine-digit prime, 101,001,001',
    'Nine digits · A family of one',
    'Among 45,086,079 nine-digit primes, only 68 have no other nine-digit prime in their permutation family.',
    'Rearrange the four ones and five zeros in 101,001,001 without starting with zero. Every other arrangement is composite. In Hebrew blocks, קא״א׳א uses only aleph and qof.'
  ),
  giant_8d_no8: card(
    'The largest eight-digit family leaves out 8',
    'Eight digits · 4,333 primes',
    'The digits from 1 to 9 add up to 45, a multiple of 3. Remove 8 and the sum becomes 37. Rearranging the remaining digits yields 4,333 primes.',
    'The points show a sample of this family. Its smallest prime is 12,345,769. At the other end, the digits 1, 2, 3, 4, 5, 6, 7 and 9 in descending order give the prime 97,654,321 (צז״תרנד׳שכא).'
  ),
  t_bridge_12: card(
    'The hidden bridge made by ת',
    'Twelve primes · Six digits',
    'Compare 347,969 and 547,769. Their decimal digits differ, but both use the same eight Hebrew letters (זטמסקשתת).',
    'Split 367,949 into 367 and 949. Move one ת (400) across the thousands mark (׳) and the blocks become 767 and 549. The result, 767,549, is another prime with exactly the same letters.'
  ),
  broken_cube_47: card(
    'The “maybe” cube · 7/8 prime corners',
    'Seven out of eight · Six digits',
    'In this 2×2×2 cube, 713,131 is the only composite corner. One factor is 47, the value of אולי, Hebrew for “maybe.”',
    'Swap the pairs ק and ן, י and ל, and א and ג to make eight corners from the same six letters (אגילןק). No six-digit cube in this search had eight prime corners. Here the eighth corner is composite because 713,131 = 47 × 15,173.'
  ),
  broken_cube_2: card(
    'The mirror cube · 7/8 prime corners',
    'Seven out of eight · Six digits',
    'Swap the pairs ק and ם, כ and ס, and ג and ז. The only composite corner is 623,167 = 67 × 71 × 131.',
    'The composite corner has three distinct prime factors. The word בינה (“understanding”) has value 67 and יונה (“dove”) has value 71. The third factor, 131 (קלא), reads the same forwards and backwards.'
  ),
  quartet_ikaz: card(
    'Four primes in a 2×2 square',
    'Five-digit quartet · אזיכ',
    'The four corners יא׳כז, יז׳כא, כא׳יז and כז׳יא are all prime and share the same four letters.',
    'Swap י with כ or א with ז. Each move leads to another prime. Take both moves from 11,027 in either order and you reach 27,011.'
  ),
  quartet_shin_pivot: card(
    'A quartet with ש at its center',
    'Five-digit quartet · גזילש',
    'The letter ש (300) stays in place while the pairs י and ל, and ג and ז, trade places.',
    'Look for the blocks 13 (יג), 17 (יז) and 37 (לז). The middle digit stays 3 in all four primes because the hundreds letter ש never moves.'
  ),
  seeds_2357: card(
    'Four prime seeds grow into eight primes',
    'Four digits · ב, ג, ה, ז',
    'Rearrange the four single-digit primes 2, 3, 5 and 7. Eight arrangements give four-digit primes.',
    'Of the 24 possible orders, 12 end in 2 or 5 and must be composite. Of the 12 that end in 3 or 7, exactly two thirds are prime.'
  ),
  arith_1487: card(
    'The 3,330 step from 1,487 to 4,817 to 8,147',
    'Arithmetic progression · Four digits',
    'Eight primes share the same four digits. Three of them form a sequence with a constant step of 3,330.',
    'Check the two jumps. 1,487 + 3,330 = 4,817 and 4,817 + 3,330 = 8,147. Each jump rearranges the digits while keeping the same distance on the number line.'
  ),
  tzeruf_281: card(
    'The turning wheel of 281',
    'Letter permutations · Three digits',
    'The words רפא (“heal”), פאר (“splendor”) and אפר (“ash”) rearrange the same three letters. The digits of 281 also give the prime 821.',
    'There are six ways to order the three letters. All six have the same additive value, 200 + 80 + 1 = 281. Switching digits instead can change the value, as in 281 and 821.'
  ),
  kabbalah_137: card(
    'The triangle of 137, 173 and 317',
    'Digit permutations · Three digits',
    'The letters of קבלה (Kabbalah) add up to 137. Its reciprocal is close to the fine-structure constant in physics.',
    'The triangle links three primes formed with 1, 3 and 7. Try another arrangement, 371 = 7 × 53. The relationship with the fine-structure constant is a numerical coincidence.'
  ),
  genesis_37_73: card(
    'Prime mirrors from 37 ↔ 73 to 79 ↔ 97',
    'Two digits · Reversed pairs',
    'The values 37 (יחידה, “oneness”) and 73 (חכמה, “wisdom”) reverse each other, as do 79 (עט, “pen”) and 97 (זמן, “time”).',
    'The reversal appears twice. The 12th prime is 37 and the 21st is 73. Their product, 37 × 73 = 2,701, equals the gematria of the first verse of Genesis. The largest two-digit prime is 97.'
  ),
};

const meanings = {
  א: 'Aleph · unity / origin', ב: 'Bet · house / duality', ג: 'Gimel · bridge / movement',
  אב: 'Av · father', ה: 'He · breath / window', ז: 'Zayin · axis / cycle of seven',
  דג: 'Dag · fish', חג: 'Chag · festival / circle dance', אחד: 'Echad · one',
  אהבה: 'Ahava · love', טוב: 'Tov · good / light', חי: 'Chai · life',
  חוה: 'Chava · life / Eve', חיה: 'Chaya · living soul', זיו: 'Ziv · radiance',
  יהוה: 'Tetragrammaton · eternal being (13 + 13)', כזב: 'Kazav · falsehood',
  אל: 'El · strength / divinity', לא: 'Lo · no / emptiness', לב: 'Lev · heart (32 paths)',
  יחידה: 'Yechida · oneness of the soul', הבל: 'Hevel · breath / vapor', אם: 'Em · mother',
  גדול: 'Gadol · great', גם: 'Gam · also / together', דם: 'Dam · blood', אדם: 'Adam · human being',
  אולי: 'Ulai · “maybe” (the spirit of whyNot)', גן: 'Gan · garden', אבן: 'Even · stone',
  אחים: 'Achim · siblings', חומה: 'Choma · wall', אין: 'Ayin · nothingness / infinity',
  אני: 'Ani · I (a rearrangement of אין)', בינה: 'Bina · understanding', סוד: 'Sod · secret',
  יין: 'Yayin · wine', יונה: 'Yona · dove', חסד: 'Chesed · grace / kindness',
  חכמה: 'Chochma · wisdom', עט: 'Et · pen', גלים: 'Galim · waves',
  אלהים: 'Elohim · creative forces (86 families)', הטבע: 'HaTeva · nature', גוף: 'Guf · body',
  חנוכה: 'Chanukah · dedication / light', זמן: 'Zman · time (the largest two-digit prime)',
  אלף: 'Aleph / elef · 1 and 1,000 (spelling out א)', ענג: 'Oneg · delight (Sefer Yetzirah)',
  נגע: 'Nega · wound (the same letters as ענג)', קבלה: 'Kabbalah · receiving (1/137 approximates the fine-structure constant)',
  קמט: 'Kemet · fold', אור: 'Or · light', רז: 'Raz · mystery',
  אמר: 'Amar · say / speak (a rearrangement of רמא)', אברהם: 'Avraham · father of multitudes',
  רחם: 'Rechem · womb / compassion', רפא: 'Rafa · heal (281)', פאר: 'Pe’er · splendor (281)',
  אפר: 'Efer · ash (281)', איש: 'Ish · man / person (a rearrangement of שיא)', שיא: 'Si · peak / apex (311)',
  שדי: 'Shaddai · guardian of the gates', משה: 'Moshe · Moses', משיח: 'Mashiach · Messiah',
  נחש: 'Nachash · serpent', שפט: 'Shafat · judge / reconcile (389)', את: 'Et · aleph to tav, beginning to end (401)',
  קדוש: 'Kadosh · sacred', תצא: 'Tetze · you will go out (491)', ישראל: 'Yisrael · Israel (541, a solitary prime)',
  תריג: 'Taryag · the 613 commandments (613 is prime)', כתר: 'Keter · crown', בראשית: 'Bereshit · in the beginning (913)',
};

export function englishFactors(text) {
  return text
    .replace(/\d+(?:\.\d{3})*/g, digits => BigInt(digits.replaceAll('.', '')).toLocaleString('en-US'))
    .replace("'tal vez'", '“maybe”')
    .replace('entendimiento', 'understanding')
    .replace('paloma', 'dove');
}

function formatFactors(vertex) {
  return vertex.factors ? { ...vertex, factors:englishFactors(vertex.factors) } : vertex;
}

export function localizeCatalog(data, lang) {
  if (lang !== 'en') return data;
  const featured = data.featured.map(feature => {
    const translated = { ...feature, ...cards[feature.id] };
    if (feature.missing?.length) translated.missing = feature.missing.map(formatFactors);
    if (feature.vertices5d) translated.vertices5d = feature.vertices5d.map(formatFactors);
    return translated;
  });
  const lexicon = Object.fromEntries(Object.entries(data.lexicon).map(([value, entries]) => [
    value, entries.map(item => ({ ...item, meaning: meanings[item.word] ?? item.meaning })),
  ]));
  return { ...data, featured, lexicon };
}
