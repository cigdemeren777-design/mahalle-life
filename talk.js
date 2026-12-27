// Mahallelinin ağzı. Balonlarda yazan her söz buradan gelir.
// Çok oyunculuda sözün kendisi değil sırası gönderilir; bu yüzden yeni sözleri grupların sonuna ekle.

import { CLIPS } from "./voicelist.js";
import { CAST, STORY_TALK, STORY_TALK_4, STORY_TALK_5 } from "./script.js";

export const TALK = {
  // [ton, sözler]  ton: sakin | kizgin | korku | polis | alay
  selam: [
    "sakin",
    [
      "Aleykümselam!",
      "Selam komşu, hayırlı işler.",
      "Eyvallah kardeşim.",
      "Kolay gelsin kurye!",
      "Nasılsın, iyi misin?",
      "Oo, kimleri görüyorum!",
      "Hayırlı günler evladım.",
      "Usta Garaj motoru sıfır gibi yapıyor.",
      "Fırından taze simit çıktı, kaçırma.",
      "Geç kalan paket soğur, bas gaza!",
    ],
  ],
  carpma: [
    "kizgin",
    [
      "Önüne baksana kardeşim!",
      "Yavaş be!",
      "Omzumu çıkardın!",
      "Kör müsün?",
      "Bir pardon de bari!",
      "Yol senin babanın mı?",
      "Dikkat etsene lan!",
    ],
  ],
  kizgin: [
    "kizgin",
    [
      "Lan manyak mısın?!",
      "Bana mı vurdun lan?!",
      "S*ktir lan!",
      "Gel lan buraya!",
      "Şerefsiz herif!",
      "Hayvan mısın oğlum sen?!",
      "Sen bittin lan!",
      "Elini kırarım senin!",
      "A*k ya, burnum!",
      "Ulan %&@#!",
      "Gerizekâlı!",
      "Yavşak herif!",
      "Öküz müsün be?!",
      "Senin var ya… #@%&!",
      "Dallama!",
      "Kafanı gözünü yarmayayım şimdi!",
      "Ağzını burnunu dağıtırım!",
      "S*kerim böyle işi, gel!",
    ],
  ],
  bagiran: [
    "kizgin",
    [
      "Utanmaz herif!",
      "Terbiyesiz! Polisi arıyorum!",
      "Ayıp ayıp, rezil oldun!",
      "Eşkıya mısın sen be?!",
      "Alo, polis mi? Koşun!",
      "Anan baban böyle mi öğretti?!",
      "Allah’ından bul emi!",
      "Yazıklar olsun sana!",
    ],
  ],
  korku: [
    "korku",
    [
      "İmdaaat!",
      "Vurma abi, vurma!",
      "Kaçın, deli bu!",
      "Anneee!",
      "Polis yok mu?!",
      "Tamam abi, tamam!",
      "Aman uzak dur!",
      "Benim suçum ne ya?!",
    ],
  ],
  yerde: [
    "korku",
    [
      "Ahh… kaburgam…",
      "Tamam… tamam…",
      "Yeter lan…",
      "Dişim gitti…",
      "Başım dönüyor…",
      "Of… anam…",
      "S*ktir… çok fena…",
    ],
  ],
  izleyen: [
    "alay",
    [
      "Kavga var, kavga!",
      "Ayırın şunları!",
      "Yapmayın gençler!",
      "Oha, videoya alıyorum!",
      "Abi değmez, bırak!",
      "Vur vur, durma!",
      "Polisi arayın!",
      "Oyy, fena koydu!",
      "Çocuk var burada, ayıp!",
    ],
  ],
  tayfa: [
    "kizgin",
    [
      "Beyler, buraya!",
      "Tayfaya dokunan yanar!",
      "Sarın etrafını!",
      "Kardeşime mi vurdun lan!",
      "Tek başına mısın lan sen?",
      "Kaçırmayın şu lavuğu!",
    ],
  ],
  kacti: [
    "alay",
    [
      "Kaç tabii, korkak!",
      "Bir daha görmeyeyim seni!",
      "Bu burada bitmedi!",
      "Görüşeceğiz seninle!",
      "S*ktir git, uğraştırma!",
      "Aslan parçası, kaçtı!",
    ],
  ],
  yendi: [
    "alay",
    [
      "Yat yat, dinlen biraz.",
      "Bir daha gelme buralara!",
      "Boyundan büyük işlere kalkma!",
      "Aldın mı ağzının payını?!",
    ],
  ],
  ezildi: [
    "kizgin",
    [
      "Ehliyeti kasaptan mı aldın?!",
      "Bacağım! Şerefsiz sürücü!",
      "Adam mı öldürüceksin lan?!",
      "Plakanı aldım, bittin sen!",
      "Yavaş lan, %&@#!",
    ],
  ],
  kilpayi: [
    "kizgin",
    [
      "Yavaş lan, yavaş!",
      "Pist mi burası?!",
      "Az daha eziyordun!",
      "Ölmek mi istiyorsun?!",
      "Hız manyağı mısın?!",
    ],
  ],
  sofor: [
    "kizgin",
    [
      "Çekil lan yoldan!",
      "Yol ver be kardeşim!",
      "Hadi yaa, işimiz var!",
      "Yolun ortasında durulur mu?!",
      "Öküz, kaldır şunu!",
      "Arabama çarptın lan!",
    ],
  ],
  zabita: ["polis", ["", "", "", "", "", ""]], // eski sürümün zabıtası: sonrakilerin sırası kaymasın diye yeri durur
  polis: [
    "polis",
    [
      "Polis! Olduğun yerde kal!",
      "Dur, kaçma!",
      "Ellerini göreyim!",
      "Direnme, yere yat!",
      "Merkez, şüpheli kaçıyor!",
      "Teslim ol, etrafın sarılı!",
      "Polise mukavemet ha?!",
      "Kenara çek!",
    ],
  ],
  polisGitti: ["polis", ["İzini kaybettik.", "Merkez, bölge temiz.", "Bir daha karşıma çıkma."]],
  tayfaSelam: [
    "sakin",
    [
      "Hayırdır motorcu?",
      "Yine mi sen?",
      "Hoş geldin dostum!",
      "Selam kardeşim!",
      "Bizdensin, gel otur!",
      "Çay var, iç bir tane.",
    ],
  ],
  arkadas: ["alay", ["Oha, vurdun mu?!", "Ayıp ettin kanka!", "Rövanş isterim!"]],
  bicakKorku: [
    "korku",
    [
      "Bıçağı var, kaçın!",
      "Aman abi, sakin ol!",
      "İndir onu, indir!",
      "Polis! Bıçaklı adam var!",
      "Al cüzdanı, bana dokunma!",
      "Manyak bu, uzak durun!",
    ],
  ],
  bicakTayfa: [
    "kizgin",
    [
      "Bıçak çekti lan, geri çekilin!",
      "Dağılın, etrafından dolanın!",
      "Bıçaksız gel erkeksen!",
      "Bırak lan onu elinden!",
      "Sakin… saplama birine…",
    ],
  ],
  bicakPolis: ["polis", ["At elindeki bıçağı!", "Bıçağı yere bırak, hemen!", "Merkez, şüphelide bıçak var!", "Son kez söylüyorum, bırak!"]],
  // 0–2 ilk karşılaşma, 3–5 tanıdıktan sonra
  kubra: [
    "alay",
    [
      "Ne bakıyon hırt?",
      "Hayırdır, yolunu mu kaybettin kurye?",
      "Buralarda yenisin herhâlde.",
      "Yine mi sen? İyi, dur orada.",
      "Motoru yıka da öyle gel yanıma.",
      "Oo, bizim kurye gelmiş.",
    ],
  ],
  kubraSelam: [
    "sakin",
    [
      "Kübra ben. Adımı unutma, kızarım.",
      "Aleykümselam. Paketleri geciktirme, laf ederler.",
      "Eyvallah. Kızıl motor benim, elleme.",
      "Selam selam. Dikkat et kendine buralarda.",
    ],
  ],
  kubraKizgin: [
    "kizgin",
    [
      "Çek o elini, kırarım!",
      "Bana mı salladın lan sen?!",
      "Önüne baksana hırt!",
      "Bir daha dene de gör gününü!",
    ],
  ],
  kubraBicak: ["alay", ["Kaldır şunu, komik oluyorsun.", "Bıçakla mı havan var? Güldürme beni.", "Zabıta görürse karışmam bak."]],
  // Oyuncunun hızlı mesajları; sırası çevrim içinde gönderilir, değiştirme
  oyuncu: ["sakin", ["Selam!", "Buraya gel!", "Paket bende", "Bekle beni", "Yarışalım mı?", "Eyvallah!"]],
  // Dükkân sahipleri: 0–2 Murat, sonra Sevim, Barış, Hasan, Cem, Ali, Orhan
  esnaf: [
    "sakin",
    [
      "Hoş geldin, paketin hazır.",
      "İyi yolculuklar!",
      "Kasaya yaklaş.",
      "Hoş geldin, tost ister misin?",
      "Hoş geldin, motorlara bir bakalım.",
      "Yeni çıktı, sıcacık!",
      "Çayı taze demledim.",
      "Hoş geldin komşu!",
      "Hoş geldin. Silah seçip arenada deneyebilirsin.",
    ],
  ],
  // Taksi şoförü: 0 elinde paket varken, 1 peşinde polis varken, 2 varınca
  taksici: ["sakin", ["Paket taşımam, motorunla götür.", "Peşinde polis varken almam!", "Geldik, hayırlı günler!"]],
  // Kübra yanında giderken: 0–2 binince, 3–4 inince, 5 ön kalkınca
  kubraYol: [
    "alay",
    [
      "Bas gaza hırt, uyuklama!",
      "Sür bakalım. Düşürürsen fena olur.",
      "Hadi gidelim, canım sıkıldı zaten.",
      "Eyvallah, burada beklerim.",
      "Fena sürmüyorsun ha.",
      "Oha, ön kalktı! Devam, devam!",
    ],
  ],
  // Hikâyenin sözleri (script.js); kendi kayıtları ayrı dosyalardadır, hikâye oynanmıyorsa inmez
  ...STORY_TALK,
  // Silah çekilince ve ateş edilince (en sona eklendi, öncekilerin sırası değişmesin)
  silahKorku: [
    "korku",
    ["Silahı var, kaçın!", "Ateş ediyor, yere yatın!", "Sakin ol abi, indir şunu!", "Polisi arayın, adam silahlı!", "Vurma beni, ne olur!"],
  ],
  silahTayfa: ["kizgin", ["Silah çekti lan, dağılın!", "Siper alın, siper!", "Tamam abi tamam, indir onu!", "Delirdi bu adam, kaçın!"]],
  silahPolis: ["polis", ["Silahını yere at!", "Şüpheli silahlı, destek istiyorum!", "Ateş ederim, teslim ol!", "Bırak silahı, eller yukarı!"]],
  kubraSilah: ["alay", ["O ne lan, film mi çeviriyorsun?", "İndir şunu, birini vuracaksın!", "Bana doğrultma onu, elini kırarım!"]],
  ...STORY_TALK_4,
  // Birbirlerine haber verirken (street.js, "report"): hangi söz ne zaman söylenir, NEWS tablosunda yazar.
  // Tayfa: 0–1 gördüm, 2–3 kaybettik, 4 ses, 5 ateş altında, 6 araba, 7 duvar, 8 baskı, 9 şarjör, 10 dolan, 11 vuruldum, 12 biri düştü, 13 vazgeç, 14 başka siper
  haberTayfa: [
    "kizgin",
    [
      "Orada, gördüm onu!",
      "Köşenin arkasında, bakın!",
      "Nereye kayboldu lan bu?",
      "Ayrılın, her yere bakın!",
      "Şşt, bir ses duydum.",
      "Ateş ediyor, siper alın!",
      "Arabanın arkasına, çabuk!",
      "Duvarın arkasına geçin!",
      "Kafanı kaldırma, vurur!",
      "Mermisi bitti, yüklenin!",
      "Ben oyalarım, arkasından dolan!",
      "Vuruldum, yardım edin!",
      "Adamı vurdu lan!",
      "Kaçtı gitti, boş verin.",
      "Saklanın bir yere, çabuk!",
    ],
  ],
  // Polis ve zabıta: 0 görüyorum, 1 köşeyi döndü, 2 kaybettim, 3 ses, 4 ateş altında, 5 destek, 6 siperde, 7 dolan, 8 şarjör, 9 yaralı, 10 anlaşıldı, 11 zabıta bekliyor
  haberPolis: [
    "polis",
    [
      "Şüpheliyi görüyorum, burada!",
      "Köşeyi döndü, peşindeyim!",
      "Gözden kaybettim, çevreyi arayın!",
      "O taraftan ses geldi, bakıyorum.",
      "Ateş altındayız, siper alın!",
      "Merkez, şüpheli ateş ediyor, destek gönderin!",
      "Siperdeyim, beni koru!",
      "Ben koruyorum, sen dolan!",
      "Şarjör değiştiriyor, ilerleyin!",
      "Arkadaşım vuruldu, ambulans gönderin!",
      "Anlaşıldı, o tarafa geçiyorum.",
      "Silahlı bu, polisi bekleyin!",
    ],
  ],
  // Yaya: 0–1 saklanın, 2 ses, 3 silah sesi, 4–5 polise tarif, 6 çıkarken, 7 arabanın arkası
  haberYaya: [
    "korku",
    [
      "Eğilin, ateş ediyor!",
      "Şuraya saklanın, çabuk!",
      "O ses neydi öyle?",
      "Silah sesi miydi o?",
      "Şu tarafa kaçtı memur bey!",
      "Az önce buradaydı, köşeyi döndü!",
      "Geçti mi, gitti mi?",
      "Arabanın arkasına saklanın!",
    ],
  ],
  // v0.29: adı "2" ile biten gruplar adaşlarının devamıdır; sözler ikisinden birlikte seçilir (pickLine).
  selam2: [
    "sakin",
    [
      "Ve aleykümselam, hoş geldin.",
      "Selam, işler nasıl gidiyor?",
      "Bereketli olsun, kolay gelsin.",
      "Gel, bir çayımızı iç.",
      "Akşama maç var, unutma!",
      "Sahile in biraz, kafan dağılır.",
      "Eline sağlık, paketim tam vaktinde geldi.",
      "Yavaş sür şu motoru, başına iş gelmesin.",
      "Vallahi seni gördüğüme sevindim.",
      "Selam söyle bizimkilere.",
      "Bizim sokağa da uğra bir ara.",
      "Merhaba canım, kolay gelsin.",
    ],
  ],
  carpma2: [
    "kizgin",
    [
      "Oha, çarptın ya!",
      "İtme kardeşim, itme!",
      "Kaldırım dar mı geldi?",
      "Az daha düşüyordum be!",
      "Ayağıma bastın!",
      "Acelen ne, yangın mı var?",
      "Gözün nerede senin?",
    ],
  ],
  kizgin2: [
    "kizgin",
    [
      "Bir daha vur da göreyim!",
      "Dişini dökerim senin!",
      "Sen kime vuruyorsun lan?!",
      "Oğlum sen belanı mı arıyorsun?!",
      "Vay şerefsiz vay!",
      "Kolunu kırar eline veririm!",
      "Canına mı susadın sen?!",
      "Ağzım yüzüm kan oldu lan!",
      "Beni kızdırma, pişman olursun!",
      "Dingil herif!",
      "Yürü git lan, it!",
      "Adam mısın sen be?!",
      "Gel gel, korkuttun mu sandın?!",
      "Terbiyesiz, el kaldırmak ne demek!",
      "Seni var ya, duvara yapıştırırım!",
      "S*ktir lan, sen kimsin?!",
      "Ulan ben seni bulmaz mıyım?!",
    ],
  ],
  bagiran2: [
    "kizgin",
    [
      "Yaptığına bak, hiç mi utanmıyorsun?!",
      "Mahallenin huzurunu kaçırdın!",
      "Zorba mısın sen?!",
      "Seni herkese anlatacağım!",
      "Bırak, bırak dedim!",
      "Sende hiç insanlık yok mu?!",
      "Elin kırılsın inşallah!",
      "Böyle adam olunmaz, böyle!",
    ],
  ],
  korku2: [
    "korku",
    [
      "Yapma, ne olur yapma!",
      "Yardım edin, kimse yok mu?!",
      "Bırak beni, gideyim!",
      "Ben bir şey yapmadım ki!",
      "Allah’ım sen koru!",
      "Geliyor, geliyor, kaçın!",
      "Yaklaşma bana, yaklaşma!",
      "Eyvah, eyvah, eyvah!",
      "Çantamı al, canımı alma!",
    ],
  ],
  yerde2: ["korku", ["Ayy… belim…", "Kolumu hissetmiyorum…", "Ne vurdun be…", "Kalkamıyorum…", "Gözüm karardı…", "Tamam, sen kazandın…"]],
  izleyen2: [
    "alay",
    [
      "Koşun koşun, kavga çıktı!",
      "Sağdan vur, sağdan!",
      "Ohoo, film gibi ya!",
      "Yeter artık, ayrılın!",
      "Çek çek, bunu kaçırma!",
      "Vay be, ne yumruktu!",
      "Karışmayın, size de vurur!",
      "Yine mi olay, yine mi?!",
      "Bahse varım, bu kazanır!",
    ],
  ],
  tayfa2: [
    "kizgin",
    [
      "Toplanın lan, toplanın!",
      "Bu sokak bizim, anladın mı?!",
      "Kim gönderdi lan seni?!",
      "Hep beraber, yıkın şunu!",
      "Burası sana dar gelir!",
      "Acımayın, vurun!",
      "Yerde bırakmam kardeşimi!",
    ],
  ],
  kacti2: [
    "alay",
    [
      "Kaç kaç, arkana bakma!",
      "Cesaretin varsa geri gel!",
      "Anca gidersin!",
      "Ben seni bulurum nasılsa!",
      "Hadi yallah, uç!",
      "Bir daha da uğrama buraya!",
    ],
  ],
  yendi2: [
    "alay",
    [
      "Oh, canıma değsin!",
      "Kime bulaştığını öğrendin!",
      "Al, sana ders olsun!",
      "Kalkma, orası sana iyi geldi!",
      "Bir çay söyleyin, yoruldum.",
    ],
  ],
  ezildi2: [
    "kizgin",
    [
      "Kaldırımdaydım ben, kaldırımda!",
      "Kör müsün, bastın geçtin be!",
      "Ayağımın üstünden geçti ya!",
      "Seni mahkemeye vereceğim!",
      "Frenin yok mu lan senin?!",
    ],
  ],
  kilpayi2: [
    "kizgin",
    [
      "Oha, ucuz yırttım!",
      "Kornaya bassaydın bari!",
      "Yüreğime indirecektin!",
      "Uçuyor musun be, yavaş!",
      "Burada yayalar var, yayalar!",
    ],
  ],
  sofor2: [
    "kizgin",
    [
      "Uyuma be, yürü!",
      "Sağa geç kardeşim, sağa!",
      "Dalga mı geçiyorsun sen?!",
      "Akşama kadar seni mi bekleyeceğim?!",
      "Trafiği kilitledin ya!",
      "Çek şunu, ezip geçerim!",
    ],
  ],
  bicakKorku2: ["korku", ["Elinde bıçak var bunun!", "Koy onu cebine, konuşalım!", "Yaklaşma, bağırırım bak!", "Aman dur, kesme beni!"]],
  bicakTayfa2: ["kizgin", ["Elindekini at da öyle gel!", "Dikkat edin, sallıyor!"]],
  silahKorku2: [
    "korku",
    ["Eyvah, silah çekti!", "Herkes yere yatsın!", "Kafanı eğ, kafanı!", "Silah sıkıyor manyak!", "Dükkâna girin, çabuk!"],
  ],
  silahTayfa2: ["kizgin", ["Kafanızı eğin lan!", "Tek silahla mı geldin lan?!"]],
  // Biri öldürülünce görenler; tayfası öldürülenler
  olum: [
    "korku",
    [
      "Öldürdü, öldürdü!",
      "Ambulans çağırın, çabuk!",
      "Kıpırdamıyor bu!",
      "Eyvah, ölmüş bu!",
      "Katil bu, katil!",
      "Ne yaptın sen ya?!",
      "Allah rahmet eylesin…",
      "Bakma, bakma, gel buraya!",
      "Nefes almıyor, nefes!",
    ],
  ],
  olumTayfa: [
    "kizgin",
    [
      "Öldürdün lan onu!",
      "Kalk lan kardeşim, kalk!",
      "Kanı yerde kalmaz bunun!",
      "Bunun hesabını vereceksin!",
      "Dağılın, bu adam öldürüyor!",
    ],
  ],
  polis2: [
    "polis",
    [
      "Kıpırdama!",
      "Ellerini başının üstüne koy!",
      "Kaçacak yerin yok!",
      "Dur diyorum, dur!",
      "Zorluk çıkarma, gel bizimle!",
      "Adam öldürmekten aranıyorsun!",
    ],
  ],
  polisGitti2: ["polis", ["Nereye gitti bu?", "Elimizden kaçtı.", "Merkez, devriyeye dönüyoruz."]],
  bicakPolis2: ["polis", ["Bıçağı bırak, kimse ölmesin!", "Yaklaşma, at o bıçağı!"]],
  silahPolis2: ["polis", ["Silahı bırak, son uyarı!", "At silahı, diz çök!", "Dikkat et, silahı var!"]],
  // 0–1 tanımıyor, 2–3 düşman, 4–5 dost, 6 dostun selamına, 7 selama
  tayfaSelam2: [
    "sakin",
    [
      "Kimsin sen, hayırdır?",
      "Bir şey mi arıyorsun?",
      "Gözüme görünme demedim mi?",
      "Ne işin var lan burada?",
      "Oo, kimler gelmiş!",
      "Gel gel, yerin hazır.",
      "Eyvallah reis!",
      "Aleykümselam, buyur.",
    ],
  ],
  // Kendi hâllerinde konuşurlarken: yoldan geçenler, varil başındakiler
  yayaLaf: [
    "sakin",
    [
      "Domates kaç lira olmuş, gördün mü?",
      "Otobüs yine gelmedi ya.",
      "Ekmek almayı unuttum, tüh!",
      "Bacaklarım koptu yürümekten.",
      "Akşama ne pişirsem acaba?",
      "Alo? Sesin gelmiyor, alo!",
      "Kira yine arttı, ne yapacağız?",
      "Anahtarı nereye koydum ben?",
      "Dizinin yeni bölümü bu akşam.",
      "Bu mahalle eskiden daha sessizdi.",
      "Simit alsam mı, almasam mı?",
      "Geç kaldım, geç kaldım!",
    ],
  ],
  tayfaLaf: [
    "sakin",
    [
      "Kim bitirdi lan çekirdeği?",
      "Şu varile odun atın, sönecek.",
      "Akşama mangal var, kaçan kaybeder.",
      "Motorun sesi çok fena olmuş ha.",
      "Çay koyun lan, içim kurudu.",
      "Dün gece kim bağırdı öyle?",
      "Şşt, bak kim geçiyor.",
      "Bir tavla atan yok mu?",
    ],
  ],
  // 0 ilk karşılaşma, sonrası tanıdıktan sonra
  kubra2: [
    "alay",
    ["Ne dikiliyorsun, konuşsana.", "Motorunun sesinden tanıdım seni.", "Canım sıkıldı, bir tur atsak?", "Nerelerdesin sen, hırt?", "Gözüm üstünde, bilmiş ol."],
  ],
  kubraKizgin2: ["kizgin", ["Elini kolunu tut, uyarmadı deme!", "Sen kaşındın ha!"]],
  kubraOlum: ["kizgin", ["Ne yaptın sen lan?!", "Adam öldürmek ne, delirdin mi sen?!"]],
  // 0–1 binince, 2–3 inince
  kubraYol2: ["alay", ["Sıkı tutundum, uç bakalım!", "Rüzgârı severim, yavaşlama!", "İyi sürdün, helal sana.", "Saçım dağıldı ama değdi."]],
  // --- soygun (heist.js) ---
  // Oyuncu kendi sesiyle: işi başlatınca
  soygun: ["kizgin", ["Eller yukarı, kimse kıpırdamasın!", "Bu bir soygun, sakin olun!", "Kasayı boşalt, çabuk!"]],
  // Sevim: 0 maskeyi görünce, 1–2 soyulurken, 3 gizli düğmeye basınca, 4–5 sonradan dükkânına gelen herkese
  soygunMarket: [
    "korku",
    [
      "O maskeyle ne işin var senin?",
      "Tamam tamam, ne olur vurma!",
      "Al hepsini, yeter ki git!",
      "Düğmeye bastım, polis yolda!",
      "Maskeli biri dükkânımı soydu, inanabiliyor musun?",
      "Kim yaptı bunu, bir bulsam var ya!",
    ],
  ],
  // Banka: 0–2 güvenlik (maskesiz gelene, maskeliye, soyulurken), 3–5 gişe (karşılama, soyulurken, alarm), 6–7 müşteriler
  soygunBanka: [
    "korku",
    [
      "Hoş geldiniz, buyurun.",
      "Beyefendi, o maskeyi çıkarın lütfen!",
      "Sakin ol, kimse zarar görmesin!",
      "Hoş geldiniz, numara aldınız mı?",
      "Şifreyi bilmiyorum, yemin ederim!",
      "Alarm çaldı, polis geliyor!",
      "Aman Allah’ım, soygun var!",
      "Ben sadece fatura yatıracaktım!",
    ],
  ],
  // Villanın sahibi: 0–1 uykusunda, 2–4 uyanınca
  evSahibi: ["kizgin", ["Hmm… Kim o?", "Rüzgârdır, rüzgâr…", "Kim var orada?!", "Hırsız var, polisi arayın!", "Çık dışarı, serseri!"]],
  // Köstebek, gizli alıcı: 0 karşılar, 1 elin boşsa, 2–3 alırken, 4–5 pazarlıkta (kabul, ret), 6 uğurlarken
  kostebek: [
    "sakin",
    [
      "Gel gel, kimse görmeden.",
      "Elin boş gelme bir daha.",
      "Bunlar iyi mal, al paranı.",
      "Saydım, tamam. Cebine koy.",
      "Hadi, senin güzel hatırına olsun.",
      "Fazla uzatma, fiyat düştü!",
      "Beni burada görmedin, anlaştık mı?",
    ],
  ],
  // Sokakta maskeliyi görenler
  maskeKorku: ["korku", ["Maskeli biri var, kaçın!", "O niye maskeli öyle?", "Yüzü kapalı, uzak dur!", "Soygun mu var yoksa?"]],
  // Soygundan sonra gelen ekip
  soygunPolis: ["polis", ["Soygun ihbarı var, dağılın!", "Çantayı yere bırak!", "Etrafın sarıldı, teslim ol!"]],
  // --- mahalle hayatı ---
  // Esnafla sohbet (esnaf.js); grubun sonundaki sayı dükkânın sırasıdır, her dükkânda sıralar aynı işe yarar:
  // 0 dostunu karşılar, 1–2 işler nasıl, 3 sorar, 4 iyi cevaba, 5 kötü cevaba, 6 yine sorar, 7 iyi, 8 kötü,
  // 9 veresiye yazar, 10 yazmaz, 11 borç kapanınca, 12 borcu hatırlatırken
  sohbet0: [
    "sakin",
    [
      "Ooo, gelmiş benim en sağlam kuryem!",
      "İşler iyi koçum. Karşı yakaya bile paket yolluyoruz artık.",
      "Eh işte. Benzin zamlandı, bahşiş veren yok.",
      "Söyle bakayım, kırmızı ışıkta duruyor musun sen?",
      "Aferin. Paket bekler, can beklemez.",
      "Bir gün kaskını değil, kafanı toplarız. Akıllı ol.",
      "Müşteri paket geç geldi diye bağırdı. Sen olsan ne yapardın?",
      "İşte bu. Güler yüz bizim sermayemiz.",
      "Olmaz öyle! O müşteri bizim ekmeğimiz.",
      "Avans mı? Al bakalım, teslimatlardan düşerim.",
      "Daha dün başladın, ne avansı? Önce bir çalış.",
      "Hesap tamam, ödeştik koçum.",
      "Koçum, şu avans işi uzadı. Unutma ha.",
    ],
  ],
  sohbet1: [
    "sakin",
    [
      "Hoş geldin yavrum, tostunu hemen yapıyorum.",
      "Şükür evladım, dönüyor. Domates el yakıyor ama.",
      "Karşı yakadaki villalarda gece kimse uyanmıyormuş. Ne rahat insanlar.",
      "Sen hiç sebze yiyor musun, hep tost mu?",
      "Hah, aferin. Al şu elmayı da cebine koy.",
      "Bak bak, sonunda hastane kapısında görürüm seni.",
      "Poşetler çok ağır evladım. Yardım eder misin?",
      "Allah razı olsun. Bu devirde böyle genç az.",
      "İyi, iyi. Benim belim kopsun, sen gez.",
      "Yazarım deftere yavrum. Eline geçince verirsin.",
      "Veresiye yok yavrum. Seni daha tanımıyorum ki.",
      "Berhudar ol. Sildim defterden.",
      "Evladım, defter kabardı. Bir uğra da kapatalım.",
    ],
  ],
  sohbet3: [
    "sakin",
    [
      "Gel kardeşim gel, sana özel fiyat yaparım.",
      "Motor satışı patladı. Herkes gaz peşinde.",
      "Karayel için sıra var. Parası olan kapıyor.",
      "Hız mı seversin, sağlamlık mı?",
      "Tam benim müşterim. İkisini de bulursun burada.",
      "Yahu bir soru sorduk, hemen tersliyorsun.",
      "Bir gün motorunu ödünç istesem verir misin?",
      "Var ol. Aynı kafadayız seninle.",
      "Anladım. Sende de iş yok.",
      "Yaz deftere. Ama geç ödersen bozuşuruz.",
      "Veresiye mi? Önce bir tanışalım kardeşim.",
      "Hesap kapandı. Seninle iş yapılır.",
      "Kardeşim, borcun var bana. Benim sabrım kısadır.",
    ],
  ],
  sohbet4: [
    "sakin",
    [
      "Gel gel, fırından şimdi çıktı, elini yakma!",
      "Sabah dörtte kalkıyorum. Uyku yok, ekmek var.",
      "Köprü açıldı, simit satışı ikiye katlandı vallahi.",
      "Simidi susamlı mı seversin, sade mi?",
      "Ağzının tadını biliyorsun sen!",
      "Simide laf edilmez, ayıptır!",
      "Çırak gelmedi bugün. Şu tepsileri taşır mısın?",
      "Eline sağlık. Al, bu simit benden.",
      "Canın sağ olsun. Ben hallederim, hep ben zaten.",
      "Ekmeğin veresiyesi mi olur? Al, sonra verirsin.",
      "Bir iki kere daha yüzünü göreyim, sonra yazarım.",
      "Bereket versin! Hesabımız kalmadı.",
      "Simitlerin parası kaldı bak, unutma.",
    ],
  ],
  sohbet5: [
    "sakin",
    [
      "Otur şöyle, çayın hazır.",
      "Herkes burada konuşur, ben dinlerim. Duymadığım yok.",
      "Karşı yakada gece biri mal alıyormuş. Köstebek diyorlar.",
      "Tavla bilir misin?",
      "Güzel. Bir gün mars ederim seni.",
      "Tavla sevmeyene çay yok derdi rahmetli babam.",
      "İki tayfa dün burada birbirine girdi. Sen kimden yanasın?",
      "En akıllısı bu. Herkes oturup konuşsa keşke.",
      "Taraf tutarsan karşı tarafı da kazanırsın. Dikkat et.",
      "Çayın parası mı olur? Yazarım bir kenara.",
      "Daha ilk çayında veresiye mi? Olmaz.",
      "Tamamdır, kuruşu kuruşuna.",
      "Bana çay borcun var. Saydım ha.",
    ],
  ],
  sohbet6: [
    "sakin",
    [
      "Hoş geldin komşu! Kahveyi koydum ocağa.",
      "Ev bulmak zor iş bu devirde. Ama bende anahtar çok.",
      "Karşı yakada bir villa boş duruyor. Bir görsen, bayılırsın.",
      "İyi komşu nasıl olur sence?",
      "İşte bunu duymak istedim. Kapım sana açık.",
      "Öyle komşu olmaz olsun.",
      "Gece gürültü oluyor mu sizin orada?",
      "Güzel. Sessiz mahalle, huzurlu mahalle.",
      "Yapma yahu. Yaşlı var, hasta var.",
      "Anahtarı al, kalanını taksitle ödersin.",
      "Taksit için seni biraz daha tanımam lazım.",
      "Borcun bitti. Ev artık tam senin, komşu!",
      "Komşu, taksit günü geçti. Haberin olsun.",
    ],
  ],
  sohbet8: [
    "sakin",
    [
      "Hoş geldin aslanım. Arena boş, buyur.",
      "Maske kayak içindir. Ne yaptığını sormam.",
      "Karşıdaki bankanın alarmı altmış saniyede çalıyormuş. Bana ne tabii.",
      "Silahı ne zaman çekersin?",
      "Doğru. Silah son çaredir, bunu unutma.",
      "O kafayla gidersen sonun hapis.",
      "Arenada hiç ıskaladın mı?",
      "Dürüst adamsın. Iskalamadım diyen yalan söyler.",
      "Hadi oradan. Ben otuz yıldır ıskalıyorum.",
      "Yazarım. Ama sözünün eri ol.",
      "Veresiye mi? Tanımadığıma yazmam.",
      "Sözünde durdun. Not ettim.",
      "Borcunu unutan, arkadaşını da unutur.",
    ],
  ],
  // Nermin Butik; 0–12 öteki dükkânlarla aynı işe yarar, 13 denerken, 14 alınca
  sohbet9: [
    "sakin",
    [
      "Ay hoş geldin canım! Yeni sezon geldi, bayılacaksın.",
      "Mahallede herkes aynı kapüşonu giyiyor. İki renk görsek ne olur?",
      "Karşı yakaya geçen hep gözlük alıyor. Deniz parlıyormuş.",
      "Sence bu ceket bana yakışmış mı?",
      "Ay teşekkür ederim, çok tatlısın!",
      "Aşk olsun! Bir daha sormam sana.",
      "Vitrini değiştirdim, fark ettin mi?",
      "Fark ettin ya, günüm güzelleşti!",
      "Bütün gece uğraştım, kimse görmüyor.",
      "Yazarım deftere, sende kalmaz bilirim.",
      "Canım, önce birkaç alışveriş yap, sonra bakarız.",
      "Hesabın kapandı, çok sağ ol canım.",
      "Canım, şu hesabı bir kapatsak?",
      "Ay çok yakıştı! Vallahi manken gibi.",
      "Güle güle giy canım!",
    ],
  ],
  // Tayfanın sözcüsü: 0 seni tanımıyorsa, 1 katılınca, 2 karşı taraftansan, 3–4 kendi adamına, 5 bölge kavgası başlarken, 6 bölgeyi bırakırken, 7 geri alınca, 8 ayrılınca, 9 tarafsıza
  bolge: [
    "alay",
    [
      "Bizden olmak istiyorsan önce bir selam ver, tanışalım.",
      "Tamam, artık bizdensin. Arkan sağlam.",
      "Karşı tarafla gezip buraya mı geldin? Yürü git!",
      "Buralar bizim elimizde, rahat ol reis.",
      "Karşı taraf hareketlendi. Gözünü aç.",
      "Burayı almaya mı geldin? Gel de al!",
      "Tamam lan tamam! Burası sizin olsun!",
      "Burayı geri aldık! Bir daha gelme!",
      "Demek ayrılıyorsun. Yolun açık olsun.",
      "Kolay gelsin. Otur, bir çayımızı iç.",
    ],
  ],
  // Taksine binen müşteri: 0–2 binince (2 acelesi varsa), 3 hızlı gidince, 4 çarpınca, 5 rahat gidince, 6–8 yolda, 9–10 inerken, 11 kötü yolculukta, 12 yolu şaşırınca
  takside: [
    "sakin",
    [
      "Merhaba kaptan, adresi telefonuna attım.",
      "Selamünaleyküm. Acele etme, sakin sakin gidelim.",
      "Abi acelem var, biraz bas gaza!",
      "Yavaş be kardeşim, can taşıyorsun burada!",
      "Ne yapıyorsun be, öldürecek misin bizi?",
      "Güzel kullanıyorsun vallahi.",
      "Bu köprü de çok iyi oldu ha.",
      "Benim oğlan da araba istiyor. Dedim önce ehliyetini al.",
      "Radyoyu biraz açar mısın kaptan?",
      "Eline sağlık, üstü kalsın.",
      "Teşekkürler, hayırlı işler.",
      "Bir daha bu taksiye binersem iki olsun!",
      "Kaptan, yanlış yere gidiyorsun galiba.",
    ],
  ],
  // Taksi durağındaki şoför: 0–1 arabayı verirken, 2 geri alırken, 3 araba hasarlıysa
  taksiDurak: ["sakin", ["Al anahtarı. Müşteriyi üzme, arabayı çizme.", "Bugün iş çok, hadi rastgele.", "Arabayı getirdin mi? Eline sağlık.", "Bu ne hâl? Arabayı pert etmişsin!"]],
  ...STORY_TALK_5,
};

