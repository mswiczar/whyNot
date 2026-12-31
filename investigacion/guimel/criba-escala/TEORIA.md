# Criba en una progresión fija al cambiar de escala

## Qué se puede reutilizar

Fijá la potencia $F$, el término $c$ y el límite de criba $B$. Los candidatos son $N_j=(2j+c)F+1$. Si un primo $p\le B$ no divide a $2F$, la única clase de índices que lo hace divisor de $N_j$ es la siguiente.

$$\rho_p\equiv-(cF+1)(2F)^{-1}\pmod p.$$

En una ventana que empieza en $j_0$, se descartan los desplazamientos $i\equiv\rho_p-j_0\pmod p$. Mover el origen a $j_0+\Delta$ cambia cada fase por $-\Delta\pmod p$. La tabla de $\rho_p$ se calcula una vez y el solape de dos ventanas conserva exactamente las mismas marcas. Si $p\mid F$, todos los candidatos son 1 módulo $p$. Para $F=3^e$ se usa $c=0$ para obtener impares. En Proth se usa $F=2^e$ y $c=1$ para que el coeficiente sea impar. El descarte por divisibilidad se aplica a candidatos mayores que $B$.

**Ejemplo.** Con $F=27$ y $c=0$, se tiene $N_j=54j+1$. Los múltiplos de 5 aparecen cuando $j\equiv1\pmod 5$. Desde $j_0=4$, la primera marca de 5 está en el desplazamiento 2. Al empezar en $j_0=5$ queda en el desplazamiento 1. Ambos apuntan al mismo índice, $j=6$, cuyo valor es 325. En $j=4$ aparece 217, que pasa la criba hasta 5 y se descarta al agregar 7. Con ambos límites, el siguiente primo desde ese origen es $N_5=271$.

## Tamaño de los candidatos y costo por consulta

Para la prueba clásica de Pocklington en esta familia, la parte conocida $F$ de $N-1$ debe superar $\sqrt N$. Con $K=2j+c$ y $0<K<F$ eso se cumple, pues $F^2-N=F(F-K)-1>0$. Para cubrir una ventana de $D$ cifras con un mismo $F$, ubicá los candidatos en $[10^{D-1},10^D)$ y comprobá la cota en el mayor candidato de la ventana. En otra escala puede cambiar $F$. En ese caso corresponde construir otra tabla.

Guímel corresponde a los números que dejan resto 3 al dividir por 400. En los exponentes de este estudio, $3^e\equiv1\pmod{400}$. Entonces, para $c=0$, exigir $N_j\equiv3\pmod{400}$ equivale a tomar $j=200u+1$. Esa restricción recupera la fórmula del piloto, $N=(400u+2)F+1$. Las mediciones de la réplica usan todos los $j$ de cada ventana y conservan la misma progresión para los dos métodos.

El número de fases guardadas a un mismo límite $B$ depende de cuántos primos chicos hay en el filtro. Cada fase se guarda módulo su $p$, mientras que el candidato de la prueba modular conserva sus $D$ cifras. El [ensayo de reutilización](../criba-reutilizada/INFORME.md) ya separó ambos costos a 299 y 1.000 cifras.

Si la preparación inicial cuesta $S$ y las consultas cuestan $T_1,\ldots,T_m$, el promedio completo es

$$\bar T_{\mathrm{completo}}=\frac{S+\sum_{i=1}^mT_i}{m}=\frac{S}{m}+\bar T.$$

Con dos variantes, si reutilizar exige una preparación adicional $\Delta S$ y reduce el costo medio por consulta en $\Delta T>0$, el punto de equilibrio estimado satisface $m\Delta T\ge\Delta S$. Informá la latencia de una consulta en frío y el costo con el número de consultas efectivamente observado.

## Alcance de una comparación por etapas a 5.000 cifras

Con la misma progresión, origen y ventana, los sobrevivientes para $B_2\ge B_1$ son un subconjunto de los sobrevivientes para $B_1$. Si ambas variantes descartan todos los compuestos en orden creciente hasta el primer certificado, recorren el mismo prefijo de índices y el resultado debe coincidir. Cambia qué candidatos de ese prefijo llegan a las pruebas individuales. A igual límite, cambiar el cálculo de fases tampoco cambia los sobrevivientes. Primero comprobá la coincidencia del índice final y del certificado.

Se puede registrar una sola vez el costo de las pruebas individuales del prefijo de la criba menos restrictiva. Cada otro límite suma los costos de los candidatos que su propio filtro deja pasar. Para estimar el costo de cada variante, agregá su preparación y marcado, y contá el certificado del resultado una sola vez. La suma reconstruida estima el trabajo por etapas. Una medición directa en corridas separadas es la que captura efectos de caché, paralelismo y contención. Si cambia la progresión o el certificador, hay que medir las etapas que ya no se comparten.

El [primo de 5.000 cifras guardado](../potencias-de-tres/INFORME.md#continuación-a-5000-cifras) documenta una corrida exploratoria con cuatro procesos. Sirve para comprobar la prueba de ese entero. Para comparar tiempos a ese tamaño, fijá también la cantidad de procesos y mantené separados el costo de preparar, marcar, descartar y certificar.
