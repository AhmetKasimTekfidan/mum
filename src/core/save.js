// İlerleme yalnızca sayfa açıkken tutulur: site her açılışta baştan başlar. Kalıcı olan tek şey ses tercihi.
const bos = () => ({ done: [], z: 0, sound: true, bitti: false }), DEVAM = 'mum-devam';
export const save = (() => {
  const s = bos(); try { localStorage.removeItem('mum-doruk-1'); s.sound = localStorage.getItem('mum-ses') !== 'kapali'; const d = sessionStorage.getItem(DEVAM); if (d) { sessionStorage.removeItem(DEVAM); Object.assign(s, JSON.parse(d), { sound: s.sound }); } } catch { /* depolama kapalıysa sorun değil */ } return s;
})();
export function sesKaydet() { try { localStorage.setItem('mum-ses', save.sound ? 'acik' : 'kapali'); } catch { /* gizli sekme */ } }
// Ekran kartı çöküp sayfa kendini yenilediğinde kaldığı yer kaybolmasın diye tek seferlik not
export function cokmeNotu() { try { sessionStorage.setItem(DEVAM, JSON.stringify(save)); } catch { /* gizli sekme */ } }
