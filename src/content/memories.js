// Sitedeki BÜTÜN yazılar burada. Değiştirmek için kod bilmene gerek yok:
// tırnak içindeki cümleleri değiştir, kaydet.

export const KISI = 'Doruk';

// Sondaki mektup. Her satır ayrı paragraf.
export const MEKTUP = {
  baslik: `İyi ki doğdun ${KISI}`,
  satirlar: [
    'Bu koridoru yürümen birkaç dakika sürdü. Bizim yürümemiz koca bir lise.',
    'Dokuzuncu sınıfın ilk günü sınıfın yerini bulamamıştık. Şimdi okulun yerini gözümüz kapalı buluyoruz ve tam o sırada gitme vakti geliyor. Zamanlaması hep kötüydü zaten.',
    'Buradaki fotoğrafların çoğu bulanık, yamuk ya da birinin dili dışarıda. Hiçbirini değiştirmeyiz.',
    'Mumları üfledin ama ışık bizde kaldı. Nice yaşlara kardeşim.',
  ],
  imza: 'Fotoğraflardaki herkes',
  sonNot: '17. yaşın kutlu olsun kardeşim',
};

// video: YouTube'daki resmi kaydın kimliği. nakarat: pastanın yanında şarkının kaçıncı saniyesine atlansın.
// onizleme: YouTube açılamazsa çalan 30 saniyelik resmi Apple Music önizlemesi.
export const SARKILAR = {
  huzun: {
    ad: 'Sezen Aksu, Bir Zamanlar Deli Gönlüm', baglanti: 'https://music.apple.com/tr/album/bir-zamanlar-deli-g%C3%B6nl%C3%BCm/1834674042?i=1834674221',
    video: 'lp_w2890n7Q', basla: 0,
    onizleme: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/5d/27/22/5d27226b-6700-c817-ebe0-ef8b974b5218/mzaf_16430603388793911248.plus.aac.p.m4a',
  },
  nese: {
    ad: 'Demet Akalın, Evli, Mutlu, Çocuklu', baglanti: 'https://music.apple.com/tr/album/evli-mutlu-%C3%A7ocuklu/1798723958?i=1798724207',
    video: '4pnwmelLLTY', basla: 52, nakarat: 88,
    onizleme: 'https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/27/29/a9/2729a926-bd89-ea9c-519a-26dc85fd784b/mzaf_14686926354877653238.plus.aac.p.m4a',
  },
};

