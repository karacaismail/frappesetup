# Karar notu 0024: idp pass hesap yönetimi iki yerde yapılır

Not 2 Aralık 2026 Çarşamba günü yazıldı. Kararı Team SAFe sistem mimarı verdi. İş kaydı AJA-5794 kaydıdır.

Bu iş MVP'den sonra yapılır. İşin düzeyi "post-mvp" düzeyidir.

Proje sahibi 30 Kasım 2026 Pazartesi günü yeni idp pass geliştirmesini durdurdu (AJA-4564). Bu not o durdurmayı kaldırmaz. Not yalnız yönü yazar.

## Sorun

Proje sahibi 2 Aralık 2026 Çarşamba günü bir karar verdi (AJA-5450). Karar şunları söyler:

1. SaaS sahibi, idp pass'i kendi ürününe bağlayan firmadır. Son kullanıcı, o firmanın kullanıcısıdır.
2. Son kullanıcı hesabını yönetir. Örneğin parolasını değiştirir ve açık oturumlarını kapatır.
3. Bu işler iki yerde yapılabilir. Birinci yer idp pass'in "Hesabım" sayfalarıdır. İkinci yer SaaS sahibinin panelidir.
4. SaaS sahibi iki yeri birlikte açabilir.
5. SaaS sahibi seçim yapmazsa yalnız "Hesabım" sayfaları açık olur.
6. Panel işi kendisi yapmaz. Panel, idp pass'e API ile talimat verir. İşi idp pass yapar.
7. Kullanıcı verisi idp pass'te durur. Panel bu veriyi kopyalamaz.

Bu karar dört soruyu açık bıraktı. Bu not dört soruyu yanıtlar.

## Kullanılan terimler

- Belirteç, isteğin kimin adına yapıldığını gösteren imzalı kayıttır. İngilizcesi "token" kelimesidir.
- Kapsam, belirtecin izin verdiği iş listesidir. İngilizcesi "scope" kelimesidir.
- Yeniden kimlik doğrulama, kullanıcının parolasını ya da anahtarını yeniden göstermesidir.
- Edge, dış istekleri ilk karşılayan sunucudur.
- Hesap API'si, hesap işlerini yapan yeni idp pass programıdır. Bu program henüz yazılmadı.
- Panel yolu, panelin hesap API'sini son kullanıcı adına çağırmasıdır.
- Bağlantı kaydı, bir SaaS sahibinin idp pass'teki kaydıdır. Kayıt, o firmanın panellerini listeler.

## Kısa karar

1. SaaS sahibi seçimini idp pass'te yapar. Seçim bağlantı kaydında durur.
2. Panel her çağrıda kullanıcıya bağlı, kısa ömürlü bir belirteç taşır.
3. Yeniden kimlik doğrulamayı idp pass ister ve idp pass denetler.
4. Karar notu 0021 yürürlükte kalır. "Hesabım" yeni bir uygulamadır.

## Soru 1: SaaS sahibi seçimini nerede yapar?

SaaS sahibi seçimini idp pass'te yapar. Seçim panelin ayarlarında durmaz.

Gerekçe şudur. Kuralı idp pass uygular. Kuralı uygulayan sistem ayarı da saklamalıdır. Panel ayarı saklarsa panel kendi iznini kendisi verir.

### Seçimin biçimi

1. Seçim tek bir anahtardır. Anahtarın adı "Panel yolu" olur.
2. Anahtar kapalı başlar. Bu durumda yalnız "Hesabım" sayfaları açıktır.
3. SaaS sahibi anahtarı açarsa iki yer birlikte açık olur.
4. "Hesabım" sayfaları her durumda açık kalır. Bu sayfaları kapatan bir ayar yoktur.

Dördüncü maddenin iki nedeni vardır. Proje sahibinin kararı yalnız panelin açık olduğu durumu yazmaz. Kullanıcı panele verdiği izni "Hesabım" sayfasından geri alır.

Yalnız panelin açık olması istenirse proje sahibi yeni bir karar verir.

### Seçimin yeri ve sahibi

