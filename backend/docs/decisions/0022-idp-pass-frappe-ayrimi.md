# Karar notu 0022: idp pass'in Frappe katmanı corecore'dan ayrılır

Not 30 Kasım 2026 Pazartesi günü yazıldı. Notu Team SAFe System Architect yazdı. Kaynak görev AJA-4525 kaydıdır. Bu bir T-2 notudur: ürün sınırını ve kod sahipliğini değiştirir.

Bu not bir karar önerisidir. Uygulama işi başlamadı. Orkestratör notu proje sahibine iletir. Proje sahibi onaylayana kadar kod taşınmaz.

## Bağlam

Proje sahibi iki ürünü şöyle tanımladı:

- corecore: Frappe tabanlı backend, tam başsız (headless) arayüz ve bir SaaS SDK.
- idp pass: Keycloak tabanlı bir SaaS uygulaması. Alan adı `idpass.dev` adresidir.

`login.idpass.dev` insanların gördüğü giriş ekranıdır. `api.idpass.dev` programların istek gönderdiği geçittir.

Proje sahibinin ölçütü: "önemli olan mimari yapının sürdürülebilir olması."

## Bulgular

1. idp pass yalnız Keycloak değildir. Üyeliği, işlem kararını ve kimlik kontrolü sonucunu bir Frappe katmanı tutar (G-161, G-164, `atonota-login.md`).
2. Bu katmanın Frappe bağı `platform_core` uygulamasındadır. Dosyalar `identity/atonota/decision_api.py` ve `identity/atonota/verification_api.py` dosyalarıdır. Uçlar `api/atonota_login.py` dosyasındadır. Kancalar `hooks.py` içindedir.
3. İş mantığı zaten ayrıdır. `atonota_login` kitaplığı Frappe kullanmadan yazıldı. Bu yüzden ayırma ucuzdur. Taşınacak olan yalnız Frappe bağıdır.
4. Başka şirketler idp pass'i kendi uygulamaları için satın alabilir (G-157). Bugün tek realm vardır: `platform`. Dış müşterinin kaydı ve ayrımı yazılı değildir (G-77).
5. Dağıtım modeli SaaS olarak söylendi. KM-17 açık kalır. Lisans konusu bu notta açılmadı.

Sonuç: Bağımsız satılan ürünün karar katmanı başka ürünün kodunda durursa ürün bağımsız olmaz. Üç somut risk vardır:

- corecore sürümü idp pass'i etkiler. idp pass müşterisi corecore hatasından etkilenir.
- Ortak veritabanında müşteri verisi ile corecore kiracı verisi karışır.
- Müşterinin kayıtlarını silmek, yedeklemek ve ayırmak (G-13, KVKK) zorlaşır.

## Karar önerisi

### 1. Ayrı Frappe uygulaması

idp pass kendi uygulamasını alır. Uygulama adı `idp_pass` olur. Uygulama `backend/apps/idp_pass` klasöründe durur. Aynı depoda kalır. Ayrı depo gerekmez.

Kural: `idp_pass` uygulaması `platform_core` kodunu içe aktarmaz. `platform_core` da `idp_pass` kodunu içe aktarmaz. Ortak kod yalnız `backend/libs` altındaki kitaplıklardan gelir. Örnekler `oidc_verify` ve `atonota_login` kitaplıklarıdır. Kitaplık adı sonra değişebilir. Kod, klasör ve değişken adları kendiliğinden yeniden adlandırılmaz.

### 2. Ayrı Frappe sitesi

idp pass kendi Frappe sitesinde çalışır. Site kendi veritabanını ve kendi Redis anahtar alanını kullanır. Site corecore sitelerinden ayrı yedeklenir ve ayrı silinir.

Ayrı bench şimdi gerekmez. Ayrı bench kuralı (karar 0020) kiracılar içindir. idp pass bir kiracı değil, ayrı üründür. Ayrı bench sonra, ayrı dağıtım gerektiğinde açılır.

Bu site `api.idpass.dev` geçidinin arkasında durur. Programlar üyelik, işlem kararı ve kimlik kontrolü sonucu için bu geçide gelir.

