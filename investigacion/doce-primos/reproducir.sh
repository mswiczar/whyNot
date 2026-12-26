#!/bin/sh
# Ejecutar desde una copia descomprimida. Regenera las salidas y sus tiempos.
set -eu
cd "$(dirname "$0")"
CXX=${CXX:-c++}
for p in buscar contraste verificar12
do
  "$CXX" -std=c++17 -O3 -Wall -Wextra "$p.cpp" -o "$p"
done
for g in 1 2 3
do
  ./buscar "$g" 20000000000000 > "busqueda$g.txt"
  k=$(awk '$1=="primero" {print $2}' "busqueda$g.txt")
  test -n "$k"
  ./contraste "$g" "$k" > "contraste$g.txt"
  python3 -B continuar.py "$g"
done
./verificar12 "$(awk '$1=="primero" {print $2}' busqueda1.txt)" "$(awk '$1=="primero" {print $2}' busqueda2.txt)" "$(awk '$1=="primero" {print $2}' busqueda3.txt)" > primos.csv
sh ampliar.sh
python3 -B consolidar.py > resumen.txt
cat resumen.txt
