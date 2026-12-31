# ¿Ayuda la tabla de 1.495 a buscar el próximo primo?

**La tabla de 1.495 mejoró el filtro inicial.** Entre 1.210.828 pronósticos, el acierto exacto pasó del 6,65 % al 8,06 % al asignar el siguiente primo al primer superviviente de cada rueda. La tabla de 400 obtuvo exactamente el mismo resultado al ampliar su filtro con 13 y 23. Con la misma criba hasta 997, ambos anchos volvieron a obtener el mismo número de aciertos, 566.201.

## Cuántos candidatos deja cada tabla

La suma de los 22 valores clásicos, cada uno tomado una vez, da $1.495=5\cdot13\cdot23$. En una tabla de ese ancho escribimos $N=1.495q+r$. Hay 1.056 restos coprimos con 1.495. Como el ancho es impar, el número $N$ es impar cuando $q+r$ es impar. En cada fila quedan 528 posiciones después de fijar también la paridad. Esto se puede ver emparejando cada resto admisible $r$ con $1.495-r$, que tiene paridad contraria. En la tabla de 400, las 160 columnas admisibles ya corresponden a números impares.

Para comparar sobre el mismo intervalo numérico se usan las fracciones $528/1495$ y $160/400$. Su razón es

$$\frac{528/1495}{160/400}=\frac{264}{299}=\frac{12}{13}\cdot\frac{22}{23}.$$

Es **11,71 % menos** para la tabla de 1.495 sobre un período completo. Los dos factores son los descartes por 13 y 23, presentes en la segunda tabla. En un intervalo corto el recuento depende del inicio. Si ambas cribas incluyen esos dos divisores, los candidatos quedan iguales posición por posición. La igualdad se conserva al incorporar más divisores.

## Pronóstico del siguiente primo ordinario

Se ajustaron los modelos en veinte bloques de un millón de enteros cerca de $3\cdot10^{11}$. La prueba usó 32 bloques nuevos, del mismo largo, con inicios separados y desplazados $10^8$ respecto de la muestra de ajuste. La etiqueta del siguiente primo se obtuvo mediante una criba exacta. Cada consulta arranca inmediatamente después de un primo.

Con las ruedas iniciales, el pronóstico fue el primer candidato que pasaba el filtro. Contamos también cuántos candidatos habría que probar en orden hasta llegar al primo real. El número medio de candidatos bajó de 10,57 a 9,33. A continuación probamos ambos anchos sobre los mismos supervivientes de la criba hasta 97 y hasta 997. Además de un control de tasa constante, se estimó el riesgo según la distancia y se incorporaron la columna de destino o el par de columnas de origen y destino. Los pesos de suavizado se mantuvieron fijos. Para cada consulta se comparó el candidato más probable y la distancia mediana prevista.

| Filtro o modelo | Aciertos | Acierto exacto |
|---|---:|---:|
| Rueda de 400, con paridad | 80.522 | 6,65 % |
| Rueda de 1.495, con paridad | 97.581 | 8,06 % |
| Rueda de 400 más 13 y 23 | 97.581 | 8,06 % |
| Criba hasta 97, control y ambos anchos | 380.056 | 31,39 % |
| Criba hasta 997, control y ambos anchos | 566.201 | 46,76 % |

La primera mejora es de **1,41 puntos porcentuales**, con un intervalo emparejado del 95 % de **1,39 a 1,43 puntos**. La rueda de 400 con 13 y 23 produjo la misma máscara que la de 1.495 en todos los bloques. Con el filtro hasta 997, el error absoluto medio de la distancia mediana fue 13,273 unidades para el control constante y para ambos modelos de columna de destino. Subió a 13,279 y 13,284 al aprender pares de columnas de ancho 400 y 1.495 respectivamente. Dentro de esta muestra, el detalle de las columnas no mejoró el pronóstico con criba común. [Ruedas iniciales](resumen-ruedas.csv) · [Pronósticos y diferencias emparejadas](resumen-pronosticos.csv)

## Búsqueda y certificado de primos grandes

