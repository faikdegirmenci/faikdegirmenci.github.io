/* ahşap ev hangi ülkede kuruluyorsa onun kalıbı: Japonya'da japonev.js, Norveç'te norev.js. İşlevler çağrılınca seçilir, yükleme sırası önemsizdir */
import {NO} from './ulke.js?v=16f9f299'; import * as J from './japonev.js?v=16f9f299'; import * as N from './norev.js?v=16f9f299';
const E = () => NO ? N : J;
export const evKur = (...a) => E().evKur(...a), radye = (...a) => E().radye(...a), istif = (...a) => E().istif(...a), tokmakYeri = (...a) => E().tokmakYeri(...a), evKapilari = D => E().evKapilari(D), evler = D => E().evler(D), evYolu = f => J.yol(f);
