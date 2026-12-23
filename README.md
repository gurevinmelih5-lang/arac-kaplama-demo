# Aracını Gör

PPF, renk değişimi ve cam filmini yaptırmadan önce aracın nasıl duracağını gösteren 3D seçici. Araç kaplama stüdyoları için hazırlanmış bir demodur. Three.js ile çalışır, derleme adımı yoktur.

**Canlı demo:** https://corventech-arac-gor.vercel.app/

> Bazı internet bağlantılarında `vercel.app` adresleri filtreye takılıp açılmayabilir. Bu durumda projeyi aşağıdaki gibi bilgisayarında çalıştır.

## Neler yapıyor

- Sürüklenen çizgiyle aracın önceki ve sonraki hâlini yan yana gösterir.
- Şeffaf PPF, mat PPF ve renk değişimi arasında seçim yaptırır.
- Renk değişiminde 8 renk ve 4 yüzey sunar: parlak, saten, mat, metalik.
- Kaplamayı yalnız kaputa, ön takıma veya tüm araca uygular.
- Cam filmini %35, %20 ve %5 geçirgenlikle gösterir.
- Seçimlerin özetini kopyalar, WhatsApp'ta açar, görüntüyü PNG olarak kaydeder.

## Çalıştırma

Python yüklüyse proje klasöründe:

```
python -m http.server 5211
```

Ardından tarayıcıda http://localhost:5211 adresini aç. `index.html` dosyasına çift tıklamak yetmez; tarayıcı modülleri ve 3D modeli yalnızca bir sunucu üzerinden yükler.

## Stüdyoya uyarlama

Marka adı, slogan, hizmetler, renkler, yüzeyler ve araç modeli `js/ayarlar.js` dosyasındadır. Arayüzün renkleri ve ölçüleri `css/tokens.css` içindedir.

| Dosya | İçeriği |
| --- | --- |
| `js/ayarlar.js` | Marka, seçenekler ve model eşleşmesi |
| `js/ana.js` | Panel, önce/sonra çizgisi, özet |
| `js/sahne.js` | 3D sahne, ışık ve kaplama malzemeleri |

## Kaynaklar

| Kaynak | Sahibi | Lisans |
| --- | --- | --- |
| [Audi RS5](https://sketchfab.com/3d-models/audi-rs5-75d636ab26b1423ca61ffd0fd758fd0a) modeli | WillisChiejina, Sketchfab | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [CarConcept](https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CarConcept) modeli (depoda duruyor, demoda kullanılmıyor) | Eric Chadwick, Darmstadt Graphics Group; logolar Khronos Group | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Studio Small 09](https://polyhaven.com/a/studio_small_09) ışığı | Poly Haven | CC0 |
| [Three.js](https://threejs.org/) r160 | Three.js Authors | MIT |

Demo, aracın boya ve cam görünümünü çalışırken değiştirir. Ekrandaki renkler yaklaşıktır. Projenin Audi ile bir bağlantısı yoktur.
