#!/bin/sh
set -eu
for g in 1 2 3
do
  k=$(awk '$1=="primero" {print $2}' "busqueda$g.txt")
  ./contraste "$g" 20000000000000 > "barrido$g.txt"
  ./buscar "$g" "$((k-1))" > "antes$g.txt"
  cat "barrido$g.txt"
  tail -2 "antes$g.txt"
done