1. Seçim bağlantı kaydında durur. Kayıt idp pass'tedir.
2. Bağlantı kaydı, panel yolunu kullanabilecek panelleri de listeler. Liste panelin istemci kimliğini tutar.
3. Seçim SaaS sahibi başına birdir. Örneğin corecore için tek bir seçim vardır.
4. Anahtarı SaaS sahibinin yöneticisi değiştirir. Yönetici bu iş için güçlü doğrulama yapar (G-163).
5. idp pass her değişikliği denetim kaydına yazar. Kayıtta kişi, eski değer, yeni değer ve zaman bulunur.
6. idp pass, anahtar kapalıyken panel yolundan gelen her çağrıyı reddeder.
7. Panel anahtarın değerini idp pass'ten okur. Anahtar kapalıysa panel "Güvenlik" bölümünü göstermez.

SaaS sahibinin idp pass'te bir yönetim ekranı bugün yoktur. Bu ekran yazılana kadar anahtarı idp pass işletmecisi değiştirir. İşletmeci bunu SaaS sahibinin yazılı isteğiyle yapar. Değişiklik yine denetim kaydına girer.

## Soru 2: Panelin çağrısı son kullanıcının onayını nasıl taşır?

Panel, kullanıcının kendi girişinden doğan bir belirteç taşır. idp pass kullanıcıyı yalnız bu belirteçten okur.

### Zorunlu kurallar

1. Kullanıcı idp pass giriş ekranında giriş yapar. Belirteç bu girişten doğar.
2. idp pass kullanıcıyı `(iss, sub)` çiftiyle tanır (G-59).
3. Panel kullanıcı kimliğini istek gövdesinde gönderemez. Gövdedeki kimlik yok sayılır.
4. Panel yalnız kendi kimliğiyle hesap işi yapamaz. Örneğin servis hesabı bir kullanıcının parolasını değiştiremez.
5. Belirtecin hedefi tek değerdir. Hedef yalnız hesap API'sidir (G-59, G-148).
6. Her iş ayrı bir kapsam ister. Örneğin oturum listesi ile oturum kapatma ayrı kapsamdır.
7. Belirtecin ömrü dakikalarla ölçülür (G-148).
8. Belirteç panelin sunucusunda durur. Tarayıcı belirteç saklamaz (G-148).
9. idp pass her çağrıda iptali denetler (G-163). Oturum kapandıysa idp pass çağrıyı reddeder.
10. idp pass panelin istemci kimliğini bağlantı kaydındaki listeden denetler.
11. idp pass her çağrıyı denetim kaydına yazar. Kayıtta panel, kullanıcı, iş ve zaman bulunur.
12. Denetim kaydına parola, kod ve belirteç yazılmaz.

### Kullanıcının izni

1. Kullanıcı panele hesap yönetimi iznini açıkça verir. İzin ekranını idp pass gösterir.
2. Panel bu izni ilk gerektiği anda ister. Örneğin kullanıcı "Güvenlik" bölümünü ilk açtığında ister.
3. İzin ekranı her kapsamı günlük dille anlatır. Örneğin "Açık oturumlarınızı görür." yazar.
4. Kullanıcı izni "Hesabım" sayfasından geri alır. İzin geri alınınca panelin belirteçleri iptal olur.

### Belirteç değiştirme

Belirteç değiştirme, bir belirteci başka bir belirteçle değiştirme yöntemidir. İngilizcesi "token exchange" terimidir.

1. Panel bu yöntemi yalnız belirteci daraltmak için kullanabilir. Yeni belirteç daha az kapsam taşır.
2. Kullanıcıyı değiştiren değişim yasaktır. Başka kullanıcı adına belirteç üretilmez.
3. Bu yöntem zorunlu değildir. Temel yol, 1. maddedeki kullanıcı girişidir.

Kimlik sunucusunun sürümü `backend/identity/keycloak/Dockerfile` dosyasında 26.8.2 olarak sabittir. Bu sürümün belirteç değiştirme desteği denenmedi. Geliştirici desteği sabit imajla bir testte doğrular. Test geçmezse bu yöntem kullanılmaz.

### Önerilen ek korumalar

1. Belirteç panelin anahtarına bağlansın. Yöntem DPoP ya da mTLS olabilir. Böylece çalınan belirteç başka yerde çalışmaz.
2. Yenileme belirteci her kullanımda değişsin. Eski belirteç yeniden kullanılırsa oturum kapansın.
3. Hesap API'si ayrı bir çağrı sınırı taşısın. Sınır kullanıcı ve panel başına sayılsın.

