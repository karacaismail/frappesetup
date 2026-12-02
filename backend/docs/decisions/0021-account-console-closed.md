# Karar notu 0021: hesap konsolu dış adreste kapalı

Not 2 Aralık 2026 Çarşamba günü yazıldı. Kararı Team A mimarı verdi. İş kaydı AJA-5428 kaydıdır. Bulgu B2 kaydından gelir (AJA-5415).

## Sorun

Kimlik sunucusunun hazır bir hesap konsolu vardır. Konsolun adresi `/realms/<alan>/account` şeklindedir. Konsolun dosyaları `/resources/<sürüm>/account/` altındadır.

Konsol, IAM ürününün kendi uygulamasıdır. Tema yalnız renkleri, logoyu ve başlığı değiştirir. Sayfanın yapısını, dosya yollarını ve betik paketini değiştiremez. Bu sınırı karar notu 0014 de yazar. Bu yüzden konsol ürünün adını ele verir. Bu durum beyaz etiket kuralına aykırıdır.

## Seçenekler

| Seçenek | Sonuç |
| --- | --- |
| Konsol dış adreste kapanır. Dış adres 404 alır. | Seçildi. |
| Konsol ürün temasıyla açılır. Hazır temanın izi kalmaz. | Şimdilik reddedildi. Hazır konsolun izini tema silemez. Bu yol yeni bir hesap uygulaması yazmak demektir. |

## Seçim

Konsol dış adreste kapanır. Edge şu istekleri 404 ile yanıtlar:

- `/realms/<alan>/account` sayfası ve altındaki bütün yollar. Konsolun REST uçları da bu yolların içindedir.
- `/resources/<sürüm>/account/` altındaki bütün dosyalar.
- Bu yolları atlatmaya çalışan istekler. Örneğin kodlanmış harf (`%61ccount`) ve kodlanmış eğik çizgi kapanır. `..` ve `.` parçaları, çift ve ters eğik çizgi de kapanır. `;` ile başlayan yol parametresi de kapanır.

Kapanış her istemci için geçerlidir. Tailscale istemcisi için de istisna yoktur. Konsolu kullanan bir iş akışı yoktur.

Yönetim konsolu zaten kapalıydı. Bu karar o kuralı değiştirmez.

Ayar `backend/deploy/compose/site.caddy.template` dosyasındaki `__ID_HOST__` bölümündedir.

## Gerekçe

1. Kapanış izi tümüyle siler. Tema bunu yapamaz.
2. Hiçbir müşteri akışı konsolu kullanmaz. Bunu aşağıdaki iki bölüm gösterir.
3. Yeni hesap uygulaması büyük bir iştir. MVP için gerekli değildir.
4. Edge ayarı küçük bir değişikliktir. Geri dönüşü de kolaydır.

## Hesap silme akışı bozulmaz

Silme akışı konsola uğramaz. Akış şu adımlarla yürür:

1. Müşteri panelde “Hesabı sil” düğmesine basar. Düğme panel deposundaki `src/modules/account/Page.tsx` dosyasındadır.
2. Panel müşteriyi kiracı yönetim konağındaki `/account-deletion` sayfasına gönderir.
3. Sayfa müşteriyi kimlik sunucusunda yeniden doğrular. Bu adım `/realms/<alan>/protocol/openid-connect/auth` yolunu `prompt=login` ve `max_age=0` ile kullanır.
4. Doğrulama dönüşü `/realms/<alan>/login-actions/` yollarından geçer.
5. Müşteri onay verir. Sayfa `press_tr.api.account.request_deletion` ucunu çağırır.
6. identity-sync silme işini yürütür. Bu iş kimlik sunucusunun yönetim API'sini iç ağdan çağırır.

Edge testi 3. ve 4. adımın yollarını dış adresten dener. Bu yollar açık kalır. Kiracı yönetim konağındaki müşteri yolları bu kararla değişmez.

Konsoldaki silme bağlantısı artık görünmez. Bağlantıyı karar notu 0014'teki eklenti ekliyordu. Eklenti zararsızdır ve yerinde kalabilir. Eklentiyi kaldırma işi ayrı bir temizlik işidir.

## Hesap kurtarma akışı bozulmaz

Kurtarma akışı da konsola uğramaz (G-163). Akış şu yolları kullanır:

1. Kişi kurtarma isteğini kiracı yönetim konağında verir. Uç `press_tr.api.account.request_recovery` ucudur.
2. İlk güçlü anahtar sihirli bağlantıyla eklenir. Bu bağlantı giriş akışının parçasıdır.
3. Parola sıfırlama `atonota-reset-credentials` giriş akışıyla yürür. Akış `/realms/<alan>/login-actions/reset-credentials` yolunu kullanır.
4. E-postadaki işlem bağlantısı `/realms/<alan>/login-actions/action-token` yolunu kullanır.
5. Kaybolan anahtarın yerine yenisi inceleme kaydıyla gelir. Kayıt `PTR Recovery Review` kaydıdır.

Edge testi 3. ve 4. adımın yollarını dış adresten dener. Bu yollar açık kalır.

## Konsolla birlikte kapanan işler

Konsol üç işi daha görüyordu. Bu işlerin bugünkü karşılığı şöyledir:

| Konsoldaki iş | Bugünkü yol |
| --- | --- |
| Parolayı değiştirmek | Giriş ekranındaki parola sıfırlama akışı. |
| İkinci doğrulamayı eklemek | Sihirli bağlantı ve gerekli işlem e-postası. Davet e-postası `UPDATE_PASSWORD` ve `CONFIGURE_TOTP` işlemlerini ister. |
| Açık oturumları görmek | Yok. Panelden çıkış, o oturumu kapatır. |

