#!/bin/sh
set -eu
cd "$(dirname "$0")"
python3 -B proponer.py
python3 -B buscar.py > ensayo.txt
python3 -B controlar.py --flint > comprobacion.txt
python3 -B filtros.py
cat ensayo.txt comprobacion.txt