## Soru 3: Hassas işte yeniden kimlik doğrulama nasıl istenir?

Yeniden kimlik doğrulamayı idp pass ister. Denetim hesap API'sindedir. Panel bu adımı atlayamaz.

### Akış

1. Panel hesap API'sini çağırır.
2. Hesap API'si belirteçteki giriş zamanına bakar.
3. Giriş zamanı 5 dakikadan eskiyse hesap API'si işi reddeder.
4. Ret yanıtı yeniden giriş gerektiğini söyler. Yanıt RFC 9470 biçimindedir.
5. Panel kullanıcıyı idp pass giriş ekranına gönderir. Adres `login.idpass.dev` adresidir.
6. Giriş isteği `prompt=login` ve `max_age=0` değerlerini taşır. Hesap silme akışı bugün böyle çalışır.
7. Kullanıcı parolasını ya da anahtarını yalnız idp pass ekranına yazar.
8. idp pass yeni bir belirteç imzalar. Panel işi bu belirteçle yeniden ister.

5 dakikalık süre bir ürün kuralıdır. Süre işin tahmini değildir.

### Kimin neyi gördüğü

1. Panel parola, tek kullanımlık kod ve kurtarma kodu toplamaz. Panel bu değerleri hiç görmez.
2. Panelin "kullanıcı doğrulandı" demesi kanıt değildir. Kanıt yalnız idp pass'in imzaladığı yeni belirteçtir.
3. "Hesabım" sayfaları ve panel aynı hesap API'sini çağırır. Kural iki yolda da aynıdır.

### Hassas işlerin listesi

Hassas iş, hesaba giriş yolunu ya da hesabın varlığını değiştiren iştir. Kullanıcı her hassas işten önce yeniden giriş yapar.

Proje sahibi 2 Aralık 2026 Çarşamba günü üç işi hassas saydı (AJA-5788). Liste bu üç işle başlar. Öteki işleri bu not ekler.

Bu liste tam listedir. Listede olmayan hesap işi hassas sayılmaz.

| No | Hassas iş | İşi hassas sayan | Kural |
| --- | --- | --- | --- |
| 1 | Parolayı değiştirmek | Proje sahibi | Yeniden giriş ister. |
| 2 | İki adımlı doğrulamayı kapatmak | Proje sahibi | Yeniden giriş ister. Mevcut ikinci adım da gerekir. |
| 3 | E-postayı değiştirmek | Proje sahibi | Bu iş bugün kullanıcıya kapalıdır (G-57). İş açılırsa yeniden giriş ister. |
| 4 | İki adımlı doğrulamayı açmak | Bu not | Yeniden giriş ister. |
| 5 | Anahtar eklemek | Bu not | Yeniden giriş ister. |
| 6 | Anahtar silmek | Bu not | Yeniden giriş ister. |
| 7 | Kurtarma kodlarını görmek | Bu not | Yeniden giriş ister. |
| 8 | Kurtarma kodlarını yenilemek | Bu not | Yeniden giriş ister. |
| 9 | Başka bir oturumu kapatmak | Bu not | Yeniden giriş ister. |
| 10 | Bütün cihazlardan çıkmak | Bu not | Yeniden giriş ister. |
| 11 | Hesabı silmek | Bu not | Yeniden giriş ister. Kuralı bugünkü hesap silme akışı uygular. |

Kural iki yerde aynıdır. Birinci yer "Hesabım" sayfalarıdır. İkinci yer panel yoludur.

#### Listedeki işlerin gerekçesi

1. Parola, iki adımlı doğrulama ve anahtar birer giriş yöntemidir. Bu yöntemi değiştiren kişi hesabı ele geçirebilir.
2. Kurtarma kodu ikinci adımın yerine geçer. Kodu gören kişi ikinci adımı atlar.
3. Oturum kapatan kişi gerçek kullanıcıyı hesabından çıkarır. Saldırgan bu işle kullanıcının oturumunu düşürür.
4. Hesap silme geri alınmaz.
5. E-posta, parola sıfırlama bağlantısının gittiği adrestir. E-postayı değiştiren kişi hesabı ele geçirebilir.

