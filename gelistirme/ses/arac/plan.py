"""Kim nasıl konuşur ve hangi sözleri söyler.
SES: kimlik -> (tarif, örnek konuşma, hedef kalınlık Hz aralığı)
SOZ: kimlik -> {grup: [sıra, ...]}  (talk.js'teki grupların sırası)"""

SES = {
    # --- hikâye, 3. parça ---
    "sr": ("A Turkish man, 31 years old, warm low tired baritone voice, quiet, sincere, slightly bitter, slow",
           "Eskiden bu sokakta herkes beni motorumun sesinden tanırdı. Şimdi pencereden bakıyorum, o da yetiyor.", (90, 135)),
    "nr": ("An old Turkish grandfather, 70 years old, thin raspy shaky elderly voice, witty, warm, playful storyteller",
           "Gel evlat, otur şöyle yanıma. Bu yaşlı adam çok şey gördü, çok şey duydu, sana bir hikâye anlatayım.", (110, 175)),
    # --- yayalar: erkek, görünüşe göre altı tip ---
    "e0": ("A Turkish man, 29 years old, warm lively baritone voice, friendly neighborhood guy, natural conversational tone",
           "Selam komşu, nasılsın, iyi misin? Hava bugün çok güzel, gel bir çay içelim.", (105, 150)),
    "e1": ("A big heavy-set Turkish man, 44 years old, very deep booming bass voice, calm and solid",
           "Kolay gelsin kardeşim. Acele etme, yavaş yavaş, her işin bir sırası var.", (72, 105)),
    "e2": ("A cheerful Turkish young man, 21 years old, bright slightly nasal tenor voice, fast energetic talker",
           "Kanka duydun mu, akşama maç var, hepimiz çay ocağında toplanıyoruz, sen de gel!", (135, 190)),
    "e3": ("A bearded Turkish man, 36 years old, low husky gravelly voice, laid-back",
           "Valla ben işten yeni çıktım, çok yoruldum. Eve gidip iki lokma bir şey yiyeceğim.", (85, 125)),
    "e4": ("A thin timid Turkish man, 32 years old, high light tenor voice, polite and a little nervous",
           "Pardon, bakar mısınız? Ben biraz acele ediyorum da, müsaade ederseniz geçeyim.", (140, 200)),
    "e5": ("A Turkish uncle, 58 years old, low hoarse smoker's voice, slow, fatherly and grumpy",
           "Evladım, bizim zamanımızda bu sokakta herkes birbirini tanırdı, şimdi kimse selam vermiyor.", (75, 125)),
    # --- yayalar: kadın, görünüşe göre on tip ---
    "k0": ("A stylish self-confident Turkish woman, 30 years old, smooth low alto voice, slightly bored and posh",
           "Canım ben sahile iniyorum, güneş gözlüğümü de aldım. Bugün kimse beni aramasın.", (160, 205)),
    "k1": ("A warm cheerful Turkish woman, 26 years old, bright soft voice, friendly",
           "Aa, merhaba! Fırından taze simit aldım, daha sıcacık. Gel birlikte yiyelim.", (205, 260)),
    "k2": ("An energetic sporty young Turkish woman, 22 years old, clear lively high voice, fast talker",
           "Hadi hadi, geç kalıyoruz! Ben her sabah sahile kadar koşuyorum, sen de alışırsın.", (225, 290)),
    "k3": ("A Turkish woman, 34 years old, clear firm articulate voice, like a school teacher",
           "Arkadaşlar, lütfen sessiz olalım. Yolun karşısına geçerken önce sağa sola bakıyoruz.", (185, 235)),
    "k4": ("An outspoken Turkish woman, 38 years old, strong husky neighborhood voice, a bit bossy",
           "Kızım, pazardan domates aldım, bir görsen kıpkırmızı! Akşama menemen yaparız artık.", (170, 225)),
    "k5": ("An elegant Turkish woman, 35 years old, calm crisp mezzo voice, well-spoken",
           "İyi günler, randevum saat üçteydi. Biraz erken geldim, isterseniz burada bekleyebilirim.", (185, 230)),
    "k6": ("A playful Turkish woman, 24 years old, sweet slightly breathy voice, smiling",
           "Biliyor musun, dün akşam dönme dolaba bindik, tepeden bütün mahalle görünüyordu.", (215, 275)),
    "k7": ("A Turkish woman, 33 years old, deep warm husky contralto voice, street-smart",
           "Bak şimdi, ben bu mahallede büyüdüm. Kimin ne dediğini gözünden anlarım.", (145, 190)),
    "k8": ("A Turkish woman, 23 years old, very high thin sweet voice, shy, gentle, bright and light",
           "Merhaba, kolay gelsin. Ben de tam eve gidiyordum, hava bugün çok güzel değil mi?", (230, 310)),
    "k9": ("A lively Turkish woman, 31 years old, loud slightly raspy energetic voice",
           "Gel vatandaş gel! Biberin tazesi burada, almayan pişman olur, yarın bulamazsın!", (180, 260)),
    # --- tayfalar: altı tip hırt ---
    "h0": ("A young Turkish street thug, 23 years old, rough cocky voice, aggressive swagger, street accent",
           "Oğlum bak, bu sokağın kuralı belli. Bize saygı duyana biz de saygı duyarız.", (110, 160)),
    "h1": ("A huge Turkish gangster, 34 years old, extremely deep low bass growling voice, slow and menacing",
           "Bak güzel kardeşim, burası bizim mahalle. Buraya gelen önce bir selam verir, sonra işine bakar.", (65, 105)),
    "h2": ("A Turkish man, 22 years old, hyperactive street guy, cracked nasal male tenor voice, mocking, talks fast",
           "Lan duydunuz mu, bizim oğlan motoru duvara vurmuş, sonra da duvar üstüme geldi diyor!", (150, 215)),
    "h3": ("A Turkish neighborhood bully, 29 years old, very hoarse raspy smoker voice, drawling, threatening",
           "Yavaş gel, burası babanın çiftliği değil. Lafını bil de konuş, sonra üzülürsün.", (90, 135)),
    "h4": ("A Turkish man, 24 years old, skinny street guy, dry sarcastic slightly nasal male voice, smart-mouthed",
           "Tabii canım, sen öyle san. Biz de hemen inandık zaten, değil mi beyler?", (135, 190)),
    "h5": ("An older Turkish tough guy, 47 years old, deep hoarse calm heavy voice like a mafia boss",
           "Otur evlat, otur. Çayını iç, sonra konuşuruz. Bizde misafire yanlış yapılmaz.", (75, 115)),
    # --- görevliler ---
    "z0": ("A Turkish municipal officer in his fifties, official, tired but firm baritone voice",
           "Beyefendi, burada tezgâh açmak yasak. Kimliğinizi çıkarın, bir tutanak tutacağız.", (90, 135)),
    "p0": ("A Turkish police chief, 45 years old, powerful commanding deep bass-baritone voice",
           "Merkez, burası dört beş yüz yirmi. Meydandayız, durum kontrol altında, tamam.", (85, 130)),
    "p1": ("A Turkish policeman, 30 years old, sharp tense masculine voice, urgent but controlled",
           "Herkes geri çekilsin, burası kapalı! Lütfen dağılın, kimse yaklaşmasın!", (115, 170)),
    # --- direksiyon başındakiler ---
    "t0": ("A Turkish man, 56 years old, Istanbul taxi driver, low gravelly smoker's voice, grumpy and complaining",
           "Abi bu trafik ne olacak böyle? Sabahtan beri direksiyondayım, iki müşteri aldım, iki!", (95, 145)),
    "d0": ("A loud Turkish minibus driver, 40 years old, strong hoarse shouting voice, street accent",
           "Sahil, meydan, çarşı! Hadi abla, hadi abi, boş yer var, arkaya doğru ilerleyelim!", (120, 190)),
    # --- hikâyenin kişileri ---
    "kb": ("A 23-year-old Turkish street-tough tomboy woman, husky low voice, cocky, teasing, street accent",
           "Ne bakıyon öyle hırt gibi? Motoru sürmeyi biliyor musun sen, yoksa hava mı atıyon?", (155, 205)),
    "bn": ("A 24-year-old Turkish motorcycle courier man, friendly confident young voice, slight street accent",
           "Paket bende kardeşim, merak etme. Beş dakikaya kapındayım, çayı koy sen.", (110, 155)),
    # --- esnaf ---
    "s0": ("A Turkish courier shop boss, 45 years old, brisk, friendly, practical baritone voice",
           "Günaydın koçum, bugün iş çok. Şu paketleri al, sırayla dağıt, geç kalma.", (100, 145)),
    "s1": ("A warm cheerful Turkish shopkeeper woman, 41 years old, round friendly voice",
           "Hoş geldin yavrum, aç mısın? Sana şöyle bol kaşarlı bir tost yapayım.", (185, 240)),
    "s3": ("A smooth-talking Turkish motorcycle salesman, 36 years old, charming confident voice",
           "Bu motor var ya, efsane! Bir bin, bir tur at, inmek istemeyeceksin, söz veriyorum.", (110, 155)),
    "s4": ("An old jolly Turkish baker, 63 years old, hearty warm deep voice",
           "Gel evladım gel, ekmek fırından yeni çıktı! Dikkat et, elini yakma, sıcacık.", (85, 130)),
    "s5": ("A laid-back Turkish tea house owner, 33 years old, soft relaxed low voice",
           "Otur abi, keyfine bak. Çayı yeni demledim, tavşan kanı. Acelesi yok.", (90, 135)),
    "s6": ("A polite Turkish man, 53 years old, gentle slightly raspy kind voice",
           "Hoş geldiniz efendim, buyurun içeri. Zahmet ettiniz, çok teşekkür ederim.", (100, 145)),
    "s8": ("A serious Turkish ex-soldier, 49 years old, deep dry gravelly voice, short sentences",
           "Kural basit. Emniyet kapalı, namlu yere bakar. Ben söylemeden kimse ateş etmez.", (78, 120)),
}

