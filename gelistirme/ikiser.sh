#!/bin/bash
# ikiser.sh <ad> "betik arg" … : tarayıcı testlerini ikişer ikişer çalıştırır; özet log6/_iki_<ad>.txt
cd "$(dirname "$0")"; ad=$1; shift; : > log6/_iki_$ad.txt
printf '%s\n' "$@" | xargs -P ${ES:-2} -I{} bash -c 'set -- {}; o=log6/t_$(echo $*|tr " /" "__").txt; s=$(date +%s); timeout ${SURE:-240} node $* > $o 2>&1; c=$?; echo "$c $* | $(($(date +%s)-s)) sn | geçen $(grep -c "^PASS" $o) kalan $(grep -c "^FAIL" $o) | $(tail -1 $o|cut -c1-130) | $(grep -h "^FAIL\|^ERR" $o|cut -c1-170|head -4|tr "\n" "~")" >> log6/_iki_'$ad'.txt'
cat log6/_iki_$ad.txt