#### E-posta değiştirme kuralı

1. Kullanıcı e-postasını bugün kendisi değiştiremez (G-57).
2. Hesap API'si e-posta değiştirme işi sunmaz. "Hesabım" sayfaları ve panel bu işi göstermez.
3. Proje sahibi bu işi açarsa iş hassas iş olur. Kullanıcı işten önce yeniden giriş yapar.
4. Bu not işi açmaz. İşi açmak için proje sahibinin yeni kararı gerekir.

#### Hesap silme kuralı

1. Hesap silme bugün `press_tr` içindeki akışla yapılır. Akış yeniden girişi kendisi denetler.
2. Bu akışın taze süresi de 5 dakikadır. Ayrıntı `backend/docs/contracts.md` dosyasındadır.
3. Hesap API'si hesap silme işi sunmaz. Panel kullanıcıyı bugünkü silme sayfasına gönderir.

#### Hassas sayılmayan işler

Bu üç iş yeniden giriş istemez. Bu işler hesaba yeni bir giriş yolu açmaz.

1. Açık oturumları görmek.
2. Kendi oturumunu kapatmak.
3. Panele verilen izni geri almak.

#### Listenin güncellenmesi

1. Yeni bir hesap işi yazan takım işi bu listeyle karşılaştırır.
2. İş giriş yolunu ya da hesabın varlığını değiştiriyorsa iş hassastır.
3. Takımın mimarı hassas işi bu listeye ekletir. İş listeye girmeden yayına çıkmaz.
4. Hesap API'sinin testi listedeki her iş için eski girişi dener. Eski girişle iş reddedilmezse test düşer.

### İşlerin yapılış biçimi

Bu tablo her işte panelin ne yaptığını gösterir. Hassas işlerin tam listesi yukarıdaki "Hassas işlerin listesi" bölümündedir.

Bazı işlerde kullanıcı gizli bir değer yazar ya da görür. Bu işlerde panel yalnız işi başlatır. Kullanıcı işi idp pass ekranında bitirir.

| İş | Taze doğrulama | Panelin yaptığı |
| --- | --- | --- |
| Açık oturumları görmek | İstemez. | Hesap API'sinden listeyi okur. |
| Kendi oturumunu kapatmak | İstemez. | Hesap API'sine talimat verir. |
| Başka bir oturumu kapatmak | İster. | Hesap API'sine talimat verir. |
| Bütün cihazlardan çıkmak | İster. | Hesap API'sine talimat verir. |
| Parolayı değiştirmek | İster. | İşi başlatır. Kullanıcı yeni parolayı idp pass ekranına yazar. |
| İki adımlı doğrulamayı açmak | İster. | İşi başlatır. Kullanıcı kurulumu idp pass ekranında yapar. |
| İki adımlı doğrulamayı kapatmak | İster. Mevcut ikinci adım da gerekir. | Hesap API'sine talimat verir. |
| Anahtar eklemek | İster. | İşi başlatır. Kullanıcı anahtarı idp pass ekranında kaydeder. |
| Anahtar silmek | İster. | Hesap API'sine talimat verir. |
| Kurtarma kodlarını görmek | İster. | İşi başlatır. Kullanıcı kodları idp pass ekranında görür. |
| Kurtarma kodlarını yenilemek | İster. | İşi başlatır. Kullanıcı yeni kodları idp pass ekranında görür. |
| E-postayı değiştirmek | İş bugün kapalıdır. İş açılırsa ister. | Yapamaz. Hesap API'si bu işi sunmaz. |
| Hesabı silmek | İster. Kuralı bugünkü silme akışı uygular. | Kullanıcıyı bugünkü silme sayfasına gönderir. |
| Panele verilen izni geri almak | İstemez. | Yapamaz. Bu iş yalnız "Hesabım" sayfasındadır. |

### Öteki zorunlu kurallar