En este banco se buscó el siguiente primo de la familia $N=2jF+1$. Se fijó $F=3^{2040}$ a 1.000 cifras y $F=3^{10460}$ a 5.000. El siguiente primo de la familia puede saltar primos ordinarios. La fórmula fija una parte grande de $N-1$ para aplicar Pocklington. Los tres métodos usaron la misma progresión numérica, el mismo orden y los mismos primos chicos hasta 65.536.

La rueda de 400 se implementó como una plantilla periódica de cinco valores de $j$, porque todos los candidatos ya son impares. La de 1.495 se implementó como una plantilla de 1.495 valores de $j$. Cada método trasladó su plantilla al mismo corte y luego marcó los múltiplos de los demás divisores. La tercera variante aplicó todos los divisores de la criba sin plantilla previa. En cada bloque se comprobó que las **listas ordenadas de candidatos** fueran idénticas antes de probarlos. En el período común de 59.800 índices, antes de la criba completa, quedan 47.840 posiciones con 400 y 42.240 con 1.495.

Se midió por separado la preparación y el marcado en cada variante y se realizaron una sola vez las pruebas de primalidad y el certificado sobre la lista común. El total por variante se reconstruye con esos tiempos. En frío incluye toda la preparación. En la tanda se divide el costo inicial por la cantidad de cortes. El primer corte de cada tamaño también se corrió en frío por separado para comparar el tiempo de pared.

### 1.000 cifras, 64 cortes nuevos

Los tres métodos probaron **105,41 candidatos de media** por primo. Se registraron en promedio 420,96 ms para las pruebas previas y 6,65 ms para el certificado final, tiempos comunes a los tres métodos.

| Inicio de la criba | Media en frío por primo | Media en la tanda |
|---|---:|---:|
| Criba común sin rueda previa | 433,27 ms | 428,33 ms |
| Rueda de 400 | 433,30 ms | 428,34 ms |
| Rueda de 1.495 | 433,43 ms | 428,32 ms |

Con la criba ya preparada, la diferencia media reconstruida entre 400 y 1.495 fue apenas **0,025 ms** por consulta [−0,004 a 0,072], con intervalo emparejado por región. En el primer corte cronometrado en frío, 400 tardó 70,665 ms y 1.495, 70,679 ms. La comparación completa no mostró una mejora de velocidad a este tamaño. [Resultados por corte](grandes-1000.csv) · [Totales por etapas](resumen-grandes-1000.csv) · [Repetición en frío](frio-1000.csv)

### 5.000 cifras, cuatro cortes nuevos

Se usaron seis procesos para el filtro de probable primo y un certificado de Pocklington por resultado. Todos los métodos enviaron al filtro la misma lista, incluido el lote final. Evaluaron 421 candidatos de media por consulta. El tiempo medio de las pruebas comunes fue 29,115 s y el del certificado, 0,577 s.

| Inicio de la criba | Media en frío por primo | Media en la tanda |
|---|---:|---:|
| Criba común sin rueda previa | 29,80436 s | 29,72212 s |
| Rueda de 400 | 29,80386 s | 29,72160 s |
| Rueda de 1.495 | 29,80403 s | 29,72167 s |

Estas diferencias reconstruidas son del orden de décimas de milisegundo, sobre unos treinta segundos de búsqueda. La rueda de 1.495 incorpora dos divisores al patrón inicial. La criba de 400 los aplica después. Una vez construida la lista común se realiza el mismo trabajo de primalidad. [Datos por corte](grandes-5000.csv) · [Totales por etapas](resumen-grandes-5000.csv)

En la pareja separada del primer corte, 400 tardó 53,965 s y 1.495, 48,647 s. Las 559 pruebas de probable primo fueron las mismas, pero en esa repetición variaron por sí solas **5,313 s** entre las dos ejecuciones. El tiempo de preparar y marcar la criba varió menos de 1 ms. Esa única repetición mide el tiempo de pared y muestra cuánto puede fluctuar la etapa común. [Repetición en frío](frio-5000.csv)

El control práctico es igualar los divisores antes de comparar métodos. Una tabla puede ahorrar operaciones de marcado al guardar un patrón periódico, y ese patrón puede usarse con cualquiera de los anchos. En este banco, cambiar de rueda tampoco cambió el testigo del certificado.