### 3. Keycloak bölümü

Keycloak'ın OIDC uçları `login.idpass.dev` adresinde kalır. Token, imza anahtarı (JWKS) ve oturum kapatma uçları buradadır.

Bu yüzden iki adres iki iş yapar:

| Adres | Kim kullanır | Ne sunar |
| --- | --- | --- |
| `login.idpass.dev` | İnsan ve OIDC istemcisi | Giriş ekranı, OIDC uçları |
| `api.idpass.dev` | Program | Üyelik, işlem kararı, kimlik kontrolü sonucu |

### 4. corecore dış müşteri gibi davranır

`platform_core` yalnız corecore'un kendi yetki kurallarını tutar. Örnekler panel rolleri, kiracı üyeliği ve erişim kuralıdır (G-168, G-169, G-170).

corecore, idp pass'i yalnız iki yoldan kullanır:

- OIDC ile giriş yapar.
- `api.idpass.dev` uçlarını çağırır.

corecore idp pass'in veritabanına ve Frappe koduna bakmaz.

### 5. Dış müşteri ayırma modeli

Öneri: tek ürün realm'i ve müşteri başına bir Keycloak Organization.

| Konu | Karar |
| --- | --- |
| Realm | idp pass'in tek ürün realm'i olur. Adı `idpass` olur. |
| Müşteri | Her müşteri şirketi bir Keycloak Organization olur. |
| Uygulama | Her müşteri uygulaması ayrı bir client olur. Client müşteriye bağlanır. |
| Doğruluk kaynağı | Müşteri, uygulama ve üyelik kaydı `idp_pass` sitesindedir. Token'daki `organization` claim'i yetki kaynağı değildir. Sunucu üyeliği kendi kaydına karşı denetler. Bu kural G-77 ile aynıdır. |
| Müşteri verisi | Her `idp_pass` kaydı müşteri alanı taşır. Her sorgu müşteri alanıyla süzülür. |

Gerekçe: Ürünün sözü "kullanıcı tek hesapla birçok uygulamaya girer." Müşteri başına realm bu sözü bozar. Çünkü kullanıcı realm'e aittir. Müşteri başına realm ayrıca Keycloak işletme yükünü müşteri sayısıyla büyütür.

Geri dönüş: Çok sıkı ayrım isteyen bir kurumsal müşteri için ayrı realm ya da ayrı Keycloak kurulumu açılabilir. Bu ayrı bir karar notu ister. İlk sürümde bu yol yazılmaz.

Sınır: Organization ayrımı, bir müşterinin yöneticisinin başka müşteriyi görmesini engellemelidir. Bu bir gereksinim olarak yazılır ve testle kanıtlanır. Test: A müşterisinin yöneticisi B müşterisinin client ve üye listesini okuyamaz.

## Önerinin değerlendirmesi

Orkestratörün önerisine katılıyorum. Beş maddesi de korunur. İki ekleme yapıldı:

1. İki uygulama arasında kod bağı yasaktır. Yalnız `backend/libs` ortak olabilir. Bu kural olmazsa ayrım zamanla yeniden karışır. Kuralı bir CI denetimi doğrular (içe aktarma denetimi).
2. Ayırma modeli tek realm ve Organization olarak seçildi. Müşteri başına realm seçilmedi. Gerekçe yukarıdadır.

Reddedilen seçenekler:

| Seçenek | Neden reddedildi? |
| --- | --- |
| Katman `platform_core` içinde kalır | Ürün bağımsız olmaz. Yukarıdaki üç risk sürer. |
| Ayrı depo | Şimdi gereksiz yük getirir. Ortak kitaplıkları sürümlemek gerekir. Aynı depo ve yasak içe aktarma yeterlidir. |
| Müşteri başına realm | Tek hesap sözünü bozar. İşletme yükü büyür. |
| Her müşteriye ayrı Frappe sitesi | Bu ölçekte gereksiz. Müşteri alanıyla süzme yeterlidir. Sonra gerekirse açılır. |

## Açık sorular (proje sahibine)

