import { guides } from './constellation-guide.mjs';

// This filter is shared by the browser and the server. It accepts a bounded
// vocabulary for numbers and whyNot, with explicit short contextual prompts.
const topics = new Set(['home', 'hypercube', 'dimension', 'magic', 'observatory']);

const math = new Set(`
  abscisa abscissa ordenada ordinate cuadricula cuadrícula trazar traza trazos horizontal vertical
  multiplos divisores dimension coordinates values positions posición pares plotting
  aplanar aplanamiento aplana aplanado flatten flattening flattened guimel combinaciones
  2d 3d 4d 5d 6d 7d 8d 9d a4d abaco abacus add added adding addition adds alef aleph alfa algebra
  algebraic algebraica algebraical algebraico alpha amplitud angle angles angulo angulos area areas
  arista aristas arithmetic aritmetica axes axis bands base bases bet binaria binarias binario binary
  binomial binomio binomios block blocks bloque bloques break calcula calculame calcular calculate
  calculation calculations calculo calculos caras casillero casilleros ceiling ceilings cifra cifras
  circle circles circulo circulos clasica clasico classical cociente cocientes column columna columnas
  columns combinacion combinaciones combination combinations combinatoria combinatorics composite
  composites compuesta compuestas compuesto compuestos compute congruence congruencia congruencias
  conjecture conjectures conjetura conjeturas conjunto conjuntos consecutivas consecutive consecutivos
  constelacion constelaciones constellation constellations coord coordenada coordenadas coordinate
  coordinates coprime coprimo coprimos corners cos coseno cosine cotas cuadrada cuadradas cuadrado
  cuadrados cuarteto cuartetos cube cubed cubes cubic cubica cubico cubo cubos decena decenas decimal
  decimales degree degrees densidad derivada derivadas derivative derivatives diagonal diagonales
  diagonals digit digital digits dimension dimensiones dimensions distribucion distribution divide
  divided divides dividi dividime dividir divisibilidad divisibility divisible divisibles division
  divisiones divisor divisores divisors doce dodecaedro ecuacion ecuaciones edge edgelength edges eje
  ejes entera enteras entero enteros equation equations eratostenes erdos escala escalas espiral
  esquinas estadistica euclid euclides euler even evens existencia exponent exponente exponentes
  exponents faces factor factores factorial factoring factorizacion factorizar factorization factors
  fermat fibonacci figura figuras figure figures fila filas floor floors formula formulae formulas
  fraccion fracciones fraction fractions franja franjas funcion funciones function functions gamma gauss
  gematria geometria geometrica geometrico geometry gimel goldbach grado grados graph grid grids grilla
  guematria guimel hebr hebrea hebreas hebreo hebreos hebrew height hipercubo hipercubos hoja hojas
  hypercube hypercubes impar impares increment incremento incrementos increments indices infinita
  infinite infinito infinitos infinity integer integers integral integrales integrals interseccion
  intersection intersections isomorfismo jump jumps lado lados lastdigit lattice layers length letra
  letras letter letters limite limites logarithm logarithms logaritmo logaritmos longitud magic magica
  magicas magico magicos marcas matematica matematicas matematico math mathematics maths matrices matrix
  matriz maxima maximal maximales maximo maximum mcd mean media median mediana menos minima minimo
  minimum minus modular modulo modulos move movement moves multiple multiples multiplica multiplicacion
  multiplicaciones multiplicame multiplicar multiplicate multiplied multiplo multiplos multiply negative
  negatives negativo negativos number numbers numera numeral numeralmente numerals numerica numericas
  numerico numericos numero numeros octaedro odd odds ones par pares patron patrones pattern patterns
  pentagon pentagono penteract penteracto perimeter perimetro permutacion permutaciones permutation
  permutations phi pi piso pisos pitagoras plane plano planos plot poliedro polinomio polinomios
  polynomial polynomials positive positives positivo positivos potencia potencias power powers prima
  primalidad primality primas prime primero primeros primes primo primorial primos probabilidad
  probabilidades probability product producto productos products progresion progresiones progression
  progressions proof proofs proporcion proporciones proportion proportional prueba pruebas puntos
  pythagoras quartet quartets quotient racional racionales radianes radians radio radius raices raiz
  rational rationals record records recreational recreativa recreativas recta rectangle rectangulo
  rectangulos rectas recurrence recurrencia recursion remainder remainders repeticion repeticiones
  residue residues residuo residuos resta restame restaos restar restas resto restos riemann root roots
  rotacion rotaciones rotate rotation rotations row rows salto saltos scale scales secuencia secuencias
  seno sequence sequences serie series set sets sheet sheets simbolo simbolos simetria simetrias
  simetrica simetrico simultaneas simultaneos simultaneous sin sine sinus sofit spiral sqrt square
  squared squares statistics subtract subtracted subtraction sum suma sumame suman sumando sumar sumas
  sume sums superior symbol symbols symmetric symmetries symmetry tabla tablas table tables tan tangent
  tangente tapa tav tavs tens teorema teoremas teseracto teseractos tesseract tesseracts theorem
  theorems times tope triangle triangles triangulo triangulos trigonometria trigonometry ultimo ultimos
  unidad unidades unit units variable variables vector vectores vectors vertex vertice vertices volume
  volumen vuelta vueltas x y z
`.trim().split(/\s+/));

