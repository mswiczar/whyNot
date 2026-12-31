# Dos formas de ejecutar la misma verificación

El objetivo es bajar el tiempo de **verificar un certificado ya encontrado**. Se eligieron antes de cronometrar los dos certificados de cada corte reservado, 1 y 5, del [banco de restos 1 y 7](../613-columnas/INFORME.md). Cada certificado da un coeficiente $K$, un exponente $e$ y un testigo $a$ para $N=K3^e+1$.

Las dos variantes construyen el mismo $N$ y comprueban que $3^e$ supere su raíz cuadrada. Calculan el mismo resto $z=a^{(N-1)/3}\bmod N$ y prueban $z^3\equiv1\bmod N$ y $\gcd(z-1,N)=1$. Una variante hace las cuentas con el entero de Python y la otra con el entero de FLINT. El cronómetro incluye construir el número, calcular el resto y ejecutar ambas comprobaciones. Leer los certificados y cotejar las trazas quedan fuera.

El programa comprueba un caso válido y uno compuesto antes de cronometrar. Repite dos veces cada certificado con cada motor. Alterna el orden y comprueba la igualdad de los restos calculados en las cuatro ejecuciones de cada certificado.

## Resultado a 5.000 cifras

| Motor de enteros | Mediana por certificado |
|---|---:|
| Python | 6,119 s |
| FLINT | 0,291 s |

La razón de medianas fue **21,05** en ocho mediciones por motor. Las 16 ejecuciones aceptaron los certificados y, para cada uno, ambas implementaciones produjeron el mismo resto modular. En una ejecución adicional, la opción de FLINT verificó el archivo completo de **16 certificados en 4,283 s**. En la revisión previa a publicar, una segunda ejecución validó los mismos 16 en **9,053 s**. Los tiempos corresponden a esas dos ejecuciones separadas, con lectura del archivo incluida. [Registro de los dos lotes](lotes.csv)

La mejora está en el costo de ejecutar las cuentas para comprobar un certificado que ya se tiene. El criterio de Pocklington y los certificados son los mismos. La generación de candidatos y la búsqueda hasta el primer primo quedan fuera de este cronómetro.

## Cómo repetirlo

Se usó Python 3.12.16 con python-flint 0.9.0 y FLINT 3.6.0 en macOS arm64. Para repetir la medición, copiá solo `medir.py` a una carpeta nueva al mismo nivel, conservando el banco hermano. La medición crea un `tiempos.csv` nuevo. El modo de verificación se puede ejecutar desde la carpeta original porque solo lee el archivo de certificados. [Código](medir.py) · [Datos de tiempo](tiempos.csv)

~~~sh
python3 -B medir.py
python3 -B medir.py --verificar ../613-columnas/certificados.csv
~~~

El segundo comando comprueba los certificados guardados con FLINT. Cada fila debe tener los campos coeficiente, exponente y testigo y representar un entero de la forma indicada.
