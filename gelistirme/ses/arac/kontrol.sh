#!/bin/bash
# Oyuna giren bütün kayıtları iki koldan baştan sona denetler (8 parça).
cd "$(dirname "$0")"/ses; S=./src; rm -f cikti/son_*.txt
for c in 0 1; do (for k in $c $((c+2)) $((c+4)) $((c+6)); do IP=2 vox/bin/python -W ignore arac/kontrol.py $S $k/8 2>&1 | tail -n 1 > cikti/son_$k.txt; done) & done; wait; echo BİTTİ > cikti/son_bitti.txt
