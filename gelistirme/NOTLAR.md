## v0.53.0 (2 Ocak 2027, yedek yay530/) – minibüs, ambulans, tanker, krom
- `van.js`: dolmuş ve ambulans gövdesi (shell.js yüzeyi); `tanker.js`: çekici + 3 dingilli dorse, yakın/uzak biçim, gece farları (`LAMP_AT.truck`). Tankerin ölçüleri çekicinin bağlantı yerine göredir, `MIDDLE` ile çarpışma kutusunun (`TANKER_BODY` yarı boy 5,26) ortasına kaydırılır.
- Gövde yardımcıları (`columns rail cap starter frame bead NOSE REAR letters`) `shell.js`'te ortaktır.
- Krom (`suv.js` `polish`): kendi rengiyle değil çevre resmiyle görünür, ufkun altında koyu bant, altta asfalt rengi. Çevre resmi gündüzdür: `day` ile gece kısılır (`nightNow()` sis parçasından gelir, sissiz sahnede yoktur).
- Köşe renkleri 8 bit doğrusal saklanır: 0x0b0905 gibi koyularda mavi 0'a yuvarlanır. Mat yüzeyde bu yüzden `lit` ve `dull` nötrlenir; yoksa ızgara içi zeytin yeşili görünür.
- Plaka yazıları `letters()` ile çizgiden kurulur, gövdeye katılır, ayrıca çizim çağrısı yoktur. Yazılar rides.js `CAR_PLATES`.
- Kaldırıldı: bütün motorların arkasında asılı duran ilk sürümden kalma "35 ML 125" plakası (game.js).
- `wall()`: ön ve arka bakışta (`find.half`) ortayı geçen çokgenin öbür yandaki duvarı örülmez; yoksa Ejder'in stopunda ince çizgi kalır.
- Yeni araç: `krom.cjs <port> <çıktı> <gece 0|1> <araçlar> x,y,z,bx,by,bz,fov…` aracı oyunun kendi ışığında yakından çeker. Stüdyo ışığı (motorlar.cjs, arabayakin.cjs) daha parlaktır, kromu ve geceyi buradan değerlendirme.