1. Parola değişince öteki oturumlar kapanır. Yenileme belirteçleri de iptal olur.
2. "Bütün cihazlardan çık" işi Frappe oturumlarını da kapatır (G-163).
3. idp pass her hassas işten sonra kullanıcıya e-posta gönderir. Örneğin "Parolanız değişti" bildirimi gider.
4. E-posta bağlantısı yeni güçlü anahtar eklemeye yetmez (G-163).
5. Kayıtlı cihaz kimlik kanıtı sayılmaz (G-163).
6. E-posta değişikliği kullanıcıya kapalı kalır (G-57). İş açılırsa yeniden giriş ister.
7. Hesap kurtarma ayrı inceleme kaydıyla yürür (G-163). Hesap API'si kurtarma kısayolu sunmaz.
8. Başarısız yeniden doğrulama denemeleri sayılır. Sınır aşılınca hesap geçici olarak kilitlenir.
9. Kullanıcı son giriş yöntemini silemez. Örneğin parolası olmayan kullanıcı tek anahtarını silemez.

## Soru 4: "Hesabım" sayfaları karar notu 0021 ile nasıl uyuşur?

"Hesabım" yeni bir uygulamadır. Hazır hesap konsolu dış adreste kapalı kalır. Ayrıntı aşağıdaki bölümdedir.

## Karar notu 0021 ile uyum

Karar notu 0021 hazır hesap konsolunu dış adreste kapattı. Not `backend/docs/decisions/0021-account-console-closed.md` dosyasıdır.

### İki karar neden çelişmez?

1. Karar notu 0021 iki seçenek yazdı. Not, konsolu kapatmayı seçti.
2. Not, konsolu temayla açmayı reddetti. Tema hazır konsolun izini silemez.
3. Not, bu yolun yeni bir hesap uygulaması yazmak olduğunu söyledi.
4. Not, 4. önerisinde bu işi proje sahibine bıraktı. Önerinin adı "Kendi hesap uygulamamız" adıdır.
5. Proje sahibi 2 Aralık 2026 Çarşamba günü bu kararı verdi.

Sonuç şudur. Bu not karar notu 0021'in 4. önerisini başlatır. Bu not karar notu 0021'i iptal etmez.

### Değişmeyen kurallar

1. Edge `/realms/<alan>/account` yolunu ve alt yollarını 404 ile yanıtlar.
2. Edge `/resources/<sürüm>/account/` altındaki dosyaları 404 ile yanıtlar.
3. Atlatma biçimleri kapalı kalır. Örneğin kodlanmış harf ve `..` parçası kapalıdır.
4. Kapanış her istemci için geçerlidir. Tailscale istemcisi için de istisna yoktur.
5. `backend/deploy/tests/test_identity_account_console.py` testi değişmeden geçer.
6. Yönetim konsolu kapalı kalır. Yönetim API'si dış adrese açılmaz.
7. Hesap silme akışı bozulmaz. Akışın yolları açık kalır.
8. Hesap kurtarma akışı bozulmaz. Akışın yolları açık kalır.

### "Hesabım" için sınırlar

1. "Hesabım" sayfaları hazır konsolun temalı hali olmaz.
2. Karar notu 0021'deki "Geri dönüş" adımları bu iş için kullanılmaz.
3. "Hesabım" sayfaları ve hesap API'si hazır konsolun REST uçlarını dışarıya aktarmaz.
4. Hesap API'si kimlik sunucusunu yalnız iç ağdan çağırır. Hesap API'si dar yetkili ayrı bir kimlik kullanır.
5. Beyaz etiket kuralı geçerlidir. Sayfa, yol, başlık, hata metni ve betik paketi IAM ürününün adını taşımaz.
6. "Hesabım" sayfaları başka sitenin içinde çerçeve olarak açılmaz.
7. "Hesabım" oturumu HttpOnly çerezle ve CSRF korumasıyla çalışır (G-148).
8. Yeni dış yolların edge testi aynı dalda yazılır. Test dış adresle dener.
9. Yeni edge testi iki şeyi birlikte dener. Yeni yollar açıktır. Eski konsol yolları 404 kalır.

### Karar notu 0021'in öteki önerileri

| Öneri | Bu nottaki durumu |
| --- | --- |
| 1. Davet e-postası panele dönsün. | Yapıldı (AJA-5447). |
| 2. Paneldeki "Güvenlik" bölümü. | Bu notla çakışır. Ayrıntı "AJA-5449 ile çakışma" bölümündedir. |
| 3. Konsol eklentisinin temizliği. | Önerilir. Aşağıda 8. özelliktir. |
| 4. Kendi hesap uygulamamız. | Bu not bu öneriyi başlatır. |

