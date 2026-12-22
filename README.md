# frappesetup

[Ürün planı](https://karacaismail.github.io/frappesetup/) yalnız iki görev içerir.

- [corecore](https://karacaismail.github.io/frappesetup/corecore/) Frappe üzerinde her şirkete ayrı çalışma alanı sağlar. Üyelikleri, yetkileri, abonelikleri ve şirket verilerini yönetir.
- [idpass](https://karacaismail.github.io/frappesetup/idpass/) Keycloak ile giriş, hesap kurtarma ve ortak oturumu yönetir.

## Aşamalar

| Aşama | Amaç |
| --- | --- |
| PoC (Proof of Concept) | Temel fikrin çalıştığını gösterin. |
| MVP (Minimum Viable Product) | İlk kullanılabilir sürümü hazırlayın. |
| Post-MVP | İlk sürümden sonra aboneliği ve ortak girişi ekleyin. |
| Scale | Artan yükü ve kesintileri sınayın. |
| Enterprise | Kurumların erişim ve denetim ihtiyaçlarını karşılayın. |

Her aşamada amaç, uygulama adımları ve iki deneme bulunur.
Aşamalar ürünün kapsamını anlatır. Plan tamamlanma durumunu göstermez.

İlk sürümde corecore Frappe hesabıyla çalışır. idpass ayrı çalışabilir.
Ortak giriş açıldığında idpass kimliği doğrular. Şirket içindeki yetkiyi corecore belirler.

## Kaynaklar

[Görev verisi](src/data/products.json) hem sayfaları hem de indirilen iki ürün dosyasını oluşturur.
[Çalışma kuralları](AGENTS.md) ayrı tutulur.
Sunucu ve kimlik kodu [corecore deposundadır](https://github.com/atonota/corecore).

## Siteyi çalıştırma

1. Node.js 24 ile `npm ci` çalıştırın.
2. Ön izleme için `npm run dev` çalıştırın.
3. Yayın için `npm run build` ve `npm run test:brand-build` çalıştırın.
4. Sayfaları `npm run test:e2e:hizli` ile sınayın.

[Kod lisansı](LICENSE) ve [içerik lisansı](LICENSE-CONTENT) ayrı dosyalardadır.
