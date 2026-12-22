# frappesetup

[Geliştirici görevlerini açın](https://karacaismail.github.io/frappesetup/).

Bu plan yalnız iki ürünü kapsar. Her ürünün kendi görevleri vardır. Her görev bir ihtiyacı, uygulama adımlarını ve iki kabul ölçütünü açıklar.

- [corecore](https://karacaismail.github.io/frappesetup/corecore/) ile Frappe üzerinde SaaS uygulamaları geliştirin. Şirketler yazılımı internetten hizmet olarak kullanır.
- [idpass](https://karacaismail.github.io/frappesetup/idpass/) ile Keycloak üzerinde ortak giriş hizmeti kurun.

## Hangi ürün?

Bir kullanıcı giriş yapabiliyor ama şirketin kayıtlarını göremiyorsa üyeliği ve izinleri corecore denetler.
Kullanıcı kimliğini doğrulayamıyorsa giriş ve hesap kurtarma idpass kapsamındadır.
İlk sürümde corecore kendi Frappe hesaplarını kullanır.

| Aşama | corecore | idpass |
| --- | --- | --- |
| PoC (Proof of Concept — kavram kanıtı) | [Şirket verilerini ayırma](https://karacaismail.github.io/frappesetup/corecore/#poc) | [Giriş ve çıkış](https://karacaismail.github.io/frappesetup/idpass/#poc) |
| MVP (Minimum Viable Product — ilk kullanılabilir sürüm) | [Kurulum, üyelik, izinler ve yedekler](https://karacaismail.github.io/frappesetup/corecore/#mvp) | [Kayıt, doğrulama ve hesap kurtarma](https://karacaismail.github.io/frappesetup/idpass/#mvp) |
| Post-MVP (ilk sürüm sonrası) | [Planlar, ödeme ve ortak giriş](https://karacaismail.github.io/frappesetup/corecore/#post-mvp) | [Ortak oturum ve cihaz yönetimi](https://karacaismail.github.io/frappesetup/idpass/#post-mvp) |
| Scale (ölçekleme) | [Şirket başına kapasite ve süreklilik](https://karacaismail.github.io/frappesetup/corecore/#scale) | [Yoğunluk ve kesintiler](https://karacaismail.github.io/frappesetup/idpass/#scale) |
| Enterprise (kurumsal kullanım) | [Destek erişimi ve veri yaşam döngüsü](https://karacaismail.github.io/frappesetup/corecore/#enterprise) | [Kurumsal kimlik ve denetim](https://karacaismail.github.io/frappesetup/idpass/#enterprise) |

## Tek görevi geliştirme

Her aşamadan iş seçebilirsiniz. Aşamalar ürünün kapsamını gösterir. Görevler birbirini beklemez.

1. Görev sayfasını açın. İsterseniz JSON dosyasını indirin.
2. Belirtilen depoda ayrı bir dal açın.
3. Göreve özel deneme verisini hazırlayın.
4. Beklenen davranışı ve sınır durumunu ayrı sınayın.
5. Tek değişiklik isteği (PR) açın. Sonuçları ekleyin.

Örnek yanıt kullandıysanız gerçek bağlantıyı denenmiş saymayın.
Ürün dosyası alt işleri listeler. Ajan tek seferde bir alt işi alır.
Plane taslaklarında proje kimliği boştur. Site Plane hizmetine veri göndermez.

## Kaynaklar

Sunucu ve kimlik kodu [corecore deposunda](https://github.com/atonota/corecore) bulunur.
Panel kodu [corecore-web deposunda](https://github.com/atonota/corecore-web) bulunur.
Tek görev listesi [products.json](src/data/products.json) dosyasındadır.
[Çalışma kuralları](AGENTS.md) ayrı tutulur.

## Siteyi çalıştırma

1. Node.js 24 ile `npm ci` çalıştırın.
2. Siteyi görmek için `npm run dev` çalıştırın.
3. Yayın dosyaları için `npm run build` çalıştırın.
4. Sayfaları `npm run test:e2e:hizli` ile sınayın.

[Kod lisansı](LICENSE) ve [içerik lisansı](LICENSE-CONTENT) ayrı dosyalardadır.
