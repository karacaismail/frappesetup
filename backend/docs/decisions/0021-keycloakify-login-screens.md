# Karar notu 0021: giriş ekranları Keycloakify ile yazılır

Not 30 Kasım 2026 Pazartesi günü yazıldı. Notu Team SAFe System Architect yazdı. Kaynak görevler AJA-4393 ve AJA-4394 kayıtlarıdır. Bu bir T-2 notudur: yeni bir araç ve yeni bir derleme zinciri ekler.

## Karar

Proje sahibi 30 Kasım 2026 Pazartesi günü karar verdi. Karar proje kaydında D-17 adını taşır.

1. Takım giriş, kayıt, parola yenileme ve onay ekranlarını Keycloakify ile yazar.
2. Keycloakify, Keycloak ekranlarını React ile yazmayı sağlayan bir araçtır.
3. Ekranları yine Keycloak sunar. Parola, iki adımlı giriş, geçiş anahtarı ve sosyal giriş akışları Keycloak'ta kalır.
4. Bizim kodumuz parolayı alıp Keycloak'a programla sormaz. Parola ile token alma yolu kapalı kalır (G-144).
5. Ekranlar panelin tasarım değerlerini kullanır.
6. Kullanıcı ekrana bakınca Keycloak'ı tanımamalıdır.

Bu karar O-4 kararının yerine geçer. K-6 kararındaki erteleme kalkar.

## Sürüm ve uyum

Kanıtı System Architect 30 Kasım 2026 Pazartesi günü topladı. Kaynak npm kaydı, paketin kendisi ve Keycloakify'ın GitHub deposudur.

| Konu | Bulgu | Kaynak |
| --- | --- | --- |
| Son sürüm | `keycloakify` 11.16.4. Yayın tarihi 21 Ekim 2026'dır. Lisansı MIT'dir. | npm kaydı, `dist-tags.latest` |
| Paket özeti | `keycloakify-11.16.4.tgz` için SHA-256 `078b817eab0a2c58662f3c6eb9ca419a61884a1fa5e2e166c32726c1c34f7576` | İndirilen paket |
| Keycloak 26 için arşiv | Hesap v1 teması yoksa Keycloak 26 ve üstü `all-other-versions` arşivini kullanır. | `src/bin/shared/buildContext.ts`, `src/bin/keycloakify/buildJars/getKeycloakVersionRangeForJar.ts` |
| Ek Java eklentisi | `all-other-versions` arşivine iki ek eklentinin ikisi de girmez. | `src/bin/keycloakify/buildJars/extensionVersions.ts` |
| Giriş sayfaları | Pakette 38 giriş sayfası bileşeni vardır. Liste geçiş anahtarı, kurtarma kodu ve kuruluş seçimi sayfalarını da kapsar. | `src/login/pages/` |
| Keycloak 27 | Destek henüz yoktur. Konu açık bir kayıttır. | GitHub `keycloakify/keycloakify` kayıt 1059 |

Keycloak 26.8 adı paketin kaynağında tek tek geçmez. Paket 26.2 ve üstünü tek aralık sayar. Bu yüzden uyum kaynakta türetildi. Uyumu gerçek Keycloak 26.8.2 üzerinde Playwright testleri kanıtlar. Bu deneme henüz yapılmadı.

## Özel Java kodu (G-152)

- Giriş ve e-posta teması için Keycloakify özel Java kodu gerektirmez.
- Keycloakify yalnız tema dosyalarını bir `.jar` arşivine koyar. Arşivde FTL şablonu, `theme.properties`, betik ve stil vardır.
- Arşivi Maven paketler. Maven yalnız derleme aracıdır. Arşive Java sınıfı girmez.
- Hesap sayfasının "Multi-Page" seçeneği `keycloak-account-v1` Java eklentisini ister. Bu eklenti G-152'yi bozar. Bu seçenek kullanılmaz.
- Hesap silme bağlantısı eklentisi ayrı bir istisnadır (karar notu 0014). Bu karar o eklentiyi değiştirmez.

## Hesap sayfası (G-99)

Keycloakify hesap sayfası için "Single-Page" seçeneğini sunar. Bu seçenek `@keycloakify/keycloak-account-ui` paketini kullanır.

- Paketin son sürümü `260700.0.4` sürümüdür. Bu sürüm Keycloak 26.7.0'ın hesap uygulamasıdır.
- Keycloak 26.8 için paket yayımlanmadı.
- 26.7 paketi `react-router-dom` 6 sürümüne bağlıdır. Bu sürümde CVE-2026-53669 açığı vardır. Açık 7.18.0 sürümünde kapandı.
- Konu Keycloakify deposunda açık bir kayıttır. Kayıt 1075, 11 Kasım 2026 tarihlidir.

Bu yüzden hesap sayfası ayrı bir parçadır. Parçanın giriş koşulu şudur: Keycloak 26.8 için `@keycloakify/keycloak-account-ui` paketi yayımlanmalı ve açığı taşımamalıdır. Koşul sağlanana kadar bugünkü `keycloak.v3` hesap teması kalır. Bu tema giriş ekranlarıyla aynı tasarım değerlerini kullanmaya devam eder.

## Kapsam