Panelde bir “Güvenlik” bölümü bu işleri kolaylaştırır. Bölüm, uygulamanın başlattığı işlemleri (`kc_action`) kullanır. Bu işlemler giriş temasıyla açılır, konsola uğramaz. Bu bölüm yeni bir iştir. Öneri aşağıdadır.

## Bilinen yan etki: davet e-postasının son ekranı

Davet e-postası istemci adı ve dönüş adresi olmadan gönderilir. Kaynak `identity_sync/keycloak_admin.py` dosyasındaki `invite_user` işlevidir. Bu durumda kimlik sunucusu son ekranda konsola dönüş bağlantısı gösterir.

Kişi parolasını yine belirler. Davet işlemi tamamlanır. Ama son ekrandaki bağlantı 404 alır.

Düzeltme küçük bir iştir. Davet e-postası panelin istemci adını ve dönüş adresini taşımalıdır. Öneri aşağıdadır.

Bu yan etki 2 Aralık 2026 Çarşamba günü giderildi. İş kaydı AJA-5447 kaydıdır.

- identity-sync davet e-postasına kiracının giriş istemcisinin adını ekler. Ad `site-<kiracı>` biçimindedir.
- identity-sync e-postaya panelin adresini de ekler. Adres `<kiracı adresi>/panel` biçimindedir.
- Kiracı, çağıran servis istemcisinden bulunur. İstek gövdesindeki değer kullanılmaz.
- Kimlik sunucusu bu adresi yalnız kayıtlıysa kabul eder. Bu yüzden kiracının giriş istemcisi `/panel` adresini tam adres olarak kaydeder. Adreste joker karakter yoktur.
- Onay önizlemesi değişmez. Önizleme istemcisinin onayı kiracının çalıştırmasıyla yine eşleşir.

## Genel REST yolları: `/api/resource/` ve `/api/method/`

Bu yollar kiracı sitelerindedir. Karar şudur: yollar açık kalır.

Gerekçe şudur. Panel bütün verisini bu iki yoldan alır. Panelin kayıt istemcisi yalnız üç köke izin verir: `/api/resource/`, `/api/method/` ve `/api/v2/`. Kaynak panel deposundaki `src/api/client.ts` dosyasıdır.

Panelin kullandığı yollara örnekler şunlardır:

- Kayıt görünümü `/api/resource/<tür>/<ad>` yolunu kullanır. Örnekler `User`, `Role Profile`, `Leave` ve `Customer` türleridir.
- Kabuk `platform_core.api.shell.get_bootstrap` ve `platform_core.api.meta.get_doctype` uçlarını kullanır.
- Giriş `platform_core.api.auth.start_login`, `platform_core.api.auth.logout` ve `platform_core.api.auth.list_login_providers` uçlarını kullanır.
- İK ekranı `hrms_tr.api.get_home_summary` ve izin uçlarını kullanır.
- Panel çatının kendi uçlarından da üçünü çağırır. Bunlar oturumdaki kullanıcıyı okuyan uç, bağlantı alanı araması ve veri aktarımıdır.

Bu yolları edge'de başka bir adla yeniden yazmak izi silmez. Yanıtın biçimi aynı kalır. Bu yüzden yeniden yazma önerilmez.

İzi azaltan iki iş zaten açıktır:

- Giriş yapmamış kişinin çatıya özgü yanıt almaması B2-2 işidir (AJA-5427).
- Panel paketindeki çatı adları W1 işidir (AJA-5420). Panelin çatı uçlarını `platform_core` sarmalayıcısı üzerinden çağırması bu işin parçası olabilir.

## Geri dönüş

1. `site.caddy.template` dosyasından `@account_console` ve `@id_refused_path` satırlarını silin.
2. Edge ayarını yeniden yükleyin.

Veri değişmez.

## PO'ya önerilen yeni işler

1. **Davet e-postası panele dönsün.** identity-sync davet e-postasına panelin istemci adını ve dönüş adresini ekler. Test, e-posta isteğindeki iki alanı denetler.
2. **Paneldeki “Güvenlik” bölümü.** Panel parola değiştirme ve ikinci doğrulama ekleme düğmelerini gösterir. Düğmeler `kc_action` ile giriş temasına gider. Bu iş MVP sonrası olabilir. Kararı PO verir.
3. **Konsol eklentisinin temizliği.** Karar notu 0014'teki eklenti ve konsol teması artık dışarıdan görünmez. Eklentiyi ve temayı kaldırma işi ayrı yapılabilir.
4. **Kendi hesap uygulamamız.** idp pass bağımsız bir üründür. Ürün kendi müşterisine hesap ekranı sunacaksa bu ekran yeni bir uygulama olur. Bu iş proje sahibinin kararını bekler.

## Doğrulama

- Test dosyası `backend/deploy/tests/test_identity_account_console.py` dosyasıdır.
- Test, edge kalıbını `edge.yaml` dosyasındaki sabit imajla Docker'da çalıştırır.
- İstekler dış bir adresten (`203.0.113.0/24`) gelir.
- Komut: `python3 -I -m unittest discover -s backend/deploy/tests -p test_identity_account_console.py`
- Docker yoksa davranış testi atlanır. GitHub koşucusunda Docker vardır.
- Canlı sunucu denenmedi. Durum `not_run` olarak kalır.
