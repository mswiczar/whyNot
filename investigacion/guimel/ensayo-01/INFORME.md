# El siguiente primo en guímel

**El siguiente está en el piso L₀ + 491.** Es un primo de 299 cifras y también el único de su piso. En la subsecuencia de pisos preparados para que solo pueda quedar guímel, el siguiente está en 31M y tiene 300 cifras.

La posición estudiada es el resto 3 de la escritura mínima. Su valor en el piso L es 400(L − 1) + 3 = 400L − 397. Se cuentan L − 1 letras ת y una ג. Esto es más específico que contener alguna guímel en una escritura. El [punto de partida](origen.txt) es el piso L₀ = 6M del [estudio anterior](https://github.com/mswiczar/whyNot/tree/3e1279b84401cb14f9083e210aa3bcc9fd0c0f27/investigacion/prediccion-22).

## Pronóstico y búsqueda

Antes de verificar se fijó el [plan](plan.txt) y se registró como [propuesta](propuesta.txt) el primer candidato que no fuera múltiplo de ningún primo hasta 1.091. Se usó el mismo umbral que en el control convencional anterior. Ambas propuestas fallaron. Las huellas permiten comprobar que se conservó su contenido.

| Secuencia | Pronóstico | Primer piso confirmado | Descartados en bloque | Pruebas de primalidad en guímel |
|---|---:|---:|---:|---:|
| Todos los pisos posteriores | L₀ + 6 | L₀ + 491 | 397 de 491 | 94 |
| Solo los múltiplos de M | 7M | 31M | 6 de 25 | 19 |

La criba evitó el 80,86 % de las pruebas individuales en la primera búsqueda. No es una probabilidad de acierto ni una medida de reducción de tiempo. Las 94 comprobaciones incluyen 93 compuestos y el primo. Se tardó 1,90 s en llegar a ese primo en la primera corrida y 2,03 s al incluir el control del piso. La segunda búsqueda tomó 1,94 s con ese control. Son tiempos locales de una ejecución y no incluyen la auditoría posterior. [Registro](ensayo.txt).

## Cómo se saltan pisos

Sea j la distancia en pasos de tamaño S. Para todos los pisos usamos S = 1 y para la familia especial S = M. El número a probar es N₀ + 400Sj. Para cada primo p del filtro que no divida 400S, se elimina una progresión completa de índices mediante la congruencia

$$j \equiv -N_0 (400S)^{-1} \pmod p.$$

El inverso modular se calcula una sola vez por p. Si p divide 400S, el resto de N₀ se conserva y aquí nunca es cero. Para S = 1 quedan descartados de entrada los saltos 1, 4, 7, … por 3, los saltos 2, 15, 28, … por 13, los saltos 3, 14, 25, … por 11 y los saltos 5, 12, 19, … por 7. El programa marca progresiones en bloques de 2.048 y llama al verificador solo en las casillas libres, en orden creciente. [Reglas completas](reglas.csv).

Tras conocer el resultado, elevar el umbral hasta 100.000 redujo a 61 los candidatos de la primera búsqueda. El primer superviviente siguió siendo el salto 6. La igualdad entre las 397 posiciones descartadas y el déficit 397 no se mantiene al cambiar el filtro. [Sensibilidad](filtros.csv).

## Comprobación de que es el siguiente y de que está solo

Los dos resultados se probaron con fmpz.is_prime de python-flint 0.9.0 y FLINT 3.6.0. La auditoría comprobó un divisor pequeño o un fallo del pequeño teorema de Fermat en base 3 para cada paso previo. Los [490 descartes de la primera búsqueda](descartes_A.csv) y los [24 de la segunda](descartes_B.csv) cubren sin huecos ambos intervalos anteriores. La columna divisor_o_base es un divisor si la prueba dice multiplo y es una base de potencias si dice Fermat.

Para la unicidad, se evaluaron las 399 posiciones distintas de guímel en los pisos hallados. En el [piso L₀ + 491](pisos_A.csv) hubo 369 descartes por divisor y 30 por Fermat en base 2. En el [piso 31M](pisos_B.csv) se comprobaron 399 divisores propios. El primer caso está fuera de la familia especial. No se puede suponer que todo futuro primo en guímel sea el único de su piso.

## Valores completos

Piso de partida L₀

```text
96904850916166472194272705981239761292025999000113883826105917290096481909564024596949115545747470430016915028965294177059762675249202945136507285192027178139163412063011111870101094697554021842936174226247535879527496817061697549863467889394699363705564163582899346969687568887191884636363070998
```

Primo de partida N₀

```text
38761940366466588877709082392495904516810399600045553530442366916038592763825609838779646218298988172006766011586117670823905070099681178054602914076810871255665364825204444748040437879021608737174469690499014351810998726824679019945387155757879745482225665433159738787875027554876753854545228398803
```

Siguiente piso ordinario con guímel primo

```text
96904850916166472194272705981239761292025999000113883826105917290096481909564024596949115545747470430016915028965294177059762675249202945136507285192027178139163412063011111870101094697554021842936174226247535879527496817061697549863467889394699363705564163582899346969687568887191884636363071489
```

Primo de 299 cifras

```text
38761940366466588877709082392495904516810399600045553530442366916038592763825609838779646218298988172006766011586117670823905070099681178054602914076810871255665364825204444748040437879021608737174469690499014351810998726824679019945387155757879745482225665433159738787875027554876753854545228595203
```

Paso especial M

```text
16150808486027745365712117663539960215337666500018980637684319548349413651594004099491519257624578405002819171494215696176627112541533824189417880865337863023193902010501851978350182449592336973822695704374589313254582802843616258310577981565783227284260693930483224494947928147865314106060511833
```

Siguiente piso de la familia especial

```text
500675063066860106337075647569738766675467661500588399768213905998831823199414127084237096986361930555087394316320686581475440488787548549871954306825473753719010962325557411328855655937362446188503566835612268710892066888152104007627917428539280045812081511844979959343385772583824737287875866823
```

Primo de 300 cifras

```text
200270025226744042534830259027895506670187064600235359907285562399532729279765650833694838794544772222034957726528274632590176195515019419948781722730189501487604384930222964531542262374944978475401426734244907484356826755260841603051166971415712018324832604737991983737354309033529894915150346728803
```

## Reproducir

En la carpeta descomprimida, con Python 3.9 o superior, `python3 -B controlar.py` revisa las huellas, los descartes y los demás casilleros sin dependencias externas. Para comprobar los primos grandes y rehacer todo el ensayo en una copia se usó Python 3.12 con las siguientes órdenes.

```sh
python3 -m pip install -r requirements.txt
sh repetir.sh
python3 -B documentar.py
```

Se repitió el cálculo en una segunda carpeta. Los CSV de ambas ejecuciones coincidieron byte por byte. Los tiempos de cada ejecución pueden variar.