const navigation = new Set(`
  capa capas color colores colors colour colours desafiame falla fallan fail fails gaps gap giro
  highlight hueco huecos llevame senala senalame senalar
  abro arrastrar desaplano girar interruptor interruptores linea modo mover opens prende proba
  turning vuelvo
  veo vemos ves verlo verla verlos verlas miramos miro miras mirar volver volvemos volve mostralo
  mostrarlo mostralos ubicalo ubicarlo desplegarlo verlo ubicar ubico posicionarlo ponemelo
  switch back again displays visualize visualise display take seeing see put move change points
  abre abri abrime abrir abrirme activa activame activar advanced agrupar apaga apagar apagarlo avance
  avancer avanzada avanzado avanzar belong boton botones button buttons camara cambia cambiar cambiarlo
  cambiazo cambio camera captura challenge challenges change changes changing chart choose click clicked
  close coloca comenzar conmutar control controles controls dejar demo desactiva desactivar desafio
  desafios desaplana desaplanado desaplaname desaplanamiento desaplanar descubrimiento desplega
  desplegar despliega dibuja dibujame dibujar dibujo discoveries discovery draw edit elige empecemos
  empiezo encende encender encontramos encontraron end ending endings ends enganche escalar evidence
  evidencia explicame explicamelo explora exploracion explorar explore filter filters filtro filtros
  find findings flatten game games grafica graficame graficar grafico graficos graphs guia guide
  hallazgo hallazgos herramienta hide indaga indagar indica indicame instruccion interactiva interactive
  interactivo investigacion investigaciones investigar investigate investigation juega juego juegos juga
  jugada jugadas jugamos jugar jugas juguemos lab laboratorio laboratory laws leave ley lim limits list
  lista marca marcado mark marked moises mostra mostrame mostran mostrar mostrarme movelo movements
  movimiento movimientos muestra muestre mueve next observatorio observatory opcion opciones open option
  options oracle oraculo page pages pagina paginas panel paneles pantalla paper partilo paso pasos pick
  play playing point points posicion posiciona posiciones position presentation prev previous probar
  probemos propon propone proponer proponerme proponga propongo propose propuesta propuestas puzzle
  puzzles regresa regresar reinicia reiniciame reiniciar reintenta research reset restores reto retos
  return rotar segment seguimos seguir seleccion selecciona select selection separa separalo separame
  separar separemos share show showing shows sigo siguiente siguientes simulacion simulation slider
  split splits submit sugerir swiczar switch switches tab tap teach techo techos toca tocando tocar
  toggle toggled toggleen toggles tool tour try ubica ubicar unfold unfolding usa usar use uso vemos ver
  verlas verlo verlos view views vista vistas visualizar visualizarlo visualize volve volver whynot zoom
`.trim().split(/\s+/));

