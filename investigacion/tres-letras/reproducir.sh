#!/bin/sh
set -eu
cd "$(dirname "$0")"
CXX=${CXX:-c++}
HILOS=${HILOS:-4}
for p in buscar comprobar cruzar espejos; do
  "$CXX" -O3 -std=c++17 -pthread -Wall -Wextra "$p.cpp" -o "$p"
done
python3 -B forma.py > forma.log
python3 -B simetricas.py
./comprobar 3215009637779 20 140 260 470 > dieciseis.csv
python3 -B -u cifras.py > cifras.log
./espejos > espejos.log
./buscar 4 1 20000000000000 "$HILOS" cuatro_01.csv > cuatro_01.log
./cruzar 20000000000000 "$HILOS" cruce.csv > cruce.log
./buscar 6 1 1000000000000000 "$HILOS" seis.csv > seis.log
./buscar 5 1 100000000000000 "$HILOS" cinco.csv > cinco.log
./buscar 5 100000000000001 1000000000000000 "$HILOS" cinco_extra.csv > cinco_extra.log
(cd espejo && ../buscar 4 20000000000001 1000000000000000 "$HILOS" simetricas.csv > simetricas.log)
python3 -B revisar.py > revision.txt
python3 -B ejemplos.py
cat revision.txt
