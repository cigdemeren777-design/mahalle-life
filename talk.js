// Mahallelinin ağzı. Balonlarda yazan her söz buradan gelir.
// Çok oyunculuda sözün kendisi değil sırası gönderilir; bu yüzden yeni sözleri grupların sonuna ekle.

import { CLIPS } from "./voicelist.js";
import { CAST, STORY_TALK, STORY_TALK_4 } from "./script.js";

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
  zabita: [
    "polis",
    [
      "Dur bakalım! Zabıta!",
      "Kavga yok, ayrılın!",
      "Kimlik görelim.",
      "Bir daha görmeyeceğim, tamam mı?",
      "Ceza kesildi, hadi dağılın.",
      "Zabıtaya el kalkmaz!",
    ],
  ],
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
const storyVoice = Object.fromEntries(Object.keys({ ...STORY_TALK, ...STORY_TALK_4 }).map((g) => [g, CAST[g[2]].voice + "-" + g[1]]));
/** Hikâye sözüyse onu söyleyen sesin kaydı, değilse undefined. */
export const ownVoice = (i) => storyVoice[flat[i]?.[2]];
let last = -1;
/**
 * Gruptan rastgele söz; aynı söz art arda gelmez.
 * Ses verilirse yalnızca o sesle kaydedilmiş sözlerden seçilir: balonda ne yazıyorsa o duyulur.
 */
export function pickLine(group, voice, rnd = Math.random) {
  const own = CLIPS[voice]?.[group],
    list = own ? Object.keys(own) : Object.keys(TALK[group][1]);
  let k = Math.floor(rnd() * list.length);
  if (lineOf(group, +list[k]) === last) k = (k + 1) % list.length;
  return (last = lineOf(group, +list[k]));
}
/** Verilen sıralardaki sözlerden bu sesle kaydedilmiş olan biri; hiçbiri yoksa -1. (Aynı haberi her ses başka türlü söyler.) */
export function voicesLine(group, voice, list, rnd = Math.random) {
  const own = CLIPS[voice]?.[group],
    can = own ? list.filter((i) => own[i]) : list;
  return can.length ? can[Math.floor(rnd() * can.length)] : -1;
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
