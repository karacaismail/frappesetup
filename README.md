# frappesetup

[Geliştirici görevlerini açın](https://karacaismail.github.io/frappesetup/).

Bu plan iki ürünü kapsar. Her aşamada uygulama adımları ve kabul ölçütleri bulunur.

- [corecore](https://karacaismail.github.io/frappesetup/corecore/) ile Frappe üzerinde SaaS uygulamaları geliştirin. Şirketler yazılımı internetten hizmet olarak kullanır.
- [idpass](https://karacaismail.github.io/frappesetup/idpass/) ile Keycloak üzerinde ortak giriş hizmeti kurun.

## Geliştirme sırası

1. PoC aşamasında fikri iki deneme hesabıyla sınayın.
2. MVP aşamasında ilk kullanılabilir sürümü hazırlayın.
3. Post-MVP aşamasında iki ürünü bağlayın.
4. Scale aşamasında artan kullanımı sınayın.
5. Enterprise aşamasında kurumların erişim kurallarını uygulayın.

corecore ilk sürümde Frappe hesabıyla çalışır. idpass kendi başına da kullanılabilir.

## Kaynaklar

Ürün kodu [corecore deposunda](https://github.com/atonota/corecore) bulunur.
Tek görev listesi [products.json](src/data/products.json) dosyasındadır.
[Çalışma kuralları](AGENTS.md) ayrı tutulur.

## Siteyi çalıştırma

1. Node.js 24 ile `npm ci` çalıştırın.
2. Siteyi görmek için `npm run dev` çalıştırın.
3. Yayın dosyaları için `npm run build` çalıştırın.
4. Sayfaları `npm run test:e2e:hizli` ile sınayın.

[Kod lisansı](LICENSE) ve [içerik lisansı](LICENSE-CONTENT) ayrı dosyalardadır.