1. corecore'un bugünkü `platform` realm'i ne olur? İki yol var: corecore kullanıcıları `idpass` realm'ine taşınır ya da `platform` realm'i corecore'a özel kalır ve idp pass ile federasyon kurulur. İlk yol "corecore ilk müşteri" fikrine uyar. İkinci yol riski düşürür. Bu karar kullanıcı taşıma işi içerir. Karar gelene kadar `platform` realm'ine dokunulmaz.
2. G-166 "Tahsilat P2 ticari katmanının akışını kullanır" diyor. P2 corecore'un katmanıdır. idp pass bağımsız olacaksa kendi faturalamasına ihtiyaç duyar. Bu bir bağımlılıktır. Plan ve fiyat zaten açık karardır (K-61). Bu soru fiyat kararı gelince kapanır.

## Etkilenen gereksinimler

| Gereksinim | Etki |
| --- | --- |
| G-77 | Realm modeli. `idpass` realm'i ve müşteri başına Organization eklenir. `platform` realm'i corecore'a özel yazılır. |
| G-157 | Ürün ve lisans sınırı. Sınıra "ayrı Frappe uygulaması ve ayrı site" eklenir. |
| G-158 | Giriş adresi. Yeni adlar `login.idpass.dev` ve `api.idpass.dev` olur. Eski ad metinden çıkar. |
| G-159 | Platformla giriş listesi `idp_pass` sitesinin verisinden gelir. |
| G-160 | Dış hesap bağlama müşteri alanıyla süzülür. |
| G-161 | Üyelik ve işlem kararı `idp_pass` uygulamasına taşınır. Kabul ölçütü korunur. |
| G-162 | E-posta bağlantısı `idp_pass` sitesinde ve `login.idpass.dev` üzerinde çalışır. |
| G-163 | Çıkış, uygulamaların oturumlarını arka kanaldan kapatır. corecore Frappe oturumları bu yoldan kapanır. |
| G-164 | Dış doğrulama gelen kutusu ve imza denetimi `idp_pass` sitesine taşınır. |
| G-165 | Tanıtım sayfası `idpass.dev` adresine bağlanır. |
| G-166 | Ücretli kullanım. Tahsilat bağımlılığı açık soru 2'dedir. |
| G-167 | Değer bekleyen kurallar `idp_pass` uygulamasına taşınır. |
| G-79 | Kayıt, davet ve tek hesap akışı `idpass` realm'inde yürür. |
| G-120 | `(issuer, sub)` eşlemesi iki ürün için ayrı tutulur. |
| G-81 | identity-sync corecore'da kalır. idp pass olaylarını dışarıdan tüketir. |
| G-124 | Özel alan adı akışı müşteri uygulamaları için ayrıca düşünülür. |
| G-152 | Realm kodu `idpass` realm'ini de kapsar. |
| G-144 | Sertleştirme listesi iki Keycloak kullanımını da kapsar. |

Diğer kayıtlar: K-61, K-2, K-49 ve KM-17 yeni adlarla gözden geçirilir. Karar 0001, 0012 ve 0021 notları `platform_core` yolunu anar. Taşıma işinde güncellenir.

## Uygulama sırası (iş açılmadı)

Bağımlılık sırası şöyledir. Süre yazılmadı.

1. Proje sahibi bu notu ve açık soruları onaylar.
2. Gereksinim kayıtları güncellenir.
3. `idp_pass` uygulaması ve sitesi iskeleti açılır. Taşıma testle başlar.
4. Frappe bağı `platform_core` içinden `idp_pass` içine taşınır. Uçlar yeni geçide bağlanır.
5. İçe aktarma yasağı CI denetimine eklenir.
6. `idpass` realm'i ve Organization modeli kurulur.

## Bilinen sınırlar

- Not canlı sunucuya dokunmaz.
- Lisans konusu bu notta açılmadı.
- Kod, klasör ve değişken adları için yeni ad kararı yoktur. `atonota_login` kitaplığının adı değişmedi.
- Organization ayrımının gücü gerçek Keycloak ile denenmedi. Bu `not_run` durumudur.
