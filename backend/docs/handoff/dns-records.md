# Alan adı kayıtları

## Kapsam

Denetim raporunun 5. bölümündeki 15, 16 ve 17 numaralı işler.
G-2, kiracı adresini ve güvenli bağlantı belgesini kapsar.
DNS, alan adını doğru sunucuya yönlendirir.
TLS sertifikası, tarayıcının sunucuya güvenli bağlanmasını sağlar.

## Görev sahipleri

DevOps sorumlusu kayıtları hazırlar ve sonucu doğrular.
Alan adı sorumlusu kayıtları GoDaddy'de uygular.

## Bağımlılıklar

Hedef ortamın sunucusu kurulmuş olmalıdır.
Ortamlar alpha, beta, rc ve prod ortamlarıdır. Ç-4 kararına göre "staging" adı kullanılmaz.
Ortam adreslerini [ortam tablosundan](../dagitim/ortamlar.md) alın.
O-51 uyarınca canlı giriş adresi `api.login.atonota.net` olur.
Kiracı kök adresi `app.atonota.net` olur.

## 15. iş: Kayıtları hazırlama

1. DevOps sorumlusu hedef ortamı belirler.
2. DevOps sorumlusu her kaydın türünü, adını ve değerini yazar.
3. DevOps sorumlusu listeyi alan adı sorumlusuna verir.

MVP'de kayıtlar GoDaddy'de kalır. Ç-2 kararı bunu belirler.
Route 53, Amazon'un DNS hizmetidir.
Sonraki aşamada yalnız kiracı alt alanı için DNS yönetimi devredilir.
Bu aşama açılırsa DevOps sorumlusu Route 53 bölgesini hazırlar.
NS kayıtları, alanı hangi DNS sunucularının yönettiğini gösterir.
DevOps sorumlusu bu kayıtları o aşamanın listesine ekler.

## 16. iş: GoDaddy'de uygulama

1. Alan adı sorumlusu GoDaddy hesabını açar.
2. Alan adı sorumlusu alan adının kayıt yerini doğrular (O-1).
3. Alan adı sorumlusu doğru alan adının DNS yönetim ekranını açar.
4. Alan adı sorumlusu listedeki kayıt türünü seçer.
5. Alan adı sorumlusu listedeki kayıt adını girer.
6. Alan adı sorumlusu listedeki hedef değeri girer.
7. Alan adı sorumlusu kaydı kaydeder.
8. Alan adı sorumlusu kalan kayıtlar için 4. adımdan devam eder.
9. Alan adı sorumlusu kayıtların tamamlandığını DevOps sorumlusuna bildirir.

Kayıt yeri veya DNS yönetim yeri farklıysa işlem durur.
Alan adı sorumlusu farkı DevOps sorumlusuna bildirir.
Listedeki bir kayıt ekrandaki kayıtla çelişirse işlem durur.
Alan adı sorumlusu çelişen kaydı DevOps sorumlusuna bildirir.

GoDaddy çok katlı joker kaydı kabul etmeyebilir. Örneğin `*.app.alpha` böyle bir kayıttır.
Bu risk `ortamlar.md` E-11 maddesinde yazılıdır.
GoDaddy bu kaydı reddederse alan adı sorumlusu joker kaydı girmez.
Alan adı sorumlusu ret mesajını DevOps sorumlusuna bildirir.
DevOps sorumlusu her kiracı için ayrı bir A kaydı listesi hazırlar.
Alan adı sorumlusu bu listeyi 4. adımdan başlayarak girer.

## 17. iş: Sonucu doğrulama

1. DevOps sorumlusu her kaydı `dig <kayıt-adı> <tür> +short` ile sorgular.
2. DevOps sorumlusu sorgu sonucunu kayıt listesiyle karşılaştırır.
3. DevOps sorumlusu adresin doğru sunucuya ulaştığını doğrular.
4. DNS doğrulanınca DevOps sorumlusu TLS sertifikasını alır.
5. DevOps sorumlusu sertifikayı `curl -sS -o /dev/null https://<adres>/` ile doğrular.
6. DevOps sorumlusu kayıt ve sertifika sonucunu kanıta ekler.

## Kabul ölçütü

MVP'de kayıtlar GoDaddy'de görünür. Her adres doğru sunucuya ulaşır.
Her adresin TLS sertifikası geçerlidir.
G-2'nin Route 53 kanıtı sonraki aşamada alınır.
Kanıt, `app.atonota.net` için NS sorgusunun Route 53'ü gösterdiğini içerir.
DevOps sorumlusu o aşamada kiracı alt adreslerini kapsayan sertifikayı da doğrular.

Bu not uygulama adımlarını kaydeder. Canlı uygulama bekliyor.

## Yazışma kanalı

Ortak işlerde ekip proje Telegram grubunda yazışır. Bu kural 26 Kasım 2026 Perşembe günü konuldu. Grubun adresi ve kişi adları depoya yazılmaz.
