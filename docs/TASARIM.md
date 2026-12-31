# Tasarım notları

- 13 bölüm: bir büyük tablo ve karşısında 3 küçük kare (52 fotoğraf). Hepsinin içine girilir; mum yalnızca büyüklerde.
- Her fotoğrafın havası (`hub/hava.js`), solunda, sağında, üstünde duran nesnesi (`content/sahne.js`, `hub/nesne.js`) var.
- Yaklaşınca zeminde boya yayılır ve küçük eşyalar belirir (`hub/props.js`).
- Koridorda hüzünlü şarkı; pastaya 21 metre kala kısılıp neşeli şarkıya geçer, pastanın yanında nakarat girer (`core/muzik.js`). YouTube yerel ağ adreslerinde (192.168…) bu şarkıları reddeder (hata 150), orada yedek önizleme çalar.
- Kalite dört basamaklıdır, kare hızı düşerse kendiliğinden iner (`main.js`).
- WebGL açılmazsa aynı koridor Canvas 2D ile çizilir (`hub/duz.js`). Denemek için adrese `?sade` ekle.
- Mini oyun yok (31.12.2026'da kaldırıldı). Kişiler fotoğraftan tanınmaya çalışılmaz, isim yazılmaz. Sayfa `noindex`, EXIF temizlendi.