# Sözlerin söylenişi (İngilizce kısa yönlendirme; motor bunu tarif olarak anlar)
TON = {
    "selam": "friendly, warm greeting",
    "carpma": "annoyed, irritated, raised voice",
    "kizgin": "angry, shouting",
    "bagiran": "outraged, scolding loudly",
    "korku": "scared, crying out in panic",
    "yerde": "hurt, weak voice",
    "izleyen": "excited, calling out loudly",
    "tayfa": "angry, shouting to his friends",
    "kacti": "mocking, loud",
    "yendi": "smug, mocking",
    "ezildi": "hurt and furious, shouting",
    "kilpayi": "startled and angry, shouting",
    "sofor": "angry, yelling",
    "zabita": "stern, official, loud",
    "polis": "commanding, shouting orders",
    "polisGitti": "firm, serious",
    "tayfaSelam": "casual, laid-back",
    "bicakKorku": "panicked, shouting",
    "bicakTayfa": "alarmed, shouting",
    "bicakPolis": "very tense, shouting orders",
    "kubra": "teasing, cocky",
    "kubraSelam": "casual, confident",
    "kubraKizgin": "furious, shouting",
    "kubraBicak": "mocking, amused",
    "kubraYol": "teasing, lively, calling out over engine noise",
    "taksici": "grumpy, matter-of-fact",
    "WORDS": "cheerful, calling out",
    "ESNAF": "friendly, welcoming",
}

