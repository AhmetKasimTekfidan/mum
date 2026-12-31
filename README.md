# Mum

Doruk'un 17. yaşı için yapılmış, tarayıcıda çalışan 3B bir fotoğraf koridoru.
Sisin içinde yürünür, fotoğrafların içine girilir, mum toplanır, sonunda pastaya varılır.

- Yürü: ok tuşları ya da WASD, koş: Shift, içine gir: E. Telefonda ekranın altında parmağını sürükle.
- Yazılar, mektup ve şarkılar: `src/content/memories.js`
- Tabloların havası ve etrafındaki nesneler: `src/content/sahne.js`

```
npm install
npm run dev      # geliştirme
npm run build    # yayın dosyaları: dist/
```

`main` dalına gönderilen her değişiklik `.github/workflows/yayin.yml` ile kendiliğinden yayınlanır.

## Kaynaklar

- 3B nesneler, dokular ve gökyüzü ışığı: [Poly Haven](https://polyhaven.com) (CC0)
- Karakterin iskeleti ve hareketleri: Mixamo X Bot, dans: Mixamo Michelle ([three.js](https://github.com/mrdoob/three.js) örneklerinden)
- Görüntü motoru: [three.js](https://threejs.org) (MIT)
- Şarkılar siteye konmaz: YouTube'daki resmi kayıtlardan resmi oynatıcıyla, o açılamazsa Apple Music'in 30 saniyelik önizlemelerinden çalar

Fotoğraflar kişiseldir, izinsiz kullanılamaz.