const flat = [];
const start = {};
for (const [k, [tone, list]] of Object.entries(TALK)) {
  start[k] = flat.length;
  for (const s of list) flat.push([s, tone, k]);
}
export const LINE_COUNT = flat.length;
export const lineText = (i) => flat[i]?.[0] ?? "";
export const lineTone = (i) => flat[i]?.[1] ?? "sakin";
export const lineOf = (group, i) => start[group] + i;
const storyVoice = Object.fromEntries(Object.keys({ ...STORY_TALK, ...STORY_TALK_4, ...STORY_TALK_5 }).map((g) => [g, CAST[g[2]].voice + "-" + g[1]]));
/** Hikâye sözüyse onu söyleyen sesin kaydı, değilse undefined. */
export const ownVoice = (i) => storyVoice[flat[i]?.[2]];
const said = new Map(); // sözün metni -> en son kaçıncı söz olarak duyulduğu
let turn = 0;
/**
 * Adaylardan (lineOf sıraları) uzun süredir duyulmamış olanlardan biri: kim söylemiş olursa olsun az önceki söz geri gelmez.
 * Ses verilirse yalnızca o sesle kaydedilmiş sözlerden seçilir: balonda ne yazıyorsa o duyulur.
 */
export function freshLine(lines, voice, rnd = Math.random) {
  const own = lines.filter((i) => clipOf(voice, i)),
    old = (own.length ? own : lines).map((i) => [said.get(flat[i][0]) ?? -rnd(), i]).sort((a, b) => a[0] - b[0]),
    i = old[Math.floor(rnd() * Math.ceil(old.length / 2))][1];
  said.set(flat[i][0], ++turn);
  return i;
}
/** Gruptan ve devamından ("selam" + "selam2") seçilen sıralar; sıra verilmezse hepsi. */
export const linesOf = (group, list, more) =>
  [group, group + "2"].flatMap((g, k) => (TALK[g] ? ((k ? more : list) ?? (list ? [] : Object.keys(TALK[g][1]))).map((i) => lineOf(g, +i)) : []));