# --- hangi tip hangi sözü söyler ---
_kaba = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17]
SOZ = {
    "e0": dict(selam=[0, 1, 2, 3, 4, 7], carpma=[0, 1, 4, 5, 6], kizgin=[0, 1, 2, 5, 7, 8, 9, 12, 15], bagiran=[0, 3, 4, 7], korku=[0, 1, 2, 5, 7], yerde=[0, 2, 3, 6], izleyen=[0, 1, 4, 5, 7]),
    "e1": dict(selam=[0, 1, 2, 3, 6], carpma=[0, 1, 3, 5], kizgin=[0, 1, 3, 6, 7, 9, 12, 13, 16], bagiran=[0, 3, 4, 7], korku=[1, 4, 5, 6], yerde=[0, 1, 4, 5], izleyen=[1, 2, 4, 8]),
    "e2": dict(selam=[2, 3, 4, 5, 8, 9], carpma=[0, 1, 2, 6], kizgin=[0, 1, 2, 5, 8, 10, 14, 15, 17], bagiran=[0, 2, 4, 5], korku=[0, 2, 3, 5, 7], yerde=[0, 3, 5, 6], izleyen=[0, 3, 5, 7]),
    "e3": dict(selam=[0, 1, 2, 5, 7, 9], carpma=[0, 3, 5, 6], kizgin=[0, 1, 2, 3, 4, 6, 9, 11, 13, 16], bagiran=[0, 3, 4, 7], korku=[1, 2, 5, 6], yerde=[0, 2, 5, 6], izleyen=[0, 4, 5, 7]),
    "e4": dict(selam=[0, 1, 3, 4, 8], carpma=[0, 2, 4, 1], kizgin=[1, 4, 8, 9, 10, 12, 13], bagiran=[1, 2, 4, 6, 7], korku=[0, 1, 2, 3, 5, 7], yerde=[0, 1, 3, 4], izleyen=[1, 2, 6, 8]),
    "e5": dict(selam=[0, 1, 3, 6, 8, 9], carpma=[0, 1, 3, 4, 5], kizgin=[4, 5, 7, 9, 10, 12, 13], bagiran=[0, 1, 2, 3, 4, 5, 7], korku=[1, 4, 6, 7], yerde=[0, 1, 4, 5], izleyen=[1, 2, 6, 8]),
    "k0": dict(selam=[0, 1, 3, 4], carpma=[0, 3, 4, 5], kizgin=[4, 5, 9, 10, 12, 13], bagiran=[0, 1, 2, 4, 5], korku=[0, 2, 4, 6], yerde=[0, 1, 4], izleyen=[1, 3, 6, 8]),
    "k1": dict(selam=[0, 1, 3, 4, 8], carpma=[0, 1, 2, 4], kizgin=[4, 5, 9, 10, 12], bagiran=[1, 2, 4, 6, 7], korku=[0, 2, 3, 4], yerde=[0, 3, 4], izleyen=[1, 2, 6, 8]),
    "k2": dict(selam=[0, 3, 4, 5, 9], carpma=[0, 1, 2, 4], kizgin=[0, 5, 9, 10, 12, 13], bagiran=[0, 1, 2, 4], korku=[0, 2, 3, 6], yerde=[0, 3, 4], izleyen=[0, 3, 6, 7]),
    "k3": dict(selam=[0, 1, 3, 4, 6], carpma=[0, 3, 4, 5], kizgin=[4, 5, 10, 12, 13], bagiran=[0, 1, 2, 4, 5, 7], korku=[0, 2, 4, 6], yerde=[0, 1, 4], izleyen=[1, 2, 6, 8]),
    "k4": dict(selam=[0, 1, 3, 4, 6, 8], carpma=[0, 1, 3, 4, 5], kizgin=[4, 5, 7, 9, 12, 13], bagiran=[0, 1, 2, 3, 4, 5, 6, 7], korku=[0, 2, 4, 6], yerde=[0, 4, 5], izleyen=[1, 2, 6, 8]),
    "k5": dict(selam=[0, 1, 3, 4], carpma=[0, 2, 4, 5], kizgin=[4, 5, 10, 12, 13], bagiran=[0, 1, 2, 4, 7], korku=[0, 2, 4, 6], yerde=[0, 1, 4], izleyen=[1, 2, 6, 8]),
    "k6": dict(selam=[0, 3, 4, 5, 8], carpma=[0, 1, 2, 4], kizgin=[0, 5, 9, 10, 12], bagiran=[0, 1, 2, 4, 6], korku=[0, 2, 3, 6], yerde=[0, 3, 4], izleyen=[0, 3, 6, 8]),
    "k7": dict(selam=[0, 1, 2, 3, 5, 9], carpma=[0, 1, 3, 5, 6], kizgin=[0, 3, 4, 5, 7, 9, 12, 16], bagiran=[0, 2, 3, 4, 7], korku=[0, 2, 4, 6], yerde=[0, 2, 3], izleyen=[0, 1, 4, 7]),
    "k8": dict(selam=[0, 1, 3, 4], carpma=[0, 2, 4, 1], kizgin=[4, 5, 9, 10, 12], bagiran=[1, 2, 4, 6, 7], korku=[0, 2, 3, 4, 6], yerde=[0, 3, 4], izleyen=[1, 2, 6]),
    "k9": dict(selam=[0, 1, 3, 5, 6, 8], carpma=[0, 1, 3, 4, 5], kizgin=[0, 4, 5, 7, 9, 12, 13], bagiran=[0, 1, 2, 3, 4, 5, 6, 7], korku=[0, 2, 4, 6], yerde=[0, 3, 5], izleyen=[0, 1, 6, 8]),
}
for _k, _v in SOZ.items():
    _er = _k[0] == "e"
    _v.update(
        tayfa=[3, 4] if _er else [3],
        kacti=[0, 1, 2, 3] if _k not in ("e2", "e3") else [0, 1, 3, 4, 5],
        yendi=[1, 2, 3] if _k not in ("e2", "e3", "k7", "k9") else [0, 1, 2, 3],
        ezildi=[0, 1, 3] if not _er or _k in ("e4", "e5") else [0, 2, 3, 4],
        kilpayi=[1, 2, 3, 4] if not _er or _k in ("e4", "e5") else [0, 1, 2, 3, 4],
        bicakKorku=[0, 2, 3, 5] if not _er else [0, 1, 3, 4, 5],
    )
