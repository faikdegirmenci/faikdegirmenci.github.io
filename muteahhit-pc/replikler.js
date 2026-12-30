/* ================= SÖZLER: ses dosyası varsa ./ses/<kod>.mp3 çalar, yoksa mırıltı =================
   kim: usta, dede (arsa sahibi), teyze (komşu), esnaf, bey ve hanim (müşteri) */
export const SOZ = {
  usta: {
    yik1: 'Eski binayı indiriyoruz abi, tozdan göz gözü görmüyor.', yik2: 'Usta iki güne biter dedi. Üç gün oldu ama az kaldı.',
    dig1: 'Kazıya başladık abi. Kepçeye geç istersen, elin alışsın.', dig2: 'Aşağıdan antika çıkarsa görmedik diyoruz, tamam mı?', dig3: 'Zemin sert abi ama bizde de inat var.',
    found1: 'Beton geldi abi! Hortumu sen tutacaksan çizmeyi giy.', found2: 'Temel sağlam olsun abi, gece rahat uyuyalım.',
    f1: 'Kolonlar dikildi abi, çay da demlendi.', f2: 'Vinççi izinli bugün. Kabine sen çıkar mısın?', f3: 'Abi bu kat yarın biter. Hangi yarın, onu sorma.', f4: 'Karşı komşu yine balkondan bizi izliyor, el salla geç.', f5: 'Projeye baktım abi, ters tutuyormuşum. Şimdi oldu.', f6: 'Bir çay içelim, sonra on dakika çalışır, yine çay içeriz.',
    finish1: 'Boya kaldı abi. Rulo orada, sepet hazır.', finish2: 'Dış cephe parlasın ki alıcı kapıda sıra olsun.', ready1: 'Bitti abi! Testini yap, anahtarları dağıtalım.', halt1: 'Abi kasa boşmuş, ustalar kahvede bekliyor.',
    cay1: 'Eyvallah abi, tam zamanında geldi.', cay2: 'Çaysız kolon dikilmez abi, sağ ol.', cay3: 'İki şeker atmışsın, sen bizi tanıyorsun.', cay4: 'Çay geldi! Bırakın kürekleri!', mal1: 'Malzeme geldi! Eline sağlık abi, nakliyeciden hızlısın.', mal2: 'Tuğlaları şuraya indir abi, belime dokunmasın.', iyi1: 'Vay abi, bu işi daha önce yaptın sen.', kotu1: 'Olsun abi, ilk seferde ben de duvara girmiştim.',
    devral1: 'Sen git patron, bu iş bende.', devral2: 'Merak etme abi, sen dönene kadar biter.', gunaydin1: 'Günaydın patron! Bugün hangisinden başlıyoruz?', gunaydin2: 'Günaydın abi, ekip hazır, çay ocakta.', gece1: 'İyi geceler patron, şantiye bana emanet.', unvan1: 'Hayırlı olsun patron! Artık kalfasın, kepçe de senin.', unvan2: 'Bak sen, usta oldun! Artık elle işi bana bırakabilirsin.', unvan3: 'Müteahhit oldun patron! Tabelayı büyütmek lazım.', unvan4: 'Koskoca holding olduk abi! Annen duysa ağlar.', teslim1: 'Eline sağlık patron, mahalleye bir bina daha kattık.', teslim2: 'Şu binaya bak abi, çivisine kadar bizim.',
  },
  dede: {ev1: 'Hoş geldin evladım. Kaç daire bana, kaç daire sana, konuşalım.', ev2: 'Bu arsada dedemin erik ağacı vardı. Güzel bir şey dik de içim rahat etsin.', dolu: 'Senin elin dolu evladım. Birini bitir, öyle gel.', yorgun: 'Bugün yorgun görünüyorsun, dinlen de gel.'},
  esnaf: {hos1: 'Hoş geldin müteahhit bey, buyur.', hos2: 'Buyur abi, çay söyleyeyim mi?', hos3: 'Yine ne inşa ediyoruz bakalım?', cay: 'Çay hazır, dökmeden götür ha!', yuk: 'Tuğlaları yükledik abi. Çukurlara dikkat, kırılan sana yazar.'},
  teyze: {
    gel1: 'Müteahhit bey! Bu gürültü ne zaman bitecek? Torun uyuyor torun!', gel2: 'Evladım, çamaşırlarım toz içinde kaldı. Üçüncü kez yıkıyorum!', gel3: 'O vinç benim balkona mı bakıyor, bana mı?',
    iyi: 'Neyse, sen iyi çocuksun. Akşama börek yaparım.', orta: 'Hadi bakalım, bir daha duymayayım.', kotu: 'Ben şimdi belediyeyi arayayım da gör!',
  },
  hanim: {
    gel: 'Merhaba, daireyi görmeye geldim. Gezebilir miyiz?', s_gunes: 'Burası güneş alıyor mu? Çiçeklerim var benim.', s_komsu: 'Komşular nasıl, gürültü yapan var mı?', s_deprem: 'Depreme dayanıklı mı bu bina?', s_aidat: 'Aidat ne kadar olacak? Lütfen dürüst olun.', s_mutfak: 'Mutfak biraz küçük değil mi?',
    iyi: 'İçime sindi. Ben burayı alıyorum!', orta: 'Fena değil. Konuştuğumuz fiyattan alırım.', kotu: 'Ben biraz daha düşüneyim. Kolay gelsin.',
  },
  bey: {
    gel: 'Selamünaleyküm, ilan için aramıştım. Bir bakalım daireye.', s_gunes: 'Kışın ısınıyor mu burası? Faturadan korkuyorum.', s_komsu: 'Otopark var mı? Arabayı sokağa bırakmam.', s_deprem: 'Demiri çimentosu sağlam mı bunun?', s_aidat: 'Son fiyat nedir? Son dediysem, gerçekten son.', s_mutfak: 'Salon biraz dar sanki, bizim koltuk büyük.',
    iyi: 'Hayırlı olsun! Kaporayı hemen gönderiyorum.', orta: 'Tamam, anlaştık. Konuştuğumuz fiyat olsun.', kotu: 'Hanıma bir sorayım, ben seni ararım.',
  },
};
/* cevaplar: [yazı, puan]. Dürüst cevap her zaman kazandırır, uçuk söz bazen tutar bazen tutmaz */
export const SORU = {
  hanim: {s_gunes: [['Salon öğlene kadar güneş alır, balkon da çiçeğe uygun.', 2], ['Perdeyi açık bırakırsanız alır.', 1], ['Güneşi ben ayarlarım abla, sen al yeter.', -1]], s_komsu: [['Duvarlara ses yalıtımı yaptırdım, rahat edersiniz.', 2], ['Hepsi melek gibi insanlar.', 1], ['Gürültüyü genelde ben yapıyorum.', -1]], s_deprem: [['Yönetmeliğe uygun, teslimden önce testini de yapıyoruz.', 2], ['Demiri bol koyduk, içiniz rahat olsun.', 1], ['Deprem mi? O da ne?', -2]], s_aidat: [['Asansör ve temizlik dahil, uygun tuttuk. Dökümünü veririm.', 2], ['Çok bir şey değil canım.', 0], ['Aidatı boş verin, manzaraya bakın.', -1]], s_mutfak: [['Tezgâhı uzatabiliriz, ölçüsünü birlikte alalım.', 2], ['Küçük mutfak çabuk temizlenir.', 1], ['Dışarıdan söylersiniz.', -1]]},
  bey: {s_gunes: [['Dış cephe yalıtımlı, faturayı düşürür.', 2], ['Alt kat yanarsa siz de ısınırsınız.', 1], ['Kışın mont giyersiniz abi.', -1]], s_komsu: [['Her daireye bir yer ayırdık.', 2], ['Erken gelen kapıyor abi.', 0], ['Arabayı satın, daireyi alın.', -1]], s_deprem: [['Temelden çatıya raporu var, istersen gösterelim.', 2], ['Betonu ben döktüm, elimle.', 1], ['Abi onu kurcalamayalım.', -2]], s_aidat: [['Son fiyat bu, ama tapu masrafını ben hallederim.', 2], ['Sana özel son fiyat.', 1], ['Sonun da sonu var, sen teklif ver.', 0]], s_mutfak: [['Duvarı yarım metre alabiliriz, daha bitmedi.', 2], ['Koltuk da biraz büyükmüş abi.', 1], ['Koltuğu değiştirin.', -1]]},
  teyze: {gel1: [['Haklısın teyze, öğlen uykusunda çalışmayız.', 2], ['Az kaldı teyze, dayan.', 0], ['Torun da inşaatçı olur işte.', -1]], gel2: [['Kusura bakma, yolu sulatıyorum. Yıkamacı da benden.', 2], ['Rüzgâr yapıyor onu teyze.', 0], ['Toz değil o, altın tozu.', -1]], gel3: [['Vinci öbür tarafa çevirteyim teyze.', 2], ['Manzaraya bakıyor teyze.', 1], ['Vinççi biraz meraklı.', -1]]},
};
const by = new Map(); for (const [k, o] of Object.entries(SOZ)) for (const [id, t] of Object.entries(o)) by.set(t, `${k}_${id}`);
export const kod = t => by.get(t); export const ekSoz = (id, t) => by.set(t, id); export const soz = (kim, bas) => { const l = Object.entries(SOZ[kim]).filter(([k]) => k === bas || k.replace(/\d+$/, '') === bas); if (!l.length) return ''; /* sırayla söylenir, aynı söz üst üste gelmez */ const q = kim + bas, i = sonS.has(q) ? (sonS.get(q) + 1) % l.length : Math.random() * l.length | 0; sonS.set(q, i); return l[i][1]; }; const sonS = new Map();