// 13 büyük tablo. "dize" pastadaki şiire eklenir.
export const TABLOLAR = [
  {
    id: 'doner', foto: 'b1', ad: 'Gece Döneri',
    renk: ['#e3b341', '#2f5d7c'], atki: '#e3a51a',
    yazi: 'Tabelada "Gece Döneri" yazıyor, güneş tepede. Beş kişi poz verdi, kimse kimseyle aynı pozu vermedi. Dokuzda menünün en ucuzunu arardık. Hâlâ arıyoruz, sadece boyumuz uzadı.',
    dize: 'Gece döneri kokan bir gündüzdü,',
  },
  {
    id: 'geri', foto: 'b2', ad: 'Geri Sayım',
    renk: ['#c0392f', '#27304a'], atki: '#d83a34',
    yazi: 'Arkadaki ekranda bir geri sayım var. O gün neyi saydığını hiçbirimiz merak etmedi, şapkaları kapıp poza girdik. Liseyi sayıyormuş. Sonradan anladık.',
    dize: 'saat geriye sayıyordu, duymadık.',
  },
  {
    id: 'bank', foto: 'b3', ad: 'Dört Kişilik Bank',
    renk: ['#d98b4a', '#4d7a4c'], atki: '#e0873c',
    yazi: 'Dört kişi, dört bacak bacak üstüne, dört kenetli el. Prova yapılmadı. Yan yana yeterince oturunca insanın bacağı bile arkadaşına uyuyor.',
    dize: 'Bir banka dört kişi sığdık,',
  },
  {
    id: 'mont', foto: 'b4', ad: 'Kırmızı Mont',
    renk: ['#d9403f', '#8d8f9c'], atki: '#e23b3b',
    yazi: 'Fotoğraf bulanık, çünkü o gün de bulanıktı. Kırmızı mont koştu, biri arkadan bir yeri işaret etti. Lise tam böyle geçti: Bir türlü net çekemedik.',
    dize: 'zil çaldı, hepimiz bulanık çıktık.',
  },
  {
    id: 'forma', foto: 'b5', ad: 'Mavi Forma',
    renk: ['#2b74c9', '#2f9e5b'], atki: '#2b74c9',
    yazi: 'Formanın bir ucundan biri tuttu, öbür ucundan öbürü. Boy farkı kameradan değil. Tahtada yöndeş açılar duruyor ama o an ikisinin de aklı kalede.',
    dize: 'Bir formanın iki ucundan tuttuk,',
  },
  {
    id: 'paket', foto: 'b6', ad: 'Paketin İçi',
    renk: ['#f0c419', '#22357a'], atki: '#f0c419',
    yazi: 'Poşet sarı lacivert, sürpriz yarı yarıya bozulmuş. İçinden ne çıktığını bir gün unuturuz. Paketin hışırtısını ve yan sıradan uzanan o eli unutmayız.',
    dize: 'paketi açmadan önceki saniye gibiydik.',
  },
  {
    id: 'lig', foto: 'b7', ad: 'Süper Lig',
    renk: ['#3d6fd6', '#d8483f'], atki: '#3d6fd6',
    yazi: 'Tahtada puan durumu, önünde iki kapüşonlu. 98, 95, 87, 80... Yıllar sonra bu sayıları kimse hatırlamayacak. Kimin kimi parmağıyla gösterdiğini herkes hatırlayacak.',
    dize: 'Puanlar tahtada kaldı, silindi;',
  },
  {
    id: 'yatay', foto: 'b8', ad: 'Yatay Arkadaş',
    renk: ['#3c6e57', '#c9b27c'], atki: '#4b9b76',
    yazi: 'Tahtada "doğruların kesişimiyle oluşan açılar", önünde yere paralel bir arkadaş. Beş kişi bir kişiyi taşıdı. Konu böylece uygulamalı işlenmiş oldu.',
    dize: 'birbirimizi taşıdık, kimse düşmedi.',
  },
  {
    id: 'geyik', foto: 'b9', ad: 'Geyik Muhabbeti',
    renk: ['#c22f45', '#3a4c8c'], atki: '#c22f45',
    yazi: 'Boynuz kırmızı, dil dışarıda, gözler "ders mi vardı" diyor. Büyüyünce ciddi olacaktık. Büyüdük. Aralık ayında durumu tekrar değerlendireceğiz.',
    dize: 'Boynuz taktık, ciddiyet bekledi,',
  },
  {
    id: 'isik', foto: 'b10', ad: 'Işık Kimdeydi?',
    renk: ['#6d8fc4', '#23305c'], atki: '#7ea1da',
    yazi: 'Hocanın bir kolu omuzda, eli ışığın düğmesinde. Fotoğraf çekildiği an herkes suçsuzdu. Bir saniye sonrası için aynı garantiyi veremiyoruz.',
    dize: 'ışıklar söndü, gülmemiz sönmedi.',
  },
  {
    id: 'balon', foto: 'b11', ad: 'Mavi Balon',
    renk: ['#2f8fd0', '#8f86c9'], atki: '#2f8fd0',
    yazi: 'Kapıdan paltolu biri girdi, havada köpük uçuşuyordu, bizimki elinde mavi balonla kalakaldı. Balon saklanmıyor. Çocukluk da öyle, bir yerinden hep görünüyor.',
    dize: 'Bir balonu saklayamadık,',
  },
  {
    id: 'kart', foto: 'b12', ad: 'Kırmızı Kart',
    renk: ['#d63a4a', '#d7a25a'], atki: '#d63a4a',
    yazi: 'Düdük çaldı, kırmızı kart çıktı, masadaki iki geyik itiraz bile etmedi. Kural basitti: Çok hızlı büyüyen oyundan atılır. Hepimiz atıldık.',
    dize: 'hızlı büyümekten kart gördük,',
  },
  {
    id: 'birdir', foto: 'b13', ad: 'Birdirbir',
    renk: ['#3a8fbd', '#5b4aa8'], atki: '#e2574c',
    yazi: 'Duvarda "Felsefe Yap" yazıyor, önünde biri birinin üstünden atlıyor. Gerçek nedir, mutluluk nedir, iyilik nedir? Bilmiyoruz. Ama o an ayağı yere değmiyordu.',
    dize: 've bir an, hiçbirimiz yere değmedik.',
  },
];

