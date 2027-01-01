# whyNot · A 4D observatory of primes, gematria and permutations

[Español](./README.md) · **English**

[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25675080.svg)](https://doi.org/10.5281/zenodo.25675080)

> *What if the number line flattens the integers? What patterns might we see if we could group them in more dimensions and watch them change over time?*

**whyNot** is a recreational mathematics lab. What happens if we take 97 off the number line and use 9 and 7 as coordinates? We call this **unfolding the number line**. Explore all **50,847,534 primes** below `1,000,000,000`, write them in gematria and compare the shapes they form. Each number supplies its own coordinates. For numbers up to nine digits long, we use three blocks of hundreds, tens and ones (`CDU״CDU׳CDU` in the original notation).

- [Open the live 3D/4D observatory in English](https://whynot.moshito.work/?demo=1&lang=en) · [Start on the home page](https://whynot.moshito.work/?lang=en)
- **Official preprint on Zenodo (CERN)** · Moises Swiczar, *Prime Hilbert cubes with fixed Hebrew letter movements* · [DOI 10.5281/zenodo.25675080](https://doi.org/10.5281/zenodo.25675080)
- **A hypercube of 16 primes sharing the same ten letters** · [English](https://whynot.moshito.work/hipercubo/en/) · [Español](https://whynot.moshito.work/hipercubo/)
- **Prime hypercubes in arbitrary dimensions** · [English](https://whynot.moshito.work/dimension-arbitraria/en/) · [Español](https://whynot.moshito.work/dimension-arbitraria/)
- **3×3 magic squares of nine primes sharing the same letters** · [English](https://whynot.moshito.work/cuadrado-magico/en/) · [Español](https://whynot.moshito.work/cuadrado-magico/)
- **Disjoint sums with the 22 Hebrew letter values** · The seven primes with disjoint shortest representations and the unique gap at 1200. [English PDF](sumas-disjuntas/disjoint-sums.pdf) · [PDF en español](sumas-disjuntas/sumas-disjuntas.pdf) · [Interactive article and verification](sumas-disjuntas/)

- **Column rankings for 400, 1,495 and 613.** We counted the same 3,230,165 primes in four ranges. The leader changed in all three grids. In the width-400 grid, remainder 299 placed third, ninth and fifth in the three highest ranges. [English article](investigacion/guimel/historia-160/en/index.html#ranking-comparado) · [Español](investigacion/guimel/historia-160/index.html#ranking-comparado) · [Report and data in Spanish](investigacion/guimel/ranking-400-1495-613/INFORME.md).

## Home page, observatory and assistant · v3.3.26

In [Play with the 22 letters](https://whynot.moshito.work/?lang=en#sumas), build a second sum for 613 or any of the other six primes. You can use a tile more than once in your sum. The second challenge asks where the pattern breaks for 1,200. Both run in the browser without calling the assistant.

The bilingual home page follows 97 from the number line to a grid of tens and ones. Choose **Listen and play** for a narrated introduction. **Open the observatory** starts a six-step tour in [English](https://whynot.moshito.work/?demo=1&lang=en) or [Spanish](https://whynot.moshito.work/?demo=1&lang=es). Use **ES / EN** to switch the language of the guide, number and word explorer, filters and lab panels without losing your place or your selection.

To start with a puzzle, open [the seven-prime cube](https://whynot.moshito.work/?feat=broken_cube_47&lang=en) and tap the red corner. Why does 713,131 break the pattern? You can also go straight to [97](https://whynot.moshito.work/?q=97&lang=en) or [the 16-prime hypercube](https://whynot.moshito.work/?feat=hypercube_4d_823251199&lang=en).

In **Ask or play**, try “Show me 37 on the number line,” “Now separate its digits,” “How many quartets can I get with five letters?” or “I want to play with a cube.” In the hypercube article, “Turn on axis A” changes the explorer. Games check answers on your device. Read-aloud uses the voices available locally. Optional dictation depends on your browser.

The five-step introduction to 97 includes hints and the cube with seven prime corners. Try “Show me 25/32” in the chat. Switch cubes and tap a corner to see its value and whether it is prime or composite. You can minimize the conversation and pick it up again on the same page.

In the [observatory](https://whynot.moshito.work/?demo=1&lang=en), type in **Ask about this line…** or tap 97 and choose **Ask about this point**. The conversation appears beside the scene on a desktop and below it on a phone. **How to read it** explains the symbols, the 22 Hebrew letters, the floor of a number and how exact counts differ from a visual sample.

Choose **Play** to answer by tapping an option or typing A, B or C. Each figure has a challenge and a hint. Progress is saved in the browser when local storage is available and shared between English and Spanish. The game buttons and symbol guide require no AI requests. All typed answers go through inference. When you send a question, DeepSeek receives the current scene and recent conversation. If the connection drops, you can reconnect in the chat.

**Constellations** offers 27 figures. Each card explains what makes the figure unusual, asks an open question and offers a challenge. Tap a point to pause the motion and see a note about that number. Choose **Ask about this point** to discuss it in English or Spanish. The assistant remembers your selection and can switch views, highlight a composite number or move to the next point. Help is also available in the discoveries, letter floors and digit counts panels.

**Figure**, **Digits**, **9 sheets** and **Number line** rearrange the same points. Digits uses the last three digits as coordinates. On the nine sheets, the angle shows the digital root and the radius follows the rank of each number by value. Different numbers can overlap in a projection. The catalog shows eight members of the family of 4,333 primes formed by rearranging 12345679. Run `node --test tests/constelaciones.test.mjs` to check the census and bilingual cards.

The figures, symbol key and game buttons work from static files. For AI chat and the private inbox for research ideas, see [assistant setup](server/README.md). TypeSafe Jev runs through DigitalOcean Serverless Inference, and DeepSeek answers through its direct API. Keys stay outside the public web directory. The interface uses predefined actions and never executes generated code.

## Research on prime hypercubes

How many primes can you make by rearranging the same Hebrew letters? The studies below include data and programs for repeating the checks. The observatory's full prime catalog covers one to nine digits. The team calculated longer examples separately. The linked research notes are in Spanish.

- [Three dimensions](investigacion/hipercubos/tres-dimensiones/por-que-se-rompe-el-cubo.md) · Explore the 9,720 six-digit cubes and the rules for swapping letters.
- [Four dimensions](investigacion/hipercubos/INFORME.md) · The census covers numbers up to ten digits and a 16/16 tesseract with ten fixed letters (`823,251,199` → `1,999,020,253`).
- [Five dimensions](investigacion/hipercubos/quinta-dimension/CINCO.md) · Compare the 32 explicit sums, the block-based existence proof for `135` digits and the experiment with two alephs. The proof establishes existence without listing the vertices.
- [5D records (26/32) and uniform 4D tesseracts in the 12–18 digit search](investigacion/rango-12-a-18-cifras/INFORME.md) · The explicit 5D record has **26 primes in 32 corners with five strictly fixed moves** (`21,619,742,597` → `20,449,707,590,002,211`, 14 letters `אבזטיכמצקרשתתת`). A compact four-block example reaches **25/32** (`11,023,959,677` → `959,673,011,027`). The search also found **11 strict 4D tesseracts with a 12-digit prime at every corner**, starting at `123,831,797,179`. The study estimates a transition around 33–34 digits for 32/32. [The verification script](investigacion/rango-12-a-18-cifras/verificar_records_5d_4d.py) checks the explicit examples by integer division.
- [Arbitrary dimensions](investigacion/dimension-arbitraria/INFORME.md) · The prime number theorem and a 1964 result of Erdős give an unconditional proof. For every `d ≥ 1`, infinitely many hypercubes have `2ᵈ` prime vertices with identical collections of blocks and Hebrew letters, counting repetitions. [Verification using exact rational arithmetic and explicit constructions](investigacion/dimension-arbitraria/verificar_teorema.py).
- [Review of prime quartets of the form `400k + {1,3,7,9}`](investigacion/cuartetos/REVISION-CARBON.md) · An independent audit of trial 8,032 includes a faster exact search (`0.34 ms`) and a blind test of the predictive value of the letters.
- [Twelve simultaneous primes with `k·ת` and two more letters](investigacion/doce-primos/INFORME.md) · A proof modulo 21 limits the pattern to three quartets. The search through 20 trillion prefixes found seven cases and [84 verified primes](investigacion/doce-primos/PRIMOS.md), up to `7,892,638,744,630,309`.
- [Sixteen simultaneous primes with `k·ת` and three more letters](investigacion/tres-letras/INFORME.md) · Four quartets occur at `k = 3,215,009,637,779`, with bases `20, 140, 260, 470`. The modular upper bound is six quartets (24 primes). The study also gives [23 mirror pairs around 1,050](investigacion/tres-letras/EJEMPLOS.md) and proves that every prime `> 401` can be written as `k` copies of `ת` followed by exactly three Hebrew letters.
- [A symmetric tesseract at k = 1, a box of 32 primes, four-letter endings and 5D bounds](investigacion/nuevos-hallazgos/INFORME.md) · At `k = 1`, a symmetric 4D tesseract spans 457–683 around 570 with no extra `ת`, and an `8×2×2` box holds 32 primes. Three ending letters rule out a 6D cube of 64 primes. Four allow at most nine quartets (36 primes). An exhaustive search establishes the 5D optima with fixed letters, `22/32` below `10⁹` (smallest strict starting value `21,584,533`) and `24/32` below `10¹⁰`. Exact rational calculations lower the sufficient digit counts from 135 to 129 and from 300 to 294.
- [Four letters after ת and general bounds on simultaneous primes](investigacion/cuatro-letras/INFORME.md) · The search covered 13,130 families of 20 primes up to 20 trillion copies of `ת` and the top 200 up to `10¹⁵`. It found the first four perfectly symmetric quartets (16 primes, `k = 210,454,942,216`) and the first four with no extra `ת` (`k = 495,476,754,128`). At `k = 1` it found 139 primes, including a box of 48 primes. At `k = 2` it found 39 mirror pairs (78 primes). The study includes a table of upper bounds for $L \ge 1$ and an [exact verifier](investigacion/cuatro-letras/verificar_cuatro_letras.py).
- [3×3 magic squares of nine primes sharing the same Hebrew letters](investigacion/cuadrados-magicos/INFORME.md) · The exhaustive census found no examples up to six digits. Below `10⁹`, it found none in Sofit and **exactly three in classical gematria**. The smallest magic sum, `271,336,623`, uses only eight letters (`אהממצקתת`). With four blocks below `10¹²`, the search found 149 strict magic squares in which each step moves one `ת`. The example starting at `1,185,803,863` spans nine different decimal digit families. The one starting at `100,069,822,841` has twelve digits in every cell. [Exact verifier](investigacion/cuadrados-magicos/verificar_cuadrados_magicos.py).
- [The 22-column space of shortest additive spellings](investigacion/espacio-vertical-22/INFORME.md) · Assign one column to each letter (`א = 1` through `ת = 400`) and add values without place weights. The floor is the shortest length $L_{\min}(N) = \lfloor N/400\rfloor + w(N \bmod 400)$, where $w$ counts nonzero digits in the remainder. Each floor $L \ge 3$ holds 400 integers, with 160 prime candidates. In the canonical spelling of primes, three columns stay empty (`ד = 4, ו = 6, ח = 8`). The first 21 columns are binary, and only `ת` can repeat. The census classifies 50,847,534 primes, with four single-letter seeds and four forms whose candidate shares are 2.5%, 22.5%, 7.5% and 67.5%. Floor 3 had the most primes (70, including 49 with a unique shortest spelling). The first complete Form I quartet occurs at `L = 620`. Among floors from 3 up in the census, the lowest observed count was five primes, first at `L = 902,562`. [Exact verifier](investigacion/espacio-vertical-22/verificar_espacio_vertical.py).
- [Prediction in 22 coordinates](investigacion/prediccion-22/INFORME.md) · Six rules were compared across 300,000 intervals. Arithmetic reproduced the shortest-path filters. A specially constructed floor has a single 299-digit prime in the gimel position. [Proofs](investigacion/prediccion-22/DEMOSTRACIONES.md) and [data](investigacion/prediccion-22/datos/).
- [The next prime in the gimel position](investigacion/guimel/INFORME.md) · Two trials studied numbers with remainder 3 modulo 400. In the second, a sieve and a Fermat test predicted a jump of 13 floors. Independent checks confirmed the 299-digit prime and ruled out all 12 preceding candidates.
- [Three-letter symmetries and primality](investigacion/simetria-tres-letras/INFORME.md) · Each of the 215 candidate sums can yield both primes and composites. The experiment compares filters on 399,839 integers and checks the results with an independent sieve.
- [Aleph and bet in primality tests](investigacion/alef-y-bet/INFORME.md) · The study revisits the five original cases and seven more up to 100 million. It explains why base 1 gives no information and when a base-2 result needs confirmation.
- [Testing primality by grouping floors](investigacion/grupos-de-pisos/INFORME.md) · An exact test uses $\lfloor\log_4 n\rfloor$ groups of consecutive lengths. See [how to calculate a group without visiting every floor](investigacion/grupos-de-pisos/franjas.py) and [the limits of three periodic groups](investigacion/grupos-de-pisos/tres-clases/DEMOSTRACION.md). The comparison covers 9,999 integers and one nine-digit prime.
- [The quartet rule](investigacion/ley-cuartetos/LEY.md) · The first prime to block the progression 3, 6, 9 is 19 with five letters, 17 with six letters and 13 from seven letters onward. See [modular maxima through fifteen letters](investigacion/ley-cuartetos/INFORME.md) and [the growth rate](investigacion/ley-cuartetos/ASINTOTICA.md).

For an independent review, start a new conversation with the [prompt for Claude](investigacion/hipercubos/PROMPT-CLAUDE.md) before reading the report.

## Run locally

To include the assistant and inbox endpoints, run `npm run dev` with Node.js 22 and open the [local site](http://127.0.0.1:8470/?lang=en). The explorer and game buttons work without credentials. Chat requires DeepSeek.

Run `npm test` to check the server with simulated responses, context, links and game arithmetic. With `playwright-core` and its browser installed, run `node tools/probar-portada.cjs` against the local site with simulated providers and speech. Set `WHYNOT_WEBKIT=1` to select WebKit.

The static site needs no build step. Three.js is bundled in `vendor/`, so you can serve it directly or use GitHub Pages.

```bash
python3 -m http.server 8470
```

Then open [localhost on port 8470](http://localhost:8470/?lang=en).

## What's in the project

- **4D WebGL planetarium** (`index.html`, `planetarium.js`, `gematria.js`, `audio.js`, `app.js`)
  - **Unfold the number line on the GPU.** Shaders smoothly transform the 1D line into three geometries based on the data. Explore the **gematria cube**, **nine digital-root sheets** (*Mispar Katan*, where primes above 3 never land on sheets 3, 6 or 9) and **22 vertical letter columns**. The last view combines the alphabet (`א..ת`), the minimum-length floor $L_{\min}$ and Forms I–IV. The interactive floor explorer (`#vertical22Modal`) accepts floor numbers up to 20 digits long.
  - **A fourth dimension through time, permutations and sound.** A wheel inspired by *Sefer Yetzirah* cycles through permutations. Pythagorean chords mark primes and hollow pulses mark composite corners.
  - **Number or word explorer and Hebrew keyboard.** Look up numbers including the full `1..999,999` range or enter a Hebrew word. Explore letter permutations (*tzerufim*), related primes and hidden connections.
- **Complete gematria tables and datasets**
  - `primos_guematria.md` / `.json` cover all 1,229 primes with one to four digits. The 143 three-digit primes form 86 families, and the 1,061 four-digit primes form 336 families.
  - `primos_5_cifras_guematria.md` / `.json` list the 8,363 five-digit primes in 1,109 families, including 103 solitary primes. All three counts are prime. The tables also show symmetric `2×2` quartets.
  - `primos_6_cifras_guematria.md` / `.json` list the 68,906 six-digit primes in 2,967 families, broken cubes with seven prime corners and **hidden bridges formed by ת**. Compare `347,969 שמז׳תתקסט` and `547,769 תקמז׳תשסט`. Their decimal digits differ, yet they share exactly the same Hebrew letters.