for _k in ("e0", "e1", "e2", "e3", "e5"):
    SOZ[_k]["sofor"] = [0, 1, 3, 5]
SOZ["e4"]["sofor"] = [1, 2, 3, 5]
for _k in ("k0", "k1", "k3", "k5", "k6", "k8"):
    SOZ[_k]["sofor"] = [1, 2, 3]
for _k in ("k2", "k4", "k7", "k9"):
    SOZ[_k]["sofor"] = [1, 2, 3, 4]
# Mizaç: k0/k2 hep dalaşır, k7/k8 hep kaçar; hiç denk gelmeyecek kadar seyrek sözler kaydedilmez.
for _k, _g in {"k0": dict(bagiran=3, korku=3), "k2": dict(bagiran=3, korku=3), "k7": dict(kizgin=4, bagiran=3, kacti=2, yendi=2, tayfa=0), "k8": dict(kizgin=3, bagiran=3, kacti=2, yendi=2, tayfa=0), "e0": dict(kizgin=8), "e2": dict(kizgin=8), "e3": dict(kizgin=8)}.items():
    for _q, _n in _g.items():
        SOZ[_k][_q] = SOZ[_k][_q][:_n]
for _k in ("e0", "e1", "e2", "e3", "e4", "e5"):
    SOZ[_k]["WORDS"] = [0, 1, 2, 3, 4, 5]