## v0.52.0 (2 Ocak 2027, yedek yay520/) – araçların görüntüsü
- Arabalar `cars.js` (Efe, taksi, polis, Ejder GT) ve kıvrımlı yüzey araçları `shell.js`: gövde kesitlerden kurulur, cam/far/ızgara yüzeyden kesilir, aralıklar üstüne serilir. Uzakta `farBody` (sade gövde) çizilir; sokaktaki parkta 27 m.
- Bütün araçların boyası `suv.js` `polish` (rides.js `glossMat`): soğuk gri = ayna krom, 0xb2b2b2 = mat metal, kahveye çalan siyah (0x14120e) = mat lastik. Renk seçerken buna dikkat.
- Yarış motorları: `raceWheel/raceFork/raceBars` (racebike.js). Plaka yazıları rides.js `PLATES`.
- Düzeltilen eski hata (v0.51.0'da canlıydı): sıradan tipte (0–13) kask takıp motora binince `people.js` `ride` her karede hata veriyordu → `y || cap || g`. Yakalayan deneme: `yolcu6.cjs tipler`.
- Dükkân fotoğrafları yenilendi: `node aracfoto.cjs` → kare/arac_N.png → araclar.webp (360×200 hücre, 4 sütun).
- Denemeler: `motorlar.cjs`, `arabayakin.cjs`, `cizim.cjs` (üçgen sayısı), `_esle/iz.mjs` ve `iz2.cjs` (taşıma öncesi/sonrası parmak izi), `gece.cjs`, `dolmus.cjs` (trafikteki araç; GEC=10), `puanyer.cjs`.

## v0.51.0 (2 Ocak 2027, yedek yay510/) – sürüş
- Her aracın sürüşü `drive.js`teki HANDLING tablosunda: gaz eğrisi, hava direnci, fren, direksiyon, yatma, kayma, tutuş. `driveStep` 60 Hz. Karnesi: `node surus.mjs`.
- El freni (arabada sağdaki düğme, klavyede Shift): gazdan tek parmakla kayılır (`input.js` SLIDE). Yanlama puanı `makas.js` (12 m'den sonra yazar). Duman, toz, lastik izi `skid.js`. Zemin `map.js` `roughAt`, yolun yönü `roadWay` (eller boşken yola paralel kalır; zorla çevirmez, fren yapmaz).
- Kaza `game.js` `crashed` / `throwRider`: 90 km/sa üstünde duvara dik vurunca motordan düşer; öndeki araca arkadan değince düşmez, onun hızına iner. Yarış, yolcu, arkadaş ve hikâye anlarında düşmez.
- Denemeler: `elfreni.cjs <araç> [dik]`, `gozsur.cjs <araç>`, `surgor.cjs <araç>`, `yolda.mjs`, `test/serit.mjs`, `test/gomulu.mjs`, `test/otoban.test.mjs`.

## v0.50.0 (2 Ocak 2027, yedek yay500/) – tam ekran harita, taksi
- Harita `atlas.js`te: kendi tuvalinde çizilir, pencere değil harita kayar. iPhone'da sayfa kaymasın diye `input.js` harita açıkken bütün dokunuşların varsayılanını keser (`guardZoom`). Yazılar `placeLabels` ile üst üste binmeden yerleşir. Harita açıkken 3B görüntü 420 ms'de bir çizilir.
- Taksi: dinlenme tesisindeki müşteri artık `WAITS` noktalarında bekler (rastgele yer ulaşılmaz olabiliyordu). "Müşteri korkup indi" = birini ezip öldürünce polis gelmesi; yazısı bunu söylüyor.
- Denemeler: `harita.cjs dik|yatay`, `test/hayat.test.mjs taksicok <sn>`, `test/dinlenme.test.mjs`, `kullanilmayan.cjs`.

## v0.43.0
- Mavi yol çizgisi (strokeRoute) belli hedefte kendiliğinden (routeShown); muted = kapatılan/varılan hedef. Test: navoto.cjs, nav.cjs.

Kübra hikâyesi: YALNIZ tek oyunculu + erkek karakter (Kıvırcık) ile girilince olacak; çok oyunculuda ve Kübra ile oynarken olmayacak. (kullanıcı notu)

## v0.19.0 · Türkçe konuşmalar (25 Aralık 2026, bağlantıda: 1798187034-67e4)
- Çalışan kaynak `src/`, bağlantıdakinin kopyası `live-v019/` (62 dosya, özetleri `live-v019.sha`).
- 36 ses, 965 kayıt. Kayıtlar `ses/cikti/soz/`, seçilenler `girecek.json`, paketleme `ses/arac/paket.py` (56 kbps, geniş kırpma), denetim `ses/arac/kontrol.sh`, oyunun gerçek sesi `dinle.cjs` + `ses/arac/dinle_oyun.py`.
- Bir sözü yeniden kaydetmek: `(CINS=1 DEN=13 ESIK=.45 SEC=ses_grup_sıra arac/basla.sh &)`, sonra karar.py x, paket.py.
- Konuşma sırası street.js'te: `say` / `takeTurn` / `quiet`; çığlık ve polis üst üste binebilir. Karışım voices.js'te (öndeki ses öne çıkar).
- talk.js'te sözün METNİ değişirse sesi de yeniden kaydedilmeli; yeni sözler yalnızca SONA eklenir.
- Bekleyen: Kübra hikâyesi (yalnız tek oyuncu + erkek karakter), üç karar soruldu; kullanıcı "başla" deyince.

## v0.20.0 (CANLI: 1798212716-a7e1, yedek live-v020/) – "Kızıl 07" 1. parça
- story.js kurallar, scene.js sahne/kamera, script.js metin, story.css; me.tale kaydı. Yalnız tek başına + erkek karakter (tellable).
- Sesler: ses/arac/hikaye.py -> hikaye_paket.py (murat-1, kubra-1, kivircik-1, pamuk-1).
- Testler: test/hikaye.test.mjs (129), test/kacis.mjs, hikaye.cjs, oyna.cjs, kenar.cjs, duoH.cjs, eksik.cjs. Aynı anda çalışan duo testleri farklı harfle (a/b/c) çağrılmalı.
- Sırada 2. parça: bölüm 3 Demirciler, 4 Sanayi yarışı, 5 Tekel Arkası. 07/Barış/Nuri ipuçları 1. parçada kuruldu.

## v0.20.1 (CANLI: 1798213751-56e7, yedek live-v0201/) – oda kodu, davet, hata ekranları
- `room` yalnız sahibe ve e-postayla davetli + giriş yapmış kişilere açılır; herkese açık bağlantıyla gelen odaya GİREMEZ (platform kuralı). WebSocket/WebRTC/db yazma da dışarıdan gelene kapalı.
- roomShare/inviteSheet/enterRoom/roomErrorSheet/joinRoom game.js'te. Test: oda.cjs <port>. duo testleri "Oda kodu" yazısını arar.

## v0.21.0 (yedek live-v021/) – koşu, yavaş mahalleli, 140 km/sa
- RUN 9.4 (aç: %70), sprintOf() depar pozu + #rush çizgileri + toz + fov. FLEE 2.6, dövüşen 3.1, polis 3.7, zabıta 3.1.
- Vitesli motorlar (1,4,5,6,7,9) max 140/3.6; kit onlarda yalnız güç (kitTop). Ada 50, Serçe 110 ve arabalar aynı. Test: test/hiz.mjs, kos.cjs.
- Kübra gözleri kahverengi. Test argümanları: cubuk.cjs sabit|oynak, kubra.cjs menu|yuru|motor.

## v0.22.0 (25 Aralık 2026) — hikâye 2. parça (3–5. bölüm)
- Canlı sürüm: 1798218534-16c4 · yedek: live-v022/ · 75 dosya
- 3: Demirciler (bilek güreşi / kavga, Örs) · 4: Sanayi Turu (Vites'le yarış, bahis) · 5: Tekel Arkası (gece, defter, baskın, kaçış, okuma)
- Rakip ayarı: story.js 0.85 − 0.07·kayıp, race.js mood alt sınırı 0.42 (ölçüm: test/rakipli.mjs <kayıp>)
- Gizlilik: "Defteri al" mesafesi 2.35 m; o adımda tayfa laf atmaz (n.street); ölçüm: test/duz.mjs
- play.css: tekme tuşu görünürken "Motorlarım" yukarı kalkar
- Sesler: 126 söz, iki dinleyiciyle denetlendi; 5 söz yeniden kaydedildi (ses/yeniden2.log)
- Sırada: 3. parça (6–8. bölüm: Taş Ev, Kör Nuri, Ada Motor makbuzu/Barış)

## v0.23.0 — hikâye 3. parça (6–8. bölüm)
- 6: Taş Ev (hastane → Serkan → Kübra'ya söyle/söyleme → dönme dolap) · 7: Kör Nuri (Murat'ın mavi arabası, kırmızı ışık, kasklı, cami) · 8: 07 (Ada Motor önündeki yarış arabası, fiş, Barış'ın teklifi)
- Yeni dosya src/taleview.js: Nuri, Serkan, satılık araba, mavi araba, kabindeki Kübra. Yerleri story.js SPOT + taleFolk()/taleCars().
- q.y = {teklif 1 ret / 2 kabul, hediye, gonul}: bölüm baştan oynansa da kalır. kubraLeft(n): teklif 2 iken Kübra parkta yok. 8. bölüm baştan oynanınca araba döner, Kübra gelir.
- Ödünç araba: q.f.oz kendi aracını saklar; returnCar(n) her girişte çağrılır. taleHold(n): Nuri arabadayken inme/ışınlanma/dükkân yok.
- Yarış arabası arkadaşlarla oyunda da durur (yalnız süs, çarpar). Hikâye kişileri yalnız tek başına + erkek karakter.
- Testler: test/hikaye3.test.mjs [ilac|nuri|kapi|kayit], test/gezdir.mjs, test/yakin.mjs, hikaye3.cjs <sahne> [yan] [seçim], nuriyuz.cjs.
- Sesler: ses/arac/hikaye3.py → hikaye_paket3.py; ikinci dinleyici ikinci_h3.py; denetim kontrol_h3.py.
- Sırada 4. parça (final): 9 Dış Cadde, 10 Halay, üç son. teklif/gonul/güven orada okunacak.
- Canlı sürüm: 1798235004-e255 (v0.23.0, 81 dosya), yedek live-v023/. Nuri sesi -2 yarım ses/.95 kalınlaştırıldı (10. söz -4.5/.9); özgün kayıtlar ses/cikti/nr_asil.

## v0.24.0 (CANLI: 1798237882-a75a, yedek live-v024/) – silah, Karayel 1100, hikâye denetimi
- Silah: street.js `mermi/draw/aimAt/shoot/copShot`, game.js `makePistol/aimStep/gunCam`, #reticle ve ATEŞ. Efe 6 herkeste (arsenal|=1), Poyraz 12 dükkânda. Hikâyede gunHold (kavga, defter).
- Araç 10 Karayel 1100: spawn/buy/use düzenlemeleri iki haneli; returnCar oz.b<=10. Görüntü: motor.cjs <port> 10, satın alma: satin10.cjs.
- Hikâye: test/bastan.test.mjs ilk|orta|son|karisik [araç] tek kayıtla 1→8. "kurye" düzeyi sözleri k150, k247 (ses/arac/iki_yeni.sh, iki_paket.py). duvar sahnesi "dagildi" koşullu.
- Testler: silah.test, silah.cjs genis|dar, silah2.cjs, silah3.cjs kubra|polis|poyraz, duoS.cjs a; paketteki sesler: ses/arac/kontrol_yeni.py. dukkan.test test/ içinden çalıştırılır.

## v0.25.0 – kan ve hikâyenin sonu (9–11. bölüm)
- Kan: src/blood.js (sıçrama + yerde iz, tek çizim çağrısı); ayar prefs.noBlood; Kübra’da ve konuşma sahnelerinde yok. Denetim: kan.cjs, kan2.cjs, kan3.cjs.
- 9 "Dış Cadde": bulus→pusu→kovala→tuzak (güven ≥4) · cizgi→kovala→tuzak (güven <4, f.yalniz) · cizgi→teke→yalniz (arabayı alan; Kübra’yla yarış, sonuç fark etmez).
- 10 "Halay": davet→halay→kapida→sur · arabayı alan sofraya selam verir, 11 "Gönül" açılır: tezgah→orgu→ozur. Sonunda c=11 s=son; y.ad=1, fleet[11] (Kızıl 07, satılmaz).
- shopKeeper(n): 0 Barış, 1 kimse, 2 Serkan. redBike(n): Kübra’nın motoru nerede (gizli/konum/siyah). taleRiders(): kovalamacada Barış ve Kübra. faceSpeaker: 8. bölümden sonra herkes konuşana döner.
- Düğün bahçesinin ampulleri look.js’teki lampLight içinde ışık verir. davul/zurna/mars/siren sound.js’te üretilir; ezgi (TUNE) kendimizin.
- Sözler STORY_TALK_4, TALK listesinin en sonunda; ses dosyaları <ad>-4.mp3 (ses/arac/hikaye4.py → hikaye_paket4.py).
- Testler: test/hikaye4.test.mjs [pusu|yalniz|teke|halay|gonul|kayit], bastan.test.mjs [ilk|orta|son|karisik|dusuk|kabul], tarayıcı: hikaye4.cjs <sahne> [yan] [seçim].
- Düzeltilen eski hatalar: 7. bölümde Kör Nuri’nin ilk konuşması 3. bölümden kalan işaret yüzünden atlanabiliyordu; telefondaki Hikâye düğmesi 3–8. bölümlerde "devamı gelecek" diyordu.

- v0.25.0 canlı sürüm: 1798243875-da8d (91 dosya). Yedek: live-v025/. Sonradan eklenen: Kübra dibine girince bir adım açılır (makeRoom, street.js), yanında dururken seyrelmez (soloLook, look.js); test/yanyana.test.mjs, yanyana.cjs.

## v0.25.1 – genç sesler
- Canlı sürüm: 1798257058-9c4d. Yedek: live-v0251/ (eski sesler live-v025/ içinde).
- Kübra (kb) ve Kıvırcık (bn) 408 sözün hepsi yeniden okundu: ses/genc/ (adaylar ornek/, seçim secim.json: kbB_4, bnA_7). Kaydedici ses/arac/genc.py, paket genc_paket.py, denetim kontrol_genc.py + genc_ikinci4.py.
- Bundan sonra bu iki kişinin yeni sözleri genc/ sesleriyle okunmalı (cikti/secim.json'daki kb_9, bn_5 ESKİ seslerdir).
- Darbe "ah"ı da inceltildi (cast.js GROAN).

## v0.26.0 (26 Aralık 2026, CANLI: 1798262592-20f3, yedek live-v026/, 94 dosya) – akıllı insanlar
- Yeni: src/senses.js (ışın, görüş alanı, işitme, hafıza, siper bulma, haber alma), src/tactics.js (sipere koşma, bakma, arama, haber verme, telsiz), src/senseview.js (görüş konileri çizimi).
- Görüş: yaya 120°/22 m, tayfa 130°/26, zabıta 130°/32, polis 140°/40, ekip arabası 230°/46. Sakin ve silahsız oyuncu %62 mesafeden seçilir (PLAIN).
- İşitme LOUD: adım 5.5, koşu 13, sessiz 1.6, motor 15, silah 62 m; duvar kısar. Haber SHOUT 18 m; haberin yaşı korunur (toldOf).
- prefs.cones "Görüş konileri" (kapalı gelir). X / yarım çubuk: sessiz yürüme.
- Söz grupları haberTayfa, haberPolis, haberYaya listenin SONUNDA; 213 kayıt (ses/arac/zeka.py → zeka_paket.py, zeka_paket2.py; denetim kontrol_haber.py). e0 sesinde haberYaya 3 yok (bulanıktı), o ses bu sözü söylemez.
- Testler: test/zeka.test.mjs goz|kavga|siper|polis|yaya|haber|gorunum|uzun; tarayıcı: sessiz.cjs <port> tus|cubuk, sesli.cjs src siper|polis, duoZ.cjs z, telefon.cjs, zekagor.cjs, vitrinzeka.cjs (temiz kareler).
- story.js stepGuard'ın kendi görüşü var, dokunulmadı.

## v0.27.0 (sürüm 1798268241-4faf)
- İnsanlar kamera önünde silinmez: noktalı silme ve gizleme kalktı, kamera araya giren kişinin üstünden bakar (camLift), silahta önüne geçer (gunGap).
- Koşular tek yerden: senses.js PACE (kaçan 1,9; dövüşen 2,2; zabıta 2,3; polis 2,6).
- Araç fotoğrafları: araclar.webp (aracfoto.cjs çeker), Ada Motor listesi ve Motorlarım.
- Claude dışında oda: dogrudan/peernet.js + peerjs.min.js; site.sh → disari/ kopyası; testler esler.cjs, birlikte.cjs. HENÜZ BARINDIRILMADI (kullanıcı onayı bekler).
- Web kopyası AÇIK: https://cigdemeren777-design.github.io/mahalle-life/ (depo cigdemeren777-design/mahalle-life, main; klon /home/user/mahalle-life). Güncelleme: site.sh → disari/ → depoya kopyala, main'e gönder. claude.ai'deki "Arkadaşlarla oyna" (webSheet, WEB_URL) buraya götürür. Canlı deneme: canli.cjs link|kod, webekran.cjs.

## v0.27.1 (yayında kaldı: 1798274660-2ee1)
- Arkadaş ekranındaki bağlantı tuşları gerçek dokunuşta ölüydü (guardZoom preventDefault) → düzeltildi; davet linki paylaşma. Test: `dokun.cjs`.

## v0.28.0 (artifact 1798276315-c582, web 23dd05c) — yedek: live-v028/
- **Arkadaş yolcu:** `me.seat` = binilen oyuncunun etiketi (presence ile gider, kayıtta silinir), `me.seatV` = aracın hızı (yalnız sokak kuralları görür), `me.mate` = sürücüde "yanımda arkadaş var".
  game.js: `mateOf` (iki kişi binerse küçük etiket kalır), `seatNear`, `takeSeat`, `leaveSeat`, `hopOff`, `carry` (her kare), `motorOf` (ses). Çizim `m()` içinde `mate`; arabada `ownCrew`.
  street.js `riding(n)` = n.ride || n.seat; yeni kural yazarken yolcu için bunu kullan. Tiplerin kolları `userData.rig.arms` (userData.arms yalnız hero tiplerinde var!).
  Bağlantı 3 sn'den uzun koparsa yolcu iner. Kübra (bilgisayar) ile arkadaş birbirini dışlar.
- **Polis:** `crime()` eta 60 sn yumruk / 50 büyük olay / 40 bıçak / 35 silah / 65 sessiz ihbar; takviye 20 sn; ekip arabası 95 m'den çıkar, yaya peşinde 16-12 m/sn. Hikâyedeki baskın (raid 480) aynı.
- Testler: `yolcu2.cjs a|b`, `yolcu6.cjs uc|dokun|ses|kopma|tipler`, `canli-yolcu.cjs` (canlı site), `test/gelis.test.mjs [./rules-<klasör>.mjs]` (eski/yeni karşılaştırma: `SRC=<klasör>` ile build).
- `duo.cjs c` makine çok doluyken bıçak satırında kalabilir (700 ms bekleme), tek başına geçer.

## v0.29.0 (artifact 1798287829-e63f, web ed9575b) — yedek: live-v029/ (105 dosya)
- **Polis:** `crime()` kalktı. Yalnız ölümde: `killed()` içinde `n.tally` torbası (3 ölümün 1'i), `CALL` gecikmeleri, tek ekip, takviye yok. Zabıta yok (6 eski sözü boş, sıra bozulmaz 99–104).
- **Ölüm:** `n.dead={t}`; `WAKE_UP=230` sonra hastane (`HOSPITAL`). Jop ve hikâye kavgası bayıltır. `#dark` yazısı, `darkTick`.
- **Savrulma:** `src/ragdoll.js` (parçacık + mesafe kısıtı), `THROW` tablosu, kopyada `f.fall`. Giderken "İn" → `bail` + `stepPark` (araç kayar).
- **Mermi:** `cast()` duvar/direk/ağaç/araba; arkadaşın kişileri `shared` çantasıyla vurulur (test: `test/ortak.test.mjs`).
- **Sözler:** TALK sonunda 30 yeni grup, `freshLine` tekrar engeli, 678 kayıt; ses 40 kbps, RATE 5000 (`ses/arac/kucult.py`, `yeni_paket.py`).
- **Kasma:** duvar ızgarası, trafik/yaya konumu bir kez hesaplanır, gölgelendiriciler başta ısınır (`cold`, `warm`), uzak yerler menüde kurulur (sites.js 6. değişken `idle`), resimler `src/resim/`.
- İnce döşeme kuralı: üstünde yürünen döşeme en çok 0,02 yüksek olsun (ayak batar) ya da `groundY` bilsin.
- Testler: `sira.sh` (kopyada paralel kural testleri), `ikiser.sh` (tarayıcı testleri), `ekran.cjs` (telefon boyu ekranlar), `olum`, `ortak`, `durak`, `ezme`, `yolcu`.

## v0.30.0 (2. parça: büyük harita)
- Artifact sürümü 1798295221-adef (112 dosya), web deposu 94c8d34. Yedek live-v030/ + live-v030.sha.
- Yeni dosyalar: bridge.js, far.js, farview.js, halls.js, mosque.js, prayer.js, route.js.
- Testler: 60+ kural testi (sira.sh p2), 29 tarayıcı testi (ikiser.sh p2), duoC.cjs (camide iki arkadaş), birlikte link|kod, canlı link.
- Sonradan: prayer.js'te arkadaşına uyma (JOIN), scene.js'te mesaj bölüm yazısını bekler (v0.31'e girecek).

## v0.31.0 (3. parça: soygun) – CANLI
- Artifact sürümü 1798304683-c1c0 (115 dosya), web deposu f845a22. Yedek live-v031/ + live-v031.sha.
- Yeni dosyalar: heist.js (kurallar), rooms.js (banka/villa içi, maske, çanta, Köstebek), voices/z0.mp3.
- `n.tools` malzeme bitleri (1 maske, 2 çanta, 4 maymuncuk), `n.rob` / `n.join` süren iş, `n.robs` biten işler, `n.goods` mallar, `n.scout` keşif.
- `rooms.dress(person)` arabadaki kişide modelsiz çağrılır → null'a dayanıklı olmalı.
- Hikâye metinleri soygun sürerken bekler (taleTick). PLACES 37 (36 Köstebek), GOALS 24.
- Testler: `test/soygun.test.mjs` (11 parça), `soygunoyna.cjs market|banka|villa|alici|yakalan`, `duoR.cjs m|b`, `sayfa31.cjs y|d`. Tarayıcı testleri `SRC=<klasör>` ile kopyada koşar.
- `sesli.cjs siper` örnek sayısı rastgeledir; ölçüt: söylenenlerin hepsi sesli. Kapısı sabit, `PORT=` ile değişir.
- `site.sh <klasör>`: src yerine verilen klasörü kopyalar.

## v0.32.0 (4. parça: mahalle hayatı)
- Yeni dosyalar: esnaf.js, closet.js, closetview.js, home.js, turf.js, turfview.js, cab.js, voices/n0.mp3.
- Serbest sohbet `stage.chat(t)`; hikâyeye bağlı değildir (`stage.chatting`). Bölüm yazısı sohbet/köşe kavgası bitene kadar bekler (`held`, `host.tense`).
- Baskında hedef köşeye döner, `beforeRaid` eski hedefi tutar.
- Garaj: iki ev de varsa araçlar villada durur. Misafir, evi olan arkadaş odadaysa girebilir.
- Taksi şeritte başlar (kaldırım kenarında kamera park etmiş taksinin üstünde kalıyordu).
- PLACES 40 (37 butik, 38 daire, 39 villa), GOALS 30, VEHICLES 13, COATS 12.
- Testler: `test/hayat.test.mjs` (`node --import ./test/tohum.mjs`, TOHUM=n ile tekrarlanır), `sohbet.cjs src <port> esnaf|tayfa|butik|ev|taksi [w,h]`, `duoH.cjs`, `sesli32.cjs src esnaf|tayfa`, `olay32.cjs`, `giyim.cjs`, `kareler32.cjs`.
- CANLI: artifact 1798309414-39ac (123 dosya), web 5bae60d (125 dosya aynı). Yedek live-v032/ + live-v032.sha. 90 kural + 39 tarayıcı testi, canlı link|kod geçti.

## v0.32.1
- Artifact sürümü 1798315239-6ba3, web main aynı içerik. Yedek: live-v0321/.
- Sahne sözlerinin sesi doğrudan scene.js speak()'ten istenir (chat girişinde heard:true → streetview ikinci kez çalmaz); kayıt inerken söz 5 sn'ye kadar bekler.
- script.js: inScene, toWhom (TO tablosu), voicesIn. Bakış: stage.eyes(key) → game.js gazeOf.
- Kübra odaya girmez (stepTale siler, parka döner); sözü yoksa standFor onu yanına koymaz.
- Test: sahneler.cjs + sahnehepsi.sh 1|2|3 (bütün sahneler).

## v0.33.0 (canlı: artifact 1798317194-f945 + web kopyası)
- Harita 4 bölüm: Zeytinli, Karşı Yaka, Pınarköy (köy+göl+kamp+çiftlik), eski havaalanı. Kurallar country.js, çizim countryview.js.
- Drag yarışı (en çok 4 kişi, 220 m, birinciye 150 ₺). Yarış olayları streetEvents'te işlenir (taleEvents'te DEĞİL).
- zeka yaya testindeki tanık senaryosu düzeltildi. "olum ben" mermi testi eski sürümde de 12'de 2 kalır (rastlantı).
- Yeni testler: test/koy.test.mjs, duoD.cjs, koykare.cjs, kasma.cjs koy.

## v0.33.1 – v0.37.0 (kullanıcının 12 maddelik isteği)
- v0.33.1: çevrim içinde para sınırsız (1e9), tek kişilik kayda dokunmaz.
- v0.34.0 (A): bakım kaldırıldı; koşu donması giderildi (program derlemesi ve gövde kurulumu zamana yayıldı); navigasyon yalnız istenince çizilir, sapınca yeni yol, haritaya dokunma, arkadaşa yol; ücretler düştü; yollar genişledi, sokak sadeleşti.
- v0.35.0 (B): seats.js (69 oturma yeri), tune.js (parçalar, jant, alttan ışık, nitro, 5 şube), yarış motorları 13–15 (200/212/225).
- v0.36.0 (C, ayrı yayınlanmadı): map.js WAY/CITY/REST, yeni.js (kurallar), yeniview.js (görüntü). Otoban z 1400–4046, tesis z 2700, Yenişehir z 4040–4276. Otoban trafiği CARS'ın 7. sayısıyla (hız katı 3,5). RACES 4 Otoban Sprinti. Gökyüzünün tam güneydeki çizgisi textureLod ile giderildi.
- v0.37.0 (D): gorev.js (12 görev, sonu var, yeniden yapılır; kayıt n.gv/n.gb), rakip.js (rekabet n.rk, arkadaşa taksi n.ct/n.cd). Arkadaş kimliği artık tag: eskiden id yoktu, navigasyon hep ilk arkadaşa gidiyordu.
- Testler: otoban, gorev (gorev|rekabet|taksi), duoK.cjs (r|t|g), modif.cjs, kasma.cjs otoban. UYARI: kurallar.sh satır başı 0 olsa da FAIL olabilir; FAIL diye ara.
## v0.38.0 (CANLI: artifact 1798333545-75c0, web 73a8bac) – C + D + yarış motorları
- racebike.js: grenajlı gövde (7, 9, 10, 13, 14, 15), STYLE tablosu; yazılar bake'ten SONRA (o.userData.late).
- enginesound.js: motosiklet sesleri ateşleme sırasından; arabalar eski seste. Yolcuda gaz, hız değişiminden bulunur (motorOf).
- CG fabrikadan siyah (#17181c); eski kırmızı kayıt bir kez çevrilir (prefs.blackCG).
- Testler: sestest.cjs (ses ölçümü + wav), capraz.cjs/cp.sh (çapraz fotoğraf), cgkayit.cjs. dukkan testi test/ klasöründen koşulur.
## v0.39.0 (CANLI: artifact 1798394511-4796, web f8441f7) – Zifir V6 (araç 16): fotoğraftaki siyah SUV
- suv.js: gövde LOW/HIGH kesit tablolarından; şeritler yüzeye serilir (lay), camlar/ızgaralar yüzeyden kesilir (cut). build() bir kez, menüde ısınırken (suvReady).
- Gerçek marka/arma YOK: "Zifir V6", kendi "Z" arması. 28 000 ₺, 240 km/sa. Neon rengi "Alt neon" ayarıyla değişir.
- act() içindeki spawn/buy/use kalıpları YENİ ARAÇTA GENİŞLETİLMELİ (1[013-6]); cast.js ownable() da.
- araclar.webp 5 satır (1440×1000), play.css 400% 500%, ridePhoto bölen 4.
- Testler: test/zifir.test.mjs, zifir.cjs al|sur|usta, yolcu2.cjs c, suvsure.cjs, suvfoto.cjs, yakin.cjs.
## v0.40.0 (CANLI, web 53dcfae v0.40.0: araçlar 250 km/sa'ye çıkar, pencere açıkken oyun sürer)
- Yarış motorları 225–250, Ejder 240, Zifir 250; vites oranları uzatıldı. Sıradan motorlar 140.
- Pencere açıkken oyun SÜRER; yalnız frozen (telefon başka uygulamada) durdurur. autoDrive: düz gider, fren YOK (kullanıcı istedi).
- show() içindeki st sıra hatası düzeltildi. Testler: pencere.cjs, menubekle.cjs.

## v0.41.0 — sıradan motorlar
- `src/klasik.js`: yedi sıradan motorun ayrıntılı gövdesi (0,1,3,4,5,6,11), göbekler, MONO amortisör. CG 155, Ada 50 75, Serçe 100, Dağcı 160, Şimşek 180, Kartal 170, Kızıl 07 185 km/sa.
- olum ben (mermi) / olum insan (bıçak) ara sıra rastgele kalır; v0.40'ta da olur, sürüme bağlı değil.
## v0.42.0 — 12. bölüm "Seyir Tepesi"
- STEPS[11] = soz, kopru, abi; LAST 12. Sözler STORY_TALK_5 (h5r,h5k,h5b,h5s), TALK'un EN SONUNDA. Ses dosyaları kubra-5, kivircik-5, serkan-5 (ses/arac/hikaye5.py → hikaye_paket5.py; denetim kontrol_h5, ikinci_h5; kb ve bn genç ses).
- CG zincir kutusu yok: açık dönen zincir (makeChain t===1) ve arka dişli.
- `chapterNo(q,c)`: arabayı almayanda "Gönül" sayılmaz. Hikâye sonrası mesajlar: vites2, murat8, kubra15, ors1. "Bakım" sözü kalktı.
## v0.44.0 (CANLI: artifact 1798651664-f038, web 0d86a44) — kendi gözünden bakış (yayın görüntüsü)
- cockpit.js (gidon/gösterge/eller, araba içi), makas.js (yol puanı, n.rek), tanker.js; map.js TUNNEL; yeniview.js tünel, üst geçit, lambalar; otobanda 30 araç üç şeritte (CARS[n][7]). DUELS sonu "Yol yarışı" (SPRINT).
- Bakış: #goz, Z, prefs.goz. eyesOn false: ölü, düşmüş, yolcu, namaz, oturma, halay, hikâye sahnesi. Göz duvara girince kokpitle içeri kayar (eyeIn).
- TANKER_BODY game.js'te (kural testi import'ları için); test/build.mjs RULES'a makas eklendi. police testindeki "46" v0.43'te de var.
- Testler: test/yolpuan.test.mjs, bakis.cjs a|b|c, duoG.cjs (yan yana yarış). Görüntü: goz.cjs + kolaj.py.
## v0.44.1 (CANLI) — pencere açıkken gaz bırakılır ([0,0,0]); autoDrive/cruise kaldırıldı. Testler: pencere.cjs. Donmuş kopya yay441/.
## v0.44.2 (CANLI) — Motorlarım → Garajım / Satın al (act 'siparisN', galeri.cjs)
## v0.45.0 — iPhone siyah zemin, gri otoban, serin telefon
- drawn.js: tuval dokuları keepDrawn/drawOn ile kaydedilir, hemen ekran kartına yollanır (sendDrawn), webglcontextrestored'da redrawAll. hero.js texture(() => çizen).
- yeniview.js: otoban şehir asfaltı (tarmac, asphalt klonu), çimen grit DataTexture. Test: siyah.cjs bos|kopma
- Isı: PHONE'da otomatik çözünürlük ≤1,5; easeFrames: menü/pencere/durma 30 kare (fpsNow), sürüşte prefs.fps. Test: serin.cjs tel|pc, ölçüm isi.cjs
## v0.45.1 — yalnızca temizlik (oyun aynı)
- placeShown: sahnenin gizli dallarının matrisi hesaplanmaz (esit.cjs piksel karşılaştırması). put(id,key,value): gösterge yalnızca değişince yazılır. checkShaderErrors kapalı.
- ~40 kullanılmayan ad silindi (lint/ + sil.mjs; silmeden sonra lint/undef.config.mjs ve lint/imp.mjs ŞART: curls hatası böyle yakalandı). Ölçüm: ayrinti.cjs, bosa.cjs, sahne.cjs
- Bilinen test gürültüsü: silah "duvar arkası" ~1/20, sesli kubra (araya yaya girer), zeka yaya, hayat taksi
## v0.46.0 — mapSheet: yakınlaşan/sürüklenen harita (mapZoom, choose). Test: harita.cjs dik|yatay
## v0.46.3 — haritada arkadaş işareti (seat), ad 100 harf (fullName/shortName), trafik iç içe kalınca geri çekilir (backing), araba şahlanmaz (flex, F.hop). Test: hark, ad, yaylan .cjs; icice.test

## v0.47.0 – taksi, kayıt yedeği, testler depoda
- cab.js restSpot: Otoban Dinlenme çevresinde (sokak yok) müşteri otoparkta çıkar; uzun süre müşteri yoksa şoför söyler. Test: dinlenme.test.mjs.
- backup.js + backupSheet/restoreSheet (game.js): kayıt "ML1." koduna/dosyasına döner; geri yükleme yalnız ana menüden, öncesi "onceki" anahtarında durur. Test: yedek.test.mjs, yedek.cjs.
- depola.sh: testler, araçlar, notlar → web deposunda gelistirme/. Her sürümde çalıştırılır.
- "duvar arkası vurulmaz" oyun hatası değildi: kişi köşeden 8–10 cm taşıyordu, test 35 cm pay bırakır.
- anlık "soygunoyna market" (1/4) canlı sürümde de düşer: Sevim alarma basar (rastgele).

## v0.48.0 – sürüm karışmasın
- site.sh: import map ile her .js/.css adresine içerik özeti (?v=) eklenir. version.js: versionIn/newer; sürüm yazısı index.html'in altındadır.
- lookForUpdate: web'de açılışta ve sayfaya dönünce; menüde bir kez kendiliğinden yenilenir, oyunda haber verir.
- Oda durumunda sv: sürüm; farklıysa bir kez söylenir. Test: surum.cjs yenile|arkadas.

## v0.49.0 – hata kaydı, yeniden deneme, game.js bölündü
- errors.js: hatalar "hatalar" anahtarında, yalnız telefonda; Ayarlar → Sorun bildir. Test: hata.cjs kayit|sunucu.
- keepTrying: buluşma sunucusu kapalıysa 15 sn'de bir yeniden dener. Yedek sunucu YOK (buradan denenebilen ikinci ücretsiz sunucu bulunamadı).
- game.js 10.271 → 7.6 bin satır: guns.js, kit.js, people.js, rides.js, arena.js (bol4.cjs ile ayrıldı; esle.cjs modellerin birebir aynı olduğunu gösterir). Kuralların sonu "Buraya kadarı kurallardır" satırıdır, test/build.mjs onu arar.
