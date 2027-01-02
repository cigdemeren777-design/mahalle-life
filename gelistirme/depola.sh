#!/bin/bash
# depola.sh: testleri, araçları ve notları GitHub deposundaki gelistirme/ klasörüne koyar (oyunun kendisini site.sh + cp koyar)
cd "$(dirname "$0")"; G=${1:-/home/user/mahalle-life}/gelistirme
rm -rf "$G"; mkdir -p "$G/test" "$G/ses" "$G/lint"
(cd test && tar cf - --exclude='*.txt' --exclude='rules*' --exclude='_*' .) | tar xf - -C "$G/test"
cp *.cjs kolaj.py NOTLAR.md "$G/"; cp -r ses/arac "$G/ses/"; find "$G/ses" -name __pycache__ -prune -exec rm -rf {} +
cp lint/*.mjs lint/package.json "$G/lint/"
for f in anlik.sh sira.sh kurallar.sh ikiser.sh site.sh depola.sh $(ls -t hepsi[45]*.sh | head -1); do cp $f "$G/"; done
mv "$G"/hepsi[45]*.sh "$G/hepsi.sh"
# geçici klasörün yolu yerine betiğin kendi klasörü
P=$(pwd); grep -rlI "$P" "$G" | xargs -r sed -i -E "s#^cd $P#cd \"\$(dirname \"\$0\")\"#; s#$P/?#./#g"
cat > "$G/kur.sh" <<'K'
#!/bin/bash
# Yeni bir bilgisayarda bir kez: oyunun dosyalarını src/ altına alır, denemelerin istediği klasörleri açar.
cd "$(dirname "$0")"; rm -rf src dogrudan; mkdir -p src dogrudan log5 log6 shots kare44
(cd .. && tar cf - --exclude=./gelistirme --exclude=./.git .) | tar xf - -C src
mv src/peernet.js src/peerjs.min.js dogrudan/
echo "Hazır. Örnek: node test/dinlenme.test.mjs · node yedek.cjs dik"
K
cat > "$G/README.md" <<'K'
# Geliştirme dosyaları

Oyunu oynamak için bunlara gerek yoktur. Oyunun kendisi bir üst klasördedir.

- `test/` – kural testleri (ekransız, Node.js 22 ile): `node test/hayat.test.mjs taksi`
- `*.cjs` – tarayıcı testleri ve görüntü araçları (Playwright ister): `node yedek.cjs dik`
- `kurallar.sh`, `hepsi.sh` – bütün testler
- `ses/arac/` – konuşma kayıtlarını hazırlayan araçlar
- `NOTLAR.md` – her sürümde ne yapıldığı, neyin neden öyle olduğu

Önce bir kez `bash kur.sh` çalıştırılır: oyunun dosyalarını `src/` altına kopyalar.
Arkadaşla oynama testleri `npm/` klasöründe `peer` paketini ister: `npm install --prefix npm peer`.
Birkaç eski test, eski sürümlerin kopyalarını (`live-v…`) karşılaştırma için arar; onlar büyük oldukları için burada yoktur.
K
du -sh "$G"; grep -rlI "$P" "$G" | head
