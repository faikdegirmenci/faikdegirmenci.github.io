/* ================= YÖRENİN SÖZLERİ: her bölgenin kendi olayı, arsa sahibi, müşterisi, yoldan geçeni =================
   Olayların kuralı (para, süre, itibar) kopru.js'te aynı adla durur. */
import {ekSoz, SOZ, SORU} from './replikler.js?v=b5dea192';
import {MUHATAP, SOZU} from './karar.js?v=b5dea192';
const USTA = ['Construction_Male_07', 'Mehmet Kalfa', 'Kalfa', 1];
const OLAY = {
  b_vapur: [['Male_Adult_17', 'Kaptan Rıfat', 'Yük vapuru kaptanı'], 'Köprü kilit, kamyonun akşama kalır. Demirleri vapurla karşıya geçireyim mi?'],
  b_lodos: [USTA, 'Abi, lodos geliyormuş. İskeledeki brandaları toplayalım mı?'],
  b_hasat: [['Male_Adult_14', 'Halil Amca', 'Zeytin üreticisi'], 'Evladım, hasat vakti geldi. Traktör üç gün senin kapının önünden geçecek.'],
  b_ogle: [['Female_Adult_06', 'Mualla Hanım', 'Yazlık komşusu'], 'Burada öğle uykusu kutsaldır. İki saat matkap çalışmasa olmaz mı?'],
  b_sicak: [USTA, 'Abi, gölgede kırk iki derece. Demire el değmiyor, ne yapalım?'],
  b_otel: [['Business_Female_02', 'Ece Hanım', 'Otel müdürü'], 'Misafirlerimiz tozdan şikâyetçi. Cepheye bir örtü çekseniz, reklamını da biz versek?'],
  b_yamac: [USTA, 'Abi, yağmur durmadı, yamaç su içti. Toprak bu gece inebilir.'],
  b_hamsi: [['Male_Adult_03', 'Reis Cemal', 'Balıkçı'], 'Bu sabah hamsi bol çıktı! Ekibe bir kasa getirdim, tavanız var mı?'],
  b_ruzgar: [USTA, 'Abi, bozkırın rüzgârı vinci sallıyor. İndirelim mi?'],
  b_obruk: [USTA, 'Abi, arsanın köşesi çöktü. Altı boşmuş, obruk gibi.'],
  b_kar: [USTA, 'Abi, kar yolu kapattı. Çimento kamyonu aşağıda kaldı.'],
  b_sofra: [['Female_Adult_06', 'Gülizar Ana', 'Mahallenin büyüğü'], 'Evladım, siz burada misafirsiniz. Akşama bütün ekibi sofraya bekliyorum.'],
  b_tas: [['Male_Adult_13', 'Davut Usta', 'Taş ustası'], 'Bu sokağa sarı taştan başkası yakışmaz. Girişe birkaç sıra örelim mi?'],
  b_fistik: [USTA, 'Abi, fıstık hasadı başladı. Ustaların yarısı bahçeye gitmek istiyor.'],
};
for (const [k, [m, t]] of Object.entries(OLAY)) { MUHATAP[k] = m; SOZU[k] = t; ekSoz('olay_' + k, t); }

/* arsa sahibi: ilk söz yörenin sözü */
export const DEDEY = {
  Marmara: 'Burası eskiden bostandı evladım. Şimdi her karışı kıymetli, güzel bir şey yap.', Ege: 'Acele yok, önce bir ada çayı içelim. Sonra kaç daire bana, konuşuruz.', Akdeniz: 'Bu arsada portakal toplardım. Bahçesinde bir iki ağaç kalsın isterim.', Karadeniz: 'Yamaçta büyüdük evladım, düz yeri zor bulduk. Temelini sağlam at.',
  'İç Anadolu': 'Babam bu toprağa buğday ekerdi. Sen de sağlam bir ev ek, olur mu?', 'Doğu Anadolu': 'Kışı serttir buranın. Evi sıcak tut, gerisini hallederiz.', 'Güneydoğu': 'Hoş geldin, başım gözüm üstüne. Önce çay, sonra arsa.',
};
for (const [k, t] of Object.entries(DEDEY)) ekSoz('dede_y_' + k, t);

