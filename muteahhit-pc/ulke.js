/* ================= ÜLKE: oyun hangi ülkede geçiyor. Sayfa açılırken bir kez belli olur (index.html) ================= */
export const ULKE = window.ULKE ?? 'tr', JP = ULKE === 'jp', NO = ULKE === 'no', /* Türkiye dışı: tek şehir, ilçe yerine semt */ DIS = JP || NO;
/* şehrin adı ve ekleri */
export const SEHIR = JP ? {k: 'tokyo', ad: 'Tokyo', da: 'Tokyo’da', daki: 'Tokyo’daki', dan: 'Tokyo’dan', nun: 'Tokyo’nun', bolge: 'Kanto', n: 25} : {k: 'bergen', ad: 'Bergen', da: 'Bergen’de', daki: 'Bergen’deki', dan: 'Bergen’den', nun: 'Bergen’in', bolge: 'Vestland', n: 20};