## SecOps görüşü

Team SAFe SecOps görüşünü 2 Aralık 2026 Çarşamba günü yazdı. Görüş AJA-5791 işindeki `secops-gorus` belgesidir.

### Görüşün dört sonucu

1. Panel her çağrıda kullanıcıya bağlı, kısa ömürlü bir belirteç taşır.
2. Hassas işte yeniden kimlik doğrulamayı idp pass ister. Panel bu adımı atlayamaz.
3. Karar notu 0021 yürürlükte kalır. Hazır konsol dış adreste kapalı kalır.
4. Kopyalamayı tek bir denetim kanıtlamaz. Dört denetim birlikte kanıt verir.

### Görüşün nota işlenmesi

| Görüşün konusu | Bu nottaki yeri |
| --- | --- |
| Belirteç ve izin kuralları | "Soru 2" bölümü. Zorunlu maddelerin hepsi alındı. |
| Yeniden kimlik doğrulama kuralları | "Soru 3" bölümü. Zorunlu maddelerin hepsi alındı. |
| "Hesabım" sınırları | "Karar notu 0021 ile uyum" bölümü. Zorunlu maddelerin hepsi alındı. |
| Kopyalamama denetimleri | Aşağıdaki "Kopyalamama denetimleri" başlığı. |

### Mimarın kesinleştirdiği öneriler

SecOps bazı maddeleri öneri olarak yazdı. Bu not şu önerileri zorunlu yapar:

1. Taze doğrulama süresi 5 dakikadır.
2. Ret yanıtı RFC 9470 biçimindedir.
3. Yeniden giriş isteği `prompt=login` ve `max_age=0` kullanır.
4. Başka bir oturumu kapatmak taze doğrulama ister.
5. Başarısız yeniden doğrulama denemeleri sayılır.
6. Hesap API'si sürüm yolu taşır. Örneğin yol `/v1/` ile başlar. Böylece eski panel sürümleri güvenle kapanır.
7. Yeni edge testi yeni yolları ve eski konsol yollarını birlikte dener.

Şu öneriler öneri olarak kalır. Kararı özelliği yazan takımın mimarı verir:

1. Belirtecin panelin anahtarına bağlanması.
2. Belirteç değiştirme ile daraltma.
3. Erişim kaydının SaaS sahibine gösterilmesi.

### Kopyalamama denetimleri

idp pass, başka firmanın sunucusunda ne saklandığını göremez. Bu yüzden ilk koruma hesap API'sinin az veri vermesidir.

1. **Hesap API'si az veri verir.** API parola özetini, doğrulama sırrını ve kurtarma kodunu döndürmez.
2. Oturum listesi oturum belirtecini döndürmez. Liste yalnız cihaz türünü, zamanı ve yaklaşık yeri verir.
3. Hesap API'si toplu kullanıcı listesi sunmaz. Panel yalnız giriş yapmış kullanıcının verisini okur.
4. Hesap API'sinin yanıtları `Cache-Control: no-store` başlığını taşır.
5. **Sözleşme testi bunu denetler.** Test, yanıt şemasında yasak alan bulursa düşer. Test CI'da koşar.
6. **idp pass erişim kaydı tutar.** Kayıt her okumayı panel ve kullanıcı adıyla yazar.
7. Erişim kaydı toplu okumayı gösterir. Bir panel çok kullanıcının verisini art arda okursa uyarı çıkar.
8. **Kendi panelimiz kod denetiminden geçer.** Test, panelin veritabanı şemasında hesap alanı bulursa düşer.
9. Tarayıcı testi panelin depolamasına bakar. `localStorage`, `sessionStorage` ve IndexedDB içinde hesap verisi bulunmaz.
10. Panel günlükleri hesap verisi ve belirteç içermez. Gizli bilgi taraması bunu denetler.
11. **SaaS sahibi yazılı söz verir.** Bağlantı sözleşmesi veriyi saklamayı yasaklar. Metni proje sahibi onaylar.
12. Sözleşme ihlalinde idp pass panel yolunu kapatabilir. Kapatma, paneli bağlantı kaydındaki listeden çıkarır.

