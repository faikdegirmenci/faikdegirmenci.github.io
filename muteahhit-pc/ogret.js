/* ================= ÖĞRETME: Hasan Usta ilk binada adım adım yol gösterir ================= */
import {JP, NO} from './ulke.js?v=98b26881'; import {ekSoz} from './replikler.js?v=98b26881';
/* [ad, ne zaman çıkar, söz, tuşlar ve ne yapılacağı, ne zaman biter, {halka: parlatılan yer, sure: kendiliğinden geçme süresi, is: elde iş varken de görünür}] */
const el = (k, D) => D.el === k && D.makine;
const DERS = [
  /* ilerleyemeyene yardım: önce yolu hatırlatır, sonra götürmeyi önerir. tekrar: bir daha çıkabilir */
  ['takildi', D => D.takili > 55 && D.takili < 125, 'Takıldın galiba. Sarı oku takip et, sıradaki işin orada.', ['', 'Oku takip et'], D => D.takili < 4, {halka: '#hedef', sure: 14, tekrar: 1}],
  ['gotur', D => D.takili > 125 && D.gidilir, 'Yol uzun geldiyse seni oraya ben götüreyim.', ['Enter', 'Beni oraya götür'], D => D.takili < 4, {sure: 26, tekrar: 1, gotur: 1}],
  ['bak', D => D.bos, 'Hoş geldin patron. Ben Hasan Usta, ilk binanda yanındayım. Önce fareyi oynat, etrafına bir bak.', ['fare', 'Etrafına bak'], D => D.bakis > 1.3],
  ['yuru', D => D.bos, 'Şimdi yürüyelim. Kapıya yaklaşınca kendisi açılır. Acelen varsa Shift’e basılı tut, koşarsın.', ['W A S D', 'Yürü, dışarı çık'], D => D.yol > 7],
  ['isaret', D => D.bos, 'Sıradaki işin hep burada yazar, sarı ok da yerini gösterir. Sarı tabelalı arsaya gidelim.', ['', 'Oku takip et'], D => /konuş/i.test(D.yakin) || D.dev === 'yer', {halka: '#hedef'}],
  ['sahip', D => D.bos && /konuş/i.test(D.yakin), 'Arsanın sahibi bu. Arsaya para vermezsin, bitince dairelerin bir kısmı onun olur. Buna kat karşılığı deriz.', ['E', 'Arsa sahibiyle konuş'], D => D.dev === 'yer'],
  ['pazarlik', D => D.dev === 'yer' && (D.bos || D.q === 'arsa'), 'Teklifini dinle. Ona az daire bırakırsan kârın artar ama çok zorlarsan küser gider.', ['', 'Seçeneklerden birini seç, anlaş'], D => !D.bos && D.q !== 'arsa', {is: 1}],
  ['dosya', D => (D.q === 'dosya' || D.q === 'tasarim') && !D.dev, 'Hayırlı olsun, anlaştık. Sıra proje dosyasında: planı, malzemeyi ve ruhsatı buradan hallederiz.', ['E', 'Arsanın başında dosyayı aç'], D => !!D.dev],
  ['malzeme', D => (D.q === 'dosya' || D.q === 'tasarim') && D.dev === 'yer', 'Beton ve demiri sen seçersin. Ucuzu bugün cebini korur, deprem testinde canını yakar.', ['', 'Dosyayı tamamla'], D => D.q !== 'dosya' && D.q !== 'tasarim', {is: 1}],
  ['kaz', D => el('dig', D), 'Kepçe hazır. Kendin kazarsan iş çabuk biter. Canın istemezse bırak, operatör halleder.', ['E', 'Kepçenin yanına git, bin'], D => D.is || D.el !== 'dig'],
  ['hiz', D => D.J && D.calisiyor && !D.dev && !D.q0 && !D.el, 'Beklerken zamanı hızlandır. Biri seni ararsa sağda haber çıkar.', ['1 2 3', 'Zaman hızı, 0 durdurur'], D => D.hizDegisti, {halka: '#hiz', sure: 14}],
  ['cay', D => D.J && D.calisiyor && !D.cay && !D.tepsi && !D.el && !D.q0 && !D.yore && D.acikD, 'Ekip çalışıyor. Çay götürürsen iş hızlanır. Kahvehanenin yeri haritada yazıyor.', ['E', 'Kahvehane tezgâhından çay al'], D => D.tepsi || D.cay],
  ['cay2', D => D.tepsi && !D.cay, 'Çayları ustalara tek tek ver. Üçüncüden sonra ekip canlanır.', ['E', 'Ustaya yaklaş, çayını ver'], D => D.cay],
  ['gun', D => D.J && D.calisiyor && !D.q0 && !D.el, 'Her gün sana üç iş çıkar, birini seç. Bitirince primi hemen kasana girer. Unvanın ve aletlerin de bu ekranda.', ['G', 'Hedefler ekranını aç'], D => D.hedefler, {halka: '#yolS', sure: 15}],
  ['surus', D => D.arac, 'Direksiyon sende. Köşeleri yavaş dön. Canın sıkılırsa radyoyu değiştir.', ['W A S D R', 'Arabayı sür, radyoyu değiştir'], D => D.surdu > 40, {is: 1, sure: 16}],
  ['harita', D => D.J && D.calisiyor && !D.q0 && !D.el, 'Banka, belediye, yapı market nerede diye bakarsan harita burada. Seçtiğin yere yolu çizer.', ['M', 'Mahalle haritasını aç'], D => D.harita, {halka: '#haritaTus', sure: 15}],
  ['tablet', D => D.J && D.calisiyor && !D.q0 && !D.el, 'Şantiyenin durumu, kasan ve satışların tablette. İşin başında değilken buradan bakarsın.', ['Tab', 'Tableti aç'], D => D.dev === 'tab', {halka: '#telKisa', sure: 15}],
  ['mola', D => D.J && D.calisiyor && !D.q0 && !D.el, 'Ara vermek istersen oyunu durdur. Sesi, görüntüyü ve yazı boyunu da oradan ayarlarsın.', ['Esc', 'Mola ekranı'], D => D.molaGordu, {sure: 13}],
  ['arsalar', D => D.J && D.calisiyor && !D.q0 && !D.el, 'Yeni arsa bakmak istersen hepsi burada: satılıklar, eski binalar, fiyatları. Bütçene göre süz, seni başına götüreyim.', ['L', 'Arsalar ekranını aç'], D => D.arsalar, {halka: '#arsaTus', sure: 15}],
  ['karar', D => D.q0 && !D.dev && !D.guest, 'Şantiyede seni bekleyen biri var. Yanına git, dinle, kararını ver. Ucuz yol her zaman iyi yol değildir.', ['E', 'Şantiyeye git, konuş'], D => !D.q0 || D.dev === 'yer'],
  ['beton', D => el('pour', D), 'Beton pompası geldi. Hortumu kalıbın her köşesine gezdir, boş yer kalmasın.', ['E', 'Beton hortumunu al'], D => D.is || D.el !== 'pour'],
  ['vinc', D => el('crane', D), 'Vince sen çıkabilirsin. Yükü sallamadan, yavaş indir.', ['E', 'Vincin yanına git'], D => D.is || D.el !== 'crane'],
  ['boya', D => el('paint', D), 'Son iş boya. Sepete çık, cepheyi boş yer bırakmadan boya.', ['E', 'Boya sepetine çık'], D => D.is || D.el !== 'paint'],
  ['musteri', D => D.guest && !D.tur && !D.dev, 'Müşteri kapıda. Çok bekletme, küser gider. Daireyi gezdirirsen daha iyi fiyat verir.', ['E', 'Müşteriyle konuş'], D => D.tur || !D.guest],
  ['tur', D => D.tur, 'Odaları göster, sorusuna dürüst cevap ver. Sonunda fiyatta anlaşırsınız.', ['1 2 3', 'Odaları sırayla göster, sonra Teklifini al'], D => !D.tur, {is: 1, sure: 14}],
  ['teklif', D => D.lead && !D.guest && !D.dev, 'Bir alıcı teklif bıraktı. Hemen satarsan kasan rahatlar, beklersen kat çıktıkça fiyat artar.', ['E', 'Şantiye panosuna bak'], D => !D.lead || D.dev === 'yer'],
  ['para', D => D.halt && !D.dev, 'Kasa boşalınca iş durur. Bir daire sat ya da bankadan kredi çek, ama faizini hesaba kat.', ['', 'Kasaya para koy'], D => !D.halt],
  ['teslim', D => D.ready && !D.dev, 'Bina bitti, eline sağlık. Panodan deprem testine sok. Sağlam çıkarsa anahtarları teslim edersin.', ['E', 'Şantiye panosunda teste sok'], D => !D.ready],
  ['ikinci', D => D.biten && !D.J && !D.dev, 'İlk binan ayakta. Artık kat karşılığına mecbur değilsin: kasana uyan bir arsa al, dairelerin hepsi senin olsun.', ['L', 'Arsalara bak'], D => D.arsalar || D.J, {halka: '#arsaTus'}],
  ['son', D => D.biten && D.bitti('ikinci') && !D.arsalar && !D.dev, 'Gerisi sende patron. Takılırsan P menüsünden beni yeniden çağır.', ['', 'Kolay gelsin'], () => false, {sure: 10}]
];
for (const d of DERS) ekSoz('ogret_' + d[0], d[2]);
/* Tokyo'nun iki ek dersi: yazıyla */
if (JP) { const i = k => DERS.findIndex(d => d[0] === k); DERS.splice(i('isaret'), 0, ['tokyo', D => D.bos, 'Tokyo bize benzemez: sokak dört metre, arsa avuç içi, evler ahşap. Ama iş aynı iş, sağlam yapan kazanır.', ['', 'Sokağa bak'], () => false, {sure: 9}]); DERS.splice(i('vinc'), 0, ['kiris', D => el('kiris', D), 'İskelet günü! Mobil vinç kirişi yuvasına bıraktı. Tokmağı al, iğne yeşildeyken vur, sonra cıvatayı sık.', ['E', 'Tokmak sehpasının yanına git'], D => D.is || D.el !== 'kiris']); }
if (NO) { const i = k => DERS.findIndex(d => d[0] === k); DERS[i('malzeme')][2] = 'Kereste ve demiri sen seçersin. Ucuzu bugün cebini korur, fırtına testinde canını yakar.'; DERS[i('teslim')][2] = 'Bina bitti, eline sağlık. Panodan fırtına testine sok. Kuru ve sağlam çıkarsa anahtarları teslim edersin.'; DERS[i('sahip')][2] = 'Arsanın sahibi bu. Arsaya para vermezsin, bitince evlerin bir kısmı onun olur. Buna takas deriz.'; DERS.splice(i('isaret'), 0, ['bergen', D => D.bos, 'Bergen bize benzemez: zemin granit, evler ahşap, yağmur hiç bitmez. Ama iş aynı iş, kuru ve sağlam yapan kazanır.', ['', 'Rıhtıma bak'], () => false, {sure: 9}]); DERS.splice(i('kaz'), 0, ['patlat', D => el('patlat', D), 'Toprağın altı kaya, kepçe işlemez. Önce altı delik del, üstünü lastikle ört, siren susunca düğmeye bas.', ['E', 'Delici makinenin yanına git'], D => D.is || D.el !== 'patlat']); DERS.splice(i('vinc'), 0, ['kiris', D => el('kiris', D), 'Duvarlar yerde çakıldı, sıra kaldırmakta. Basılı tut, duvar dimdik olunca bırak, sonra çivile.', ['E', 'Yerdeki çerçevenin yanına git'], D => D.is || D.el !== 'kiris']); }
const FARE = '<svg viewBox="0 0 24 30" width="19" height="24"><rect x="2" y="2" width="20" height="26" rx="10" fill="none" stroke="#152238" stroke-width="2.600"/><path d="M12 7v6" stroke="#152238" stroke-width="2.800" stroke-linecap="round"/></svg>';
/* X: {$, durum(), kayit() → {kapali, g}, sakla(), sfx, ses(söz), sus(), konusuyor()} */
export const ogretmen = X => {
  const {$} = X, kutu = $('ogret'), halka = $('ogretHalka'); let simdi = null, t = 0, gecen = 0, ara = 1.2, oldu = 0, bekle = 0, resim = ''; const tek = {};
  const K = () => X.kayit(), kapat = () => { simdi = null; kutu.classList.remove('on'); halka.hidden = true; };
  const yaz = d => { const [, , soz, [tus, is]] = d; kutu.innerHTML = `${resim ? `<img alt="" src="${resim}">` : ''}<div><b>Hasan Usta</b><p>${soz}</p><span class="is"><i class="tik"></i>${tus === 'fare' ? `<kbd>${FARE}</kbd>` : tus ? tus.split(' ').map(k => `<kbd>${k}</kbd>`).join('') : ''}<u>${is}</u></span>${d[5]?.gotur ? '' : '<small><kbd>Enter</kbd>geç</small>'}</div>`; kutu.classList.remove('oldu'); kutu.classList.add('on'); X.sfx.tak?.(); const n = (K().n ??= {}); n[d[0]] = (n[d[0]] ?? 0) + 1; if (n[d[0]] === 1 || d[5]?.tekrar) X.ses(soz); };
  const bitir = () => { if (simdi[5]?.tekrar) tek[simdi[0]] = 70; else K().g[simdi[0]] = 1; X.sakla(); oldu = 1; bekle = 0; kutu.classList.add('oldu'); halka.hidden = true; X.sfx.iyi?.(); if (simdi[0] === 'son') K().kapali = 1; };
  const O = {
    get acik() { return !!simdi; }, get ders() { return simdi?.[0] ?? ''; }, DERS,
    resim(u) { resim = u; }, kapali: () => !!K().kapali,
    gec() { X.sus(); if (simdi && !oldu) { if (simdi[5]?.gotur) X.gotur(); bitir(); } }, kapat() { X.sus(); K().kapali = 1; X.sakla(); kapat(); }, ac() { K().kapali = 0; X.sakla(); }, bastan() { Object.assign(K(), {kapali: 0, g: {}, n: {}}); X.sakla(); kapat(); ara = .6; },
    adim(dt) {
      if (oldu) { oldu -= dt; /* lafı yarıda kesilmez */ if (oldu <= 0 && X.konusuyor() && (bekle += dt) < 7) { oldu = .001; return; } if (oldu <= 0) { oldu = 0; ara = .5; kapat(); } return; } for (const q in tek) tek[q] -= dt; t -= dt; if (t > 0) return; const d1 = .15 - t; t = .15; const k = K(); if (k.kapali) { if (simdi) kapat(); return; }
      const D = X.durum(); D.bitti = a => !!k.g[a]; const gizli = D.gizli || D.dev && D.dev !== 'yer' || simdi && !simdi[5]?.is && (D.is || D.dev === 'yer'); /* öğrenmeden yaptıysa o ders bir daha çıkmaz */
      if (simdi) { gecen += gizli ? 0 : d1; kutu.classList.toggle('gizli', !!gizli); kutu.classList.toggle('yerde', D.dev === 'yer'); if (simdi[4](D) || simdi[5]?.sure && gecen > simdi[5].sure) return bitir(); if (!simdi[1](D) && !D.gizli) { /* okunduysa ya da ikinci kez çıktıysa bir daha çıkmaz */ if (gecen > 5 || (k.n?.[simdi[0]] ?? 0) > 1) { if (simdi[5]?.tekrar) tek[simdi[0]] = 40; else k.g[simdi[0]] = 1; X.sakla(); } simdi = null; kapat(); ara = 1.5; return; } if (gecen > 45) { k.g[simdi[0]] = 1; X.sakla(); simdi = null; kapat(); ara = 6; return; } const h = simdi[5]?.halka, e = h && !gizli && $(h.slice(1)), r = e && e.getBoundingClientRect(); halka.hidden = !(r && r.width); if (r && r.width) Object.assign(halka.style, {left: r.left - 7 + 'px', top: r.top - 7 + 'px', width: r.width + 14 + 'px', height: r.height + 14 + 'px'}); return; }
      ara -= d1; if (ara > 0 || D.gizli || D.dev && D.dev !== 'yer' || D.konusma) return; for (const d of DERS) { if (k.g[d[0]] || tek[d[0]] > 0 || !d[1](D)) continue; if (d[4](D)) { if (!d[5]?.tekrar) k.g[d[0]] = 1; continue; } if ((D.is || D.dev === 'yer') && !d[5]?.is) continue; simdi = d; gecen = 0; yaz(d); break; }
    }
  }; return O;
};
