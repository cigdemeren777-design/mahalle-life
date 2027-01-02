#!/bin/bash
# kurallar.sh <ad>: bütün kural testleri, parça parça (sira.sh ile)
cd "$(dirname "$0")"
P=(atlas dinlenme yedek icice bicak dukkan durak ezme gelis harita hikaye kayit namaz ortak police satin silah sozler street traffic yanyana yazi yol yolcu otoban "gorev gorev" "gorev rekabet" "gorev taksi" zifir)
for q in malzeme market alarm banka banka2 villa sessiz alici ortak kayit yollar; do P+=("soygun $q"); done
for q in esnaf giyim ev bolge taksi kayit; do P+=("hayat $q"); done
P+=(yolpuan)
for q in dusuk ilk kabul karisik orta son; do P+=("bastan $q"); done
for q in 0 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16; do P+=("fizik $q"); done
for q in bilek gece kavga kayit yaris; do P+=("hikaye2 $q"); done
for q in ilac kapi kayit nuri; do P+=("hikaye3 $q"); done
for q in gonul halay kayit pusu teke yalniz; do P+=("hikaye4 $q"); done
for q in atis gecis polis trafik; do P+=("kopru $q"); done
for q in ben in insan siper; do P+=("olum $q"); done
for q in 0 1 2 3 4; do P+=("race $q"); done
for q in gorunum goz haber kavga polis siper uzun yaya; do P+=("zeka $q"); done
for q in yol yer drag; do P+=("koy $q"); done
bash sira.sh $1 "${P[@]}"