// 39 küçük kare: her büyük tablonun karşısında üç tane. [foto, yazı]
export const KARELER = [
  ['k31', 'Buradan başladık. Boyumuz uzarken kimse haber vermedi.'],
  ['k9', 'Filtre yok, ışık yok, sebep yok. Gülünce oluyor.'],
  ['k14', 'Çantada sekiz ders var. Akıl tek derste: öğle arası.'],

  ['k2', 'Protokol takım elbiseyle geldi. Kurdelenin ucu kapüşonluya emanet.'],
  ['k5', 'Bir hafta sonu koca bir ülkeyi temsil etti. Pazartesi ödevini temsil edecek kimse çıkmadı.'],
  ['k12', 'Takım otobüsünün önünde. Kadroda yokuz ama özgüven ilk on birde.'],

  ['k32', 'Dağın tepesinde iki kişilik taht. Krallık kalabalık değil, manzarası iyi.'],
  ['k33', 'Arkada kocaman manzara var. Her zamanki gibi önüne geçtik.'],
  ['k1', 'Ceketler iliklendi, herkes beş dakikalığına kırk yaşına bastı. Sonra biri güldü.'],

  ['k6', 'Otobüs koridorunun muhtarı. Şikâyetler molada dinlenir.'],
  ['k7', 'Koltuk iki kişilik, sarılma üç kişilik.'],
  ['k24', '"Paylaşmak güzeldir" dedi ve paketi göğsüne bastırdı.'],

  ['k19', 'Çimlere on dakikalığına oturduk. Kalkmaya hâlâ karar veremedik.'],
  ['k13', 'Dört kişi, bir araba, sıfır bacak mesafesi. Yol kısa geldi.'],
  ['k38', 'Tıraş yeni, bakış eski. Rüzgâr serbest çalışıyor.'],

  ['k11', 'İki kişi bir kalp eder. Esneme payı dahil değildir.'],
  ['k15', 'Beş kişi, beş ayrı işaret. Ne dediğimizi biz de sonradan sorduk.'],
  ['k25', 'Teneffüs on dakika. Anlatması on yıl.'],

  ['k3', 'Beyaz önlüklü biri kolunu omzuna attıysa haber ya çok iyidir ya da tahlil sonucudur.'],
  ['k21', 'Ortadaki gülümsemeyi korumak için iki kişi görevlendirildi.'],
  ['k20', 'Masada dört kişi, tek hesap. Birazdan herkes telefonuna bakacak.'],

  ['k4', 'Dokuzda çantamızı zor taşıyorduk. Sonra birbirimizi taşımaya başladık.'],
  ['k26', 'Albüm kapağı hazır. Şarkı yok, grup yok, beste düşünülüyor.'],
  ['k17', 'Vesikalık için ikinci deneme. Birincisi daha kötüydü.'],

  ['k27', 'Gezi daha başlamamıştı. Gülümseme önden gitti.'],
  ['k35', 'Dönüş yolu. Herkes yorgun, kimse uyumuyor.'],
  ['k36', 'Görmedim, duymadım, söylemedim. Dördüncü zaten hiç orada değildi.'],

  ['k29', '"Sınav bugün müydü?" sorusunun fotoğrafı.'],
  ['k34', 'Deneme bitti, sistem kapandı. Yastık yerine arkadaş kullanıldı.'],
  ['k37', 'Uyuyanın fotoğrafı çekilmez. Tabii arkadaşın değilse.'],

  ['k28', 'Bir fidan diktik. O da büyüyor, bizden daha sessiz.'],
  ['k30', 'Bazı günler şakaya ara verilir. O gün kutuyu birlikte taşıdık.'],
  ['k16', 'Eldivenleri taktık, işi bitirdik, kartı iki uçtan tuttuk.'],

  ['k0', 'Dört iş insanı, bir koruma. Şirketin geliri sıfır, duruşu tam.'],
  ['k10', 'Fotoğrafçı "ciddi durun" dedi. Bu ciddi halimiz.'],
  ['k22', 'Sinema ışığı. Bütçe: cam kenarı.'],

  ['k18', 'Ev hali. Koltuk rahat, bakış yönetim kurulu.'],
  ['k8', 'Gece, boş yol, üç kişi. Konu hatırlanmıyor, yol hatırlanıyor.'],
  ['k23', 'Ay da kadraja girmek istedi. Yer açtık.'],
];

export const SIIR = TABLOLAR.map((t) => t.dize);
