# frappesetup

[Geliştirici görevlerini açın](https://karacaismail.github.io/frappesetup/).

Bu plan yalnız iki ürünü kapsar. Her ürünün kendi görevleri vardır. Her görev bir ihtiyacı, uygulama adımlarını ve iki kabul ölçütünü açıklar.

- [corecore](https://karacaismail.github.io/frappesetup/corecore/) ile Frappe üzerinde SaaS uygulamaları geliştirin. Şirketler yazılımı internetten hizmet olarak kullanır.
- [idpass](https://karacaismail.github.io/frappesetup/idpass/) ile Keycloak üzerinde ortak giriş hizmeti kurun.

## Hangi ürün?

Bir kullanıcı giriş yapabiliyor ama şirketin kayıtlarını göremiyorsa üyeliği ve izinleri corecore denetler.
Kullanıcı kimliğini doğrulayamıyorsa giriş ve hesap kurtarma idpass kapsamındadır.
Yalnız testte örnek bir idpass yanıtı kullanın. Uygulama oturumu şirkete bağlıdır.

## Ürün sınırları

corecore, Frappe 16 tabanlı bir SDK (Software Development Kit, yazılım geliştirme kiti) sunar.
OOP, nesne yönelimli programlama anlamına gelir. Modülleri aynı uygulamada çalıştırın.
Her modülün açık arayüzünü kullanın. Bağlantıları kurucudan alın.
Sektörel uygulamalar ayrı yüklenir. Çekirdekte yalnız takıp çıkarma altyapısı vardır.
Türkçe ve Türkiye bölge ayarları korunur.

Yapay zekâyı her alanın tanımına ekleyin. Okuma, modele gönderme ve değiştirme ayrı izinlerdir.
GenUI (Generative User Interface, üretken kullanıcı arayüzü) yalnız kayıtlı bileşenleri çizer.
Model çalışmasa da form kullanılabilir. Kullanıcı onayından önce öneriyi kaydetmeyin.

idpass, Keycloak ile giriş, kayıt ve hesap kurtarmayı yönetir.
Headless UI (görsel tasarımdan bağımsız arayüz) uygulamanın kendi ekranını kullanmasını sağlar.
Frappe bağlantısı giriş ve kayıt ekranlarına dil tercihini taşır.
Kimliği yalnız Keycloak doğrular. Bağımsız istemci Frappe olmadan da çalışır.
corecore ilk girişten itibaren idpass kullanır. Şirket erişimini corecore denetler.

GILT dört alanı kapsar. Küreselleştirme, dil ile ülke kurallarını ayırır.
Uluslararasılaştırma, kodun farklı yazı sistemleriyle çalışmasını sağlar.
Yerelleştirme, ülkenin sayı ve tarih biçimlerini uygular.
Çeviri, metni anlamına ve kullanıldığı yere göre sunar.

| Aşama | corecore | idpass |
| --- | --- | --- |
| PoC (Proof of Concept, kavram kanıtı) | [Şirket verilerini ayırma](https://karacaismail.github.io/frappesetup/corecore/#poc) | [Giriş ve çıkış](https://karacaismail.github.io/frappesetup/idpass/#poc) |
| MVP (Minimum Viable Product, ilk kullanılabilir sürüm) | [Kurulum, üyelik, izinler ve yedekler](https://karacaismail.github.io/frappesetup/corecore/#mvp) | [Kayıt, doğrulama ve hesap kurtarma](https://karacaismail.github.io/frappesetup/idpass/#mvp) |
| Post-MVP (ilk sürüm sonrası) | [Planlar ve ödeme](https://karacaismail.github.io/frappesetup/corecore/#post-mvp) | [Ortak oturum ve cihaz yönetimi](https://karacaismail.github.io/frappesetup/idpass/#post-mvp) |
| Scale (ölçekleme) | [Şirket başına kapasite ve süreklilik](https://karacaismail.github.io/frappesetup/corecore/#scale) | [Yoğunluk ve kesintiler](https://karacaismail.github.io/frappesetup/idpass/#scale) |
| Enterprise (kurumsal kullanım) | [Destek erişimi ve veri yaşam döngüsü](https://karacaismail.github.io/frappesetup/corecore/#enterprise) | [Kurumsal kimlik ve denetim](https://karacaismail.github.io/frappesetup/idpass/#enterprise) |

## Görev dosyaları

JSON yapılandırılmış bir veri biçimidir. Dosyaları ürün sayfasından indirin.

- [corecore görevleri](https://karacaismail.github.io/frappesetup/forms/corecore-gorevler.json)
- [idpass görevleri](https://karacaismail.github.io/frappesetup/forms/idpass-gorevler.json)

Plane ürün formlarını [corecore](https://karacaismail.github.io/frappesetup/plane/corecore.json) ve [idpass](https://karacaismail.github.io/frappesetup/plane/idpass.json) için ayrı indirin.
Her alt görevin sayfasında Plane formu da bulunur.
Plane formu `plane_icebox_task_form` sürüm `0.1.0` kullanır.
Gerçek proje kimliğini içe aktarırken seçin. Örnek proje kullanılmaz.
Doğrudan geliştirme için `forms` altındaki dosyayı kullanın. Plane kurulumu gerekmez.

Toplu dosya, ayrı görev formlarından oluşan bir listedir. Ajan için tek bir form seçin.
Ürün formu beş aşamayı ve alt işlerin kimliklerini içerir.
Başlangıç dosyası mevcut kodu bulmanıza yardım eder. Önerilen test dosyası her iş için ayrıdır.

## Hangi işler birlikte ilerler?

[Çalışma sırasını indirin](https://karacaismail.github.io/frappesetup/plan.json).
Her tur aynı depoda farklı dosyalara yazan işleri gösterir.
Sıra öneridir. Bir dosya boşalınca o dosyadaki sıradaki işe başlayın.
Başka dosyadaki işi beklemeyin. Açık PR dosyalarını da denetleyin.
Liste canlı kilit tutmaz. Yeni bir dosya gerekiyorsa eşleşmeyi yeniden denetleyin.

Yayını oluşturduktan sonra `node scripts/sira.mjs` çalıştırın.
Örneğin `node scripts/sira.mjs --active=CC-04 --done=CC-01 --file=CC-04:dev/bootstrap.py` komutunu deneyin.
Komut açık işlerin kullandığı dosyaları dışarıda tutar.
`--file` ile açık işteki ek dosyaları tek tek verin.
İki iş aynı dosyaya yazıyorsa komut çakışmayı bildirir.

## Sürüm için giriş koşulları

[Her aşamanın giriş denemesini inceleyin](https://karacaismail.github.io/frappesetup/corecore/#kimlik).
İlk denemede PoC yeterlidir. İlk müşteri için idpass MVP gerekir.
Geliştirme sırasında yerel örnek kullanın. Yayın öncesinde gerçek bağlantıyı sınayın.

## Tek görevi geliştirme

Her aşamadan iş seçebilirsiniz. Aşamalar ürünün kapsamını gösterir. Görevler birbirini beklemez.

1. Görev sayfasını açın. İsterseniz JSON dosyasını indirin.
2. Görevin delivery.repository alanında belirtilen ürün deposunda ayrı bir dal açın.
3. Göreve özel deneme verisini hazırlayın.
4. Ürün kodunu yazın. Beklenen davranışı ve sınır durumunu ayrı sınayın.
5. Tek PR (Pull Request, değişiklik isteği) açın. Sonuçları ekleyin.

Örnek yanıt kullandıysanız gerçek bağlantıyı denenmiş saymayın.
Ürün dosyası alt işleri listeler. Ajan tek seferde bir alt işi alır.
Görev dosyası doğrudan ürün deposunda çalışacak geliştirme girdisidir. Ürün özeti yalnız dizindir. Site iş başlatmaz ve görev durumunu değiştirmez.

## Kaynaklar

Sunucu kodu [corecore](https://github.com/atonota/corecore), kimlik paketi [idpass](https://github.com/atonota/idpass) deposuna aittir.
Tek görev listesi [products.json](src/data/products.json) dosyasındadır.
[Çalışma kuralları](AGENTS.md) ayrı tutulur.

## Siteyi çalıştırma

1. Node.js 24 ile `npm ci` çalıştırın.
2. Siteyi görmek için `npm run dev` çalıştırın.
3. Yayın dosyaları için `npm run build` çalıştırın.
4. Sayfaları `npm run test:e2e:hizli` ile sınayın.

[Kod lisansı](LICENSE) ve [içerik lisansı](LICENSE-CONTENT) ayrı dosyalardadır.
