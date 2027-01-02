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