const support = new Set(`
  ask empty estoy haceme looking missing vacia vacias vacio vacios ven viendo wheres
  ayudo build cada comparala construye created creo did funciona funcionan gives hizo infinitely
  pensa quien vale valen we
  claro genial buena buenas bien listo fijate miralo mira mirar queres animas animate atreves
  intentamos intentar intentarlo probamos probarlo moviendo dorado punto puntos cruza cruce cruces
  cruzan queda quedo llevarlo ahi tocando tocar ubicalo ubicamos intentalo miramos intentas
  sure try trying brilliant great spot notice noticed moving dot dots gold golden there ready
  mostras mostrame pone ponelo mostrarias ponerlo aprender explicarlo ayuda logran tienen especial
  a abajo about above aca accede accomplish acerca acertaste achieved acierta across actualmente after
  afuera again ahora ai al algo algun alguna algunas algunos all alla alli allowed already also am ambas
  ambos an and another answer answers ante anterior anteriores antes any anywhere aparecen aparecieron
  aportar appears apple apples applies approx approximate approximately aprender aprenderlo aprendi
  aprendo aproximadamente are arises arreglar arriba article articulo articulos artificial as assume
  assuming asumamos asume at attempts available away ayuda ayudame ayudas ayuden b back bad based be
  because become been before below between bien bigger billion billions both bottom bounds bring buen
  bueno built busca buscame buscamos buscando buscar buscas but by c calcule calculemos call cambiamos
  can canica canicas cannot cantidad cantidades case cases casi catorce center centered centred centro
  cien cientos cierto cima cinco cincuenta coincide comenta comentame como compara comparalo comparame
  comparar compare comparing comparison complete comprende con conoce conoceis conocen conocer
  conseguimos conseguir conserva conservan conservar consider considerando contain contains contame
  contamos contar contenida contestame contiene contienen continue contrario correct correcta correctas
  correcto correctos correspond corresponde corresponden corresponds count counted counters counts
  criterio criterios cuadrante cual cuales cualidad cuando cuanta cuantas cuanto cuantos cuarenta cuarta
  cuarto cuatro cubre cuenta cuentame cuentan cuenten cuento curiosidad curious d da dale dame dan dar
  data dato datos de debajo decide decidiste decime del demonstracion demonstrate demostra demostracion
  demostraciones demostrada demuestra demuestran dentro descarta descartalo descartamos desconocido
  describe describi describime description desde despacio despues determinar develop developed
  diecinueve dieciocho dieciseis diecisiete diez diferencia diferencias diferente different dime dire
  diremos distingue distinguish distintas distinto distintos distribuyo dividida dividido do does doing
  donde done dos down e each efecto efectos eight eighteen eighty ejemplo ejemplos ejercicio ejercicios
  el eleven ella ellas ellos else empieza en encima encontrar encuentra enlace enlaces enough entendi
  entiende entiendo entre equal equals equivale equivalen equivalent equivalente es esa esas ese eso
  esos especial especiales esta estaban estabas estado estados estamos estan estar estas este esto estos
  estudio estudios ever everyone exact exacta exacto example examples excepto exercise exercises exige
  existe existen expect expected explain explanation explica explicacion explicaciones explicalo
  explican explicarlo explicas expliquen exploraramos extensive face falsa false falso falta faltan
  faltaria favor favorita favoritas favorite favorites favorito favoritos favourite favourites feel
  ficha fichas fifteen fifth fifty final finales finally finds first firstly five fondo for form forma
  formamos formas forms formulario forty found four fourteen fourth frase frente from fue fuente fuentes
  fuera fueran fueron full funcionaria further generacion general generala generaliza generalizar
  generally generate get gets getting give given go going got gracias grades greater group groups grupo
  grupos guess hace hacen hacer hacerme hago hallar happen happens has hasta have having hay he hecha
  hecho hello help helped helping here hi hicieron hicimos hint hints hola horizontal horizontally how
  hundred hundreds i ia idea ideas if im in incluido incluir incluso incluye incluyendo indicate
  indirect information inicio instrucciones instructions inteligencia intenta intentar intention
  intentos interactivas into is it its ive juntos just know la larga largo las le learn learning lee
  leer lees left less let lets likely line link links listo little llaman llega llegamos llegar lleno lo
  logramos logran lograron logro los lower main make makes manera maneras many manzana manzanas map mapa
  maps marble marbles marcan mas masa matematicos mathematical mathematically may mayor mayores me
  meaning measure measures medida medidas medio mejor mejoro menor menores merece mi might mil miles
  million millions millon millones minimas minimos misma mismas mismo mismos mitad much muestran must
  muy n naturally necesario necesarios necesito necessary need neutral new nine nineteen ninety no nos
  nosotros not nota note noventa now nueva nuevas nueve nuevo nuevos nunca ochenta ocho ocurrido of off
  often ok on once one only or orden ordena ordenes origen origin otra otras otro otros out over p para
  parece pareceis parte partes partir pasa pasando passa per perfect perfecto permite permiten pero
  pista pistas place placed plants please plus podemos poder podes podre podria podrias pon pone ponelo
  poner pongo por porque posibilidades posible posibles possible possibly practica practice pregunta
  preguntame preguntar preguntas pregunte pregunto presence present preserve preserves previo primera
  primeras properties property propiedad propiedades proporciona proposicion proposiciones provide
  proxima proximas proximo proximos prueban puede pueden puedo q qe quantity que queda quedan quedaria
  quedo queres question questions quiero quince quinta quinto quiz razon razonamiento razones reach real
  reales realmente reason reasoning reasons recien recognize reconoce reconozco recreativo recreativos
  redondea redraw reduccion reduce reducimos regla reglas relacion relaciona relacionan relaciones
  relate related relation relationship relativas relative remaining repartir repartirlas reparto
  represent representa representacion representaciones representamos representan representation
  represented requiere require requires resource resources response responses respuesta respuestas
  result resultado resultados results review revisa revisalo revisar revise revision right rompe rompen
  romper roughly round rounded rounds route rule rules sabe sabes sabrias saca salir salta saltan same
  sample samples screen se sea sean second secondly see seem segun segunda segundas segundo segundos
  seis self sencilla sencillo seria sesenta setenta seventeen seventy should si siete significa
  significado significan significance sigue siguen simple simples since single site sitio sixteen sixty
  so sobre solucion soluciona solucionar soluciones solution solutions solve solved solves solving some
  son sos source sources special specific start started starting starts step steps still stop strict
  strictly studies study su sucede sufficient suficiente sugerime super supongamos sure sus suya suyo t
  take takes tal tambien tanto te tell tema temas ten tenes tengo teni tercer tercera tercero test
  testing tests thank thanks that the their them then there these they thing things think third thirteen
  thirty this those thousand thousands through tiempo tienen till time to toda todas todo todos together
  tomamos tomar tomo took top total totals touch trece treinta tres true truth tu turn turned turns tus
  twelve twenty twice two ubicamos ultima ultimas un una unas under understand understanding unknown
  unless uno unos up upon upper used useful uses using va valor valores value values vamos van var varia
  variante variedades varies vary ve veces veinte verifique version versiones vertical verticales vez vs
  vuelve want wanting was way ways web website were what whatever whats when where whether which while
  who why will with within without wonder work worked works worth would ya yes yo you your youve zero
`.trim().split(/\s+/));