_h = dict(carpma=[0, 3, 5, 6], yerde=[0, 2, 3, 6], tayfa=[0, 1, 2, 3, 4, 5], tayfaSelam=[0, 1, 2, 3, 4, 5], bicakTayfa=[0, 1, 2, 3, 4], ezildi=[1, 2, 4], kilpayi=[0, 2, 3], izleyen=[0, 5], korku=[5], bicakKorku=[1], bagiran=[4])
SOZ["h0"] = dict(_h, kizgin=[0, 1, 2, 3, 6, 9, 11, 14, 16, 17], kacti=[0, 1, 2, 4, 5], yendi=[0, 1, 2, 3])
SOZ["h1"] = dict(_h, kizgin=[1, 3, 4, 6, 7, 9, 13, 15, 16], kacti=[0, 1, 2, 3, 4], yendi=[0, 1, 2, 3])
SOZ["h2"] = dict(_h, kizgin=[0, 1, 2, 5, 8, 10, 12, 14, 15, 17], kacti=[0, 2, 3, 4, 5], yendi=[0, 1, 2, 3])
SOZ["h3"] = dict(_h, kizgin=[0, 2, 3, 4, 6, 9, 11, 13, 16, 17], kacti=[0, 1, 2, 3, 4], yendi=[0, 1, 2, 3])
SOZ["h4"] = dict(_h, kizgin=[0, 1, 2, 5, 8, 10, 12, 13, 14], kacti=[0, 1, 3, 4, 5], yendi=[0, 1, 2, 3])
SOZ["h5"] = dict(_h, kizgin=[1, 3, 4, 6, 7, 9, 13, 15, 16], kacti=[0, 1, 2, 3, 5], yendi=[0, 1, 2, 3])
SOZ["z0"] = dict(zabita=[0, 1, 2, 3, 4, 5], bicakPolis=[0, 1, 2, 3], polisGitti=[0, 1, 2])
SOZ["p0"] = dict(polis=[0, 1, 2, 3, 4, 5, 6, 7], bicakPolis=[0, 1, 2, 3], polisGitti=[0, 1, 2])
SOZ["p1"] = dict(polis=[0, 1, 2, 3, 4, 5, 6, 7], bicakPolis=[0, 1, 2, 3], polisGitti=[0, 1, 2])
SOZ["t0"] = dict(sofor=[0, 1, 2, 3, 4, 5], taksici=[0, 1, 2])
SOZ["d0"] = dict(sofor=[0, 1, 2, 3, 4, 5])
SOZ["kb"] = dict(kubra=[0, 1, 2, 3, 4, 5], kubraSelam=[0, 1, 2, 3], kubraKizgin=[0, 1, 2, 3], kubraBicak=[0, 1, 2], kubraYol=[0, 1, 2, 3, 4, 5], WORDS=[0, 1, 2, 3, 4, 5])
SOZ["bn"] = dict(WORDS=[0, 1, 2, 3, 4, 5])
for _i in (0, 1, 3, 4, 5, 6, 8):
    SOZ["s%d" % _i] = dict(ESNAF=[_i])