### SecOps'un ürün kaydı notu

G-99 kalemi bugün hazır konsola bağlantı vermeyi anlatır. Bu metin karar notu 0021 ile ve bu notla uyuşmaz. Kalemi ürün kaydında PM günceller (AJA-5789). Bu not ürün kaydını değiştirmez.

## AJA-5449 ile çakışma

AJA-5449 işi paneldeki "Güvenlik" bölümüdür. İş "backlog" durumundadır. İş karar notu 0021'in 2. önerisinden doğdu.

AJA-5449 iki düğme ister. Düğmeler kullanıcıyı doğrudan giriş temasındaki işlem ekranına gönderir.

Bu iş bu notla üç yerde çakışır:

1. AJA-5449 SaaS sahibinin seçimine bakmaz. Bu notta panel yolu kapalı başlar.
2. AJA-5449 kullanıcıdan izin istemez. Bu notta kullanıcı panele açık izin verir.
3. AJA-5449 açık oturumları kapsamaz. Bu notta oturum işleri de vardır.

İki iş aynı ekranı yazar. İkisi ayrı ayrı yapılırsa ekran iki kez yazılır.

Öneri şudur:

1. AJA-5449 ayrı bir iş olarak yapılmaz. İş "backlog" durumunda kalır.
2. AJA-5449'un kabul ölçütleri aşağıdaki 6. özelliğe taşınır.
3. PO, 6. özelliği küçük işlere bölerken AJA-5449'u o özelliğe bağlar.

AJA-5449'un bir bölümü bu notla uyumludur. Kullanıcı parolasını yine idp pass ekranına yazar. 320 piksel ölçütü de geçerli kalır.

Bu not AJA-5449 kaydını değiştirmez. Kararı PO verir.

## İşin özelliklere bölünmesi

Bu bölüm bir öneridir. PM özellikleri PO ajanlarına verir. PO her özelliği küçük işlere böler.

Sıra yalnız bağımlılıkla anlatılır. Her küçük işte önce test yazılır.

### Depolar

- **idp pass deposu.** Depo `atonota/idpass` deposudur. Depo bugün boştur. idp pass kodu bugün `karacaismail/frappesetup` deposundadır. Kod o deponun `backend` dalındaki `backend/identity/` klasöründedir.
- **corecore panel deposu.** Depo `metafrappe/frontend` deposudur. Örneğin hesap sayfası o depodaki `src/modules/account/Page.tsx` dosyasıdır.
- **frappesetup deposu.** Depo `karacaismail/frappesetup` deposudur. Ürün kaydı o depodaki `src/data/requirements.json` dosyasıdır.

Proje sahibi 30 Kasım 2026 Pazartesi günü idp pass kodunun taşınmasına karar verdi (AJA-4543). Taşıma bitince idp pass özellikleri `atonota/idpass` deposunda yazılır.

### Özellikler

| No | Özellik | Depo | Önce biten özellikler |
| --- | --- | --- | --- |
| 1 | Hesap API'sinin temeli | idp pass | Yok. |
| 2 | Yeniden kimlik doğrulama kuralı | idp pass | 1 |
| 3 | Bağlantı kaydı ve "Panel yolu" anahtarı | idp pass | 1 |
| 4 | Kullanıcı izni ve iznin geri alınması | idp pass | 1 |
| 5 | "Hesabım" sayfaları | idp pass | 1, 2, 4 |
| 6 | Paneldeki "Güvenlik" bölümü | corecore panel | 1, 2, 3, 4 |
| 7 | Kopyalamama denetimleri | idp pass ve corecore panel | 1, 6 |
| 8 | Hazır konsol eklentisinin temizliği | idp pass | Yok. |
| 9 | Ürün kaydının güncellenmesi | frappesetup | Yok. |

### Özelliklerin kapsamı

**1. Hesap API'sinin temeli.** Hesap API'si oturum işlerini sunar. API belirteci, hedefi, kapsamı ve iptali denetler. API her çağrıyı denetim kaydına yazar. Sözleşme testi yasak alanları denetler. API sürüm yolu taşır.