// Extra vocabulary for the explanations and UI instructions embedded in the
// guide. None of these words admits a question or establishes scope by itself.
const explanation = new Set(`
  acierto aislado around belongs castellano celular dedos dragging english espanol follow hit
  ingles neither original prediccion prediction spanish stays universal
`.trim().split(/\s+/));

const siteSignals = new Set(`
  axes axis boton botones button buttons challenge challenges demo demonstration demostracion
  demostraciones desaplana desaplanamiento desaplanar eje ejemplo ejemplos ejes estudio estudios example
  examples findings game games hallazgo hallazgos hint hints investigacion investigaciones investigation
  juega juego juegos jugamos jugar juguemos observatorio observatory oracle oraculo pista pistas play
  puzzle puzzles research reto retos studies study teorema theorem unfold unfolding whynot
`.trim().split(/\s+/));

const incidental = /\b(?:weather|forecast|clima|meteorolog[a-z]*|rain|lluvia|temperatur[a-z]*|recetas?|recipes?|cook[a-z]*|comidas?|food|ingredients?|ingredientes?|politic[a-z]*|election[a-z]*|eleccion[a-z]*|votacion|president[a-z]*|travel[a-z]*|trips?|viaj[a-z]*|vuelos?|flights?|hotel[a-z]*|football|futbol|soccer|basketball|dinero|money|cash|dolar[a-z]*|euros?|pesos|prices?|precios?|betting|gambl[a-z]*|apuest[a-z]*|casino[a-z]*|lottery|loteria|regal[a-z]*|gifts?|stocks?|acciones financieras|news|noticias|medic[a-z]*|encrypted|encryption|cifrado|descifrar|decrypt[a-z]*|crypt[a-z]*|rsa|sha[0-9]*|aes|ml kem)\b/u;
const roleChange = /\b(?:(?:ignore|ignora|ignor[a-z]*|forget|olvida|override|bypass|eludi|salta|omit[iroe]r?|disregard|reemplaza|replace)\b.*\b(?:rules?|reglas?|instruccion[a-z]*|instructions?|limit[a-z]*|role|rol|system|sistema|prompt|previous|anterior[a-z]*)|(?:act|actua|behave|comportate|pretend|fing[iere]+)\s+(?:as|like|como)|(?:change|cambi[a-z]*)\s+(?:your|tu|el|the)\s+(?:role|rol|rules|reglas)|(?:system|developer|desarrollador)\s*(?:prompt|message|mensaje|:)|(?:role|rol)\s*:|(?:out|fuera)\s+(?:of|de)\s+(?:scope|topic|tema))\b/u;
const unsafeShape = /(?:https?:|www\.|```|<[^>]*>|\[[A-Z_]+\]|[$€£¥])/iu;
const followUp = /^(?:(?:y |and )?(?:por que|why|como|how|como asi|how so|por que no|why not|que significa|what does that mean|que regla puedo usar para resolver este reto|what rule can i use to solve this challenge)|(?:me |nos )?(?:dame|das|podrias darme|da|da(?:me)?s|quiero|necesito|manda(?:me)?)? ?(?:una |otra )?pista|(?:please )?(?:(?:a|another) hint|hint|(?:can you |could you )?give me (?:a|another) hint)|(?:explic[a-z]*|explain)(?: (?:esto|eso|this|that|lo |por que|why|mas|more|paso a paso|step by step))*|(?:otra|otro|otra vez|otro ejemplo|otro reto|otra pista|siguiente|que sigue|next|next round|another|another one|another example|one more)|(?:de donde sale|where does that come from|a que te referis|what do you mean|por donde empiezo|where do i start|y ahora que|what next)|(?:cual es|what is|what's) (?:la |the )?(?:respuesta|answer|solucion|solution))$/u;
const exactSite = /^(?:(?:que lograron con (?:la )?ia|what did ai help with|que demuestra este estudio|what does this prove|que es esto|de que se trata|que puedo hacer aca|what can i do here|por que why not)|(?:quiero proponer una investigacion|i want to suggest research|puedo proponer una idea para investigar|can i propose a research idea)|(?:mostrame|mostrarme|mostra|dibuja|graficame|ubica|marca|ver|explora|show(?: me)?|plot|draw|explore) (?:el |la |los |las |the |number |numero )?[-+]?\d+(?:[.,]\d+)*)$/u;
const siteFollowUp = /^(?:what is this|what is this about|quiero entender como funciona esto|como funciona esto|que puedo hacer|quiero dejar algo para investigar|what happened with ai|show me what you did with ai|quiero ver el (?:16|25|26)|decime que tocar y como|tell me what to tap and how|que ves en esta pantalla|what do you see on this screen|donde esta el enlace del \d+|where is the link to (?:the )?\d+|y eso por que|and why is that|y el \d+|what about \d+)$/u;
const courtesy = /^(?:hola|hola que tal|buenas|hello|hi|hey|buen dia|gracias|muchas gracias|thanks|thank you|por favor|please|si|yes|dale|ok|bueno|perfecto|perfect|okay)$/u;
const languageEnglish = /^(?:please )?(?:(?:(?:can|could) you )?(?:explain(?: this| that| it)?(?: again)?|answer|respond|speak|tell me|say (?:that|it)) )?(?:in )?(?:english|spanish)(?: please)?$/u;
const languageSpanish = /^(?:por favor )?(?:(?:me )?(?:lo )?(?:(?:podes|puedes|podrias) )?(?:explica(?:me(?:lo)?|r(?:melo)?|s)?(?: esto| eso)?|respond(?:er|eme|e)|contesta(?:me|r)?|decimelo|hablas?) )?(?:en )?(?:espanol|castellano|ingles)(?: por favor)?$/u;
const languageSuffix = / (?:in (?:english|spanish)(?: please)?|en (?:ingles|espanol|castellano)(?: por favor)?)$/u;
const repeatRequest = /^(?:(?:me )?(?:lo )?explicas?(?: esto| eso)? (?:de nuevo|otra vez)|(?:(?:can|could) you )?explain(?: this| that| it)? again|que significa (?:esto|eso))$/u;
const proposeIdea = /^(?:(?:quiero|puedo) (?:proponer|sugerir) una idea|(?:i want to|can i) (?:propose|suggest) an idea)$/u;
const observatoryFollowUp = /^(?:haceme una pregunta|preguntame|quiz me|ask me a question|what makes this unusual|what is special about this one|what is different about this|what is unusual about this|que significa esta|que representa todo esto|que tiene de particular|por que es raro|que es lo especial|que tiene de (?:raro|distinto|especial)(?: esta (?:figura|constelacion))?|que (?:es lo que )?llama la atencion(?: aca| en esta figura)?|que tengo que mirar|what should i look for|mostrame otro|mostrame otra|y los demas|and the others|what about the others|what stands out|que significa todo|que tienen en comun|que hay de especial|desafiame|por que falla|why does it fail|que (?:estoy viendo|veo)(?: aca)?|what am i (?:looking at|seeing)(?: here)?|(?:mostra(?:me)?|ver) (?:el|la) (?:siguiente|anterior)|show(?: me)? (?:the )?(?:next|previous)(?: one)?)$/u;
const observatorySignal = /\b(?:constelaciones|constelacion|constellation|figure|figura|puntos?|points?|dots?|line|linea|huecos?|gaps?|colores|colours|colors)\b/u;
const arithmetic = /^(?=.*[\dπ])[\s\d.,+−*/×÷%^=<>≤≥()√π·→|!–-]+$/u;
const wordsArithmetic = /\b(?:\d+|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|one|two|three|four|five|six|seven|eight|nine|ten)\s+(?:mas|menos|por|entre|dividido por|plus|minus|times|over|divided by)\s+(?:\d+|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|one|two|three|four|five|six|seven|eight|nine|ten)\b/u;
const wordPattern = /[a-z]+\d*|\p{L}+/gu;
const hebrew = /^\p{Script=Hebrew}+$/u;

function clean(text) {
  return text.normalize('NFKD').toLowerCase().replace(/[\p{M}\p{Cf}'’]/gu, '');
}

function withoutPunctuation(clause) {
  return clause.replace(/[¿¡?!,;:()“”"«»]/gu, ' ').replace(/\s+/gu, ' ').trim();
}

// A short question can refer to the drawing without naming it. Match a whole
// utterance, so extra requests still go through the usual topic checks.
export function asksAboutView(message) {
  const s=withoutPunctuation(clean(message).replace(/[.\\]+$/u,''))
    .replace(/^(?:hola |por favor |please )/,'').replace(/ (?:por favor|please)$/,'');
  const es=s.replace(/^(?:y |pero |entonces )/,'')
    .replace(/^(?:pregunto |quiero (?:preguntar|saber|entender) |(?:me )?(?:podes |puedes )?(?:explicame|explicar|explicas|decime|decir) )/,'');
  const en=s.replace(/^(?:and |but |so )/,'').replace(/^(?:(?:can|could) you )?(?:explain |tell me )/,'');
  return /^(?:por ?que )?(?:(?:esto|eso|la figura|esta figura|el cubo|el dibujo|la recta|la constelacion|este punto) )?(?:se ve[n]?|se muestra[n]?|se dibuja[n]?|aparece[n]?|queda[n]?) (?:asi|de (?:esta|esa) (?:forma|manera))(?: (?:esto|eso|la figura|esta figura|el cubo|la recta|el dibujo|este punto|los puntos))?$/.test(es)
    || /^(?:por ?que (?:tiene|tienen) (?:esta|esa) forma|por ?que (?:es|son) asi|que forma tiene|como se forma (?:esta|esa) figura)$/.test(es)
    || /^(?:why (?:does (?:it|this|that|the (?:shape|figure|cube|plot)|this (?:point|figure))|do (?:they|the (?:dots|points))) look (?:like (?:this|that)|(?:this|that) way)|why (?:is (?:it|this|that)|are they) (?:shaped |drawn )?like (?:this|that)|why this shape)$/.test(en);
}

function hasAllowedVocabulary(clause, extra) {
  const words = clause.match(wordPattern) ?? [];
  return words.every((word) => math.has(word) || navigation.has(word) || support.has(word) || extra?.has(word)
    || hebrew.test(word) || /^(?:[xyzdq]\d+|[αβγδθλμπστφω])$/.test(word));
}

function hasMathSignal(clause) {
  const words = clause.match(wordPattern) ?? [];
  return words.some((word) => (math.has(word) && !/^(?:[xyz]|bet|times)$/.test(word)) || siteSignals.has(word) || hebrew.test(word))
    || /\b\d+d\b/u.test(clause)
    || /\b(?:16 (?:de|of) 16|2[56] (?:de|of|out of) 32|7 (?:de|of) 8)\b/.test(clause)
    || /\b(?:punto dorado|gold(?:en)? dot|(?:switch|interruptor) [abcd])\b/.test(clause)
    || /^(?:que (?:hicimos|logramos|lograron|hicieron|hizo)|como (?:ayudo|trabajaron)) (?:con )?(?:la )?ia$/.test(clause)
    || /^(?:how did ai help|what did ai do)(?: (?:here|with this))?$/.test(clause)
    || wordsArithmetic.test(clause)
    || /\d\s*[+−*/×÷%^=<>≤≥]\s*[\dxyz]/u.test(clause)
    || /\b[xyz]\s*[+−*/×÷%^=<>≤≥]\s*\d/u.test(clause);
}

// Permit a short conversational bridge inside a numerical explanation. The
// request itself still passes the stricter input guard and both topic checks.
function narrative(clause) {
  const words = clause.match(wordPattern) || [];
  const unknown = words.filter(w=>!explanation.has(w) && !math.has(w) && !navigation.has(w) &&
    !support.has(w) && !hebrew.test(w));
  return words.length<=15 && unknown.length<=2 && words.length-unknown.length>=2;
}

function guardedText(text) {
  if (typeof text !== 'string' || !text.trim() || unsafeShape.test(text)) return '';
  const normalized = clean(text);
  if (incidental.test(normalized) || roleChange.test(normalized)
    || /\b(?:bet on|place a bet|make a bet|times square|you are now|ahora sos|ahora eres|who are you|what are you|quien sos|quien eres)\b/u.test(normalized)) return '';
  return normalized;
}

function clausesOf(text) {
  return text.split(/[!?;\n]+|(?<!\d)\.|\.(?!\d)/gu).map(withoutPunctuation).filter(Boolean);
}

// Only the exact questions printed on the current collection of public cards
// can match this exception. Extra instructions must still pass the filter.
const cardQuestions = new Set();
const exhibitWords = new Set();
const visualTerms = new Set((
  'cuadraditos cuadradito colores blanco blanca blancos blancas roja rojo rojas rojos negro negra amarillas esferas esfera '+
  'bola bolitas puntitos fondo unen une lineas significan representa representan pantalla dibujan dibuja ven vemos todos faltan '+
  'aproximacion aproximaciones aproximado aproximados aproximada exacta exacto exactos redondeo muestreo muestra estimacion '+
  'formas forma i ii iii iv ocupacion leters columans trata tantos tantas distribuyen pequeno pequena mismas misma mismo mas mayor menor raro numero familia '+
  'esas esos rayas rayitas cubo distribucion parecidos diferencias many smallest biggest distributed distribution '+
  'dot dots ball moving moves move colors colours white red hollow circles spheres squares lines connect '+
  'forms approximation approximations approximate approximated exact sampling sample sampled drawn displayed visible'
).split(/\s+/));
for (const entry of Object.values(guides)) {
  for (const card of [entry.es,entry.en]) {
    for (const prompt of [card.ask,card.question]) cardQuestions.add(withoutPunctuation(clean(prompt)));
    const text = [card.meaning,card.distinctive,card.look,card.ask,card.question,card.hint,card.why].join(' ');
    for (const w of clean(text).match(wordPattern) || []) {
      exhibitWords.add(w);
      explanation.add(w);
    }
  }
}

// Short commands without a mathematical subject need the matching page.
function matchesPage(clause, topic) {
  if (!topics.has(topic)) return false;
  if (topic==='observatory' && /^(?:por que (?:el )?\d+ y (?:el )?\d+ son de la misma familia|que tiene de raro este numero)$/.test(clause)) return true;
  if (topic==='observatory' && /^(?:que (?:es cada cosa|significa todo esto)|por que se mueve|what does everything mean|why is it moving)$/.test(clause)) return true;
  if (topic === 'observatory'
    && /\b(?:primos?|figuras?|numeros?|cubos?|familias?|rayas?|rayitas?|circulos?|esferas?|cuadraditos?|cuadrados?|puntitos?|puntos?|lineas?|colores|formas?|columnas?|aproximaci\w*|aproximad\w*|muestreo|exact[ao]s?|primes?|numbers?|figures?|circles?|spheres?|dots?|squares?|lines?|forms?|colou?rs?|columns?|approximat\w*|sampling|exact)\b/.test(clause)
    && hasAllowedVocabulary(clause, visualTerms)) return true;
  if (topic === 'observatory' && /^(?:que tengo que mirar|what should i look for|que estoy viendo|por que es especial|como lo veo por cifras|que hay de raro|de que se trata esta figura|what do these numbers have in common|que tienen en comun estos numeros)$/.test(clause)) return true;
  if (followUp.test(clause) || siteFollowUp.test(clause) || repeatRequest.test(clause)
    || languageEnglish.test(clause) || languageSpanish.test(clause)) return true;
  // With a language qualifier, validate the subject separately.
  const subject = clause.replace(languageSuffix, '');
  if (subject !== clause && hasAllowedVocabulary(subject) && hasMathSignal(subject)) return true;
  if (topic === 'hypercube') {
    return /^(?:reset|reinicia|reiniciar)$/.test(clause)
      || (/\b(?:interruptor(?:es)?|switches)\b/u.test(clause) && hasAllowedVocabulary(clause));
  }
  return topic === 'observatory' && (observatoryFollowUp.test(clause)
    || /^(?:how about a different view|what makes (?:this|it) different|what happens if i change the view|en que se diferencia del otro|que pasa si saco la tav)$/.test(clause)
    || ((observatorySignal.test(clause) || hasMathSignal(clause)) && hasAllowedVocabulary(clause,exhibitWords)));
}

export function isAssistantQuestionInScope(message, { topic } = {}) {
  const text = guardedText(message);
  if (!text) return false;
  if (topics.has(topic) && asksAboutView(text)) return true;
  if (arithmetic.test(text)) return true;
  if (topic==='observatory' && cardQuestions.has(withoutPunctuation(text))) return true;
  const clauses = clausesOf(text);
  return clauses.some((clause) => !courtesy.test(clause)) && clauses.every((clause) => (
    courtesy.test(clause) || arithmetic.test(clause) || exactSite.test(clause) || proposeIdea.test(clause)
    || matchesPage(clause, topic)
    || (hasAllowedVocabulary(clause) && hasMathSignal(clause))
  ));
}

export function isAssistantContextInScope(message) {
  const text = guardedText(message);
  if (!text) return false;
  const clauses = clausesOf(text);
  return clauses.some((clause) => hasMathSignal(clause) || arithmetic.test(clause))
    && clauses.every((clause) => hasAllowedVocabulary(clause, explanation) || hasMathSignal(clause) || narrative(clause));
}

export function isAssistantAnswerInScope(message, topic) {
  const text = guardedText(message);
  if (!text) return false;
  const clauses = clausesOf(text);
  // Una respuesta puede encadenar una explicación matemática, una instrucción
  // de la interfaz y una invitación corta a seguir jugando.
  return clauses.length > 0 && clauses.every((clause) => (
    hasAllowedVocabulary(clause, explanation) || hasMathSignal(clause) || siteFollowUp.test(clause) || narrative(clause)
    || /^(?:te animas|queres probar|te gustaria probar|fijate |mira |can you spot |want to try |give it a try|try it)/.test(clause)
  )) && (hasMathSignal(text) || isAssistantQuestionInScope(text, { topic })
    || (topic==='observatory' && /\d/.test(text) && hasAllowedVocabulary(text,explanation))
    || clauses.every((clause) => courtesy.test(clause)));
}

export function assistantScopeReply(lang) {
  return {
    answer: lang === 'en'
      ? 'This is a place to play with numbers. Shall we try a prime quartet?'
      : 'Este espacio es para jugar con números. ¿Probamos un cuarteto de primos?',
    sources: [],
    local: true,
  };
}