| Alan | Kapsam | Not |
| --- | --- | --- |
| Giriş teması | Keycloakify ile. Keycloak'ın gösterdiği bütün giriş sayfaları kapsamdadır. | Sihirli bağlantı eklentisinin sayfaları da kapsamdadır. |
| E-posta teması | Bugünkü FTL şablonları kalır. Şablonlar Keycloakify arşivine taşınır. Renk ve yazı değerleri panel tasarım değerlerinden gelir. | E-posta React ile yazılmaz. E-posta programı betik çalıştırmaz. |
| Hesap sayfası | Keycloakify "Single-Page" ile. Giriş koşulu yukarıdadır. | Hesap silme bağlantısı korunur (0014). |
| Yönetim konsolu | Kapsam dışıdır. | Yönetim konsolu dışarıya kapalıdır (G-144). |

## Yeni araçlar

- Node ve Vite ile React derlemesi. Panel deposu da aynı yığını kullanır.
- Maven ve JDK 21. Yalnız tema arşivini paketlemek için gerekir.
- Derleme CI'da ve imaj derlemesinde koşar. Keycloak çalışırken derleme yapmaz.

## Güvenlik notları

- Keycloakify sayfa verisini `kcContext` adıyla sayfaya satır içi betik olarak yazar.
- Realm'in bugünkü güvenlik başlığında `script-src` kuralı yoktur. Bu yüzden satır içi betik çalışır.
- Biri ileride `script-src` eklerse giriş ekranları bozulur. Bu değişiklik önce test ortamında denenmelidir.
- Bugünkü `security.spec.ts` XSS denemeleri yeni temada da koşar.

## Reddedilen seçenekler

| Seçenek | Neden |
| --- | --- |
| Bugünkü FTL temasını sürdürmek | Proje sahibi ekranın Keycloak'a benzememesini istedi. FTL teması Keycloak'ın yapısını taşır. |
| Kendi giriş ekranımızın parolayı Keycloak'a programla sorması | Parola ile token alma yolu G-144 ile kapalıdır. Bu yol iki adımlı girişi ve geçiş anahtarını da atlar. |
| Hesap sayfasında "Multi-Page" seçeneği | Java eklentisi ister. G-152 bunu yasaklar. |

## Uygulama parçaları

Sırayı bağımlılık belirler. Parçalara süre yazılmaz. Takım her parçada önce testi yazar, sonra kodu yazar.

| Parça | İş | Bağımlılık |
| --- | --- | --- |
| P1. Ortak tasarım değerleri | Panelin tasarım değerleri tek bir dosyadan çıkar. Panel ve giriş teması aynı dosyayı okur. Bugün değerler panel deposundaki `src/design/tokens.ts` dosyasındadır. Bu parça teknik borç tablosundaki token satırını da kapatır. | Yok. Bu parça işin girdisidir. |
| P2. Keycloakify iskeleti | Keycloakify 11.16.4 tam sürümle sabitlenir. Tema adı `atonota` kalır. Yalnız `all-other-versions` arşivi üretilir. Derleme CI'da ve Keycloak imajında koşar. Test arşivde Java sınıfı olmadığını ölçer. | Yok. P1 ile aynı anda yürüyebilir. |
| P3. Testleri yeni temaya bağlama | Bugünkü Playwright testleri yeni temaya karşı koşar. Yeni bir test ekranda Keycloak izini arar. Örneğin PatternFly sınıfı, Keycloak stil dosyası ve "Keycloak" yazısı bulunmamalıdır. | P2 |
| P4. Temel giriş sayfaları | Giriş, kayıt, parola sıfırlama, yeni parola, e-posta doğrulama, süresi dolan sayfa, çıkış, hata ve bilgi sayfaları yazılır. Türkçe ve İngilizce iletiler taşınır. | P1, P3 |
| P5. İkinci adım sayfaları | Doğrulama kodu, kurtarma kodu, giriş yolu seçimi, geçiş anahtarı, hesap bağlama, kullanım koşulu, profil güncelleme ve kuruluş seçimi sayfaları yazılır. | P4 |
| P6. Sihirli bağlantı sayfaları | `cloudflightio/keycloak-magic-link` eklentisinin sayfaları yazılır. Test eklentili Keycloak imajında koşar. | P4 |
| P7. E-posta teması | Bugünkü FTL şablonları Keycloakify arşivine taşınır. Renk ve yazı değerleri P1'den gelir. | P1, P2 |
| P8. Geçiş | Realm yeni arşivi kullanır. Eski FTL giriş ve e-posta klasörleri silinir. Keycloak imajı ve bağımlılık listesi güncellenir. | P4, P5, P6, P7 |
| P9. Hesap sayfası | Hesap sayfası Keycloakify "Single-Page" ile yazılır. Hesap silme bağlantısı korunur (0014). | P1, P2 ve dış koşul: Keycloak 26.8 için açıksız hesap paketi |
| P10. Sürüm regresyonu | Keycloak ya da Keycloakify sürümü değişince bütün tema testleri koşar. Kontrol listesi G-144 yükseltme listesine eklenir. | P3 |

Her parçada şu kabul ölçütleri korunur:

- Bugünkü temanın erişilebilirlik düzeltmeleri kaybolmaz. Liste tema klasöründeki README dosyasının “Temel temadan kopyalanan şablonlar” bölümündedir.
- Parola formlarındaki gizli kullanıcı adı alanı korunur (AJA-648).
- Türkçe birinci dildir. Ekranlar 320 pikselden başlar. Metin en az 1rem olur. Panelin 14 piksel kuralı giriş ekranlarını küçültmez.
- Ekranlar tek odak göstergesi kullanır. Çevreleyen odak halkası yoktur.
- Yazı tipi Outfit'tir ve dış istek yapılmaz.
- Playwright testleri Chromium ve WebKit'te koşar. Gerçek Safari ve gerçek telefon ayrı raporlanır.
