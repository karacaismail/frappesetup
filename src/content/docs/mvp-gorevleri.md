---
title: "MVP görevleri"
nav: "MVP görevleri"
order: 18
---

Bu sayfa MVP'nin küçük görevlerini listeler. MVP, ürünün ilk kullanılabilir sürümüdür. Proje sahibi 16 Aralık 2026 Çarşamba günü MVP'yi yeniden tanımladı. Tanım [yol haritasındadır](/frappesetup/yol-haritasi/#yeni-mvp-tanımı).

Görev panosunda MVP düzeyinde 76 kalem vardır. Bu sayfa o 76 kalemi küçük görevlere böler. Sayfa iki yeni yetenek de ekler. Yeni yetenekler örnek uygulama ve kiracıyı kapatma yetenekleridir.

## Sayfa nasıl okunur

- **Yetenek** büyük bir hedeftir. Her yeteneğin kısa bir kodu vardır.
- **Hikâye** bir kişinin isteğini ve nedenini söyler.
- **Görev** tek bir kod ya da ayar değişikliğiyle biten iştir.
- Her görevin bir numarası, bir işi, bir kabul ölçütü ve bir eski kalem numarası vardır.
- Örneğin PA8.2 numarası, PA yeteneğinin 8. hikâyesinin 2. görevidir.
- Eski kalem numarası [gereksinim listesindeki](/frappesetup/gereksinimler/) kalemi gösterir. Yeni yeteneklerin görevinde “yeni” yazar.
- Her yeteneğin sonunda ayrılan parçalar listesi vardır. Bu parçalar MVP'ye girmez.
- Silinen görevin numarası yeniden kullanılmaz. Bu yüzden numaralarda boşluk vardır.

## Görev sayıları

Sayfada 16 yetenek, 119 hikâye ve 576 görev vardır.

| Kod | Yetenek | Hikâye | Görev |
| --- | --- | --- | --- |
| KK | Kiracı kurulumu ve ayrımı | 7 | 29 |
| GI | Giriş, davet ve oturum | 6 | 29 |
| YE | Kullanıcı ve yetki | 13 | 66 |
| PA | Genel panel, liste ve form | 27 | 129 |
| IK | İşlem kaydı ve kişisel veri | 4 | 16 |
| Y | Yedek ve geri dönüş | 4 | 18 |
| GU | Güvenlik ve gizli bilgiler | 7 | 37 |
| AL | Altyapı ve ortamlar | 15 | 71 |
| YA | Yayın ve kaynak takibi | 7 | 38 |
| IZ | İzleme ve uyarı | 4 | 20 |
| KA | Kiracı ayarları ve e-posta | 10 | 53 |
| PL | Plan ve kaynak sınırı | 1 | 6 |
| DG | Dosya güvenliği | 1 | 7 |
| UY | Uygulama kurulumu | 7 | 33 |
| OU | Örnek uygulama | 3 | 14 |
| KP | Kiracıyı kapatma | 3 | 10 |

## Görev kuralları

1. Her görevin tek sonucu olur.
2. Her görevin tek başına sınanan bir kabul ölçütü olur.
3. Görev sektöre özel bir iş yazmaz. Kabul ölçütü örnek uygulamanın “Koleksiyon” ve “Öğe” kayıt türlerini kullanır.
4. Görev Keycloak bağlantısı, yapay zekâ katmanı ya da ödeme işi yazmaz. Bu işler MVP sonrasıdır.
5. Uygulama koduna zamanlanmış iş yazılmaz. Belli aralıkla yapılan iş elle başlatılan komut olarak yazılır.
6. Görevlere süre ya da iş yükü tahmini yazılmaz.

## Bu sayfada olmayan bilgiler

- Görevlerin durumu bu sayfada yazmaz. Durum için kod kanıtı tek tek okunur.
- Görevlerin sırası ve birbirine bağımlılığı bu sayfada yazmaz.
- Görev panosu hâlâ 76 eski kalemi gösterir. Pano bu görevlere henüz geçmedi.

## Kararı bekleyen görevler

Aşağıdaki görevler proje sahibinin kararını bekler.

1. GI4.3 görevi yerel bir kimlik numarası yazar. Eski kalem bu numarayı Keycloak üzerinden tanımlıyordu.
2. PA14.3, PA14.4, PA17 ve PA19 görevleri MVP için fazla olabilir. Örnekler imza alanı, konum alanı ve iş akışı düğmeleridir.
3. IZ3.6 görevi ziyaret ölçüm sunucusunu kurar. Bu iş MVP için zorunlu olmayabilir.
4. UY7 hikâyesi uygulamanın askıya alınmasını yazar. Eski kalemde askı nedeni ödeme gecikmesidir. Ödeme MVP'de yoktur.
5. KA6.5 görevi arayüzün yedek dilini adlandırmaz. Yedek dilin değeri karar bekler.
6. AL2 hikâyesi sertifikanın nasıl alınacağını yazmaz.
7. KA4 hikâyesi plana göre günlük e-posta sınırı yazar. Bu iş MVP için zorunlu olmayabilir.

## Yetenek KK: Kiracı kurulumu ve ayrımı

Bu yetenekte 7 eski kalem vardır: G-7, G-8, G-11, G-38, G-39, G-42, G-56.

### Hikâye KK1: Press uzantılarının tek evi

Geliştirici olarak Press'e eklediğimiz kodun tek bir uzantı uygulamasında durmasını istiyorum. Böylece Press yükselince kendi kodumuz kaybolmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK1.1 | Uzantı uygulaması Press ortamına kurulur. | Press'in kurulu uygulamalar listesinde uzantı uygulaması görünür. | G-7 |
| KK1.3 | Üç düzeltme Press'in ana deposuna değişiklik isteği olarak açılır. | Her düzeltmenin değişiklik isteği bağlantısı yama kaydında yazar. | G-7 |
| KK1.4 | Her geçici yama için bir yama kaydı tutulur. | Yama kaydında bağlantı, sahip, kaldırılma koşulu ve test yazar. | G-7 |
| KK1.5 | Geçici yamalar her Press yükseltmesinde yeniden doğrulanır. | Yükseltme denetimi her yamanın testini çalıştırır ve sonucunu yazar. | G-7 |

### Hikâye KK2: hazır kayıtların temizliği

Operatör olarak Press ile gelen yabancı hazır kayıtların kapalı durmasını istiyorum. Böylece panelde yalnız bizim kayıtlarımız görünür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK2.1 | Temizlik her veri taşıma işleminden sonra kendiliğinden çalışır. | İkinci veri taşımadan sonra kapatılan kayıtlar kapalı kalır. | G-8 |
| KK2.2 | Temizlik bize ait olmayan hazır planları kapatır. | Veri taşımadan sonra yalnız kendi planlarımız açık görünür. | G-8 |
| KK2.3 | Temizlik kullanılmayan bölge ve sunucu planı kayıtlarını kapatır. | Veri taşımadan sonra bu kayıtlar kapalı görünür. | G-8 |
| KK2.4 | Temizlik, Press'in kayıt denemesi zamanlanmış işini kapatır. | Zamanlanmış iş listesinde kayıt denemesi işi kapalı görünür. | G-8 |

### Hikâye KK3: izinli uçlar ve takım ayrımı

Operatör olarak yalnız izinli uçların açık olmasını istiyorum. Böylece bir kullanıcı başka takımın kaydına ulaşamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK3.1 | Uzantı her istekte izinli yöntem listesini yeniden ekler. | Sistem yöneticisi olmayan kullanıcı izinli yöntemi çağırır ve yanıt alır. | G-11 |
| KK3.2 | İzinli yöntemler listeye tek tek yazılır. | Denetim listede joker yol bulmaz. | G-11 |
| KK3.3 | İzin ekleme sırası Frappe 16 üzerinde yeniden doğrulanır. | Deneme, izin eklemenin yetki denetiminden önce çalıştığını gösterir. | G-11 |
| KK3.4 | Uzantının her kayıt türü listeyi takıma göre süzer. | Kullanıcı başka takımın kaydını listede görmez. | G-11 |
| KK3.5 | Kayıt yöntemleri için yöntem izni kayıtları uzantıya eklenir. | Uzantı kurulunca yöntem izni kayıtları listede görünür. | G-11 |
| KK3.6 | Yetkisiz kayıt türü erişimi ters denemeyle sınanır. | Sistem izinli listede olmayan kayıt türüne erişimi reddeder. | G-11 |

### Hikâye KK4: ayar katmanları

Operatör olarak her ayarın tek bir katmanda durmasını istiyorum. Böylece sunucuda elle düzenleme yapmam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK4.1 | Platform geneli anahtarlar Press ayarındaki ortam varsayılanına yazılır. | Yeni açılan ortam bu anahtarları taşır. | G-38 |
| KK4.2 | Ortak anahtarlar sürüm grubunun ortak ayar tablosuna yazılır. | Mevcut ortamda `bench show-config` komutu güncel değeri gösterir. | G-38 |
| KK4.3 | Siteye özgü anahtarlar site kaydının ayarına yazılır. | Anahtar yalnız o sitenin ayarında görünür. | G-38 |
| KK4.4 | Ayar katmanları kuralı belgeye yazılır. | Belgede üç katman ve elle düzenleme yasağı yazar. | G-38 |

### Hikâye KK5: gizli ve iç ayar anahtarları

Operatör olarak gizli ayar değerlerinin panelde kapalı görünmesini istiyorum. Böylece panele bakan kişi parolayı okuyamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK5.1 | E-posta parolası ve iki şifreleme anahtarı parola türüyle tanımlanır. | Panel bu üç anahtarın değerini gizli gösterir. | G-39 |
| KK5.2 | Site adı, sunucu betiği ve plan sınırı anahtarları iç anahtar yapılır. | Bu üç anahtarın kaydında iç anahtar işareti açık görünür. | G-39 |
| KK5.3 | Anahtar tanımları uzantı uygulamasında sürümlü tutulur. | Yeni Press kurulumunda altı anahtar tanımı kendiliğinden oluşur. | G-39 |

### Hikâye KK6: ekransız site kurulumu

Operatör olarak yeni sitenin kurulum sihirbazının kendiliğinden bitmesini istiyorum. Böylece her sitede sihirbazı elle doldurmam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK6.1 | Site kaydına kurulum sihirbazını bitiren işlem eklenir. | İşlem çağrılınca Press'in sunucu aracında yeni bir iş oluşur. | G-42 |
| KK6.2 | Sistem, site etkin olunca kurulum sihirbazını kendiliğinden başlatır. | Yeni sitenin kurulum işi başarılı biter. | G-42 |
| KK6.3 | Sihirbaz dili, ülkeyi, saat dilimini ve para birimini ayardan alır. | Farklı ayarla açılan iki sitede seçilen değerler görünür. | G-42 |
| KK6.4 | Sihirbaz ilk yöneticinin adını ve e-postasını operatörün girdisinden alır. | Yeni sitede ilk yönetici hesabı girilen adla görünür. | G-42 |
| KK6.5 | Sihirbaz kullanım verisi gönderimini kapalı kurar. | Yeni sitede kullanım verisi gönderimi kapalı görünür. | G-42 |

### Hikâye KK7: kiracı uygulamasının tek evi

Geliştirici olarak kiracı tarafındaki özel kodun tek uygulamada durmasını istiyorum. Böylece her kiracı sitesi aynı kodu alır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KK7.1 | Kiracı uygulaması her yeni kiracı sitesine kurulur. | Yeni sitenin kurulu uygulamalar listesinde kiracı uygulaması görünür. | G-56 |
| KK7.2 | Kiracı uygulamasının bağımlılığı Frappe 16 olarak yazılır. | Uygulama Frappe 16 sitesine hatasız kurulur. | G-56 |
| KK7.7 | Kiracı uygulamasının hazır kayıtlarına gizli değer konmaz. | Denetim hazır kayıt dosyalarında 0 gizli değer bulur. | G-56 |

### KK yeteneğinden ayrılan parçalar

- G-7 içindeki iyzico ödemesi ve TRY işleri ödeme fazına gider.
- G-7 içindeki e-belge köprüsü Türkiye paketine gider.
- G-7 içindeki MCP ticari araçları yapay zekâ fazına gider.
- G-7 içindeki Keycloak sarmalayıcıları kimlik ürünü bağlantısı fazına gider.
- G-7 içindeki Türkçe e-posta metinleri Türkiye paketine gider. Genel şablonlar KA yeteneğinde görev oldu.
- G-8 içindeki takım kademesi fiyat tablosu ödeme fazına gider.
- G-11 içindeki iyzico geri çağrı yolları ve iyzico kayıt türleri ödeme fazına gider.
- G-11 içindeki MCP uç izinleri yapay zekâ fazına gider.
- G-39 içindeki Keycloak gizli anahtarı kimlik ürünü bağlantısı fazına gider.
- G-42 içindeki sabit Türkiye değerleri ve Türkiye hesap planı Türkiye paketine gider.
- G-42 içindeki şirket adı ve mali yıl muhasebe işidir. Bu parça sonraki fazlara gider.
- G-56 içindeki Keycloak hesap açma, tek çıkış ve belirteçli giriş kimlik ürünü bağlantısı fazına gider.
- G-56 içindeki ERPNext bağımlılığı sektöre özel iştir. Bu parça sonraki fazlara gider.

## Yetenek GI: Giriş, davet ve oturum

Bu yetenekte 6 eski kalem vardır: G-43, G-45, G-57, G-79, G-99, G-119.

### Hikâye GI1: oturum süresi ve giriş kilidi

Kiracı yöneticisi olarak oturumların belli sürede kapanmasını istiyorum. Böylece açık kalan bilgisayardan başkası hesaba giremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI1.1 | Kiracı oturumu 1 saat boşta kalınca kapanır. | Sistem 1 saat işlem yapmayan kullanıcıyı giriş sayfasına yollar. | G-43 |
| GI1.2 | Kiracı oturumu toplam 24 saat sonra kapanır. | Sistem 24 saati dolduran oturumu kullanıcı çalışırken de kapatır. | G-43 |
| GI1.3 | Sistem 5 hatalı girişten sonra hesabı 300 saniye kilitler. | Kilitli hesap 300 saniye dolmadan doğru parolayla da giremez. | G-43 |
| GI1.4 | Belge paylaşım anahtarı 7 gün sonra geçersiz olur. | Sistem 7 günden eski paylaşım bağlantısını açmaz. | G-43 |

### Hikâye GI2: parola kuralları

Kullanıcı olarak güçlü bir parola kullanmak ve parolamı kendim değiştirmek istiyorum. Böylece hesabım başkasının eline geçmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI2.1 | Parola kuralı açılır ve en düşük parola puanı 3 olur. | Sistem puanı 3'ün altında kalan parolayı reddeder. | G-43 |
| GI2.2 | Parola sıfırlama bağlantısı 900 saniye geçerli olur. | Sistem 900 saniyeden eski sıfırlama bağlantısını reddeder. | G-43 |
| GI2.3 | Parola sıfırlama isteği sınırı 3 olur. | Sistem aynı kullanıcının 4. sıfırlama isteğini reddeder. | G-43 |
| GI2.4 | Sistem parola sıfırlanınca kullanıcının açık oturumlarını kapatır. | Eski oturum, parola sıfırlandıktan sonraki ilk istekte giriş sayfasına düşer. | G-43 |
| GI2.5 | Kullanıcı panelden kendi parolasını değiştirir. | Kullanıcı yeni parolayla girer ve sistem eski parolayı reddeder. | G-99 |

### Hikâye GI3: siteye bağlı oturum

Kiracı yöneticisi olarak her sitenin oturumunun yalnız o siteye ait olmasını istiyorum. Böylece bir sitenin oturumu başka sitede kullanılamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI3.1 | Oturum çerezi yalnız kendi site adresine bağlanır. | Çerezde `Domain` yoktur, `Secure`, `HttpOnly` ve `SameSite=Lax` vardır. | G-119 |
| GI3.2 | Deneme, kiracı çerezinin başka siteye gitmediğini sınar. | Tarayıcı bir kiracının çerezini öteki kiracıya ve Press adresine göndermez. | G-119 |
| GI3.3 | Giriş ve çıkış denemesi kiracı sitesinde ve Press'te yazılır. | Deneme iki sitede de giriş yapar, çıkış yapar ve geçer. | G-119 |
| GI3.4 | Hiçbir sitede başka adrese istek izni (`allow_cors`) tanımlanmaz. | Başka adresten gelen kimlik bilgili istek izin almaz. | G-45, G-119 |
| GI3.5 | Panel sayfası sahte isteği önleyen CSRF belirtecini sayfaya koyar. | Giriş sonrası sayfadaki `csrf_token` değeri doludur. | G-45 |
| GI3.6 | `ignore_csrf` ve `allowed_referrers` ayarları hiçbir sitede kullanılmaz. | Belirteçsiz yazma isteği 400, belirteçli yazma isteği 200 yanıtı alır. | G-45 |
| GI3.7 | Anlık bildirim bağlantısı kimliği aynı sitenin oturumundan alır. | Sistem oturumu olmayan tarayıcının anlık bildirim bağlantısını reddeder. | G-119 |

### Hikâye GI4: kullanıcı hesabı ve kalıcı kimlik

Kiracı yöneticisi olarak her kullanıcının değişmeyen bir kimlik numarası taşımasını istiyorum. Böylece e-posta değişse de kullanıcının kayıtları kaybolmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI4.1 | Son kullanıcı, yönetim masaüstünü görmeyen “Website User” türünde açılır. | Yeni kullanıcı yalnız paneli görür ve yönetim masaüstünü açamaz. | G-57 |
| GI4.2 | Kullanıcı kaydı birden çok rol profili taşır. | İki profil atanan kullanıcıda iki profilin rolleri de görünür. | G-57 |
| GI4.3 | Her kullanıcı kaydı değişmeyen bir kimlik numarası taşır. | E-posta değişince kullanıcının kimlik numarası aynı kalır. | G-57 |
| GI4.4 | Kullanıcı kendi e-posta adresini değiştiremez. | Sistem kullanıcının kendi e-posta değişikliği isteğini reddeder. | G-57, G-99 |
| GI4.5 | Sistem e-posta değişikliğini kullanıcı kaydını yeniden adlandırarak işler. | Değişiklikten sonra kullanıcının eski kayıtları yeni e-postayla görünür. | G-57 |
| GI4.6 | Sistem kapatılan kullanıcının Press takım üyeliğini de kaldırır. | Kapatılan kullanıcı giriş yapamaz ve takım listesinde görünmez. | G-57 |

### Hikâye GI5: kiracı yöneticisinin ilk hesabı

Kiracı yöneticisi olarak hesabımı davet bağlantısıyla etkinleştirmek istiyorum. Böylece operatörün açtığı siteye kendi parolamla girerim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI5.1 | Sistem site açılınca kiracı yöneticisine davet e-postası yollar. | Kiracı yöneticisine parola bağlantısı içeren e-posta ulaşır. | G-79 |
| GI5.2 | Kiracı yöneticisi davet bağlantısından parolasını belirler. | Kiracı yöneticisi belirlediği parolayla panele girer. | G-79 |
| GI5.3 | Geliştirici Frappe'nin hazır davet kaydını davet için değerlendirir. | Karar notunda hazır davet kaydının kullanılıp kullanılmayacağı yazar. | G-57 |

### Hikâye GI6: takım üyesi daveti

Kiracı yöneticisi olarak takım üyelerini davet etmek istiyorum. Böylece her üye kendi hesabıyla çalışır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GI6.2 | Sistem davet edilen kişiye Press takım üyeliği açar. | Davet edilen kişi takım üyeleri listesinde görünür. | G-79 |
| GI6.3 | Sistem davet edilen kişiye kiracı sitesinde kullanıcı hesabı açar. | Davet edilen kişi kiracı sitesine kendi parolasıyla girer. | G-79 |
| GI6.4 | Sistem hesabı olan kişiyi yeni hesap açmadan takıma ekler. | Kullanıcı sayısı artmaz ve kişi takım listesinde görünür. | G-79 |
| GI6.5 | Sistem geçici e-posta adresine yapılan daveti reddeder. | Geçici adresle yapılan davet hata verir ve hesap açılmaz. | G-79 |

### GI yeteneğinden ayrılan parçalar

- G-43: Keycloak oturum sürelerinin bu sayılarla hizalanması kimlik ürünü bağlantısı fazına gider.
- G-43: Parola kuralının yalnız Administrator ve acil durum hesaplarına kalması kimlik ürünü bağlantısı fazına gider. MVP'de parola kuralı bütün kullanıcılara uygulanır.
- G-57: Kullanıcının Keycloak olayıyla (`identity-sync`) açılması kimlik ürünü bağlantısı fazına gider.
- G-57: Kalıcı anahtarın `(iss, sub)` çifti olması kimlik ürünü bağlantısı fazına gider. MVP'de kullanıcı yerel bir kimlik numarası taşır.
- G-57: Keycloak'ta e-posta değişikliğinin kapatılması kimlik ürünü bağlantısı fazına gider.
- G-57: Keycloak'ta silinen kullanıcının sitede kapatılması kimlik ürünü bağlantısı fazına gider.
- G-79: Deneme sayfası ve kendi kendine deneme kaydı sonraki fazlara gider.
- G-79: Keycloak'ın e-posta doğrulaması ve parola ekranı kimlik ürünü bağlantısı fazına gider.
- G-79: Kuruluşun, takımın ve Press hesabının `identity-sync` ile açılması kimlik ürünü bağlantısı fazına gider.
- G-79: Kullanıcının Keycloak yönetim arayüzüyle açılması ve parola e-postası kimlik ürünü bağlantısı fazına gider.
- G-79: Panelin, Press'in ve kiracıların ortak Keycloak oturumu kimlik ürünü bağlantısı fazına gider.
- G-79: Geçici e-postanın Keycloak'ta reddedilmesi kimlik ürünü bağlantısı fazına gider.
- G-99: MFA, passkey, açık oturumlar ve bağlı uygulamalar sayfaları kimlik ürünü bağlantısı fazına gider.
- G-99: Ad, avatar, dil ve saat dilimi alanları sonraki fazlara gider.
- G-99: Kişisel bildirim tercihleri sonraki fazlara gider.
- G-99: “Hesabımı sil” düğmesi sonraki fazlara gider.
- G-119: Her sitenin kendi OIDC dönüşüyle oturum açması kimlik ürünü bağlantısı fazına gider.
- G-119: Ayrı panel adresi ve ayrı operatör adresi sonraki fazlara gider. Kaynak metin bu iki adresi MVP sonrası hedef sayar.
- G-119: Operatör modu ve `ops-bff` servisi sonraki fazlara gider.
- G-119: Ajan servisinin aracı belirteci ve adres denetimi yapay zekâ fazına gider.
- G-119: Hocuspocus bilet ve adres denetimi sonraki fazlara gider.
- G-119: Özel alan adında giriş ve çıkış denemesi sonraki fazlara gider.
- G-119: Press operatör adresinin yalnız özel ağdan açılması G-6 kalemindeki ağ işine gider.

## Yetenek YE: Kullanıcı ve yetki

Bu yetenekte 9 eski kalem vardır: G-16, G-18, G-53, G-60, G-61, G-62, G-98, G-121, SA-2.

### Hikâye YE1: takım rolleri

Kiracı yöneticisi olarak takım üyelerine farklı roller vermek istiyorum. Böylece her üye yalnız kendi işini yapar.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE1.1 | Üç rol şablonu kurulum verisiyle yüklenir. | Yeni takımda Hesap Sahibi, Uygulama Yöneticisi ve Salt Okunur şablonları görünür. | G-16 |
| YE1.2 | Sistem `admin_access`, `allow_apps`, `allow_site_creation` ve `allow_webhook_configuration` bayraklarını uygular. | Sistem bayrağı olmayan üyenin o bayrağa bağlı isteğini reddeder. | G-16 |
| YE1.3 | Takım rolü üyenin erişeceği siteyi, sürüm grubunu ve sunucuyu kısıtlar. | Kısıtlı üye listede yalnız izin verilen siteyi görür. | G-16 |

### Hikâye YE2: operatör ve kiracı yöneticisi sınırı

Operatör olarak sistem ayarlarının yalnız bende kalmasını istiyorum. Böylece kiracı yöneticisi sitenin çalışmasını bozacak ayarı değiştiremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE2.1 | “System Manager” rolü yalnız operatör hesabında kalır. | Kiracı yöneticisinin rol listesinde “System Manager” bulunmaz. | G-53 |
| YE2.2 | İstekten önce çalışan denetim, operatör olmayanın masaüstü isteğini panele yollar. | Kiracı yöneticisi `/app` ya da `/desk` adresini açınca paneli görür. | G-53 |
| YE2.3 | Kiracı yöneticisi sistem, sosyal giriş ve e-posta hesabı ayarlarını değiştiremez. | Sistem kiracı yöneticisinin bu üç ayara yazma isteğini reddeder. | G-53 |
| YE2.4 | Sayfa ve rapor izinleri kiracı yöneticisinin yönetim alanını sınırlar. | Kiracı yöneticisi izin verilmeyen sayfayı ve raporu açamaz. | G-53 |
| YE2.5 | Karşılama turu, güncelleme bildirimi ve sürüm notu bildirimi kapatılır. | Yeni sitede bu üç bildirim hiçbir kullanıcıya görünmez. | G-53 |
| YE2.6 | Sitenin ana sayfası panel adresini gösterir. | Site kök adresini açan kullanıcı paneli görür. | G-53 |
| YE2.7 | Otomatik deneme masaüstü erişimini gerçek girişle sınar. | Deneme, kiracı yöneticisi girişiyle masaüstünün açılmadığını gösterir. | G-53 |

### Hikâye YE3: kayıt düzeyinde erişim kuralı

Kiracı yöneticisi olarak kimin hangi kaydı göreceğini kuralla belirlemek istiyorum. Böylece kullanıcı yalnız kendi işine ait kayıtları görür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE3.1 | Erişim kuralı kaydı (`Access Rule`) tanımlanır. | Kural kayıt türü, rol, kapsam, filtre ve izin bayraklarıyla kaydedilir. | G-60 |
| YE3.2 | Sistem erişim kuralını liste sorgularına uygular. | Kullanıcı listede yalnız kuralın izin verdiği Öğe kayıtlarını görür. | G-60 |
| YE3.3 | Sistem erişim kuralını tek kaydın açılmasına uygular. | Sistem kural dışındaki Öğe kaydını açma isteğini reddeder. | G-60 |
| YE3.4 | Sistem kuralı olan kayıt türlerine izin denetimini kendisi bağlar. | Yeni kurallı kayıt türünde kural, kod değişmeden uygulanır. | G-60 |

### Hikâye YE4: kuralların birleşimi ve kapsamı

Kiracı yöneticisi olarak kuralların nasıl birleştiğini önceden bilmek istiyorum. Böylece yazdığım kural beklemediğim bir kaydı açmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE4.1 | Sistem uyan kuralları “veya” ile birleştirir, rol iznine “ve” ile bağlar. | Rol izni olmayan kullanıcı, kural uysa da kaydı göremez. | G-60 |
| YE4.2 | Kurallı türde hiçbir kural uymazsa sistem erişim vermez. | Hiçbir kurala uymayan kullanıcı Öğe listesinde kayıt görmez. | G-60 |
| YE4.3 | Sistem kaydı kapsam dışına taşıyan güncellemeyi reddeder. | Kapsam dışı değer içeren güncelleme isteği hata alır. | G-60 |
| YE4.4 | Sistem “own” kapsamını kaydın sahibine göre çözer. | Kullanıcı “own” kuralıyla yalnız kendi açtığı Öğe kayıtlarını görür. | G-60 |
| YE4.6 | Sistem kullanıcı iznini ve erişim kuralını birlikte uygular. | Kullanıcı izni dışındaki kayıt, kural uysa da görünmez. | G-60 |
| YE4.7 | Sistem kural sonucunu istek süresince bellekte tutar. | Aynı istekte kural sorgusu yalnız bir kez çalışır. | G-60 |

### Hikâye YE5: alan düzeyinde yetki

Kiracı yöneticisi olarak hassas alanları yalnız yetkili rollere açmak istiyorum. Böylece kullanıcı görmemesi gereken alanı göremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE5.1 | Alan izni, izin düzeyi (`permlevel`) ve role göre kurulur. | Yetkisiz kullanıcı Öğe kaydındaki kısıtlı alanı göremez ve değiştiremez. | G-61 |
| YE5.2 | Kiracı yöneticisi bir alanı izin düzeyi grubuna atar. | Atamadan sonra alan yalnız o düzeye yetkili rollere görünür. | G-61 |
| YE5.3 | Alan bilgisi ucu (programın çağırdığı adres) kullanıcının alan izinlerini döner. | Yanıt her alan için okuma, yazma ve gizli bilgisini içerir. | G-61 |
| YE5.4 | Alan bilgisi ucu erişim kuralı özetini de döner. | Yanıt, kullanıcıya uyan erişim kurallarının özetini içerir. | G-61 |
| YE5.5 | Panel formu alan iznini sunucuyla aynı kurala göre uygular. | Form gizli alanı göstermez ve salt okunur alanı kilitler. | G-61 |

### Hikâye YE6: rol ve yetki yönetimi uçları

Kiracı yöneticisi olarak rolleri ve izinleri kendim yönetmek istiyorum. Böylece her değişiklik için operatöre başvurmam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE6.1 | Kiracı yöneticisi uygulama ön ekli özel rolü uç üzerinden yönetir. | Kiracı yöneticisi özel rol açar, değiştirir ve siler. | G-62 |
| YE6.2 | Kiracı yöneticisi rol profilini uç üzerinden yönetir. | Kiracı yöneticisi rol profili açar ve profile rol ekler. | G-62 |
| YE6.3 | Kiracı yöneticisi rol izin tablosunu uç üzerinden değiştirir. | Kiracı yöneticisi Koleksiyon için bir rolün okuma iznini açar ve kapatır. | G-62 |
| YE6.4 | Kiracı yöneticisi kullanıcı iznini uç üzerinden yönetir. | Kiracı yöneticisi bir kullanıcıya tek Koleksiyon için izin ekler ve siler. | G-62 |
| YE6.5 | Kiracı yöneticisi erişim kuralını uç üzerinden yönetir. | Kiracı yöneticisi erişim kuralı açar, değiştirir ve siler. | G-62 |
| YE6.6 | Sistem standart rolleri ve operatör rollerini değişikliğe karşı korur. | Sistem standart rolü silme ve “System Manager” rolünü değiştirme isteğini reddeder. | G-62 |
| YE6.7 | Yetki yönetimi uçları yalnız “Tenant Admin” rolüne açılır. | Sistem “Tenant Admin” rolü olmayan kullanıcının isteğini reddeder. | G-62 |

### Hikâye YE7: yetki kaydı ve yetki açıklaması

Kiracı yöneticisi olarak bir kullanıcının kaydı neden göremediğini öğrenmek istiyorum. Böylece yanlış izni çabuk bulurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE7.1 | Sistem her yetki değişikliğini yetki kaydına (`Permission Log`) yazar. | Bir rol izni değişince yetki kaydında yeni satır oluşur. | G-62 |
| YE7.2 | Açıklama ucu kullanıcının kaydı neden göremediğini söyler. | Yanıt, erişimi engelleyen rol iznini ya da kuralı adıyla yazar. | G-62 |
| YE7.3 | Açıklama ucu kuralları öncelik sırasına göre listeler. | Öncelik değeri değişince sıra değişir, erişim sonucu değişmez. | G-60 |
| YE7.4 | Panel “Yetki açıklaması” ekranını sunar. | Kiracı yöneticisi kullanıcı ve kayıt seçer, engelin nedenini ekranda okur. | G-98 |
| YE7.5 | Panel yetki kaydı görüntüleyicisini sunar. | Kiracı yöneticisi son yetki değişikliklerini tarih sırasıyla görür. | G-98 |

### Hikâye YE8: kullanıcı ve rol ekranları

Kiracı yöneticisi olarak kullanıcıları ve rolleri ekrandan yönetmek istiyorum. Böylece yetki vermek için kod bilmem gerekmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE8.1 | Panel takım üyeleri ve davet ekranını sunar. | Kiracı yöneticisi üyeleri listede görür ve ekrandan davet yollar. | G-98 |
| YE8.2 | Panel takım rolü bayrakları ekranını sunar. | Kiracı yöneticisi bir üyenin rol bayrağını ekrandan açar ve kapatır. | G-98 |
| YE8.3 | Panel rol profili atama ekranını sunar. | Kiracı yöneticisi kullanıcıya ekrandan rol profili atar. | G-98 |
| YE8.4 | Panel rol izin tablosu ekranını sunar. | Tablo her kayıt türü için yedi izin türünü ve izin düzeyini gösterir. | G-98 |
| YE8.5 | Rol izin tablosu 320 piksel genişlikte yatay kaydırılır. | 320 piksel genişlikte tablo kayar ve sayfa yatay taşmaz. | G-98 |

### Hikâye YE9: erişim kuralı ekranları

Kiracı yöneticisi olarak erişim kuralını ekrandan yazmak ve sonucunu önceden görmek istiyorum. Böylece kuralı kaydetmeden önce hatamı fark ederim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE9.1 | Panel erişim kuralı düzenleyicisini filtre oluşturucuyla sunar. | Kiracı yöneticisi filtreli bir kuralı ekrandan kaydeder. | G-98 |
| YE9.2 | Düzenleyici kapsam seçimini sunar. | Kiracı yöneticisi kapsamı “own” ya da “all” seçer. | G-98 |
| YE9.3 | Düzenleyici kuralın kaç kayıt göstereceğini önizler. | Ekran kaydetmeden önce kuralın gösterdiği Öğe sayısını yazar. | G-98 |
| YE9.4 | Panel kullanıcı izni ekranını sunar. | Kiracı yöneticisi kullanıcıya ekrandan kullanıcı izni ekler ve siler. | G-98 |

### Hikâye YE10: sorgu yollarında aynı yetki kararı

Kiracı yöneticisi olarak yetkinin her veri yolunda aynı çalışmasını istiyorum. Böylece kullanıcı yasak kaydı başka yoldan göremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE10.1 | Veri yüzeyi (verinin dışarı çıktığı yol) tablosu yazılır. | Tablo her yüzey için Frappe yolunu, kural uygulamasını ve denemeyi listeler. | G-121 |
| YE10.2 | Kod denetimi kullanıcı kodundaki izinsiz sorguyu (`get_all`, ham SQL) yakalar. | Gerekçesiz `get_all` içeren kod denetimde hata verir. | G-121 |
| YE10.3 | Negatif deneme, yani yasak isteği sınayan deneme, liste ve belge adresini sınar. | Otomatik denemede yetkisiz Öğe kaydı ve kısıtlı alan yanıtta dönmez. | G-121 |
| YE10.4 | Negatif deneme raporu ve sorgu raporunu sınar. | Otomatik denemede rapor yetkisiz Öğe kaydını satır olarak göstermez. | G-121 |
| YE10.5 | Negatif deneme bağlantı aramasını ve genel aramayı sınar. | Otomatik denemede arama sonucu yetkisiz Öğe kaydını içermez. | G-121 |

### Hikâye YE11: dosya ve arka plan yollarında aynı yetki kararı

Kiracı yöneticisi olarak yetkinin dosyada, çıktıda ve arka plan işinde de geçerli olmasını istiyorum. Böylece yasak kayıt dosya ya da çıktı olarak da dışarı çıkmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE11.1 | Negatif deneme dışa aktarımı sınar. | Otomatik denemede dışa aktarılan dosya yetkisiz Öğe kaydını içermez. | G-121 |
| YE11.2 | Negatif deneme yazdırmayı ve PDF çıktısını sınar. | Otomatik denemede yetkisiz Öğe kaydının yazdırma isteği reddedilir. | G-121 |
| YE11.3 | Negatif deneme dosyaları ve ekleri sınar. | Otomatik denemede yetkisiz Öğe kaydının eki indirilemez. | G-121 |
| YE11.4 | Negatif deneme arka plan işlerini sınar. | Otomatik denemede arka plan işi yetkisiz Öğe kaydını kullanıcıya vermez. | G-121 |
| YE11.5 | Negatif deneme özel yazılmış uçları sınar. | Otomatik denemede özel uç yetkisiz Öğe kaydını dönmez. | G-121 |
| YE11.6 | Negatif deneme anlık olayları sınar. | Otomatik denemede yetkisiz kullanıcıya Öğe kaydının anlık olayı ulaşmaz. | G-121 |

### Hikâye YE12: siteye giriş ve destek onayı

Kiracı yöneticisi olarak destek ekibinin siteme yalnız benim onayımla girmesini istiyorum. Böylece verime kimin baktığını bilirim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE12.1 | Siteye giriş yalnız `admin_access` bayraklı üyeye açılır. | Sistem bayrağı olmayan üyenin siteye giriş isteğini reddeder. | G-18 |
| YE12.2 | Sistem siteye girişte neden ister ve nedeni site hareketlerine yazar. | Nedensiz istek reddedilir, nedenli giriş site hareketlerinde görünür. | G-18 |
| YE12.3 | Destek ekibi kiracı siteye yalnız onaylı, süreli ve kapsamlı izinle girer. | Müşteri panelden onay vermeden destek personeli siteye giremez. | G-18 |
| YE12.4 | Operatör süresi dolan bekleyen destek taleplerini tek komutla kapatır. | Komut çalışınca süresi dolan bekleyen talep kapalı görünür. | G-18 |

### Hikâye YE13: yönetici girişi ve ayrıcalıklı destek rolü

Operatör olarak en yüksek yetkili girişin ayrı onaya bağlı olmasını istiyorum. Böylece destek ekibi gereğinden fazla yetkiyle çalışmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YE13.1 | Olağan destek talebi Administrator girişi vermez. | Olağan talepte `login_as_administrator` değeri 0 olur. | G-18 |
| YE13.2 | Administrator girişi yalnız ayrı ve daha kısa yükseltme talebiyle açılır. | Yükseltme talebi onaylanmadan Administrator girişi açılmaz. | G-18 |
| YE13.3 | Kullanıcı adına işlem (temsil) ayrı rıza ister. | Müşteri ayrı rıza vermeden destek personeli kullanıcı adına işlem yapamaz. | G-18 |
| YE13.4 | Operatör “Press Support Agent” rolünü yalnız doğrulanmış destek personeline verir. | Rolü taşıyan hesapların listesi doğrulanmış personel listesiyle aynıdır. | SA-2 |
| YE13.5 | Sistem “Press Support Agent” rolünün her çağrısını kayda yazar. | Rolün başka kiracıya ait liste okuması kayıtta görünür. | SA-2 |

### YE yeteneğinden ayrılan parçalar

- G-60 içindeki takım, bölüm ve şirket kapsamı platform dışıdır. Bu kapsam çalışan ve bölüm kaydına bağlıdır.
- G-16: `allow_billing` ve `allow_local_payment` bayrakları ödeme fazına gider.
- G-16: Finans rol şablonu ödeme fazına gider.
- G-16: `allow_partner` bayrağı sonraki fazlara gider.
- G-16: Alt takım açma sonraki fazlara gider.
- G-16: Alt takımların tek faturada toplanması ödeme fazına gider.
- G-16: Keycloak kullanıcısı açan davet sarmalayıcısı kimlik ürünü bağlantısı fazına gider. Davetin MVP karşılığı GI6 hikâyesindedir.
- G-16: Keycloak kuruluşunu Press takımına bağlayan eşleme tablosu kimlik ürünü bağlantısı fazına gider.
- G-18: Ajan servisinin siteye giriş ucunu kullanmaması kuralı yapay zekâ fazına gider.
- G-18: Yetkinin KVKK veri işleyen sözleşmesinde tanımlanması Türkiye paketine gider.
- G-60: Yapay zekâ araçlarının aynı yetki yolundan geçmesi yapay zekâ fazına gider.
- G-60: Belge paylaşımı ve takım ya da proje üyeliği kapsamı sonraki fazlara gider. Kaynak metin bu işi G-122 kalemine bırakır.
- G-61: Maaş ve TCKN alanları için hazır şablonlar sonraki fazlara gider. Bu iki örnek sektöre ve ülkeye özeldir.
- G-98: Ödeme bayraklarının ekranda gösterimi ödeme fazına gider.
- G-121: MCP araçları yüzeyi yapay zekâ fazına gider.
- SA-2: “Press Ops Billing” rolü ödeme fazına gider.
- SA-2: “Press User” rolünün fatura ve bakiye izinlerinin daraltılması ödeme fazına gider.

## Yetenek PA: Genel panel, liste ve form

Bu yetenekte 14 eski kalem vardır: G-63, G-66, G-67, G-68, G-69, G-70, G-71, G-74, G-75, G-93, G-94, G-123, G-132, G-150.

### Hikâye PA1: panel deposu

Geliştirici olarak panel kodunun tek depoda ayrı paketler olarak durmasını istiyorum. Böylece her parçayı ayrı geliştiririm.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA1.1 | Geliştirici panel deposunu React, TypeScript ve Vite ile kurar. | Tek derleme komutu bütün paketleri hatasız derler. | G-66 |
| PA1.2 | Depo kabuk, istemci, tanım arayüzü ve tasarım değeri paketlerini taşır. | Dört paket depoda ayrı klasörde durur ve ayrı derlenir. | G-66 |
| PA1.3 | Panel Ant Design 6 ve TanStack kitaplıklarını bağımlılık olarak alır. | Bağımlılık dosyasında Ant Design 6 ile TanStack Query, Router, Table ve Form yazar. | G-66 |

### Hikâye PA2: panelin sitenin adresinden sunulması

DevOps sorumlusu olarak panelin her sitede sitenin kendi adresinden açılmasını istiyorum. Böylece oturum çerezi ve güvenlik anahtarı sorunsuz çalışır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA2.1 | Tek panel derlemesi `platform_core` uygulamasının içinde paketlenir. | Uygulama kurulan sitede panel dosyaları ek kurulum olmadan bulunur. | G-75 |
| PA2.2 | Site paneli `/panel` yolunda kendi alan adından sunar. | Panel ve sitenin öteki sayfaları aynı alan adında açılır. | G-75 |
| PA2.3 | Panel Press dağıtımıyla birlikte yayına girer. | Yeni dağıtımdan sonra panelin yeni sürümü ek adım olmadan açılır. | G-75 |
| PA2.4 | Web sunucusu (nginx) panel yanıtına üç güvenlik başlığını ekler. | Yanıtta HSTS, Referrer-Policy ve Permissions-Policy başlıkları görünür. | G-75 |
| PA2.5 | Permissions-Policy başlığı paylaşım özelliğini açık bırakır. | Başlıkta `web-share` özelliği kapalı yazmaz. | G-75 |

### Hikâye PA3: panelin açılış bilgisi

Kullanıcı olarak panelin tek istekle açılmasını istiyorum. Böylece menü ve ayarlar beklemeden gelir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA3.1 | Sistem açılış bilgisini tek çağrıda verir. | Panel açılırken açılış bilgisi için yalnız bir istek gider. | G-63 |
| PA3.2 | Açılış bilgisi kullanıcıyı, rollerini ve kurulu uygulamaları taşır. | Yanıtta kullanıcının rolleri ve kurulu uygulamaların listesi yazar. | G-63 |
| PA3.3 | Açılış bilgisi role göre süzülmüş menü ağacını taşır. | Rolü yetmeyen kullanıcının yanıtında Koleksiyon menü öğesi bulunmaz. | G-63 |
| PA3.4 | Açılış bilgisi sitenin biçim ayarlarını taşır. | Yanıttaki tarih ve sayı biçimi site ayarıyla aynıdır. | G-63 |
| PA3.5 | Açılış bilgisi kiracının logosunu ve ana rengini taşır. | Yanıtta kiracının logo adresi ve ana renk değeri yazar. | G-63 |
| PA3.6 | Açılış bilgisi planın açtığı özellikleri taşır. | Plan değişince yanıttaki özellik listesi de değişir. | G-63 |
| PA3.7 | Açılış bilgisi yazma istekleri için güvenlik anahtarını taşır. | Yanıtta oturuma ait güvenlik anahtarı bulunur. | G-63 |

### Hikâye PA4: kayıt türünün tanımı

Geliştirici olarak kayıt türünün tanımını tek uçtan almak istiyorum. Böylece panel listeyi ve formu tanımdan üretir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA4.1 | Sistem kayıt türünün tanımını tek uçtan verir. | Uç, Koleksiyon tanımındaki bütün alanları döner. | G-63 |
| PA4.2 | Tanım siteye özel alanları ve özellik değişikliklerini içerir. | Siteye eklenen özel alan Koleksiyon tanımında görünür. | G-63 |
| PA4.4 | Her tanım yanıtı bir sürüm özeti taşır. | Tanım değişince yanıttaki sürüm özeti de değişir. | G-63 |

### Hikâye PA5: tanımın ve iznin saklanması

Kullanıcı olarak izin değişikliğinin panele hemen yansımasını istiyorum. Böylece eski izinle işlem yapmam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA5.1 | Tarayıcı tanımı site ve sürüm özetiyle saklar. | Sürüm özeti aynıysa panel tanımı yeniden indirmez. | G-63 |
| PA5.2 | Panel izin bilgisini yalnız bellekte tutar. | Tarayıcının kalıcı deposunda izin bilgisi bulunmaz. | G-63 |
| PA5.3 | Sistem rol, kullanıcı izni ya da erişim kuralı değişince izin sürümünü artırır. | Rol değişiminden sonra panel yeni izni gösterir. | G-63 |
| PA5.4 | Panel çıkışta tarayıcıdaki tanım ve izin bilgisini siler. | Çıkıştan sonra tarayıcı deposunda tanım kaydı kalmaz. | G-63 |

### Hikâye PA6: sunucuyla konuşan istemci

Geliştirici olarak sunucuyla tek bir istemci paketinden konuşmak istiyorum. Böylece her ekran aynı kuralla veri alır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA6.1 | İstemci kayıt oluşturur, okur, günceller, siler, listeler ve sayar. | İstemci bir Öğe kaydını oluşturur, okur, günceller ve siler. | G-68 |
| PA6.2 | İstemci sunucu işlevini adıyla çağırır. | İstemci açılış bilgisi işlevini çağırır ve yanıtı alır. | G-68 |
| PA6.3 | İstemci her isteğe oturum çerezini ve güvenlik anahtarını ekler. | Yazma isteğinin başlığında güvenlik anahtarı görünür. | G-68 |
| PA6.4 | İstemci dosyayı sunucuya yükler. | Yüklenen dosya Öğe kaydının ekleri arasında listelenir. | G-68 |
| PA6.5 | İstemci sorgu anahtarlarını tek kurala göre üretir. | Öğe kaydedilince açık Öğe listesi kendiliğinden yenilenir. | G-68 |

### Hikâye PA7: sunucu hatasının gösterilmesi

Kullanıcı olarak sunucunun hatasını anlaşılır görmek istiyorum. Böylece neyi düzelteceğimi bilirim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA7.1 | İstemci doğrulama hatasını alan hatalarına çevirir. | Reddedilen kayıtta hatalı alanın adı ve iletisi döner. | G-68 |
| PA7.2 | Panel yetki hatasında yetki ekranını gösterir. | İzinsiz kullanıcı Koleksiyon kaydını açınca yetki ekranını görür. | G-68 |
| PA7.3 | İstemci güvenlik anahtarı hatasında anahtarı yeniler. | Süresi dolan anahtardan sonra istek yeni anahtarla tamamlanır. | G-68 |
| PA7.4 | Panel sunucunun gönderdiği iletiyi kullanıcıya gösterir. | Sunucunun iletisi panelde bildirim olarak görünür. | G-68 |

### Hikâye PA8: panelin iskeleti

Kullanıcı olarak panelin her ekranda aynı düzenle açılmasını istiyorum. Böylece aradığım yeri kolay bulurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA8.1 | Panel üst çubuk, sol menü ve içerik alanıyla açılır. | Açılan panelde üst çubuk, sol menü ve içerik alanı görünür. | G-93 |
| PA8.2 | Üst çubuk hesap menüsünü gösterir. | Hesap menüsü fare, dokunma ve klavyeyle açılır. | G-93 |
| PA8.3 | Sağdaki yapay zekâ yuvası boş bırakılır. | Panelde sağ yuva boş durur ve yapay zekâ düğmesi görünmez. | G-93 |
| PA8.4 | Panel veri gelene kadar gri yer tutucu gösterir. | Yavaş bağlantıda içerik yerine gri yer tutucu görünür. | G-93 |
| PA8.5 | Panel kayıt yokken boş durum iletisi gösterir. | Kayıtsız Öğe listesinde boş durum iletisi görünür. | G-93 |
| PA8.6 | Panel veri alınamayınca hata iletisi gösterir. | Sunucu yanıt vermeyince içerik alanında hata iletisi görünür. | G-93 |
| PA8.7 | Panel bağlantı kopunca çevrimdışı uyarısı gösterir. | Ağ kesilince uyarı görünür, ağ gelince uyarı kalkar. | G-93 |

### Hikâye PA9: tanımdan üretilen menü

Kullanıcı olarak menünün kurulu uygulamalara göre kendiliğinden oluşmasını istiyorum. Böylece yeni kayıt türü menüde hemen görünür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA9.1 | Panel sol menüyü açılış bilgisinden üretir. | Panel kodu değişmeden yeni kayıt türü menüde görünür. | G-94 |
| PA9.2 | Her kurulu uygulama menüde bir üst öğe olur. | Örnek uygulama menüde kendi adı ve simgesiyle görünür. | G-94 |
| PA9.3 | Menü bağlantı, bölüm başlığı, boşluk ve grup öğelerini çizer. | Dört öğe türü menüde tanımdaki sırayla görünür. | G-94 |
| PA9.4 | Menü bağlantısı kayıt türünü, sayfayı, çalışma alanını ya da dış adresi açar. | Koleksiyon bağlantısına basınca Koleksiyon listesi açılır. | G-94 |
| PA9.5 | Menü alt öğe, girinti, katlanma, kapalı başlama ve yeni sekme ayarlarını uygular. | Kapalı başlama ayarlı grup menüde kapalı açılır. | G-94 |
| PA9.6 | Menü, rolü ve yetkisi yetmeyen kullanıcıya öğeyi göstermez. | Koleksiyon izni olmayan kullanıcı menüde Koleksiyon öğesini görmez. | G-94 |

### Hikâye PA11: liste

Kullanıcı olarak her kayıt türünün listesini süzmek, sıralamak ve sayfalamak istiyorum. Böylece aradığım kaydı çabuk bulurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA11.1 | Panel listeyi kayıt türünün tanımından üretir. | Öğe listesi panel kodu değişmeden açılır ve kayıtları gösterir. | G-70 |
| PA11.2 | Liste, listede göster işaretli alanları sütun yapar. | Öğe listesinde yalnız işaretli alanlar sütun olarak görünür. | G-70 |
| PA11.3 | Liste, süzgeç işaretli alanlardan süzgeç üretir. | Kullanıcı Öğe listesini Koleksiyon alanına göre süzer. | G-70, G-150 |
| PA11.4 | Liste sıralamayı sunucuya yaptırır. | Sütun başlığına basınca sunucu kayıtları o sütuna göre sıralı döner. | G-70, G-150 |
| PA11.5 | Liste sayfalamayı sunucuya yaptırır. | İkinci sayfa isteği yalnız ikinci sayfanın kayıtlarını döner. | G-70, G-150 |
| PA11.6 | Liste toplam kayıt sayısını sunucudan alır. | Süzgeç uygulanınca gösterilen toplam sayı süzülmüş sayıya iner. | G-70 |

### Hikâye PA12: dar ekranda liste

Kullanıcı olarak listeyi telefonda da rahat okumak istiyorum. Böylece dar ekranda bilgi kaybolmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA12.1 | Sütunlar içerik türüne göre en az genişliği korur. | Dar ekranda hiçbir sütun en az genişliğinin altına inmez. | G-70 |
| PA12.2 | Liste metni yalnız kelimeler arasından böler. | Uzun adlı Koleksiyon kaydında hiçbir kelime ortasından bölünmez. | G-70 |
| PA12.3 | Tablo dar ekranda kendi kutusunun içinde yatay kayar. | 320 pikselde tablo kayar ve sayfa yatay taşmaz. | G-70 |
| PA12.4 | Liste satırı tıklanınca odak çerçevesi almaz. | Fareyle tıklanan satırın çevresinde çerçeve görünmez. | G-70 |

### Hikâye PA13: form ve temel alanlar

Kullanıcı olarak her kayıt türünün formunu hazır bulmak istiyorum. Böylece yeni kayıt türü için ayrı ekran beklemem.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA13.1 | Panel formu kayıt türünün tanımından üretir. | Koleksiyon formu panel kodu değişmeden açılır ve tanımdaki alanları gösterir. | G-71 |
| PA13.2 | Form bölüm, sütun ve sekme ayırıcılarını yerleşime çevirir. | Tanımdaki sekme ayırıcısı formda ayrı sekme olarak görünür. | G-71 |
| PA13.3 | Form kısa ve uzun metin alanlarını metin kutusuyla gösterir. | Öğe formunda kısa metin tek satırlı, uzun metin çok satırlı görünür. | G-69 |
| PA13.4 | Form tam sayı, ondalık, para ve yüzde alanlarını sayı kutusuyla gösterir. | Sayı alanı site ayarındaki sayı biçimiyle görünür. | G-69 |
| PA13.5 | Form tarih, tarih saat ve saat alanlarını seçiciyle gösterir. | Tarih seçici site ayarındaki dilde ve biçimde açılır. | G-69 |
| PA13.6 | Form seçim, çoklu seçim ve işaret alanlarını markalı bileşenle gösterir. | Seçim alanı tanımdaki seçenekleri açılır listede gösterir. | G-69 |
| PA13.7 | Form bağlantı ve değişken bağlantı alanlarını sunucuda arayan seçim kutusuyla gösterir. | Öğe formundaki Koleksiyon alanı yazılan metne uyan Koleksiyon kayıtlarını listeler. | G-69 |

### Hikâye PA14: alt tablo, dosya ve özel alanlar

Kullanıcı olarak dosya, alt tablo ve özel türdeki alanları da formda doldurmak istiyorum. Böylece her alan türü panelde karşılık bulur.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA14.1 | Form alt tablo alanını düzenlenebilir tabloyla gösterir. | Kullanıcı alt tabloya satır ekler, satırı düzenler ve siler. | G-69, G-71 |
| PA14.2 | Form dosya ve görsel alanlarını yükleme bileşeniyle gösterir. | Kullanıcının yüklediği dosyanın adı Öğe formundaki alanda görünür. | G-69 |
| PA14.3 | Form zengin metin, kod ve JSON alanlarını düzenleyiciyle gösterir. | Zengin metin alanına yazılan kalın yazı kayıttan sonra kalın görünür. | G-69 |
| PA14.4 | Form renk, puan, süre, konum ve imza alanlarını kendi bileşeniyle gösterir. | Beş alan türünün her biri Öğe formunda değer alır ve kaydeder. | G-69 |

### Hikâye PA15: alan kuralları

Kullanıcı olarak formun tanımdaki alan kurallarına uymasını istiyorum. Böylece yalnız gereken alanı doldururum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA15.1 | Form salt okunur, zorunlu ve gizli işaretlerini uygular. | Gizli işaretli alan Öğe formunda görünmez. | G-69 |
| PA15.2 | Form görünme, zorunluluk ve salt okunurluk koşullarını değerlendirir. | Koşul sağlanınca koşula bağlı alan Öğe formunda görünür. | G-69 |
| PA15.3 | Form bağlı kayıttaki değeri alana kendiliğinden getirir. | Koleksiyon seçilince Öğe formundaki bağlı alan kendiliğinden dolar. | G-69 |
| PA15.5 | Form bir kez yazılır işaretli alanı ilk kayıttan sonra kilitler. | Alan ilk kayıttan sonra salt okunur görünür. | G-69 |

### Hikâye PA16: güvenli koşul ifadesi ve davranış tablosu

Geliştirici olarak koşul ifadelerinin güvenli yorumlanmasını istiyorum. Böylece panel tehlikeli kod çalıştırmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA16.1 | Geliştirici örnek uygulamanın davranışlarını üç sınıfa ayıran tabloyu yazar. | Tabloda Koleksiyon ve Öğe ekranlarının her davranışı tek bir sınıfta yazar. | G-123 |
| PA16.2 | Panel koşul ifadelerini güvenli ayrıştırıcıyla yorumlar. | Panel kodunda `eval` ve `new Function` çağrısı bulunmaz. | G-123 |
| PA16.3 | Panel desteklemediği ifadede alanı görünür bırakır. | Desteklenmeyen ifadeli alan görünür ve doğrulamayı sunucu yapar. | G-123 |
| PA16.4 | Geliştirici yorumlayıcı için beklenen sonucu sabit testler yazar. | Testler desteklenen her ifade türü için beklenen sonucu doğrular. | G-123 |
| PA16.5 | Panel `unsafe-eval` izni olmadan çalışır. | Panel, `unsafe-eval` izni vermeyen güvenlik başlığıyla hatasız açılır. | G-123 |

### Hikâye PA17: kayıt türüne özel bileşen ve tipler

Geliştirici olarak bir kayıt türüne özel bileşen ekleyebilmek istiyorum. Böylece tanımın yetmediği yerde panelin çekirdeğini değiştirmem.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA17.1 | Panel kayıt türüne özel bileşenleri tek kayıt defterinden okur. | Öğe için kaydedilen alan bileşeni formda varsayılanın yerine görünür. | G-69 |
| PA17.2 | Kayıt defteri bölüm, işlem düğmesi ve liste sütunu da kabul eder. | Öğe için kaydedilen liste sütunu listede varsayılanın yerine görünür. | G-69 |
| PA17.3 | Araç çekirdek kayıt türlerinin tiplerini kendiliğinden üretir. | Üretim komutu çekirdek kayıt türleri için tip dosyası yazar. | G-69 |

### Hikâye PA18: kaydetme, hata ve yetki

Kullanıcı olarak formu kaydederken hatayı alanın yanında görmek istiyorum. Böylece yanlışı hemen düzeltirim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA18.1 | Form zorunlu alan, seçenek ve uzunluk kurallarını kaydetmeden önce denetler. | Boş zorunlu alanla kayıt durur ve alanın altında hata görünür. | G-71 |
| PA18.2 | Kullanıcı formu Kaydet düğmesiyle kaydeder. | Kaydedilen yeni Koleksiyon kaydı Koleksiyon listesinde görünür. | G-71 |
| PA18.3 | Form sunucunun alan hatasını ilgili alanın altında gösterir. | Sunucunun reddettiği alanın altında sunucunun iletisi görünür. | G-71 |
| PA18.4 | Form kaydedilmemiş değişikliği kullanıcıya bildirir. | Kullanıcı kaydetmeden ayrılmak isteyince form uyarı gösterir. | G-71 |
| PA18.5 | Form başkasının değiştirdiği kayıtta çakışma uyarısı verir. | Eski sürümü kaydetme denemesinde çakışma uyarısı görünür. | G-71 |
| PA18.6 | Form kayıt kuralına ve alan yetkisine göre salt okunur açılır. | Yazma izni olmayan kullanıcı Koleksiyon formundaki alanları değiştiremez. | G-71 |
| PA18.7 | Panel izni olmayan işlemin düğmesini kullanıcıya göstermez. | Oluşturma izni olmayan kullanıcı Koleksiyon listesinde yeni kayıt düğmesini görmez. | G-63, G-71 |

### Hikâye PA19: belge işlemleri

Kullanıcı olarak kaydı onaylamak, iptal etmek ve geçmişini görmek istiyorum. Böylece kaydın durumunu tek ekrandan yönetirim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA19.1 | Form kaydın durumuna göre Onayla, İptal ve Değiştir düğmelerini gösterir. | Taslak Öğe kaydında Onayla, onaylı kayıtta İptal düğmesi görünür. | G-71 |
| PA19.2 | Form iş akışı geçişlerini düğme olarak gösterir. | Kullanıcı geçiş düğmesine basınca Öğe kaydının durumu değişir. | G-71 |
| PA19.3 | Belge yan paneli yorumları ve değişiklik geçmişini gösterir. | Kullanıcının yazdığı yorum Öğe kaydının geçmişinde görünür. | G-71 |
| PA19.4 | Belge yan paneli kaydın eklerini listeler. | Kayda eklenen dosya yan panelde adıyla listelenir. | G-71 |
| PA19.5 | Belge yan paneli 320 piksel genişlikte çekmece olur. | 320 pikselde yan panel düğmeyle açılır ve formu daraltmaz. | G-71 |

### Hikâye PA20: tek tema ve kiracı markası

Kiracı yöneticisi olarak panelin kendi logomu ve rengimi taşımasını istiyorum. Böylece panel kurumumun ürünü gibi görünür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA20.1 | Panel renk, yazı, boşluk, köşe ve gölge değerlerini tek temadan alır. | Temadaki ana renk değişince bütün düğmelerin rengi değişir. | G-67 |
| PA20.2 | Bileşenler görsel değeri yalnız temadan alır. | Bileşen dosyalarında sabit renk ve boyut değeri bulunmaz. | G-67 |
| PA20.3 | Panel açık ve koyu görünümü sunar. | Koyu görünüm seçilince bütün yüzeyler koyu tema değerleriyle görünür. | G-67 |
| PA20.4 | Panel kiracının logosunu ve ana rengini çalışırken uygular. | Kiracının yeni logosu yeniden derleme olmadan panelde görünür. | G-67 |
| PA20.5 | Panel seçim alanlarında markalı açılır liste kullanır. | İşletim sisteminin kendi açılır listesi hiçbir alanda görünmez. | G-67 |
| PA20.6 | Panel kenarlığı yalnız işlevi olan yerde kullanır. | Tasarım incelemesi süs amaçlı kenarlık bulgusu vermez. | G-67 |

### Hikâye PA21: klavye ve okunabilir yazı

Kullanıcı olarak paneli klavyeyle ve büyük yazıyla kullanmak istiyorum. Böylece fare olmadan da işimi yaparım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA21.1 | Panel klavye odağını tek bir göstergeyle gösterir. | Odak göstergesi zeminle en az 3'e 1 karşıtlık taşır. | G-67 |
| PA21.2 | Kapsayıcı kutu, içindeki alan odaklanınca çerçeve almaz. | Alan odaklanınca çevresindeki kutuda çerçeve görünmez. | G-67 |
| PA21.3 | Okunabilir bütün metin en az 1rem, yani temel yazı boyutunda olur. | Panelde hesaplanan en küçük metin boyutu 1rem'den küçük değildir. | G-67 |
| PA21.4 | Kök yazı boyutu kullanıcının tarayıcı tercihini korur. | Tarayıcının yazı boyutu büyütülünce panel metni de büyür. | G-67 |

### Hikâye PA22: telefonda panel

Kullanıcı olarak paneli 320 piksel genişlikteki telefonda kullanmak istiyorum. Böylece bilgisayar olmadan da işimi yaparım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA22.1 | Sol menü 320 piksel genişlikte çekmece olur. | 320 pikselde menü düğmeyle açılır ve sayfa yatay taşmaz. | G-93 |
| PA22.2 | Panel yön değişince form verisini, odağı ve açık paneli korur. | Telefon yan çevrilince Öğe formuna yazılan değer yerinde kalır. | G-93 |
| PA22.3 | Panel her işlemi fareyle üzerine gelmeden de sunar. | Dokunmatik ekranda her işlem düğmesine dokunarak ulaşılır. | G-93 |

### Hikâye PA23: kabul testlerinin kurulması

Geliştirici olarak panelin kabul testlerinin iki tarayıcıda koşmasını istiyorum. Böylece bozulmayı yayından önce görürüm.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA23.1 | Kabul testleri Playwright ile Chromium ve WebKit tarayıcılarında koşar. | Test raporunda iki tarayıcının sonucu ayrı yazar. | G-74 |
| PA23.2 | Testler 320 pikselden masaüstüne yedi ekran boyutunu sırayla dener. | Rapor 320, 360, 375, 390, yatay telefon, tablet ve masaüstü sonucunu taşır. | G-74 |
| PA23.3 | Testler giriş, menü, liste ve form yolculuklarını gezer. | Dört yolculuk fare, dokunma ve klavyeyle ayrı ayrı geçer. | G-74 |
| PA23.4 | Rapor her denetimi geçti, kaldı ya da çalışmadı diye yazar. | Çalıştırılmayan denetim raporda `not_run` olarak yazar. | G-74 |
| PA23.5 | Rapor gerçek macOS ve iOS Safari sonucunu ayrı yazar. | Gerçek cihaz sonucu raporda öykünme sonucundan ayrı başlıkta durur. | G-74 |

### Hikâye PA24: kabul testlerinin denetimleri

Geliştirici olarak testlerin görünümü, odağı ve özel durumları da denetlemesini istiyorum. Böylece gözden kaçan bozulma kalmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA24.1 | Testler ekran görüntüsünü onaylı görüntüyle karşılaştırır. | Görüntü onaylı görüntüden farklıysa test kalır. | G-74 |
| PA24.2 | Testler sayfa yapısını ve erişilebilirlik etiketlerini denetler. | Erişilebilirlik adı olmayan düğmede test kalır. | G-74 |
| PA24.3 | Testler Tab, Shift ile Tab ve Escape tuşlarıyla odağı denetler. | Tab odağı ileri taşır, Escape açık paneli kapatır. | G-74 |
| PA24.4 | Testler yön değişimi, sanal klavye, güvenli alan, yakınlaştırma ve az hareketi dener. | Beş durumun her biri raporda ayrı sonuç taşır. | G-74 |

### Hikâye PA25: okunur adres düzeni

Kullanıcı olarak ekranın adresini okuyup paylaşabilmek istiyorum. Böylece aynı ekranı adresten yeniden açarım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA25.1 | Panel liste ve kayıt adreslerini uygulama ve kayıt türü adıyla kurar. | Koleksiyon listesi uygulama adını ve kayıt türü adını taşıyan adreste açılır. | G-132 |
| PA25.2 | Liste süzgeci, sıralamayı ve sayfayı adrese okunur parametreyle yazar. | Süzgeç seçilince adreste alanın adı ve değeri görünür. | G-132 |
| PA25.3 | Panel tanımadığı adres parametresini yok sayar. | Bilinmeyen parametre taşıyan adres hatasız açılır. | G-132 |
| PA25.4 | Panel adresten aynı ekran durumunu geri kurar. | Süzülmüş Öğe listesinin adresi yeni sekmede aynı süzgeçle açılır. | G-132 |
| PA25.5 | Geliştirici adres kuralları için sözleşme testleri yazar. | Testler liste ve kayıt adresi kurallarının her birini doğrular. | G-132 |

### Hikâye PA26: adreste kişisel veri olmaması

Kullanıcı olarak adreste kişisel verimin görünmemesini istiyorum. Böylece adresi paylaşınca bilgim sızmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA26.1 | Panel kişisel veri içermeyen kayıtta okunur adı kimliğin önüne ekler. | Okunur adlı adres ve yalnız kimlikli adres aynı kaydı açar. | G-132 |
| PA26.2 | Adı kişisel veri olan kayıt türünde adres vekil kimlik taşır. | Kullanıcı kaydının adresinde ve bağlantı süzgecinde e-posta bulunmaz. | G-132 |
| PA26.3 | Sistem eski adresi yalnız oturumlu ve okuma izinli istekte yönlendirir. | Oturumsuz istek yeniden adlandırılmış kayıt için yönlendirme almaz. | G-132 |
| PA26.4 | Kabul testi gezilen bütün adresleri kişisel veri desenine karşı tarar. | Toplanan adreslerde e-posta, telefon ve kimlik numarası deseni sayısı sıfırdır. | G-132 |

### Hikâye PA27: büyük listede hız

Kullanıcı olarak büyük listenin de hızlı açılmasını istiyorum. Böylece kayıt sayısı artınca beklemem.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA27.1 | Liste ucu yalnız açıkça istenen alanları döner. | Öğe listesi yanıtında yalnız istenen sütun alanları bulunur. | G-150 |
| PA27.2 | Sistem gerektiğinde tam sayım yerine yaklaşık sayım verir. | Büyük Öğe tablosunda sayım isteği tabloyu baştan sona taramaz. | G-150 |
| PA27.3 | Sistem büyük alt tabloyu ayrı uçtan sayfalı verir. | Büyük alt tablonun satırları ayrı uçtan sayfa sayfa gelir. | G-150 |
| PA27.4 | Geliştirici indeksi, yani arama dizinini sorgu planına bakarak seçer. | Yavaş sorgu günlüğünde liste uçları için plan kanıtı bulunur. | G-150 |
| PA27.5 | Sistem her özel alana kendiliğinden indeks vermez. | Yeni özel alan eklenince tabloda yeni indeks oluşmaz. | G-150 |
| PA27.6 | Sistem değişiklik kayıtlarını hız için kapatmaz. | Öğe kaydı güncellenince değişiklik kaydı oluşur. | G-150 |

### Hikâye PA28: panelin açılış hızı

Kullanıcı olarak panelin yavaş bağlantıda da çabuk açılmasını istiyorum. Böylece telefonda beklemem.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PA28.1 | Panel yalnız kurulu uygulamaların modülünü yükler. | Kurulu olmayan uygulamanın dosyası ağ isteklerinde görünmez. | G-66 |
| PA28.2 | Kabul hattı ilk yüklenen betiğin boyutunu ölçer. | Sıkıştırılmış ilk yük 300 KB'ı aşınca hat kalır. | G-66 |
| PA28.3 | Kabul hattı en büyük içeriğin görünme süresini Lighthouse ile ölçer. | 4G koşulunda süre 2,5 saniyeyi aşınca hat kalır. | G-66 |

### PA yeteneğinden ayrılan parçalar

- G-66 içindeki yapay zekâ kenar paneli paketi ve `@ant-design/x` bileşenleri yapay zekâ fazına gider.
- G-66 içindeki sektöre özel uygulama paketleri sonraki fazlara gider.
- G-93 içindeki yapay zekâ paneli düğmesi, sağ panelin içeriği ve komut paletindeki yapay zekâ komutu yapay zekâ fazına gider.
- G-93 içindeki takım ve site değiştirici sonraki fazlara gider.
- G-93 içindeki genel arama, komut paleti ve bildirim sayacı sonraki fazlara gider.
- G-63 içindeki kiracı değişiminde tarayıcı deposunu silme işi, site değiştiriciyle birlikte sonraki fazlara gider.
- G-75 içindeki Keycloak dönüşü ekranı kimlik ürünü bağlantısı fazına gider.
- G-75 içindeki takım ya da site seçimi ve deneme başlatma ekranları sonraki fazlara gider.
- G-75 içindeki Press mağaza ekranı ve ortak panel alan adı sonraki fazlara gider.
- G-75 içindeki faturalama ekranı ödeme fazına gider.
- G-68 içindeki Press için ikinci sunucu adresi sonraki fazlara gider.
- G-68 içindeki canlı bağlantı olayları sonraki fazlara gider.
- G-70 içindeki kayıtlı görünüm, kanban ve takvim görünümleri sonraki fazlara gider.
- G-70 içindeki toplu silme, atama, etiketleme ve dışa aktarma sonraki fazlara gider.
- G-71 içindeki atama, etiket, paylaşım ve takip bölümleri sonraki fazlara gider.
- G-74 içindeki aktivasyon yolculuğu testi sonraki fazlara gider.
- G-74 içindeki ödeme yolculuğu testi ödeme fazına gider.
- G-94 içindeki rapor ve gösterge ekranı bağlantıları sonraki fazlara gider.
- G-94 içindeki mağaza girişi ve aktivasyondan sonra menüyü yeniden çekme işi sonraki fazlara gider.
- G-123 içindeki sektöre özel örnek ekranların davranış tablosu sonraki fazlara gider.
- G-132 içindeki takım yolları ve faturalama adresi ödeme fazına gider.
- G-132 içindeki çalışan ve kişi kayıt türlerinin vekil kimliği sonraki fazlara gider.
- G-132 içindeki Türkiye'ye özgü kimlik ve vergi numarası deseni Türkiye paketine gider.
- G-69 içindeki sabit Türkçe tarih dili Türkiye paketine gider.

## Yetenek IK: İşlem kaydı ve kişisel veri

Bu yetenekte 2 eski kalem vardır: G-52, G-64.

### Hikâye IK1: gizlilik ayarları

Operatör olarak her sitenin gizlilik ayarlarının baştan doğru gelmesini istiyorum. Böylece kişisel veri istemeden dışarı çıkmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IK1.1 | Kullanım verisi gönderimi (`enable_telemetry`) kapatılır. | Yeni sitede `enable_telemetry` değeri 0 görünür. | G-52 |
| IK1.2 | Hata ayrıntısının kullanıcıya gösterimi kapatılır. | Hata alan kullanıcı ekranda kod ayrıntısı görmez. | G-52 |
| IK1.3 | Sistem programdan gelen her isteği (API isteği) kayda yazar. | Bir API isteğinden sonra istek kaydında yeni satır oluşur. | G-52 |
| IK1.4 | Kalıcı temizliği yalnız yönetici elle başlatır. | Sistem yönetici başlatmadan kalıcı silme yapmaz. | G-52 |

### Hikâye IK2: kayıt saklama süreleri

Operatör olarak her kayıt türünün belli bir süre saklanmasını istiyorum. Böylece eski kişisel veri gereğinden uzun tutulmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IK2.1 | Activity Log ve Access Log kayıtları 365 gün saklanır. | Temizlikten sonra bu iki türde 365 günden eski kayıt kalmaz. | G-52, G-64 |
| IK2.2 | Ayrı temizlik işi Permission Log ve Deleted Document kayıtlarını 365 gün saklar. | Temizlikten sonra bu iki türde 365 günden eski kayıt kalmaz. | G-52, G-64 |
| IK2.3 | API Request Log, View Log ve Route History 90 gün saklanır. | Temizlikten sonra bu üç türde 90 günden eski kayıt kalmaz. | G-52 |
| IK2.4 | Integration Request ve Webhook Request Log 90 gün saklanır. | Temizlikten sonra bu iki türde 90 günden eski kayıt kalmaz. | G-52 |
| IK2.5 | Error Log, Email Queue ve OAuth Bearer Token 30 gün saklanır. | Temizlikten sonra bu üç türde 30 günden eski kayıt kalmaz. | G-52 |
| IK2.6 | Scheduled Job Log ve Prepared Report 14 gün saklanır. | Temizlikten sonra bu iki türde 14 günden eski kayıt kalmaz. | G-52 |

### Hikâye IK3: kişisel veri talepleri

Kullanıcı olarak kişisel verimi indirmek ve verimin silinmesini istemek istiyorum. Böylece verim üzerinde söz sahibi olurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IK3.1 | Kişisel veri indirme talebi açılır. | Kullanıcı talepten sonra kendi verisinin dosyasını indirir. | G-52 |
| IK3.2 | Kişisel veri silme talebi açılır. | Talep onaylanınca kullanıcının kişisel alanları silinmiş görünür. | G-52 |
| IK3.3 | Örnek uygulama kişisel veri alanlarını (`user_data_fields`) bildirir. | İndirilen dosya kullanıcının Koleksiyon ve Öğe kayıtlarını içerir. | G-52 |

### Hikâye IK4: işlem kaydı ve sürüm kaydı

Kiracı yöneticisi olarak kayıtlarda kimin neyi değiştirdiğini görmek istiyorum. Böylece bir hata olursa hatanın kaynağını bulurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IK4.1 | Koleksiyon ve Öğe kayıt türlerinde değişiklik izleme açılır. | Öğe kaydı değişince eski ve yeni değer sürüm kaydında görünür. | G-52, G-64 |
| IK4.2 | Panel kiracı yöneticisine işlem kaydı görüntüleyicisini sunar. | Kiracı yöneticisi bir Öğe kaydının değişiklik geçmişini panelde görür. | G-64 |
| IK4.3 | Görüntüleyici giriş ve hareket kayıtlarını listeler. | Kiracı yöneticisi son girişleri kullanıcı ve tarihle listede görür. | G-64 |

### IK yeteneğinden ayrılan parçalar

- G-64: Yapay zekâ işlem kaydı (`AI Action Log`) yapay zekâ fazına gider.
- G-64: Model, token ve maliyet kaydı (`AI Usage Log`) yapay zekâ fazına gider.
- G-52: Konuşma içeriğinin saklanmaması kuralı yapay zekâ fazına gider.
- G-52: Konuşma bağının 90 gün sonra silinmesi yapay zekâ fazına gider.
- G-52: Sıkı kullanıcı izni ayarı (`apply_strict_user_permissions`) ürün kararını bekler. Karar verilmeden görev yazılmadı.
- G-64: Görüntüleme izleme ayarı (`track_views`) ürün kararını bekler. Karar verilmeden görev yazılmadı.

## Yetenek Y: Yedek ve geri dönüş

Bu yetenekte 4 eski kalem vardır: G-5, G-37, G-49, G-114.

### Hikâye Y1: şifreli yedek

Operatör olarak her sitenin yedeğinin şifreli olmasını istiyorum. Böylece yedeği ele geçiren kişi veriyi okuyamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| Y1.1 | Yeni sitede yedek şifreleme ayarı açılır. | Yeni açılan sitede ayar açık görünür. | G-49 |
| Y1.2 | Her site kendi yedek anahtarını alır. | İki sitenin anahtarı birbirinden farklıdır. | G-49 |
| Y1.3 | Sistem anahtarın biçimini site kaydedilirken denetler. | Sistem bozuk anahtarlı kaydı reddeder. | G-49 |
| Y1.4 | Şifreli yedek canlıya eş ortamda açılır. | Deneme betiği yedeği açar ve 0 bulgu verir. | G-49 |
| Y1.5 | Press veritabanının yedeği ayrı şifrelenir. | Şifreli dosya iki ayrı konumda listelenir. | G-49 |

### Hikâye Y2: başka konumda yedek

Operatör olarak yedeğin başka bir konumda da durmasını istiyorum. Böylece sunucu bozulursa veri kaybolmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| Y2.1 | Yedek deposu Press ayarına tanımlanır. | Depo Press ayarında görünür. | G-5 |
| Y2.2 | Yükleme aracı S3 uyumlu depoya yükler. | 5 GB'tan büyük yedek yüklenir ve indirilir. | G-5 |
| Y2.3 | Saklama düzeni ayarlanır. | Ayar 7 günlük, 4 haftalık ve 12 aylık yedek tutar. | G-5 |
| Y2.4 | Yedek ikinci konuma kopyalanır. | Aynı dosya ikinci konumda listelenir. | G-5 |
| Y2.5 | Yedek saatleri ayarlanır. | Yedek, ayarlanan saat aralığında alınır. | G-5 |

### Hikâye Y3: yedekten geri yükleme

Operatör olarak siteyi yedekten geri yüklemek istiyorum. Böylece bir kaza olursa site geri gelir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| Y3.1 | Geri yükleme betiği şifreli yedeği adından bulur. | Betik doğru dosyayı seçer, yanlış dosyada açık nedenle durur. | G-37 |
| Y3.2 | Geri yükleme canlıya eş ortamda denenir. | Geri gelen sitedeki kayıt sayısı yedekle aynıdır. | G-37 |
| Y3.3 | Eksik yedek uyarısı açılır. | Yedeği olmayan site için uyarı oluşur. | G-37 |
| Y3.4 | Operatör geri yükleme denemesini tek komutla başlatır. | Komut bir deneme raporu üretir. | G-37 |

### Hikâye Y4: arıza anı için yazılı adımlar

Operatör olarak arıza anında izleyeceğim yazılı adımları istiyorum. Böylece sistemi en çok 8 saatte geri getiririm.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| Y4.1 | Yedekten geri yükleme adımları yazılır. | Başka bir kişi yalnız belgeyi izleyerek siteyi geri yükler. | G-114 |
| Y4.2 | Önceki sürüme dönüş adımları yazılır ve denenir. | Bozuk dağıtımdan sonra site önceki sürümde açılır. | G-114 |
| Y4.3 | Press'in kaybı durumu yazılır ve bir kez denenir. | Deneme sonunda Press yedekten ayağa kalkar. | G-114 |
| Y4.4 | Hedef süreler belgeye yazılır. | Belgede en çok 24 saatlik veri kaybı ve 8 saatlik dönüş yazar. | G-114 |

### Y yeteneğinden ayrılan parçalar

Eski kalemlerin üç parçası bu yeteneğe girmedi.

- Müşterinin yedeğini panelden indirmesi “Kiracıyı kapatma” yeteneğine gider.
- Keycloak veritabanının yedeği kimlik ürünü bağlantısı fazına gider.
- Yapay zekâ servisinin veritabanı yedeği yapay zekâ fazına gider.

## Yetenek GU: Güvenlik ve gizli bilgiler

Bu yetenekte 6 eski kalem vardır: G-40, G-112, G-142, G-143, G-145, G-146.

### Hikâye GU1: kiracı sitesinde kapalı geliştirici araçları

Operatör olarak kiracı sitelerinde geliştirici araçlarının kapalı olmasını istiyorum. Böylece hiç kimse sunucuda kendi kodunu çalıştıramaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU1.1 | Kiracı sunucularında geliştirici modu kapatılır. | Sistem geliştirici modu açık ayarı kiracı sunucusunda reddeder. | G-40 |
| GU1.2 | Kiracı sunucularında sunucu betiği özelliği kapatılır. | Kiracı sitesinde yeni sunucu betiği kaydedilemez. | G-40 |
| GU1.3 | Sistem konsolu ve test adresleri kapatılır. | Konsol ve test adresine gelen istek reddedilir. | G-40 |
| GU1.4 | Kayıt türü değişikliği yalnız uygulama dosyasından gelir. | Kiracı sitesinin ekranında yeni kayıt türü oluşturulamaz. | G-40 |
| GU1.5 | Kiracının alan özelleştirmesi kendi site veritabanında kalır. | Bir kiracının eklediği alan öteki kiracının sitesinde görünmez. | G-40 |

### Hikâye GU2: gizli değerlerin saklanması

DevOps sorumlusu olarak gizli değerlerin depoya yazılmamasını istiyorum. Böylece depoyu okuyan kişi parolaları göremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU2.2 | Otomatik denetim hattı gizli değerleri kendi gizli kasasından alır. | Depodaki iş akışı dosyasında açık gizli değer bulunmaz. | G-112 |
| GU2.3 | Sunucudaki ortam dosyası şifreli tutulur. | Diskteki ortam dosyası anahtar olmadan okunamaz. | G-112 |
| GU2.4 | E-posta gönderim anahtarı 90 günde bir yenilenir. | Yenileme kaydındaki son yenileme 90 günden yenidir. | G-112 |
| GU2.5 | Tarama aracı kayıt öncesinde gizli değer arar. | Araç gizli değer taşıyan yerel kaydı reddeder. | G-112 |

### Hikâye GU4: güvenlik duyurularının izlenmesi

DevOps sorumlusu olarak güvenlik duyurularını düzenli izlemek istiyorum. Böylece bilinen bir açık sistemde yamasız kalmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU4.1 | Dağıtılan her bileşenin duyuru kaynakları izleme listesine yazılır. | Liste her bileşen için en az bir duyuru kaynağı gösterir. | G-142 |
| GU4.2 | Her duyuru beş ölçütle değerlendirilir. | Değerlendirme kaydı beş ölçütün her birini dolu gösterir. | G-142 |
| GU4.3 | Karar üç seçenekten biriyle kayda geçer. | Her yüksek ve kritik duyurunun bir karar kaydı bulunur. | G-142 |
| GU4.4 | Uygulanamaz kararına sürüm ve ayar kanıtı eklenir. | Her uygulanamaz kararı sürüm ve ayar kanıtı taşır. | G-142 |
| GU4.5 | Acil yama adımları olağan yükseltme takviminden ayrı yazılır. | Acil yama olağan takvim beklenmeden canlıya çıkar. | G-142 |
| GU4.6 | Yama hedef süreleri ürün sahibinin onayıyla belgeye yazılır. | Belgede ürün sahibinin onayladığı hedef süreler yazar. | G-142 |

### Hikâye GU5: sunucu adreslerinin izin listesi

Operatör olarak yalnız gerekli sunucu adreslerinin açık olmasını istiyorum. Böylece saldırgan kullanılmayan bir adresten içeri giremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU5.1 | Kullanılan sunucu adresleri erişim günlüğü ve kod taramasıyla listelenir. | Liste her adres için onu kullanan ekranı ya da bağlantıyı gösterir. | G-143 |
| GU5.2 | Gerekli yönetim paneli adresleri platformun kendi adreslerine taşınır. | Arama kutusu platformun kendi adresi üzerinden sonuç getirir. | G-143 |
| GU5.3 | Taşınmayan adres gerekçesiyle izin listesine yazılır. | İzin listesindeki her adresin yanında gerekçe yazar. | G-143 |
| GU5.4 | Ön sunucu izin listesini önce gözlem kipinde uygular. | Gözlem kipinde liste dışı istek engellenmez ve günlüğe yazılır. | G-143 |
| GU5.5 | Ön sunucu liste dışı yöntem adresini reddeder. | Liste dışı adrese gelen istek 403 yanıtı alır. | G-143 |
| GU5.7 | İzin listesi değişikliği test içeren değişiklik isteğiyle yapılır. | Testsiz liste değişikliği otomatik denetimde kalır. | G-143 |

### Hikâye GU6: zararlı içeriğin temizlenmesi

Kullanıcı olarak başkasının yazdığı içeriğin temizlenmesini istiyorum. Böylece zararlı kod benim adıma işlem yapamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU6.1 | Sunucu zengin metni ve yorumu kaydederken temizler. | Kaydedilen yorumda betik etiketi bulunmaz. | G-145 |
| GU6.2 | Tarayıcı zengin metni ve yorumu izin listesiyle temizler. | Ekranda yalnız izin listesindeki etiketler gösterilir. | G-145 |
| GU6.3 | Ham içerik yalnız `SafeHtml` adlı tek bileşenden ekrana basılır. | Denetim başka yerdeki ham içerik kullanımını reddeder. | G-145 |
| GU6.4 | Saldırı örnekleri testi yazılır. | Test kümesindeki hiçbir saldırı örneği tarayıcıda betik çalıştırmaz. | G-145 |

### Hikâye GU7: güvenlik başlıkları

DevOps sorumlusu olarak tarayıcıya hangi kodun çalışacağını söyleyen güvenlik başlıklarını istiyorum. Böylece sayfaya sızan yabancı kod çalışmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU7.1 | Sunucu içerik güvenlik başlığını tek kullanımlık değerle gönderir. | Tek kullanımlık değeri taşımayan betik tarayıcıda çalışmaz. | G-145 |
| GU7.2 | Başlık nesne gömmeyi, temel adres değişimini ve yabancı çerçeveyi kapatır. | Yanıt başlığı üç kısıtın üçünü de taşır. | G-145 |
| GU7.3 | Başlık önce rapor kipinde yayınlanır. | Rapor kipinde ihlal engellenmez ve rapor olarak toplanır. | G-145 |
| GU7.4 | İhlal raporu sıfıra inince başlık zorunlu kipe alınır. | Zorunlu kipte kurala uymayan betik engellenir. | G-145 |
| GU7.5 | Destekleyen tarayıcılarda güvenilir tür kuralı açılır. | Destekleyen tarayıcıda ham metinle betik ataması hata verir. | G-145 |

### Hikâye GU8: dış adres koruması

Operatör olarak sunucunun güvensiz adrese bağlanmamasını istiyorum. Böylece saldırgan sunucuyu iç ağa istek atmak için kullanamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| GU8.1 | Dış adres isteği yalnız izinli adres türlerini kabul eder. | Sistem `file` türündeki adres isteğini reddeder. | G-146 |
| GU8.2 | Sistem ad çözümünden sonra özel, yerel ve üst veri adreslerini reddeder. | Özel ağ adresine çözülen istek reddedilir. | G-146 |
| GU8.3 | Yönlendirme izleme varsayılan olarak kapalı gelir. | Sistem yönlendirme yanıtı veren adresi izlemez. | G-146 |
| GU8.4 | Sistem izin verilen her yönlendirmede adresi yeniden denetler. | Özel adrese giden yönlendirme zinciri reddedilir. | G-146 |
| GU8.5 | Koruma PDF üretimi, sayfa getirme ve dış bildirim yollarına bağlanır. | Üç yolun her birinde özel adres isteği reddedilir. | G-146 |
| GU8.6 | Ad çözümünü sonradan değiştiren saldırı için test yazılır. | Ad çözümü sonradan özel adrese dönen istek reddedilir. | G-146 |
| GU8.7 | Uygulama sunucusunun dışarı çıkışı izin listesiyle sınırlanır. | Liste dışı adrese çıkan bağlantı ağ katmanında reddedilir. | G-146 |

### GU yeteneğinden ayrılan parçalar

- G-40 içindeki ileri düzey kiracılar için özel sunucu planı sonraki fazlara gider.
- G-112 içindeki Keycloak istemci anahtarı ve istemci açma adımları kimlik ürünü bağlantısı fazına gider.
- G-112 içindeki iyzico anahtarının yenilenmesi ödeme fazına gider.
- G-112 içindeki model sağlayıcı anahtarının yenilenmesi yapay zekâ fazına gider.
- G-142 içindeki Keycloak duyurularının izlenmesi kimlik ürünü bağlantısı fazına gider.
- G-142 içindeki ERPNext, HRMS, CRM ve Helpdesk duyurularının izlenmesi platform dışı, sektör ürünüdür.
- G-143 içindeki MCP adreslerinin envanteri yapay zekâ fazına gider.
- G-145 içindeki e-posta ve yazdırma önizlemesi temizliği sonraki fazlara gider.
- G-145 içindeki yazdırma önizlemesinin yalıtılmış çerçevesi sonraki fazlara gider.
- G-146 içindeki PDF işleyicinin ayrı kapta çalışması sonraki fazlara gider.

## Yetenek AL: Altyapı ve ortamlar

Bu yetenekte 9 eski kalem vardır: G-1, G-2, G-3, G-4, G-6, G-50, G-54, G-55, G-110.

### Hikâye AL1: sabit Press sürümü

DevOps sorumlusu olarak siteleri kuran Press yazılımının sabit bir sürümde kalmasını istiyorum. Böylece yeni bir sürüm kurulumu habersiz bozmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL1.1 | Press sürümü v0.154.1 olarak sabitlenir. | Kurulu Press sürüm sorgusunda v0.154.1 yazar. | G-1 |
| AL1.2 | Derleme her yamayı, yani kod düzeltmesini, uygulamadan önce dener. | Tutmayan yama derlemeyi durdurur. | G-1 |
| AL1.3 | Press'in sunucu kurma akışı Frappe 16 üzerinde denenir. | Akış deneme sunucusunu hatasız kurar. | G-1 |
| AL1.4 | Yeni Press sürümü önce son kabul ortamı olan rc'de denenir. | rc ortamındaki Press'te `bench migrate` komutu hatasız biter. | G-1 |

### Hikâye AL2: kiracı adresleri

DevOps sorumlusu olarak her kiracı sitesinin kök alan altında adres almasını istiyorum. Böylece her kiracı siteye kendi adresinden girer.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL2.1 | Kiracı kök alanının kaydı alan adı panelinde açılır. | Ad sorgusu `app.{{BRAND_DOMAIN}}` için sunucunun adresini döndürür. | G-2 |
| AL2.2 | Yeni kiracı sitesi kök alanın altında adres alır. | Yeni sitenin adresi `&lt;kiracı&gt;.app.{{BRAND_DOMAIN}}` biçimindedir. | G-2 |
| AL2.3 | Press'in `press.` adı ana alan bölgesinde tanımlanır. | Ad sorgusu `press.` adı için sunucunun adresini döndürür. | G-2 |

### Hikâye AL3: yayın zincirinin sunucu kayıtları

DevOps sorumlusu olarak yayın zincirindeki sunucuların Press'te kayıtlı olmasını istiyorum. Böylece Press derlemeyi ve siteleri doğru sunucuya gönderir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL3.1 | Sunucu kümeleri sağlayıcı türüyle Press'e kaydedilir. | Fiziksel sunucunun kümesi “Generic”, bulut sunucusunun kümesi “Hetzner” görünür. | G-3 |
| AL3.2 | Proxy sunucusu, yani istekleri karşılayan ön sunucu, Press'e kaydedilir. | Press listesinde `n1` adlı proxy sunucusu etkin görünür. | G-3 |
| AL3.3 | Uygulama sunucusu yeni siteler için işaretlenir. | `f1` sunucusunda “yeni sitelerde kullan” ayarı açık görünür. | G-3 |
| AL3.4 | Derleme sunucusu x86_64 türüyle Press'e kaydedilir. | Derleme sunucusunda “derlemede kullan” ayarı açık görünür. | G-3 |
| AL3.5 | Veritabanı sunucusu Press'e kaydedilir. | Press listesinde `m1` adlı veritabanı sunucusu etkin görünür. | G-3 |
| AL3.6 | İmaj deposu, yani paketlenmiş uygulamaların durduğu sunucu, Press'e kaydedilir. | Press listesinde `r1` adlı imaj deposu sunucusu etkin görünür. | G-3 |

### Hikâye AL4: izleme ve günlük sunucu kayıtları

DevOps sorumlusu olarak izleme ve günlük sunucularının Press'te kayıtlı olmasını istiyorum. Böylece Press ölçümleri ve günlükleri bu sunuculara yollar.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL4.1 | İzleme sunucusu Press'e kaydedilir. | Press listesinde izleme sunucusu etkin görünür. | G-3 |
| AL4.2 | Günlük sunucusu Press'e kaydedilir. | Press listesinde günlük sunucusu etkin görünür. | G-3 |

### Hikâye AL5: Press temel ayarları

DevOps sorumlusu olarak Press'in temel ayarlarının dolu olmasını istiyorum. Böylece Press site açarken eksik ayar yüzünden durmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL5.1 | Varsayılan alan adı ve küme Press ayarına yazılır. | Press ayarında alan adı ve küme alanları dolu görünür. | G-4 |
| AL5.2 | İmaj deposunun adresi, ad alanı ve giriş bilgisi yazılır. | Press deneme imajını depoya yükler. | G-4 |
| AL5.3 | Derleme, izleme ve günlük sunucuları Press ayarında seçilir. | Press ayarında üç sunucu alanı da dolu görünür. | G-4 |
| AL5.4 | Sertifika dizini, kayıt e-postası, anahtar boyutu ve yenileme kuyruğu yazılır. | Press ayarında dört sertifika alanı da dolu görünür. | G-4 |
| AL5.5 | Canlı iş güncellemesi ayarı açılır. | Press ayarında `realtime_job_updates` değeri 1 görünür. | G-4 |
| AL5.6 | Site havuzu ayarı belirlenir. | Press ayarında site havuzu alanı seçilen değeri gösterir. | G-4 |
| AL5.7 | Google ile giriş ayarı kapatılır. | Press giriş ekranında Google ile giriş düğmesi görünmez. | G-4 |

### Hikâye AL6: sunucuya güvenli giriş

DevOps sorumlusu olarak sunuculara yalnız yetkili kişilerin girmesini istiyorum. Böylece yabancı bir kişi sunucuda komut çalıştıramaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL6.1 | Uzaktan giriş, yani SSH, ara sunucudan ve imzalı sertifikayla yapılır. | Sunucu sertifikasız SSH girişini reddeder. | G-6 |
| AL6.2 | Press'in SSH sertleştirme adımı sunuculara uygulanır. | Sertleştirme adımı her sunucuda hatasız biter. | G-6 |
| AL6.3 | Hatalı girişleri engelleyen fail2ban aracı sunuculara kurulur. | Sunucu art arda hatalı giriş yapan adresi engeller. | G-6 |
| AL6.4 | İşlem kaydı tutan auditd aracı sunuculara kurulur. | Sunucuda çalışan komut auditd kaydında görünür. | G-6 |

### Hikâye AL7: kapalı ağ

DevOps sorumlusu olarak sunucuların yalnız gereken kapılarının açık olmasını istiyorum. Böylece Press ve veritabanı internetten doğrudan görünmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL7.1 | Ön sunucuya nginx ve proxysql kurulur. | Site isteği ve veritabanı bağlantısı ön sunucudan geçer. | G-6 |
| AL7.2 | Sunucular arasında wireguard özel ağı kurulur. | Sunucular birbirine özel ağ adresinden ulaşır. | G-6 |
| AL7.3 | Güvenlik duvarı gereksiz kapıları kapatır. | Dış tarama yalnız izinli kapıları açık gösterir. | G-6 |
| AL7.4 | Press ve canlı bağlantı kapısı yalnız özel ağa açılır. | Press adresi özel ağın dışından açılmaz. | G-6 |
| AL7.5 | Güvenlik duvarı kuralları Press'te kayıt olarak tutulur. | Her sunucunun güvenlik duvarı kaydı Press'te görünür. | G-6 |

### Hikâye AL8: işçi sayıları

DevOps sorumlusu olarak yayın grubunun, yani aynı sürümü kullanan site kümesinin, işçi sayılarını ayarlamak istiyorum. Böylece siteler yük altında yanıt verir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL8.1 | Web işçisi sayısı en az 2, en çok 8 olur. | Yayın grubu kaydında web işçisi sınırları 2 ve 8 görünür. | G-50 |
| AL8.2 | Arka plan işçisi sayısı en az 2, en çok 6 olur. | Yayın grubu kaydında arka plan işçisi sınırları 2 ve 6 görünür. | G-50 |
| AL8.3 | Web işçisinin türü ve iş parçacığı sayısı birlikte seçilir. | Çalışan web işçisi `gthread` türünde ve 2 iş parçacığıyla açılır. | G-50 |
| AL8.4 | Arka plan işleri için işçi havuzu açılır. | Yayın grubu kaydında `use_rq_workerpool` değeri 1 görünür. | G-50 |
| AL8.5 | Sitelerin çalıştığı kurulumda, yani bench'te, otomatik işçi ayarı açılır. | Bench kaydında `auto_scale_workers` değeri 1 görünür. | G-50 |

### Hikâye AL9: kuyruklar ve zamanlayıcı

DevOps sorumlusu olarak arka plan işlerinin kuyruklarını ve zamanlayıcıyı ayarlamak istiyorum. Böylece uzun işler yarıda kesilmez ve zamanlı işler kaçmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL9.1 | Varsayılan ve kısa iş kuyrukları birleştirilir. | Yayın grubu kaydında kuyruk birleştirme ayarı 1 görünür. | G-50 |
| AL9.2 | Zamanlayıcının denetim aralığı 60 olarak ayarlanır. | Ortak site ayarında `scheduler_tick_interval` değeri 60 görünür. | G-50 |
| AL9.3 | Uzun iş kuyruğunun süre sınırı 3000 olarak ayarlanır. | Ortak site ayarında uzun kuyruğun süre sınırı 3000 görünür. | G-50 |
| AL9.4 | Raporlar için ayrı bir kuyruk açılır. | İşçi listesinde `reports` kuyruğunu dinleyen işçi görünür. | G-50 |
| AL9.5 | Sistem her yeni sitede zamanlayıcının açık olduğunu denetler. | Yeni açılan sitede zamanlayıcı ayarı açık görünür. | G-50 |

### Hikâye AL10: dal ve güncelleme düzeni

DevOps sorumlusu olarak uygulamaların sabit dalda kalmasını ve güncellemenin elle yapılmasını istiyorum. Böylece siteler habersiz güncellenmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL10.1 | Yayın grubundaki her uygulamanın dalı sabit yazılır. | Frappe kaynağının dalı kayıtta `version-16` görünür. | G-54 |
| AL10.2 | Sitelerde otomatik güncelleme ilk 6 ay kapalı tutulur. | Yeni sitede otomatik güncellemeyi atlama ayarı açık görünür. | G-54 |
| AL10.3 | Haftalık elle yayın penceresi belirlenir. | Yayın belgesinde haftalık pencerenin günü ve saati yazar. | G-54 |

### Hikâye AL11: sabit derleme araçları

DevOps sorumlusu olarak derleme araçlarının sabit sürümde kalmasını istiyorum. Böylece her derleme aynı sonucu verir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL11.1 | Python 3.14 ve Node 24.12.0 sürümleri sabitlenir. | İlk derlemede Python 3.14 çözülür ve `node -v` çıktısı 24 ile başlar. | G-54 |
| AL11.2 | PDF aracı 0.12.6, bench 5.31.0, pip 25.3 ve nvm 0.39 sürümleri sabitlenir. | Bağımlılık kaydı bu dört aracı yazılan sürümlerle gösterir. | G-54 |
| AL11.3 | “Version 16” varsayılan Frappe sürümü yapılır. | Yeni yayın grubu “Version 16” sürümüyle açılır. | G-54 |
| AL11.4 | Saat dilimi ve dil ortam değişkenleri ayardan seçilen değerle yazılır. | Çalışan uygulamada `TZ` ve `LANG` seçilen değeri gösterir. | G-54 |
| AL11.5 | Derlemede uygulama önbelleği açılır. | Yayın grubu kaydında `use_app_cache` değeri 1 görünür. | G-54 |
| AL11.6 | Yalnız değişeni derleyen fark derlemesi açılır. | Yayın grubu kaydında `use_delta_builds` değeri 1 görünür. | G-54 |

### Hikâye AL12: veritabanı ayarları

DevOps sorumlusu olarak veritabanı sunucusunun ayarlarını Press kaydından yönetmek istiyorum. Böylece veritabanının belleği ve bağlantıları yüke yeter.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL12.1 | Veritabanı bellek havuzu RAM'in %60 ile %70'i arasına ayarlanır. | `SHOW GLOBAL VARIABLES` çıktısı ayarlanan havuz değerini gösterir. | G-55 |
| AL12.2 | En çok bağlantı sayısı toplam işçi ihtiyacına göre ayarlanır. | Değer, işçi çarpı iş parçacığı artı arka plan toplamından küçük değildir. | G-55 |
| AL12.3 | Geçici tablo boyutu ayarlanır. | `SHOW GLOBAL VARIABLES` çıktısı ayarlanan `tmp_table_size` değerini gösterir. | G-55 |
| AL12.4 | Performans şeması açılır. | Veritabanı sunucusu kaydında performans şeması ayarı 1 görünür. | G-55 |
| AL12.5 | Bellek sınırları ve jemalloc bellek yöneticisi ayarlanır. | Veritabanı süreci jemalloc ile çalışır. | G-55 |

### Hikâye AL13: veri kurtarma ve veritabanı denetimi

DevOps sorumlusu olarak veritabanındaki işlemlerin kaydını ve yedeğini istiyorum. Böylece bir kazadan sonra son işlemler geri gelir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL13.1 | Fiziksel yedek ayarı açılır. | Veritabanı sunucusu kaydında fiziksel yedek ayarı açık görünür. | G-55 |
| AL13.2 | İşlem günlüğünün, yani binlog'un, saklama günü ayarlanır. | Veritabanı sunucusu kaydında binlog saklama günü dolu görünür. | G-55 |
| AL13.3 | Binlog dizinlenir ve yedek deposuna yüklenir. | Yedek deposunda binlog dosyaları listelenir. | G-55 |
| AL13.4 | Binlog'dan geri kazanım bir deneme sitesinde denenir. | Deneme son 1 saatlik işlemi geri getirir. | G-55 |
| AL13.5 | Felaket anı için veritabanı kopyası kurulur. | Ana veritabanına yazılan kayıt kopyada da görünür. | G-55 |
| AL13.6 | Veritabanı denetim günlüğü yalnız yazma işlemleri için açılır. | Günlük yazma işlemini kaydeder, okuma işlemini kaydetmez. | G-55 |
| AL13.7 | Denetim günlüğü 365 gün saklanır. | Veritabanı sunucusu kaydında saklama süresi 365 gün görünür. | G-55 |

### Hikâye AL14: yerel geliştirme ortamı

Geliştirici olarak ürünü kendi bilgisayarımda Colima aracıyla çalıştırmak istiyorum. Böylece değişikliği sunucuya göndermeden denerim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL14.1 | Yerel ortam Colima'da Frappe 16, MariaDB ve Redis ile kalkar. | Tarayıcı yerel sitenin giriş sayfasını açar. | G-110 |
| AL14.2 | Press için ayrı bir yerel Frappe 16 kurulumu açılır. | Yerel Press giriş sayfası ayrı adreste açılır. | G-110 |

### Hikâye AL15: canlı ortamlar

DevOps sorumlusu olarak alpha, beta, rc ve prod adlı dört ayrı canlı ortam istiyorum. Böylece her sürüm müşteriye çıkmadan önce sırayla denenir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| AL15.1 | Canlı sunuculara Docker Engine kurulur. | `docker version` her canlı sunucuda sunucu sürümünü yazar. | G-110 |
| AL15.2 | Alpha ortamı ayrı bir Docker Compose projesi olarak kurulur. | Alpha ortamı ana daldaki son kodla açılır. | G-110 |
| AL15.3 | Beta ortamı alpha ile aynı sunucuda ayrı proje olarak kurulur. | Alpha ve beta aynı sunucuda iki ayrı proje olarak listelenir. | G-110 |
| AL15.4 | Rc ortamı prod ile aynı tipte ayrı bir sunucuda kurulur. | Rc sunucusunun tipi prod sunucusunun tipiyle aynıdır. | G-110 |
| AL15.5 | Prod ortamı kendi sunucusunda kurulur. | Prod ortamı rc ortamından ayrı bir sunucuda açılır. | G-110 |
| AL15.6 | Ortam farkları yalnız Press kayıtlarında ve ortam değişkenlerinde tutulur. | Dört ortamın kurulum dosyası aynıdır, yalnız ortam değişkenleri farklıdır. | G-110 |
| AL15.7 | Yayın aracı Jenkins geçişi alpha, beta, rc ve prod sırasıyla yapar. | Jenkins beta ortamından geçmemiş sürümü rc ortamına almaz. | G-110 |

### AL yeteneğinden ayrılan parçalar

- G-1: Yeni Press sürümü için etkinleştirme akışının uçtan uca testi sonraki fazlara gider.
- G-2: Route 53 devri, ad sunucusu devri ve Route 53 ile kök alan kaydı sonraki fazlara gider.
- G-2: Route 53 ile alınan joker sertifika sonraki fazlara gider.
- G-2: `panel.`, `operator.`, `ops.` ve `agent.` adları sonraki fazlara gider.
- G-4: Deneme sitesi sayısı, e-posta ön doğrulaması ve geçici e-posta yasağı sonraki fazlara gider. Bu ayarlar kendi kendine kayıt akışına aittir.
- G-4: Telegram ve e-posta bildirim alıcıları “İzleme ve uyarı” yeteneğinde IZ1 hikâyesine gider.
- G-6: Press'in panel adresine açılması sonraki fazlara gider.
- G-50: Yapay zekâ görevlerinin ayrı kuyruğu yapay zekâ fazına gider.
- G-54: `erpnext`, `hrms`, `webshop` ve `crm` uygulamalarının dal sabitleri sonraki fazlara gider.
- G-54: `payments` uygulamasının dal sabiti ödeme fazına gider.
- G-54: Sabit Türkiye saat dilimi ve Türkçe dil değeri Türkiye paketine gider.
- G-110: Yerel ortamdaki Keycloak servisi kimlik ürünü bağlantısı fazına gider.
- G-110: Yerel ortamdaki ajan servisi yapay zekâ fazına gider.

## Yetenek YA: Yayın ve kaynak takibi

Bu yetenekte 5 eski kalem vardır: G-14, G-111, G-118, G-126, G-128.

### Hikâye YA1: yayın grupları ve zamanlı dağıtım

DevOps sorumlusu olarak her uygulamanın kaynağını ve yayın gruplarını Press'te tanımlamak istiyorum. Böylece yeni sürüm sitelere belirli saatlerde ulaşır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA1.1 | Örnek uygulamanın kaydı ve kaynak kaydı GitHub bağlantısıyla açılır. | Press örnek uygulamanın son değişikliğini listeler. | G-14 |
| YA1.2 | Otomatik dağıtım yapan deneme yayın grubu açılır. | Yeni değişiklik gelince grup kendiliğinden derleme başlatır. | G-14 |
| YA1.3 | Prod yayın grubu açılır. | Prod yayın grubu Press listesinde görünür. | G-14 |
| YA1.4 | Prod yayın grubu zamanlanmış dağıtım listesine eklenir. | Dağıtım yalnız UTC 1 ile 5 ve 21 ile 23 saatleri arasında başlar. | G-14 |
| YA1.5 | Site kaydına güncelleme saati alanları yazılır. | Saati yazılan site yalnız o saatte güncellenir. | G-14 |
| YA1.6 | Bakım penceresi saatleri sözleşme metnine yazılır. | Sözleşme metninde UTC 1 ile 5 ve 21 ile 23 saatleri yazar. | G-14 |
| YA1.7 | Her depo `pyproject.toml` dosyasında Frappe sürüm aralığını taşır. | Dosyada Frappe aralığı `&gt;=16.0.0 &lt;17.0.0` olarak yazar. | G-14 |

### Hikâye YA2: kod denetimleri

Geliştirici olarak her değişikliğin GitHub Actions üzerindeki yayın hattında kendiliğinden denetlenmesini istiyorum. Böylece bozuk kod ana dala girmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA2.1 | Yayın hattı arka uç kodunu ruff aracıyla denetler. | Kural dışı kod taşıyan değişiklik kırmızı sonuç alır. | G-111 |
| YA2.2 | Yayın hattı arka uç testlerini MariaDB servisiyle çalıştırır. | Başarısız arka uç testi yayın hattını durdurur. | G-111 |
| YA2.3 | Yayın hattı çeviri dosyalarını derler. | Bozuk çeviri dosyası yayın hattını durdurur. | G-111 |
| YA2.4 | Yayın hattı ön yüz kodunda biçim ve tip denetimi yapar. | Tip hatası taşıyan değişiklik kırmızı sonuç alır. | G-111 |
| YA2.5 | Yayın hattı ön yüz birim testlerini çalıştırır. | Başarısız birim testi yayın hattını durdurur. | G-111 |
| YA2.6 | Yayın hattı tarayıcı testlerini Playwright aracıyla çalıştırır. | Yayın hattı her tarayıcı için ayrı test sonucu gösterir. | G-111 |

### Hikâye YA3: güvenlik kapıları

DevOps sorumlusu olarak yayın hattının açıklı bağımlılığı ve gizli değeri yakalamasını istiyorum. Böylece güvenlik açığı taşıyan sürüm yayına çıkmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA3.1 | Yayın hattı bağımlılıkları OSV, `npm audit` ve `pip-audit` ile tarar. | Bilinen açığı olan bağımlılık yayın hattını durdurur. | G-111 |
| YA3.2 | Yayın hattı koddaki gizli değerleri tarar. | Deneme gizli değeri taşıyan değişiklik kırmızı sonuç alır. | G-111 |
| YA3.3 | Hazır hat adımları tam değişiklik numarasına, yani commit SHA'sına, sabitlenir. | Hat dosyalarında etiketle çağrılan hazır adım sayısı 0'dır. | G-111 |
| YA3.4 | Yayın hattı her sürüm için bileşen listesi, yani SBOM, üretir. | Her sürümün yanında bir SBOM dosyası durur. | G-111 |
| YA3.5 | Yayın hattı Git yazar korumasını ve hook'ları atlamaz. | Hat dosyalarında `--no-verify` araması 0 sonuç verir. | G-111 |

### Hikâye YA4: ortamlara dağıtım

DevOps sorumlusu olarak sürümün ortamlara sırayla dağıtılmasını istiyorum. Böylece müşteri yalnız denenmiş sürümü görür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA4.1 | Etiket atılınca Press'te uygulama sürümü oluşur. | Yeni etiket Press'te yeni bir sürüm kaydı açar. | G-111 |
| YA4.2 | Yeni sürüm alpha ortamına kendiliğinden dağıtılır. | Alpha sitesi düğmeye basılmadan yeni sürümle açılır. | G-111 |
| YA4.3 | Jenkins düğmesi sürümü beta ortamına dağıtır. | Düğmeye basılınca beta sitesi yeni sürümle açılır. | G-111 |
| YA4.4 | Jenkins düğmesi sürümü rc ortamına dağıtır. | Düğmeye basılınca rc sitesi yeni sürümle açılır. | G-111 |
| YA4.5 | Prod dağıtımı yalnız rc ortamından geçen sürümü alır. | Rc ortamından geçmemiş sürüm prod dağıtımına girmez. | G-111 |

### Hikâye YA5: açık depo, lisans ve yazarlık

Geliştirici olarak her deponun görünürlük, lisans ve yazarlık kuralına uymasını istiyorum. Böylece açık kaynak kod yasal ve izlenebilir kalır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA5.1 | Platform depoları herkese açık yapılır. | Giriş yapmamış kişi depo sayfasını açar. | G-118 |
| YA5.2 | Yeni depo ve yeni uygulama MIT lisansıyla açılır. | Yeni deponun lisans dosyasında MIT metni yazar. | G-118 |
| YA5.3 | GPL ya da AGPL koda bağlanan uygulama kaynağın lisansını korur. | İstisna listesindeki uygulamanın lisans dosyası kaynağın lisansını yazar. | G-118 |
| YA5.4 | Kaynak dosyalara SPDX lisans başlığı eklenir. | SPDX başlığı olmayan kaynak dosya sayısı 0'dır. | G-118 |
| YA5.5 | Yayın hattına lisans taraması eklenir. | Uyumsuz lisanslı bağımlılık yayın hattını durdurur. | G-118 |
| YA5.6 | Depo gerçek `.env` dosyasını ve yedekleri yok sayar. | Git yeni `.env` dosyasını eklenecek dosyalar arasında göstermez. | G-118 |
| YA5.7 | Yazar koruması bot ortak yazarlı commit'i reddeder. | Bot ortak yazar satırı taşıyan commit oluşmaz. | G-118 |

### Hikâye YA6: uç nokta kaydı

Geliştirici olarak her özel uç noktanın, yani dışarıya açılan işlevin, sahibini bir kayıtta görmek istiyorum. Böylece sahipsiz uç nokta yayına çıkmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA6.1 | Her özel uç nokta kayıtta bir satır olarak yazılır. | Her satır durum, sahip, kimlik, izin, hata biçimi ve sürüm taşır. | G-126 |
| YA6.2 | Uç noktanın ad alanı sahibi uygulamanın adıyla aynı olur. | Kayıtta ad alanı sahibinden farklı olan satır sayısı 0'dır. | G-126 |
| YA6.3 | Her uygulama uç nokta listesini `api_manifest` olarak verir. | Uygulamanın listesi dışarıya açık bütün işlevlerini içerir. | G-126 |
| YA6.4 | Yayın hattı uygulamanın listesini kayıtla karşılaştırır. | Kayıtta olmayan dışarıya açık işlev derlemeyi düşürür. | G-126 |

### Hikâye YA7: kaynak defteri

Geliştirici olarak sürüm, davranış ve lisans iddialarının kaynağını bir defterde görmek istiyorum. Böylece belgedeki her iddia kanıtına bağlanır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| YA7.1 | Her iddia deftere kaynak, sürüm, doğrulama türü ve tarihle yazılır. | Her defter kaydında iddia, kaynak, sürüm, doğrulama türü ve tarih doludur. | G-128 |
| YA7.2 | Defter hareketli dalı tek başına kanıt saymaz. | Yalnız `master` ya da `develop` dalına dayanan kayıt sayısı 0'dır. | G-128 |
| YA7.3 | Belgedeki “(doğrulandı)” işaretleri defter kaydına bağlanır. | Yeni eklenen her doğrulanmış iddianın defterde karşılığı vardır. | G-128 |
| YA7.4 | Sürüm değişince ilgili defter kayıtları yeniden doğrulanır. | İlgili kayıtların tarihi sürüm değişikliğinden sonradır. | G-128 |

### YA yeteneğinden ayrılan parçalar

- G-14: Belirli sektör uygulamasının adını taşıyan yayın grupları sonraki fazlara gider. MVP görevleri nötr örnek uygulamayı kullanır.
- G-111: Rc ortamındaki etkinleştirme akışının uçtan uca testi sonraki fazlara gider.
- G-111: Press güncellemesinin rc ortamında denenmesi AL1 hikâyesindedir. Agent güncellemesinin rc ortamında denenmesi IZ1 hikâyesindedir.
- G-118: Türkiye'ye özgü uygulamaların ve insan kaynakları uygulamasının lisans doğrulaması Türkiye paketine gider.
- G-118: Finans uygulamasının lisans doğrulaması ödeme fazına gider.
- G-118: Keycloak'tan türeyen parçaların ve giriş şablonlarının lisans işi kimlik ürünü bağlantısı fazına gider.
- G-126: Operatörün ticari uç noktaları ve fatura uç noktalarının bağlanması ödeme fazına gider.

## Yetenek IZ: İzleme ve uyarı

Bu yetenekte 2 eski kalem vardır: G-36, G-113.

### Hikâye IZ1: olay bildirimi

DevOps sorumlusu olarak bir site durunca bildirim almak istiyorum. Böylece arızaya hemen bakarım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IZ1.1 | Press'te olay algılama açılır. | Durdurulan deneme sitesi için Press bir olay kaydı açar. | G-36 |
| IZ1.2 | Gece ve gündüz için ayrı olay eşikleri yazılır. | Olay ayarında gece ve gündüz eşikleri dolu görünür. | G-36 |
| IZ1.3 | Telegram bildirim alıcısı tanımlanır. | Deneme olayı Telegram alıcısına mesaj olarak ulaşır. | G-36 |
| IZ1.4 | E-posta bildirim alıcısı tanımlanır. | Deneme olayı alıcının e-posta kutusuna ulaşır. | G-36 |
| IZ1.5 | Sunucu yardımcısı Agent yalnız güncelleme kaydıyla ve önce rc'de güncellenir. | Yeni Agent sürümü önce rc sunucusunda çalışır. | G-36 |

### Hikâye IZ2: hata izleme

Geliştirici olarak uygulama hatalarını tek bir hata panosunda görmek istiyorum. Böylece hatayı kullanıcı bildirmeden fark ederim.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IZ2.1 | Hata izleme sunucusu GlitchTip ile Press kaydından kurulur. | GlitchTip giriş sayfası açılır. | G-36 |
| IZ2.2 | Yayın grubuna Sentry ortam değişkenleri yazılır. | Sitedeki deneme hatası GlitchTip panosunda görünür. | G-113 |
| IZ2.3 | Sistem hatayı göndermeden önce kişisel veriyi siler. | GlitchTip'e ulaşan deneme hatasında e-posta adresi görünmez. | G-113 |
| IZ2.4 | Agent'ın hata adresi Press ayarına yazılır. | Agent'ın deneme hatası GlitchTip panosunda görünür. | G-113 |

### Hikâye IZ3: ölçüm, günlük ve dış denetim

DevOps sorumlusu olarak sunucuların ölçümlerini ve günlüklerini tek yerden görmek istiyorum. Böylece yavaşlamanın nedenini bulurum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IZ3.1 | İzleme sunucusuna Prometheus ve Grafana kurulur. | Grafana panosu uygulama sunucusunun ölçümlerini gösterir. | G-113 |
| IZ3.2 | Günlük sunucusuna Elasticsearch ve Kibana kurulur. | Kibana deneme sitesinin günlük satırını gösterir. | G-113 |
| IZ3.3 | Ortak site ayarında istek izleme açılır. | Ortak site ayarında `monitor` değeri 1 görünür. | G-113 |
| IZ3.4 | Dışarıdan çalışan erişim denetimi kurulur. | Deneme sitesi kapatılınca dış denetim uyarı gönderir. | G-113 |
| IZ3.5 | İstek numarası günlüklerde ve hata izlerinde ortak tutulur. | Aynı `X-Request-Id` değeri günlükte ve hata kaydında görünür. | G-113 |
| IZ3.6 | Analiz sunucusu Plausible ile Press kaydından kurulur. | Deneme sitesinin ziyareti Plausible panosunda görünür. | G-36 |

### Hikâye IZ4: güvenlik kararı ve hedefler

Operatör olarak izleme hedeflerinin ve güvenlik kararlarının yazılı olmasını istiyorum. Böylece hizmetin durumunu hep aynı ölçüyle değerlendiririm.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| IZ4.1 | Wazuh ve YARA alanları için karar yazılır. | Karar belgesi iki alanın her biri için açık ya da kapalı yazar. | G-36 |
| IZ4.2 | Zararlı yazılım taraması kararı yazılır. | Karar belgesi taramanın açık ya da kapalı olduğunu yazar. | G-36 |
| IZ4.3 | Kullanılabilirlik hedefi belgeye yazılır. | Belgede aylık %99,5 kullanılabilirlik hedefi yazar. | G-113 |
| IZ4.4 | Kapasite ve maliyet modeli yazılır. | Model sunucu başına site sayısını ve yedek deposu maliyetini gösterir. | G-113 |
| IZ4.5 | Hedef ve model üç ayda bir güncellenir. | Belgedeki son güncelleme tarihi üç aydan eski değildir. | G-113 |

### IZ yeteneğinden ayrılan parçalar

- G-36: Twilio ile telefon araması isteğe bağlıdır ve sonraki fazlara gider.
- G-113: Kullanıcı tarafındaki hız ölçümü G-149 kalemine aittir ve sonraki fazlara gider.
- G-113: Pazarlama analitiği ve rıza kapısı G-134 ile G-135 kalemlerine aittir ve sonraki fazlara gider.
- G-113: İstek numarasının pazarlama araçlarına gönderilmemesi kuralı pazarlama analitiğiyle birlikte sonraki fazlara gider.
- G-113: Metabase ile iş zekâsı G-136 kalemine aittir ve sonraki fazlara gider.
- G-113: Denetim kayıtlarının saklama matrisi sonraki fazlara gider.

## Yetenek KA: Kiracı ayarları ve e-posta

Bu yetenekte 5 eski kalem vardır: G-17, G-41, G-47, G-73, G-97.

### Hikâye KA1: kiracı temel ayarları

Operatör olarak yeni sitenin temel ayarlarının seçtiğim değerlerle kurulmasını istiyorum. Böylece her kiracı kendi ülkesine uygun biçimleri görür.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA1.1 | Sistem ülkeyi, saat dilimini ve para birimini seçilen ayardan yazar. | Yeni sitenin sistem ayarlarında seçilen üç değer görünür. | G-41 |
| KA1.2 | Sistem sayı, tarih, saat biçimini ve haftanın ilk gününü ayardan yazar. | Yeni sitenin sistem ayarlarında seçilen dört değer görünür. | G-41 |
| KA1.3 | Sistem ondalık ve para hassasiyetini 2 basamak yazar. | Yeni sitede iki hassasiyet değeri 2 görünür. | G-41 |
| KA1.4 | Sistem uygulama adını marka ayarından yazar. | Yeni sitede uygulama adı marka adıyla görünür. | G-41 |
| KA1.5 | Sistem genel varsayılanlara ülkeyi ve para birimini yazar. | Genel varsayılanlarda seçilen ülke ve para birimi görünür. | G-41 |
| KA1.6 | Sistem ayarları sihirbaz bitince ve her veri taşımada yeniden uygular. | Sihirbazdan sonra ondalık hassasiyeti 2 görünür. | G-41 |
| KA1.7 | Kod site dilini ve varsayılan şirketi değiştirmez. | Ayarlar uygulandıktan sonra site dili değişmemiş görünür. | G-41 |

### Hikâye KA2: ortak gönderim sunucusu

DevOps sorumlusu olarak bütün sitelerin e-postayı ortak sunucudan göndermesini istiyorum. Böylece her sitede ayrı e-posta kurulumu gerekmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA2.1 | Giden e-posta sunucusu anahtarları sürüm grubunun ortak ayarına yazılır. | Mevcut sitede sunucu adı, 587 kapısı ve TLS ayarı görünür. | G-47 |
| KA2.2 | Gönderen adresi ve gönderen adı marka ayarından gelir. | Gönderilen e-postada gönderen adı marka adıdır. | G-47 |
| KA2.3 | Gönderim sunucusuna gönderen doğrulama kayıtları (SPF, DKIM, DMARC, PTR) tanımlanır. | Deneme e-postası SPF, DKIM ve DMARC denetimini geçer. | G-47 |
| KA2.4 | Gönderim sunucusuna oran sınırı konur. | Sunucu oran sınırını aşan gönderimi geri çevirir. | G-47 |
| KA2.5 | Gönderim, e-postayı yakalayan deneme sunucusuyla sınanır. | Deneme sunucusu e-postayı marka gönderen adıyla alır. | G-47 |

### Hikâye KA3: kiracının e-posta ayarları

Kiracı yöneticisi olarak e-postaların kendi alan adımdan ve düzgün biçimde gitmesini istiyorum. Böylece alıcı e-postayı kimin gönderdiğini anlar.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA3.1 | Kiracı yöneticisi kendi gönderen alan adını ve hesabını panelden tanımlar. | Kiracının deneme e-postası kendi alan adından gider. | G-47, G-97 |
| KA3.2 | Hoş geldiniz ve parola sıfırlama e-postaları platform şablonlarına bağlanır. | Parola sıfırlama e-postası platform şablonuyla gelir. | G-47 |
| KA3.3 | Sistem standart alt bilgiyi kapatır ve alt bilgi adresini yazar. | E-postada yalnız platformun alt bilgi adresi görünür. | G-47 |
| KA3.4 | E-posta yeniden deneme sınırı 3 yapılır. | Sistem ayarlarında yeniden deneme sınırı 3 görünür. | G-47 |

### Hikâye KA4: günlük e-posta sınırı

Operatör olarak her kiracının günlük e-posta sayısının sınırlı olmasını istiyorum. Böylece bir kiracının taşkın gönderimi öteki kiracıları etkilemez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA4.1 | Plan kaydına günlük giden e-posta sınırı alanı eklenir. | Plan kaydında `ptr_outbound_email_daily` alanı görünür. | G-47 |
| KA4.2 | Başlangıç planına 500, Büyüme planına 2.000 sınırı yazılır. | Başlangıç planı 500, Büyüme planı 2.000 gösterir, Kurumsal plan boş kalır. | G-47 |
| KA4.3 | Sınır sayıları tek kaynak dosyasından gelir. | Dosyadaki sayı değişince plan kaydındaki sayı da değişir. | G-47 |
| KA4.4 | Sistem her alıcıyı bir e-posta sayar. | Üç alıcılı bir e-posta sayacı 3 artırır. | G-47 |
| KA4.5 | Sistem sayacı gün değişince sıfırdan başlatır. | Ertesi günün ilk gönderiminde sayaç 1 görünür. | G-47 |
| KA4.6 | Sistem sınır dolunca o günün gönderimini durdurur. | Sistem Başlangıç planındaki sitede 501. e-postayı göndermez. | G-47 |

### Hikâye KA5: markalı Press e-postaları

Operatör olarak Press'in gönderdiği e-postaların kendi markamızı taşımasını istiyorum. Böylece kiracı e-postada yabancı bir ürün adı görmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA5.1 | Uzantı askıya alma, arşiv uyarısı ve takım daveti şablonlarını markayla sağlar. | Bu üç e-postada “Frappe Cloud” adı geçmez. | G-17 |
| KA5.2 | Şablon dili ayardan gelir. | Dil ayarı değişince davet e-postası seçilen dilde gelir. | G-17 |
| KA5.3 | Uzantı, koda gömülü 13 “Frappe Cloud” metnini marka adıyla değiştirir. | Denetim, gönderilen e-postalarda 0 “Frappe Cloud” metni bulur. | G-17 |
| KA5.4 | Şablon yükleme sırası doğrulanır. | Deneme, uzantı şablonunun Press şablonundan önce seçildiğini gösterir. | G-17 |
| KA5.5 | Press sunucusuna e-posta hesabı, SPF ve DKIM kaydı tanımlanır. | Press'ten giden deneme e-postası SPF ve DKIM denetimini geçer. | G-17 |

### Hikâye KA6: arayüz dil kataloğu

Geliştirici olarak arayüz metinlerinin dil kataloğundan gelmesini istiyorum. Böylece yeni dil eklemek için bileşen kodu değişmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA6.1 | Arayüze yerli ve küçük bir dil kataloğu kurulur. | Paket listesinde yeni çalışma zamanı bağımlılığı görünmez. | G-73 |
| KA6.2 | Katalog anahtarları İngilizce ve ASCII harflerle yazılır. | Denetim ASCII dışı harf taşıyan anahtarı reddeder. | G-73 |
| KA6.3 | Katalog ICU mesaj sözdiziminin bir alt kümesini işler. | Katalog sayıya göre çoğul metni seçer ve `{ad}` değerini yerine koyar. | G-73 |
| KA6.4 | Arayüz dili açılış verisindeki kullanıcı dilinden alır. | Kullanıcı dili değişince arayüz metni o dilde görünür. | G-73 |
| KA6.5 | Kullanıcı dili boşsa arayüz tek bir yedek dil sabitini kullanır. | Dili boş olan kullanıcı arayüzü yedek dilde görür. | G-73 |
| KA6.6 | Bileşen ve tarih kütüphaneleri ile sayfanın dil değeri aynı dile bağlanır. | Dil değişince takvimdeki ay adları ve sayfanın `lang` değeri değişir. | G-73 |

### Hikâye KA7: dile göre biçim ve çeviri denetimi

Kullanıcı olarak tarihi, sayıyı ve etiketleri kendi dilimde görmek istiyorum. Böylece ekrandaki bilgiyi yanlış okumam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA7.1 | Arayüz tarihi, saati, sayıyı ve parayı dile göre biçimler. | Aynı sayı iki farklı dilde farklı ayırıcıyla görünür. | G-73 |
| KA7.3 | Arayüz tarih ve saat değerini sitenin saat dilimiyle okur. | Farklı saat dilimindeki iki tarayıcı aynı kayıt saatini gösterir. | G-73 |
| KA7.4 | Backend metinleri İngilizce yazılır ve çeviri işleviyle sarılır. | Çeviri dosyasında karşılığı olan metin kullanıcının dilinde döner. | G-73 |
| KA7.5 | Kayıt türü, alan ve seçenek etiketleri kullanıcının dilinde döner. | Kayıt tanımı ucu “Öğe” etiketlerini kullanıcının dilinde verir. | G-73 |
| KA7.6 | Metni uzatan ve harfleri değiştiren sözde dil denemesi kurulur. | Deneme gömülü metni ve taşan metni bulgu olarak yazar. | G-73 |
| KA7.7 | Gömülü metin denetimi derlemede izin listesiyle çalışır. | Derleme, listede olmayan dosyadaki gömülü metinde durur. | G-73 |

### Hikâye KA8: kiracı ayar ekranı

Kiracı yöneticisi olarak sitemin ayarlarını panelden değiştirmek istiyorum. Böylece her ayar için operatöre başvurmam.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA8.1 | Kiracı yöneticisi dili, saat dilimini ve biçimleri panelden değiştirir. | Kaydedilen değer sitenin sistem ayarlarında görünür. | G-97 |
| KA8.2 | Kiracı yöneticisi oturum süresini panelden değiştirir. | Kullanıcının oturumu yeni süre dolunca kapanır. | G-97 |
| KA8.3 | Panel güvenli alt küme dışındaki sistem ayarını değiştirmez. | Sistem, alt küme dışındaki alan için gelen isteği reddeder. | G-97 |
| KA8.4 | Kiracı yöneticisi logoyu ve marka renklerini panelden ayarlar. | Yeni logo ve yeni renk arayüzde görünür. | G-97 |
| KA8.5 | Uygulama ayar formları kayıt tanımından üretilir. | Örnek uygulamanın ayar formu elle yazılmış ekran olmadan açılır. | G-97 |

### Hikâye KA9: alan ve menü özelleştirme

Kiracı yöneticisi olarak kayıt türlerine alan eklemek ve menüyü düzenlemek istiyorum. Böylece ürünü kendi işime uydururum.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA9.1 | Kiracı yöneticisi bir kayıt türüne yeni alan ekler. | Eklenen alan “Öğe” formunda görünür. | G-97 |
| KA9.2 | Kiracı yöneticisi bir alanı gizler. | Gizlenen alan “Öğe” formunda görünmez. | G-97 |
| KA9.3 | Kiracı yöneticisi bir alanın adını değiştirir. | Alanın yeni adı “Öğe” formunda görünür. | G-97 |
| KA9.4 | Sistem, sistem alanlarını değişikliğe karşı korur. | Sistem, sistem alanını gizleme isteğini reddeder. | G-97 |
| KA9.5 | Kiracı yöneticisi çalışma alanını ve yan menüyü düzenler. | Menü öğelerinin yeni sırası yan menüde görünür. | G-97 |

### Hikâye KA10: veri aktarımı

Kiracı yöneticisi olarak veriyi toplu yüklemek ve dışa almak istiyorum. Böylece kayıtları tek tek girmem.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KA10.1 | Kiracı yöneticisi içe aktarma şablonunu indirir. | İnen dosya “Öğe” alanlarının başlıklarını taşır. | G-97 |
| KA10.2 | Kiracı yöneticisi dosyayı yükler ve sütunları alanlarla eşler. | Yükleme bitince “Öğe” listesinde yeni kayıtlar görünür. | G-97 |
| KA10.3 | Sistem hatalı satırlar için hata raporu verir. | Rapor hatalı satırın numarasını ve hatanın nedenini yazar. | G-97 |
| KA10.4 | Kullanıcı bir listeyi dosya olarak dışa aktarır. | İnen dosyadaki satır sayısı listedeki kayıt sayısına eşittir. | G-97 |

### KA yeteneğinden ayrılan parçalar

- G-17 içindeki fatura, ödeme başarısız ve kart ekleme şablonları ödeme fazına gider.
- G-17 içindeki deneme bitişi şablonu ve deneme e-posta alanları sonraki fazlara gider. MVP'de siteyi operatör açar.
- G-17 içindeki Türkçe şablon metinleri Türkiye paketine gider.
- G-41 içindeki sabit Türkiye değerleri Türkiye paketine gider. Bu değerler ülke, saat dilimi, para birimi ve biçimlerdir.
- G-47 içindeki yurt dışı sağlayıcı seçeneği ve KVKK aktarım kaydı Türkiye paketine gider.
- G-47 içindeki gelen e-posta (IMAP) CRM işidir. Bu parça sonraki fazlara gider.
- G-73 içindeki kimlik sunucusundan gelen dil bilgisi kimlik ürünü bağlantısı fazına gider.
- G-73 içindeki metin çevirisi ve varsayılan dilin İngilizce olması sonraki fazlara gider.
- G-73 içindeki var olan metinlerin kataloğa taşınması sonraki fazlara gider.
- G-73 içindeki kesin denetim kapısı, `.po` dosyaları ve sağdan sola yazım sonraki fazlara gider.
- G-97 içindeki şirket ayarı ve İK ayarı gibi sektör ayarları sonraki fazlara gider.

## Yetenek PL: Plan ve kaynak sınırı

Bu yetenekte 1 eski kalem vardır: G-9.

### Hikâye PL1: plan kaydı ve kaynak sınırı

Operatör olarak her planın kaynak sınırlarını plan kaydında tanımlamak istiyorum. Böylece bir site planının izin verdiğinden fazla kaynak kullanamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| PL1.1 | Başlangıç, Büyüme ve Kurumsal plan kayıtları tanımlanır. | Plan listesinde bu üç plan açık görünür. | G-9 |
| PL1.2 | Her plana günlük işlem süresi sınırı yazılır. | Her plan kaydında günlük işlem süresi sınırı dolu görünür. | G-9 |
| PL1.3 | Her plana veritabanı alanı ve dosya alanı sınırı yazılır. | Her plan kaydında iki alan sınırı dolu görünür. | G-9 |
| PL1.4 | Her plana başka konumda yedek hakkı yazılır. | Hakkı açık plandaki sitenin yedeği ikinci konumda listelenir. | G-9 |
| PL1.5 | Her planın görünürlüğü role göre ayarlanır. | Rolü olmayan takım planı listede görmez. | G-9 |
| PL1.6 | Her plana izinli sürüm grubu ve izinli uygulamalar yazılır. | Sistem, listede olmayan uygulamanın siteye kurulmasını reddeder. | G-9 |

### PL yeteneğinden ayrılan parçalar

- G-9 içindeki plan fiyatları ödeme fazına gider.
- G-9 içindeki fiyat sürümleme süreci ödeme fazına gider. Bu süreç eski plan işareti, 30 gün önce bildirim ve zamanlanmış geçiştir.
- G-9 içindeki deneme planı sonraki fazlara gider. MVP'de siteyi operatör açar.
- G-9 içindeki “yalnız ERPNext v16 TR” sürüm grubu koşulu Türkiye paketine gider.

## Yetenek DG: Dosya güvenliği

Bu yetenekte 1 eski kalem vardır: G-48.

### Hikâye DG1: güvenli dosya yükleme

Kiracı yöneticisi olarak sitemde yalnız güvenli dosyaların yüklenmesini istiyorum. Böylece zararlı ya da aşırı büyük dosya siteye girmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| DG1.1 | Dosyalar ortamın yerel diskinde tutulur. | Dosyalı site yedeği yüklenen dosyayı içerir. | G-48 |
| DG1.2 | En büyük dosya boyutu 25 MB yapılır. | Sistem 25 MB'tan büyük dosyayı reddeder. | G-48 |
| DG1.3 | İzinli dosya uzantıları listesi tanımlanır. | Sistem listede olmayan uzantılı dosyayı reddeder. | G-48 |
| DG1.4 | Sistem yüklenen görseldeki çekim bilgisini (EXIF) siler. | Yüklenen görselde çekim bilgisi bulunmaz. | G-48 |
| DG1.5 | Giriş yapmamış kişinin dosya yüklemesi kapatılır. | Sistem giriş yapmamış kişinin yüklemesini reddeder. | G-48 |
| DG1.6 | Herkese açık dosyayı yalnız sistem yöneticisi yükler. | Sistem, yönetici olmayan kullanıcının herkese açık yüklemesini reddeder. | G-48 |
| DG1.7 | Dosya alanı kullanımı plandaki dosya alanı sınırıyla izlenir. | Panel sitenin dosya kullanımını ve plan sınırını gösterir. | G-48 |

### DG yeteneğinden ayrılan parçalar

- G-48 içindeki S3 uyumlu depo pilotu sonraki fazlara gider. Bu pilot eski kalemde ikinci aşama olarak yazılıdır.

## Yetenek UY: Uygulama kurulumu

Bu yetenekte 5 eski kalem vardır: G-102, G-103, G-104, G-107, G-127.

### Hikâye UY1: arka uç uygulama şablonu

Geliştirici olarak hazır bir uygulama şablonu istiyorum. Böylece yeni uygulamayı her seferinde aynı düzenle başlatırım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY1.1 | Uygulama şablonu bağımlılık bildirimiyle oluşturulur. | Şablondan üretilen örnek uygulama deneme sitesine kurulur. | G-102 |
| UY1.2 | Kurulum sonrası adım yeniden çalışmaya dayanıklı yazılır. | İkinci kurulum komutu hata vermez ve kayıt çoğaltmaz. | G-102 |
| UY1.3 | Şablona çeviri dosyası eklenir. | Seçilen dilde örnek uygulamanın etiketi çevrilmiş görünür. | G-102 |
| UY1.4 | Şablona örnek bir test dosyası eklenir. | Test komutu örnek uygulamada en az bir testi geçirir. | G-102 |
| UY1.5 | Şablona kod biçim denetimi eklenir. | Denetim bozuk biçimli kodu reddeder. | G-102 |
| UY1.6 | Şablona sürüm notu dosyası eklenir. | Şablondan üretilen uygulamada sürüm notu dosyası bulunur. | G-102 |

### Hikâye UY2: uygulamanın yayınlanması

DevOps sorumlusu olarak yeni sürümü önce deneme ortamında görmek istiyorum. Böylece bozuk sürüm canlı siteye ulaşmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY2.1 | Uygulama deposunda sürüm dalı açılır. | Depoda `version-16` dalı görünür. | G-102 |
| UY2.2 | Her sürüm üç parçalı sürüm numarasıyla etiketlenir. | Depodaki son etiket üç parçalı bir sürüm numarası taşır. | G-102 |
| UY2.3 | Yeni sürüm önce deneme ortamına kurulur. | Deneme ortamındaki site yeni sürüm numarasını gösterir. | G-102 |
| UY2.4 | Uçtan uca kurulum testi aday sürümde koşar. | Test raporu 0 hata gösterir. | G-102 |

### Hikâye UY3: ön yüz uygulama paketi

Geliştirici olarak uygulamanın ekran parçalarını tek bir pakette vermek istiyorum. Böylece panel yeni uygulamayı kod değişmeden gösterir.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY3.1 | Paket sözleşmesi `AppModule` adlı tipli arayüz olarak yazılır. | Eksik alanlı paket derleme sırasında hata verir. | G-103 |
| UY3.2 | Uygulama paketi sayfa yollarını dışa verir. | Örnek uygulamanın sayfası kendi adresinde açılır. | G-103 |
| UY3.3 | Uygulama paketi kayıt türüne özel ekran değişikliğini dışa verir. | Öğe formu örnek uygulamanın özel bileşenini gösterir. | G-103 |
| UY3.4 | Uygulama paketi simgesini ve çevirisini dışa verir. | Menüde örnek uygulamanın simgesi ve çevrilmiş adı görünür. | G-103 |

### Hikâye UY4: paketin yüklenmesi ve denetimi

Geliştirici olarak panelin yalnız kurulu uygulamaları yüklemesini istiyorum. Böylece kullanıcı gereksiz dosya indirmez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY4.2 | Uygulama paketi ortak tasarım değerlerini kullanır. | Denetim kendi renk değerini taşıyan paketi reddeder. | G-103 |
| UY4.3 | Otomatik denetim paket sözleşmesini her değişiklikte doğrular. | Sözleşmeye uymayan paket otomatik denetimde kalır. | G-103 |

### Hikâye UY5: uygulamanın yetki bildirimi

Geliştirici olarak uygulamanın rollerini ve kurallarını kurulumla getirmek istiyorum. Böylece kiracı yöneticisi yetkileri sıfırdan kurmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY5.1 | Uygulama rollerini kendi ön ekiyle bildirir. | Kurulumdan sonra rol listesinde örnek uygulamanın ön ekli rolleri görünür. | G-104 |
| UY5.2 | Uygulama hazır rol kümelerini getirir. | Rol kümesi atanan kullanıcı kümedeki bütün rolleri alır. | G-104 |
| UY5.3 | Uygulama gizlenecek modülleri modül kümesiyle bildirir. | Modül kümesi atanan kullanıcı gizli modülü menüde görmez. | G-104 |
| UY5.4 | Uygulama varsayılan kayıt kuralı şablonlarını getirir. | Kullanıcı listede yalnız kendi oluşturduğu Öğe kayıtlarını görür. | G-104 |
| UY5.5 | Uygulama hassas alanların yetki düzeyini bildirir. | Yetki düzeyi olmayan kullanıcı hassas alanı formda görmez. | G-104 |
| UY5.6 | Sözleşme testi yetki tablosunu doğrular. | Test her rol için beklenen izinleri tek tek doğrular. | G-104 |

### Hikâye UY6: uygulama kayıtlarının taşınması

Geliştirici olarak uygulamanın hazır kayıtlarını kurallı taşımak istiyorum. Böylece bir kiracının özelleştirmesi başka siteye sızmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY6.1 | Standart işaretli kayıtlar uygulamanın modül dosyasıyla taşınır. | Örnek uygulamanın yan menü kaydı kurulumdan sonra sitede görünür. | G-107 |
| UY6.2 | Standart işareti olmayan kayıtlar ön ek süzgeciyle dışa aktarılır. | Kiracının kendi eklediği alan dışa aktarılan dosyada bulunmaz. | G-107 |
| UY6.3 | Bildirimler e-posta ve sistem içi bildirim kanalını kullanır. | Örnek bildirim hem e-posta olarak hem sistem içinde ulaşır. | G-107 |
| UY6.4 | Kiracıya özel terimler sitenin çeviri kaydında kalır. | Kiracının değiştirdiği terim uygulama güncellenince aynı kalır. | G-107 |

### Hikâye UY7: uygulamanın durumu

Operatör olarak her uygulamanın durumunu ayrı tutmak istiyorum. Böylece askıdaki uygulamaya kimse veri yazamaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| UY7.1 | Sistem kurulu, etkin, askıda ve salt okunur durumlarını ayrı tutar. | Örnek uygulamanın kaydında dört durum ayrı ayrı görünür. | G-127 |
| UY7.2 | Kiracı yöneticisi kurulu uygulamayı açar ve kapatır. | Kapatılan uygulamanın kaydında etkin durumu kapalı görünür. | G-127 |
| UY7.3 | Sunucu duruma göre okuma, yazma ve dışa aktarma kararı verir. | Salt okunur uygulamada okuma isteği yanıt alır, yazma isteği reddedilir. | G-127 |
| UY7.4 | Sunucu askıdaki uygulamaya gelen yazma isteğini reddeder. | Askıdaki uygulamaya gelen yazma isteği 403 yanıtı alır. | G-127 |
| UY7.5 | Askıda ve salt okunur durumda veri dışa aktarımı açık kalır. | Askıdaki uygulamada Öğe kayıtları dosyaya aktarılır. | G-127 |
| UY7.6 | Sistem durum değişince eski durumun geçici kopyasını siler. | Durum değişikliğinden sonraki ilk istek yeni durumu görür. | G-127 |
| UY7.7 | Her durum geçişi için sunucu kararı testi yazılır. | Test her geçişte sunucu kararını ve geçici kopyanın silinmesini doğrular. | G-127 |

### UY yeteneğinden ayrılan parçalar

- Uygulama paketinin yardım konuları sonraki fazlara gider. Yardım katmanı ilk sürümde yoktur.
- Uygulama paketinin pano kutuları sonraki fazlara gider. Gösterge ekranı ilk sürümde yoktur.
- G-102 içindeki Marketplace uygulama bilgisi ve Marketplace kurulum betiği sonraki fazlara gider.
- G-102 içindeki `.po` çeviri biçimine geçiş G-73 kalemine bağlıdır ve sonraki fazlara gider.
- G-102 içindeki etkinleştirme akışının testi sonraki fazlara gider. MVP'de siteyi operatör açar.
- G-102 içindeki ERPNext adlı deneme grubu platform dışı, sektör ürünüdür.
- G-103 içindeki yapay zekâ istemleri ve araç bildirimi yapay zekâ fazına gider.
- G-103 içindeki tur ve keşif tanımları G-141 kalemine bağlıdır ve sonraki fazlara gider.
- G-104 içindeki HRMS TR rol adları platform dışı, sektör ürünüdür.
- G-104 içindeki çalışan ve bölüm sıra düzeni alanları platform dışı, sektör ürünüdür.
- G-104 içindeki "çalışan kendi kaydını, yönetici ekibini görür" kuralı platform dışı, sektör ürünüdür.
- G-104 içindeki gizlenecek ERPNext modülleri listesi platform dışı, sektör ürünüdür.
- G-107 içindeki SMS kanalı Türkiye paketine gider.
- G-127 içindeki abone durumu ve Marketplace aboneliği ödeme fazına gider.
- G-127 içindeki ödeme gecikmesi askısı ve plan düşürme geçişi ödeme fazına gider.
- G-127 içindeki deneme bitişi geçişi sonraki fazlara gider.

## Yetenek OU: Örnek uygulama

Bu yetenekte eski kalem yoktur. Görevler yenidir.

### Hikâye OU1: örnek uygulamanın kurulması

Geliştirici olarak nötr bir örnek uygulamayı platforma dokunmadan kurmak istiyorum. Böylece platformun her sektöre uyduğunu kanıtlarım.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| OU1.1 | Örnek uygulama platform koduna dokunmadan kurulur. | Kurulumdan sonra platform deposunda değişen dosya sayısı 0 olur. | yeni |
| OU1.2 | Örnek uygulama platform koduna dokunmadan kaldırılır. | Kaldırmadan sonra sitede örnek uygulamanın hiçbir kaydı kalmaz. | yeni |
| OU1.3 | Örnek uygulama kendi menü kaydını getirir. | Kurulumdan sonra menüde örnek uygulamanın başlığı görünür. | yeni |
| OU1.4 | Örnek uygulama kendi rol tanımını getirir. | Kurulumdan sonra rol listesinde örnek uygulamanın rolü görünür. | yeni |

### Hikâye OU2: kayıt türleri ve örnek veri

Geliştirici olarak iki uydurma kayıt türü ve uydurma veri istiyorum. Böylece denemeler gerçek kişi verisine dokunmaz.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| OU2.1 | Koleksiyon kayıt türü tanımlanır. | Kullanıcı yeni bir Koleksiyon kaydı oluşturur ve kaydeder. | yeni |
| OU2.2 | Öğe kayıt türü tanımlanır. | Kullanıcı yeni bir Öğe kaydı oluşturur ve kaydeder. | yeni |
| OU2.3 | Her Öğe kaydı bir Koleksiyon kaydına bağlanır. | Bir Koleksiyon kaydı kendisine bağlı birden çok Öğeyi listeler. | yeni |
| OU2.4 | İki kayıt türünün her alanına açıklama yazılır. | Denetim açıklaması boş alan sayısını 0 gösterir. | yeni |
| OU2.5 | Örnek uygulama uydurma örnek veri yükler. | Yüklenen veride gerçek kişi adı ve e-posta bulunmaz. | yeni |

### Hikâye OU3: uçtan uca kabul testi

Operatör olarak örnek uygulamayla uçtan uca bir kabul testi istiyorum. Böylece ilk sürümün hazır olduğunu tek raporda görürüm.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| OU3.1 | Test yeni kayıt türünü listede ve formda dener. | Öğe listesi ve Öğe formu panel kodu değişmeden açılır. | yeni |
| OU3.2 | Test iki kiracının verisinin ayrı kaldığını dener. | Birinci kiracının kullanıcısı ikinci kiracının Öğe kaydını göremez. | yeni |
| OU3.3 | Test yetkisiz kullanıcının görme, değiştirme ve silme isteğini dener. | Sunucu üç isteğin her birini reddeder. | yeni |
| OU3.4 | Test işlemlerin kayda geçtiğini dener. | İşlem kaydı oluşturma, değiştirme ve silme satırlarını gösterir. | yeni |
| OU3.5 | Kabul testi telefonda 320 piksel genişlikte de koşar. | Test 320 piksel genişlikte 0 hata ile biter. | yeni |

### OU yeteneğinden ayrılan parçalar

- Bu yetenekten ayrılan parça yoktur.

## Yetenek KP: Kiracıyı kapatma

Bu yetenekte eski kalem yoktur. Görevler yenidir.

### Hikâye KP1: verinin dışarı alınması

Kiracı yöneticisi olarak verimi şifreli yedek olarak indirmek istiyorum. Böylece platformdan ayrılırken verim bende kalır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KP1.1 | Kiracı yöneticisi panelden şifreli yedek ister. | İstekten sonra panelde indirilebilir bir yedek görünür. | yeni |
| KP1.2 | Kiracı yöneticisi şifreli yedeği indirir. | İndirilen dosya anahtar olmadan açılmaz. | yeni |

### Hikâye KP2: sitenin askıya alınması

Operatör olarak ayrılan kiracının sitesini askıya almak istiyorum. Böylece kapatma sırasında siteye kimse giremez.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KP2.1 | Sistem kapatmayı başlatmadan önce operatörden açık onay ister. | Operatör onay vermeden kapatma işlemi başlamaz. | yeni |
| KP2.2 | Operatör kiracının sitesini askıya alır. | Sitenin durumu askıda görünür. | yeni |
| KP2.3 | Askıdaki site kullanıcı girişini reddeder. | Doğru parolalı kullanıcı askıdaki sitede giriş yapamaz. | yeni |
| KP2.4 | Operatör kiracının bütün kullanıcı erişimini kapatır. | Kiracının hiçbir kullanıcısının açık oturumu kalmaz. | yeni |

### Hikâye KP3: arşivleme ve yedeğin silinmesi

Operatör olarak kapanan siteyi arşivlemek istiyorum. Böylece veri gereğinden uzun saklanmaz ve her adım kayıtlı kalır.

| Numara | İş | Kabul ölçütü | Eski kalem |
|---|---|---|---|
| KP3.1 | Operatör askıdaki siteyi arşivler. | Arşivlenen sitenin adresi açılmaz. | yeni |
| KP3.2 | Sistem arşivden sonra yedeği saklama politikasında yazılı süre boyunca saklar. | Yedek, saklama politikasında yazılı süre dolmadan depoda listelenir. | yeni |
| KP3.3 | Sistem süre dolunca yedeği siler. | Saklama politikasında yazılı süre dolunca yedek depoda listelenmez. | yeni |
| KP3.4 | Sistem kapatma adımlarını işlem kaydına yazar. | İşlem kaydı askıya alma, erişim kapatma, arşivleme ve silme satırlarını gösterir. | yeni |

### KP yeteneğinden ayrılan parçalar

- Bu yetenekten ayrılan parça yoktur.
