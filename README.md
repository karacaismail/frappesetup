# frappesetup

[Geliştirici görevlerini açın](https://karacaismail.github.io/frappesetup/).

Bu plan iki ürünü kapsar. Her aşamada uygulama adımları ve kabul ölçütleri bulunur.

- [corecore](https://karacaismail.github.io/frappesetup/corecore/) ile Frappe üzerinde SaaS uygulamaları geliştirin. Şirketler yazılımı internetten hizmet olarak kullanır.
- [idpass](https://karacaismail.github.io/frappesetup/idpass/) ile Keycloak üzerinde ortak giriş hizmeti kurun.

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

## Aşamaların anlamı

1. PoC aşamasında fikri iki deneme hesabıyla sınayın.
2. MVP aşamasında ilk kullanılabilir sürümü hazırlayın.
3. Post-MVP aşamasında iki ürünü bağlayın.
4. Scale aşamasında artan kullanımı sınayın.
5. Enterprise aşamasında kurumların erişim kurallarını uygulayın.

corecore ilk sürümde Frappe hesabıyla çalışır. idpass kendi başına da kullanılabilir.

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