SOZ["s0"]["ESNAF"] = [0, 20, 21]

# Grup başına üst sınır: her ses biraz farklı sözleri alır, hepsi birlikte bütün sözleri kapsar.
_SINIR = {
    "e": dict(selam=5, carpma=3, kizgin=6, bagiran=3, korku=3, yerde=2, izleyen=3, kacti=3, yendi=2, ezildi=2, kilpayi=3, bicakKorku=3, sofor=3, tayfa=1),
    "k": dict(selam=4, carpma=3, kizgin=4, bagiran=4, korku=3, yerde=2, izleyen=2, kacti=2, yendi=1, ezildi=1, kilpayi=2, bicakKorku=2, sofor=2, tayfa=1),
    "h": dict(carpma=2, kizgin=7, kacti=3, yendi=3, ezildi=1, kilpayi=2, izleyen=1, yerde=3),
}
for _k, _v in SOZ.items():
    if len(_k) == 2 and _k[0] in _SINIR and _k[1].isdigit():
        for _g, _n in _SINIR[_k[0]].items():
            _l = _v[_g]
            if len(_l) > _n:
                _d = int(_k[1]) * 2 % len(_l)
                _v[_g] = sorted((_l[_d:] + _l[:_d])[:_n])
        if _k[0] in "ek" and 4 not in _v["bagiran"]:  # polisi arayan her yaya olabilir
            _v["bagiran"] = sorted(_v["bagiran"][:-1] + [4])

if __name__ == "__main__":
    import collections
    n = {k: sum(map(len, v.values())) for k, v in SOZ.items()}
    print(n, "toplam", sum(n.values()), "ses", len(SES), set(SES) ^ set(SOZ))