/* komşu teyzenin yeni dertleri */
Object.assign(SOZ.teyze, {gel4: 'Kedim korkudan dolaba girdi, çıkmıyor. Ne yapacağız şimdi?', gel5: 'Kamyonların kapımın önünü kapattı. Pazara nasıl gideceğim?', gel6: 'Bina güzel oluyor da evladım, benim manzaram ne olacak?'});
for (const k of ['gel4', 'gel5', 'gel6']) ekSoz('teyze_' + k, SOZ.teyze[k]);
Object.assign(SORU.teyze, {
  gel4: [['Gürültülü işi öğlene toplarım, kedi rahat eder.', 2], ['Mama getireyim, kokusuna çıkar.', 1], ['Dolap sağlamsa sorun yok teyze.', -1]],
  gel5: [['Hemen çektiriyorum, dönüşte poşetleri de ben taşırım.', 2], ['Beş dakikaya çekilir teyze.', 0], ['Üstünden atlayıver teyze.', -1]],
  gel6: [['Projede yüksekliği belli, gel birlikte bakalım.', 2], ['Senin balkonun önünü boş bıraktım.', 1], ['Yeni manzaran bizim bina teyze.', -1]],
});

/* müşterinin yöreye göre sorusu: kadın ve erkek ayrı */
export const YSORU = {
  Marmara: {hanim: ['Metroya kaç dakika buradan? Her gün karşıya geçiyorum.', [['Yürüyerek sekiz dakika, yolu birlikte de yürürüz.', 2], ['Yakın sayılır.', 0], ['Trafik zaten kilit, metroyu unutun.', -1]]], bey: ['Bu semtin değeri artar mı? Yatırım da düşünüyorum.', [['Son satışları göstereyim, kararı siz verin.', 2], ['Hep arttı, yine artar.', 1], ['Seneye iki katı, garanti.', -2]]]},
  Ege: {hanim: ['Balkona asma sardırsam olur mu?', [['Demirini şimdiden bırakırız, iki yaza sarar.', 2], ['Saksıda da olur.', 1], ['Üzümü manavda var.', -1]]], bey: ['Yazın bu daire fırın gibi olmaz mı?', [['Rüzgâr denizden giriyor, cepheler karşılıklı.', 2], ['Klima takarsın.', 0], ['Terlemek sağlıklı abi.', -1]]]},
  Akdeniz: {hanim: ['Nem duvarları kabartır mı burada?', [['Boyanın altında nem bariyeri var, faturasını veririm.', 2], ['Arada bir havalandırırsınız.', 1], ['Tablo asarsınız, görünmez.', -1]]], bey: ['Çatıya güneş enerjisi koyabilir miyiz?', [['Tesisatı çektik, paneli takmanız yeter.', 2], ['Komşular isterse olur.', 1], ['Güneş zaten bedava abi.', -1]]]},
  Karadeniz: {hanim: ['Burada yağmur bitmez. Çamaşırı nerede kurutacağım?', [['Balkonu camlı yaptık, içeride kurur.', 2], ['Güneş açınca asarsınız.', 0], ['Islak giyin, serin tutar.', -1]]], bey: ['Bu yamaç kaymaz, değil mi?', [['Arkada istinat duvarı var, zemin raporunu göstereyim.', 2], ['Yıllardır kaymamış.', 1], ['Kayarsa denize daha yakın olursun.', -2]]]},
  'İç Anadolu': {hanim: ['Kışlık turşumu, salçamı nereye koyacağım?', [['Mutfağın yanında serin bir kiler var.', 2], ['Balkon buz gibi, orası olur.', 1], ['Marketten alırsınız artık.', -1]]], bey: ['Burada ayaz sert olur. Dışarıdan yalıtımı var mı?', [['On santim kaplama yaptık, istersen kesitini göstereyim.', 2], ['Kombi güçlü abi.', 0], ['İki kazak giyersin.', -1]]]},
  'Doğu Anadolu': {hanim: ['Kışın su boruları donar mı burada?', [['Hepsi içeriden ve kılıflı geçiyor, donmaz.', 2], ['Musluğu az açık bırakırsınız.', 0], ['Karı eritip içersiniz.', -1]]], bey: ['Çatı bu kadar karı taşır mı?', [['Kar yüküne göre hesaplandı, projesi yanımda.', 2], ['Arada bir küreriz.', 1], ['Kar hafif bir şey abi.', -2]]]},
  'Güneydoğu': {hanim: ['Bizim misafirimiz çok olur. Salona iki sofra sığar mı?', [['Aradaki kapı sürgülü, açınca iki sofra sığar.', 2], ['Sıkışınca sığarsınız.', 1], ['Misafiri azaltın.', -1]]], bey: ['Yazın damda oturulur mu burada?', [['Teras ortak, gölgeliği ve suyu hazır.', 2], ['Merdiveni var, çıkarsın.', 1], ['Dam bizim, bilet keseriz.', -1]]]},
};
for (const [b, q] of Object.entries(YSORU)) for (const [k, [t]] of Object.entries(q)) ekSoz(`${k}_y_${b}`, t);

