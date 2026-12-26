#!/bin/sh
set -eu
cd "$(dirname "$0")"
CXX=${CXX:-c++}
"$CXX" -std=c++17 -O3 -Wall -Wextra censo.cpp -o censo
./censo
python3 -B control.py > control.txt
cat control.txt
python3 -B detectar.py