/** Gruptan söz. */
export const pickLine = (group, voice, rnd) => freshLine(linesOf(group), voice, rnd);
/** Verilen sıralardaki sözlerden bu sesle kaydedilmiş olan biri; hiçbiri yoksa -1. (Aynı haberi her ses başka türlü söyler.) */
export function voicesLine(group, voice, list, rnd) {
  const can = CLIPS[voice]?.[group] ? list.filter((i) => CLIPS[voice][group][i]) : list;
  return can.length ? freshLine(can.map((i) => lineOf(group, i)), voice, rnd) - start[group] : -1;
}
/** Sözün o sesteki kaydı: [dosyadaki yeri, uzunluğu, süresi (ms)]; kayıt yoksa undefined. */
export function clipOf(voice, line) {
  const group = flat[line]?.[2];
  return group && CLIPS[voice]?.[group]?.[line - start[group]];
}
/** Sözün sesi kaç adım sürer (saniyede 60)? Kaydı yoksa kabaca bir süre. */
export const lengthOf = (voice, line) => Math.ceil((clipOf(voice, line)?.[2] ?? 900) * 0.062);
/** Balonun kalacağı adım sayısı: en az sesin bittiği ana kadar. */
export const holdFor = (voice, line, least) => Math.max(least, clipOf(voice, line) ? lengthOf(voice, line) + 18 : 18);