Se verificaron con enteros de Python los 68 certificados del banco, uno por corte. La coincidencia de los prefijos se comprueba comparando las listas ordenadas en cada bloque del buscador. La auditoría independiente no repite todas las pruebas de descarte de candidatos. [Certificados](certificados.csv)

## El tercer ancho, 613

Podemos escribir 613 con letras distintas como $400+200+10+3$. En una tabla de ancho 613, el cero es la única columna incompatible con primos mayores que 613 por el divisor que define la rueda. Contando la paridad quedan 306 impares admisibles en cada fila, sobre 613 posiciones numéricas. Es un filtro inicial más débil que los de 400 y 1.495.

| Regla para elegir el siguiente primo | Aciertos | Tasa |
|---|---:|---:|
| Rueda de 613 más paridad | 60.655 | 5,01 % |
| Rueda de 400 más paridad | 80.522 | 6,65 % |
| Rueda de 1.495 más paridad | 97.581 | 8,06 % |
| Criba común hasta 97 | 380.056 | 31,388 % |
| Criba hasta 97 más rueda de 613 | 380.689 | 31,440 % |
| Criba hasta 997 con cualquiera de las dos opciones | 566.201 | 46,761 % |

Al agregar 613 a la criba hasta 97 se obtuvieron **633 aciertos extra**, o **0,052 puntos porcentuales** [0,049 a 0,056]. La división directa por 613 produjo la misma lista que la rueda combinada. La criba hasta 997 ya contiene ese divisor y conserva la misma máscara. La prueba reutiliza los 1.210.828 orígenes de la comparación principal. [Plan de la prueba adicional](PLAN-613.md) · [Detalle por bloque](rueda-613.csv) · [Resumen](resumen-613.csv)

Para una búsqueda concreta se eligió la columna de resto 1. La columna de resto 0 reúne los múltiplos de 613. Con $j=613u$, el candidato $N=1226u\cdot3^e+1$ conserva el resto 1 y tiene una parte conocida de $N-1$ para Pocklington. [Ejemplos encontrados con sus testigos](columna-1-613.csv)

| Cifras | Exponente $e$ | Coeficiente $1226u$ | Posición del primo en la ventana | Testigo | Tiempo completo |
|---:|---:|---:|---:|---:|---:|
| 1.000 | 2.040 | 93.644.650.350.913.575.017.878.158 | 909 | 2 | 0,551 s |
| 5.000 | 10.460 | 564.783.872 | 7.507 | 3 | 80,708 s |

Los dos certificados se verificaron con enteros de Python. La búsqueda de 5.000 cifras usó seis procesos para las pruebas de probable primo. Estos ejemplos corresponden a cortes nuevos de una familia restringida. Sus tiempos no forman una comparación emparejada con los otros anchos.

El entero de 5.000 cifras es $564.783.872\cdot3^{10460}+1$. Deja resto 1 módulo 613 y se certificó con el testigo 3. [Expansión decimal completa](primo-613-5000.txt) · [Datos para reconstruir el certificado](columna-1-613.csv)

## Cómo repetir las comparaciones

Ambiente de medición: macOS arm64, Python 3.12.16, NumPy 2.3.5 y python-flint 0.9.0 con FLINT 3.6.0. Para repetir el estudio, copiá los programas a otra carpeta del mismo nivel, conservando las carpetas hermanas. Los programas de búsqueda preparan archivos nuevos. El resumen regenera únicamente sus tablas derivadas. La [verificación](verificar.py) comprueba los certificados con enteros de Python y coteja una muestra de números ordinarios por otro método.

~~~sh
export OPENBLAS_NUM_THREADS=1 VECLIB_MAXIMUM_THREADS=1 OMP_NUM_THREADS=1
python3 -B pronostico.py
python3 -B grandes.py 1000
python3 -B grandes.py 1000 frio
python3 -B grandes.py 5000
python3 -B grandes.py 5000 frio
python3 -B resumen.py ordinarios
python3 -B resumen.py 1000
python3 -B resumen.py 5000
python3 -B verificar.py
python3 -B tercera.py ordinarios
python3 -B tercera.py grandes
~~~
