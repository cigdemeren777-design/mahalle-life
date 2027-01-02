#!/bin/bash
# anlik.sh <ad> "test arg" … : o anki src'nin kopyasında (anlik-<ad>/) testleri çalıştırır; ben src'yi değiştirirken test bozulmasın diye
cd "$(dirname "$0")"; ad=$1; shift; D=anlik-$ad; rm -rf $D; mkdir -p $D/src $D/log5
cp src/*.js $D/src/; rm -f $D/src/assets.js; cp -r test $D/test; ln -s ../src/voices $D/src/voices 2>/dev/null; ln -s ../live-v0251 $D/live-v0251; ln -s ../live-v024 $D/live-v024
(cd $D && unset TEKBUILD && node -e "import('./test/build.mjs')")
: > log5/_anlik_$ad.txt; export TEKBUILD=1
printf '%s\n' "$@" | (cd $D && nice -n 15 xargs -P ${ES:-1} -I{} bash -c 'set -- {}; f=$1; shift; o=log5/n_${f}_$(echo $*|tr " " "_").txt; s=$(date +%s); timeout 560 node test/$f.test.mjs $* > $o 2>&1; c=$?; echo "$c $f $* | $(($(date +%s)-s)) sn | $(tail -1 $o|cut -c1-120) | $(grep -h "^FAIL" $o|cut -c1-150|head -4|tr "\n" "~")" >> ../log5/_anlik_'$ad'.txt')
echo BİTTİ >> log5/_anlik_$ad.txt
