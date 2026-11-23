# Hazırlık sunucusu

## Kapsam ve görev sahibi

Bu not 14. işi ve G-110 gereksinimini kapsar. 14. iş, denetim raporunun 5. bölümünde yer alır.
Görev sahibi Hüseyin Cengiz'dir.

## Bağımlılıklar

- Hüseyin Cengiz, Hetzner sunucusuna ve özel ağa erişebilmelidir.
- Gerçek veri kullanılacaksa denetim raporundaki 13. iş önce bitmelidir.
- Press denemesi bu sunucuyu kullanır. [Press devir notu](press-provisioning.md).

## Adımlar

1. Hetzner'de canlı sunucuyla aynı tipte bir hazırlık sunucusu ayırın.
2. Sunucuya Docker Engine kurun.
3. Her ortam için ayrı Compose projesi tanımlayın. Compose, servisleri birlikte çalıştırır.
4. Ortam ayarlarını Press kayıtlarında ve ortam değişkenlerinde tutun.
5. Yerel servisleri Mac'te Colima ile doğrulayın.
6. Hazırlık ortamında yalnız deneme verisiyle başlayın.
7. Hazırlık ortamına özel ağdan erişimi doğrulayın.
8. Ortam geçişlerinde Jenkins'in onay düğmelerini kullanın.

Yerel kurulum Frappe 16, MariaDB, Redis, Keycloak ve Agent çalıştırır. Press ayrı bir Frappe 16 çalışma grubu kullanır.
Alpha son kodu çalıştırır. Beta ürün ekibinin deneme ortamıdır. Alpha ile beta aynı sunucuyu paylaşır.
RC son kabul ortamıdır. RC ile prod ayrı sunucularda çalışır. Prod, müşterilerin kullandığı canlı ortamdır.
Geçiş sırası alpha, beta, rc ve prod olur.

## Doğrulama

- Hazırlık sunucusunda `docker compose ls` ile proje adlarını karşılaştırın.
- Hazırlık projesinde `docker compose ps` ile servis durumlarını denetleyin.
- Mac'te `colima status -p factory` ile yerel çalışma ortamını kontrol edin.
- Her ortamın ayar ve servis kontrolünü ayrı kayda alın. Canlı ortamın kanıtını yetkili işletim kaydından alın.

## Kabul ölçütü

Hazırlık sunucusu deneme verisiyle çalışır. Hüseyin Cengiz servis ve erişim sonuçlarını kaydeder.
G-110, ortam ayrımı ve ayrı çalışma kanıtları tamamlanınca kapanır.

- [Proje kaydı](../../PROJECT-RECORD.md)
- [G-110](https://karacaismail.github.io/frappesetup/gereksinimler/#req-G-110)
