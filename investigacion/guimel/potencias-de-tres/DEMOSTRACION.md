# Guímel y potencias de tres. Enunciado y demostración

**Resultado.** Se puede elegir una subfamilia de la columna de guímel en la que cada primo tiene un certificado corto de primalidad. La escritura aditiva determina la columna. La potencia de tres que aparece en el antecesor permite aplicar el [criterio clásico de Pocklington, enunciado como teorema 1.3 por Grau, Oller-Marcén y Sadornil](https://www.unioviedo.es/grau/ARTICULOS%20PUBLICADOS/articulo42.pdf#page=1).

## Proposición

Sean $t\ge1$ y $u\ge0$ enteros. Definimos

$$F=3^{20t},\qquad K=400u+2,\qquad N=KF+1.$$

Supongamos $K<F$. Entonces se cumplen las siguientes afirmaciones.

1. **Escritura.** En la guematría aditiva de 22 letras, $N$ tiene una única escritura de longitud mínima, salvo el orden. Consta de $q=uF+(F-1)/200$ copias de tav (400) y una guímel (3).
2. **Período.** Si se mantiene el coeficiente $K=400u+2$ y se reemplaza $20t$ por un entero positivo $e$, el número $K3^e+1$ pertenece a la columna $400q+3$ exactamente cuando $20$ divide a $e$.
3. **Certificado.** $N$ es primo si y solo si existe un entero $a$ entre $2$ y $N-1$ que, para $z=a^{(N-1)/3}\bmod N$, satisface

$$z^3\equiv1\pmod N,\qquad \gcd(z-1,N)=1.$$

La pertenencia a la columna y el período valen incluso sin la desigualdad $K<F$. La usamos en la demostración del certificado.

## Prueba

### La suma y su longitud

Como $3^{20}=3\,486\,784\,401\equiv1\pmod{400}$, también $F\equiv1\pmod{400}$. Separando la última guímel se obtiene

$$N=400uF+2(F-1)+3=400\left(uF+\frac{F-1}{200}\right)+3.$$

Ninguna suma con $q$ letras alcanza $N$, pues cada una vale a lo sumo 400. La escritura indicada lo alcanza con $q+1$ letras.

En esa longitud debe aparecer una unidad del 1 al 9 porque los demás valores son múltiplos de diez. Si hubiera dos unidades o más, la suma sería a lo sumo $400(q-1)+18<N$. Por lo tanto hay una sola. Su valor debe ser 3 por la última cifra y las otras $q$ letras deben sumar $400q$. Todas son tav.

### Por qué el exponente avanza de veinte en veinte

$$K3^e+1\equiv3\pmod{400}
\quad\Longleftrightarrow\quad 2(3^e-1)\equiv0\pmod{400}
\quad\Longleftrightarrow\quad 3^e\equiv1\pmod{200}.$$

El orden multiplicativo de 3 módulo 200 divide a 20. Los divisores propios de 20 dividen a 10 o a 4. Como $3^{10}\equiv49$ y $3^4\equiv81$ módulo 200, el orden es exactamente 20.

### Por qué el certificado basta

Sea $p$ un divisor primo cualquiera de $N$. De $z^3\equiv1\pmod N$ se deduce $a^{N-1}\equiv1\pmod p$. Por lo tanto el orden multiplicativo $d$ de $a$ módulo $p$, el menor exponente positivo que da resto 1, divide a $N-1$. Por el pequeño teorema de Fermat también divide a $p-1$.

La condición sobre el máximo común divisor asegura que $z$ no es 1 módulo **ningún** divisor primo de $N$. Por eso $d$ no divide a $(N-1)/3$. Escribamos $N-1=3^s b$ con $3\nmid b$. Si a $d$ le faltara siquiera una de esas $s$ copias de 3, dividiría a $3^{s-1}b$. Así,

$$F=3^{20t}\mid 3^s\mid d\mid(p-1).$$

Esto incluye el caso en que $K$ también es múltiplo de 3. En particular $p\ge F+1$. Ahora usamos $K<F$ y que ambos son enteros.

$$N=KF+1\le (F-1)F+1<F^2.$$

Todo divisor primo de $N$ es, pues, mayor que $\sqrt N$. Un compuesto tiene al menos un divisor primo que no supera su raíz cuadrada. Concluimos que $N$ es primo.

### Por qué todo primo de la familia tiene testigo

Si $N$ es primo, Fermat garantiza la primera condición para todo $a$ entre 1 y $N-1$. El polinomio $X^{(N-1)/3}-1$ tiene a lo sumo $(N-1)/3$ raíces en el cuerpo de residuos módulo $N$. Entre los $N-1$ residuos no nulos quedan al menos $2(N-1)/3$ que no son raíces. Cualquiera de esos residuos cumple la segunda condición, y ninguno es 1. Esto prueba la recíproca.

La cuenta se refiere al conjunto completo de residuos. Una lista corta de bases particulares puede no encontrar testigo. En ese caso el procedimiento del ensayo devuelve un resultado inconcluso.

## Dos controles y dos certificados grandes

| $u$ | $t$ | $K$ | Resultado |
|---:|---:|---:|---|
| 1 | 1 | 402 | $1\,401\,687\,329\,203$ es múltiplo de 7 |
| 14 | 1 | 5602 | $19\,532\,966\,214\,403$ es primo, con testigo 2 |
| 10379 | 104 | 4151602 | $4\,151\,602\cdot3^{2080}+1$ es primo, con testigo 3 |
| 516282 | 523 | 206512802 | $206\,512\,802\cdot3^{10460}+1$ es primo, con testigo 7 |

Para el primer ejemplo, $402\equiv3$ y $3^{20}\equiv2$ módulo 7. Se obtiene $3\cdot2+1\equiv0$. Para el segundo, $z=17\,487\,118\,281\,304$ y tanto el cubo reducido como el máximo común divisor valen 1.

Para el tercero, $10^{999}\le N<10^{1000}$. En base tres se obtiene el prefijo `21210220221001`, seguido de 2079 ceros y de un 1. La siguiente comprobación con enteros exactos basta para verificar la [expansión decimal](guimel-1000.txt) y su certificado, sin consultar una base de datos de primos.

```python
from math import gcd
from pathlib import Path

F = 3**2080
K = 400*10379 + 2
N = K*F + 1
assert 0 < K < F and N % 400 == 3
assert 10**999 <= N < 10**1000
assert str(N) == Path("guimel-1000.txt").read_text().strip()
z = pow(3, (N-1)//3, N)
assert pow(z, 3, N) == 1 and gcd(z-1, N) == 1
```

Para el cuarto, $10^{4999}\le N<10^{5000}$. En base tres se obtiene el prefijo `112101120221022022`, seguido de 10.459 ceros y un 1. La [expansión de 5.000 cifras](guimel-5000.txt) y el [testigo](certificado-5000.json) se comprueban desde esta carpeta con `python3 -B verificar.py`. También se pueden repetir directamente las cuentas sin copiar el entero largo.

```python
from math import gcd

F = 3**10460
K = 400*516282 + 2
N = K*F + 1
assert 0 < K < F and N % 400 == 3
assert 10**4999 <= N < 10**5000
assert pow(7, N-1, N) == 1
assert gcd(pow(7, (N-1)//3, N)-1, N) == 1
```

## Alcance

La proposición certifica cada caso con testigo. No garantiza que cada exponente produzca un primo, que existan infinitos primos de esta forma ni que el siguiente primo de la columna ordinaria pertenezca a esta subfamilia. Para un $t$ fijo, al aumentar $u$ en uno avanzamos $F$ posiciones de la columna.

En los [24 ensayos de 299 cifras](INFORME.md#comparación-local) el cociente de medianas de tiempo total fue 97,85 al cambiar de progresión y de prueba. Al comparar únicamente la certificación de los mismos 24 números especiales, el cociente fue 23,88. Son mediciones locales, no cotas de complejidad. El criterio matemático utilizado es conocido.
