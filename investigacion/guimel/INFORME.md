# Guímel en la columna de una sola unidad

**Acertamos el salto del segundo ensayo.** El siguiente primo de guímel está 13 pisos por encima del anterior. El número aumentó en 5.200 y tiene 299 cifras. En ese piso hay un segundo primo, en el resto 323. Solo el primero ocupa el casillero reservado a guímel sola.

## Estudios posteriores

- Al contar los mismos primos en las tablas de 400, 1.495 y 613, el líder cambió de rango a rango en las tres. El resto 299 de la tabla de 400 quedó en el top diez de las tres bandas mayores. [Comparación y rankings completos](ranking-400-1495-613/INFORME.md).

- Las columnas de resto 126, 530, 496 y 593 encabezaron cuatro rangos separados de la tabla de 613. El liderazgo no se mantuvo al pasar de la primera a la segunda mitad de cada rango. [Censo por restos](ranking-613/INFORME.md) · [Ranking completo](ranking-613/ranking.csv).

- FLINT ejecutó la misma verificación de Pocklington unas 21 veces más rápido que los enteros de Python en la muestra de 5.000 cifras. El primer lote de 16 certificados tardó 4,28 s y una repetición tardó 9,05 s. [Medición y código](verificador-pocklington/INFORME.md) · [Registro por lotes](verificador-pocklington/lotes.csv).

- En seis cortes nuevos de la tabla de 613, el resto 7 tuvo una media menor que el resto 1 y cada columna ganó tres cortes. El primo del quinto corte tiene 5.000 cifras. [Comparación de los restos 1 y 7](613-columnas/INFORME.md) · [Número completo](613-columnas/primo-resto-7-5000.txt) · [Datos del certificado](613-columnas/certificados.csv).

- Los anchos 400, 1.495 y 613 cambian el filtro inicial. La prueba compara los candidatos en los mismos intervalos y documenta un primo de 5.000 cifras en el resto 1 de la tabla de 613. [Informe](tablas-400-1495/INFORME.md) · [Número completo](tablas-400-1495/primo-613-5000.txt) · [Datos del certificado](tablas-400-1495/columna-1-613.csv).

- Guardar los restos de la criba permite usar la misma preparación en varias búsquedas. A 1.000 cifras la réplica redujo el tiempo de preparar las reglas y los tiempos totales quedaron cerca. A 5.000, las pruebas de primalidad dominaron el tiempo completo. [Réplica a 1.000 y 5.000 cifras](criba-escala/INFORME.md) · [Banco anterior a 299 y 1.000 cifras](criba-reutilizada/INFORME.md).

- La diagonal 20.806 conserva una ventaja con la criba hasta 97. La réplica mostró cuánto cambia al añadir solo 101 y 103. [Informe y datos](diagonales-cribadas/INFORME.md).