**2. Yeniden kimlik doğrulama kuralı.** Hesap API'si giriş zamanını denetler. API eski girişi RFC 9470 yanıtıyla reddeder. Parola, iki adımlı doğrulama, anahtar ve kurtarma kodu işleri bu özelliktedir. Test "Hassas işlerin listesi" bölümündeki her işi dener. Hassas işten sonra giden e-posta da bu özelliktedir.

**3. Bağlantı kaydı ve "Panel yolu" anahtarı.** idp pass bağlantı kaydını ve panel listesini saklar. Anahtar kapalı başlar. Hesap API'si kapalı anahtarda panel çağrısını reddeder. Panel anahtarın değerini okur.

**4. Kullanıcı izni ve iznin geri alınması.** idp pass izin ekranını gösterir. Her iş ayrı kapsamdır. İzin geri alınınca panelin belirteçleri iptal olur.

**5. "Hesabım" sayfaları.** Sayfalar yeni bir uygulamadır. Sayfalar hesap API'sini çağırır. Edge testi yeni yolları ve eski konsol yollarını birlikte dener. Beyaz etiket taraması "Hesabım" paketini kapsar. Sayfalar 320 piksel genişlikten başlar.

**6. Paneldeki "Güvenlik" bölümü.** Panel hesap API'sini kendi sunucusundan çağırır. Panel anahtar kapalıysa bölümü göstermez. Panel ret yanıtında kullanıcıyı idp pass giriş ekranına gönderir. AJA-5449'un kabul ölçütleri bu özelliğe girer.

**7. Kopyalamama denetimleri.** idp pass erişim kaydını ve toplu okuma uyarısını yazar. Panel deposu şema testini ve depolama testini yazar. Bağlantı sözleşmesinin metnini proje sahibi onaylar.

**8. Hazır konsol eklentisinin temizliği.** Karar notu 0014'teki eklenti ve konsol teması kaldırılır. Bu iş karar notu 0021'in 3. önerisidir. İş öteki özelliklere bağlı değildir.

**9. Ürün kaydının güncellenmesi.** PM, G-99 kalemini bu nota göre günceller. PM kararın kalemini ürün kaydına yazdırır. Bu iş AJA-5789 kaydındadır.

## Açık kalan konular

Bu konular bu notun kararı değildir. Her konunun sahibi yazılıdır.

1. **"Hesabım" sayfalarının adresi.** Adres belli değildir. Öneri `login.idpass.dev` altındaki bir yoldur. Yol `/realms/` ile başlamaz. Kararı proje sahibi verir. Ajanlar DNS kaydı değiştirmez.
2. **Hesap API'sinin adresi.** Öneri `api.idpass.dev` adresidir. Bu adres program geçidinin adresidir. Kararı proje sahibi verir.
3. **Yalnız panelin açık olması.** Proje sahibinin kararı bu durumu yazmaz. Bu not bu durumu kapalı tutar.
4. **SaaS sahibinin yönetim ekranı.** Ekran bugün yoktur. Ekranın işi bu notun dokuz özelliğinde yoktur. PM bu işi ayrıca değerlendirir.
5. **Bağlantı sözleşmesinin hukuk incelemesi.** KVKK açısından metni bir hukukçu gözden geçirir. Bu iş mimari kararın dışındadır.
6. **"Hesabım" sayfalarında SaaS sahibinin markası.** Sayfaların hangi markayı göstereceği belli değildir. Kararı proje sahibi verir.

## Geri dönüş

Bu not kod değiştirmez. Notu geri almak için dosyayı silmek yeterlidir.

Özellikler yazılınca geri dönüş şöyle olur:

1. SaaS sahibi "Panel yolu" anahtarını kapatır. Panel yolu o an kapanır.
2. "Hesabım" sayfalarının dış yolları edge ayarından çıkarılır.

İki adımda da veri değişmez. Kullanıcı verisi idp pass'te kalır.

## Doğrulama

- Bu not yalnız belgedir. Not kod, ayar ve test değiştirmez.
- Kimlik sunucusunun belirteç değiştirme desteği denenmedi. Durum `not_run` olarak kalır.
- Canlı sunucu denenmedi. Durum `not_run` olarak kalır.
- Metin gerçek okurla denenmedi.