/* yoldan geçenin sözü: [ses, söz, ne zaman] */
const G = (b, h, e) => [['hanim', h, c => c.bolge === b, `g_${b}`], ['bey', e, c => c.bolge === b, `g_${b}`]];
export const GECEN = [
  ...G('Marmara', 'Pardon, vapur iskelesi bu tarafta mıydı?', 'Trafiği görüp yürümeye karar verdim, ilk ben vardım.'), ...G('Ege', 'Kolay gelsin! Pazarda taze ot var, kaçırma.', 'Selam olsun. Deniz bugün çarşaf gibi.'), ...G('Akdeniz', 'Bu sıcakta şantiyede çalışana helal olsun.', 'Gölgeden yürü abi, asfalt ayakkabıyı eritiyor.'),
  ...G('Karadeniz', 'Şemsiyen yok mu? Birazdan bastırır, demedi deme.', 'Kolay gelsin! Bizim yamaca da bir ev dikersin artık.'), ...G('İç Anadolu', 'Hayırlı işler. Buranın ayazına dikkat et, çarpar.', 'Selamünaleyküm. Kolay gelsin, eline sağlık.'), ...G('Doğu Anadolu', 'Üşümüşsün sen, gel bir çayımızı iç.', 'Yollar buz, adımını sağlam bas.'), ...G('Güneydoğu', 'Hoş geldin, kapımız açık. Bir acı kahve içmeden gitme.', 'Kolay gele! Bu taşın rengi akşam bir başka olur.'),
  ['hanim', 'Yağmurda da mı çalışıyorsunuz? Allah kolaylık versin.', c => c.yagmur, 'g_yagmur'], ['bey', 'Islandık yine. Senin binada bir saçak altı yok mu?', c => c.yagmur, 'g_yagmur'], ['hanim', 'Günaydın! Mahallede en erken siz kalkıyorsunuz.', c => c.saat > 6 && c.saat < 10, 'g_sabah'], ['bey', 'Bu saatte hâlâ iş mi? Dinlen biraz.', c => c.saat > 20.5 || c.saat < 5, 'g_gece'],
  ['hanim', 'Şu yeni binayı siz yapmışsınız, sokağın havası değişti.', c => c.biten > 0, 'g_biten'], ['bey', 'Bizim kayınço senin binadan daire almış, memnun.', c => c.biten > 0, 'g_biten'], ['hanim', 'Aa, siz o müteahhitsiniz! Kızım sizin binada oturuyor.', c => c.biten > 2, 'g_unlu'], ['bey', 'Seni tanıyorum, adın bütün mahallede geçiyor.', c => c.biten > 2, 'g_unlu'],
];
for (const [k, t, , id] of GECEN) ekSoz(`${k}_${id}`, t);