- [¿Pueden 160 columnas anticipar el próximo primo?](historia-160/index.html) · [Informe, datos y réplica](historia-160/INFORME.md). Historial de varios pisos y saltos de 798, 800 y 802.
- [Traspaso de la investigación](https://github.com/mswiczar/whyNot/blob/main/investigacion/guimel/HANDOFF.md). Resultados y guía para continuar los ensayos.

- [Predicción de distancias entre las 160 columnas](distancias-160/INFORME.md). Pronósticos con primos anteriores y prueba de velocidad frente a Proth y Pocklington.
- [Combinaciones de las 22 letras](combinaciones-tiempo/INFORME.md). Comparación de 731 reglas y análisis del tiempo por candidato.
- [Álef, mem, tav y otras letras](otras-letras/INFORME.md). Comparación de bases y comprobación abreviada con la potencia de 7.
- [Potencias de tres](potencias-de-tres/INFORME.md). Construcción de primos certificados de hasta 5.000 cifras.

## Qué se predijo

En el [espacio de las 22 letras](../prediccion-22/INFORME.md) el valor de guímel en un piso de longitud mínima L es $G(L)=400(L-1)+3$. La pregunta se refiere al siguiente piso de la columna ordinaria a partir de $L_1=6M+491$, excluido. En el [ensayo anterior](ensayo-01/INFORME.md) también se examinó la subsecuencia especial $hM$. El resultado 31M pertenece a esa otra búsqueda.

La [regla](ensayo-02/PLAN.md) y la [propuesta exacta](ensayo-02/propuesta.csv) se subieron en [8788f98](https://github.com/mswiczar/whyNot/commit/8788f98cbf7780c7c7b0b546869f993cd4081320) antes de ejecutar el verificador. El pronóstico exigía acertar la primera aparición posterior. La presencia de otros primos en ese piso se midió por separado.

| Regla | Primer salto que admite | Comprobación posterior |
|---|---:|---|
| Criba anterior hasta 1.091 | +3 | Compuesto, divisible por 1.187 |
| Criba ampliada hasta 100.000 | +12 | Compuesto, falla Fermat en base 2 |
| Criba ampliada y una potencia en base 2 | **+13** | **Primo, primero de la columna** |

La nueva regla es una búsqueda de primo probable. Se calcula la condición necesaria $2^{N-1}\equiv1\pmod N$ para los supervivientes. No se deduce el salto de la sucesión anterior ni de la geometría por sí sola. Un compuesto puede superar ese control, como se documentó en [álef y bet](../alef-y-bet/INFORME.md). Un acierto no establece una tasa futura.

## Cómo se comprobó

1. El [generador](ensayo-02/proponer.py) elimina en bloque las progresiones de índices que dan múltiplos de primos pequeños. Entre el origen y el acierto descartó 11 de las 13 posiciones de este tramo. Solo necesitó dos potencias en base 2, en los saltos 12 y 13.
2. El [verificador](ensayo-02/verificar.py) reconstruye el origen a partir del valor de M y avanza con FLINT hasta el primer primo, sin leer la propuesta como cota ni usar la criba de predicción. Los [12 valores anteriores](ensayo-02/descartes.csv) también fallan la prueba de Fermat en base 3. Este recorrido posterior sirve para auditar que no se omitió un primo.
3. Se revisaron los [400 casilleros del piso](ensayo-02/piso.csv) con la función de primalidad de FLINT. Los números de los restos 3 y 323 son primos de 299 cifras y difieren en 480. El primero usa $L-1$ tav y ג. El segundo usa $L-3$ tav y ש, כ, ג, con valores 300, 20 y 3. Por eso ambos terminan en guímel y tienen la misma longitud mínima. La posición 323 no forma parte de la serie de resto 3.

## Números completos

El [resultado en CSV](ensayo-02/resultado.csv) se debe leer como texto para conservar todas las cifras.

Piso $L_2 = L_1 + 13 = 6M + 504$

```text
96904850916166472194272705981239761292025999000113883826105917290096481909564024596949115545747470430016915028965294177059762675249202945136507285192027178139163412063011111870101094697554021842936174226247535879527496817061697549863467889394699363705564163582899346969687568887191884636363071502
```

Primo de la posición 3

```text
38761940366466588877709082392495904516810399600045553530442366916038592763825609838779646218298988172006766011586117670823905070099681178054602914076810871255665364825204444748040437879021608737174469690499014351810998726824679019945387155757879745482225665433159738787875027554876753854545228600403
```

Primo de la posición 323

```text
38761940366466588877709082392495904516810399600045553530442366916038592763825609838779646218298988172006766011586117670823905070099681178054602914076810871255665364825204444748040437879021608737174469690499014351810998726824679019945387155757879745482225665433159738787875027554876753854545228599923
```

## Reproducción

Desde la raíz del proyecto, con Python 3.12 y la dependencia indicada instalada en un entorno virtual. La regresión usa un directorio temporal y coteja los cuatro CSV nuevos byte por byte.

```sh
python3 -m pip install -r investigacion/guimel/ensayo-01/requirements.txt
python3 -B investigacion/guimel/ensayo-02/comprobar.py
(cd investigacion/guimel/ensayo-01 && shasum -a 256 -c SHA256SUMS)
(cd investigacion/guimel/ensayo-02 && shasum -a 256 -c SHA256SUMS)
```

El ensayo se ejecutó con python-flint 0.9.0 y FLINT 3.6.0. Se repitió asimismo el ensayo inicial en una copia y coincidieron todos sus CSV. Los tiempos de una repetición pueden variar.
