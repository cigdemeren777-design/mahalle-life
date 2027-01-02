#!/bin/bash
# Yeni bir bilgisayarda bir kez: oyunun dosyalarını src/ altına alır, denemelerin istediği klasörleri açar.
cd "$(dirname "$0")"; rm -rf src dogrudan; mkdir -p src dogrudan log5 log6 shots kare44
(cd .. && tar cf - --exclude=./gelistirme --exclude=./.git .) | tar xf - -C src
mv src/peernet.js src/peerjs.min.js dogrudan/
echo "Hazır. Örnek: node test/dinlenme.test.mjs · node yedek.cjs dik"
