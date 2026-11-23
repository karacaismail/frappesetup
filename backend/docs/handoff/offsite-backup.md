# Başka konumda yedek

## Kapsam

Bu not G-5 ve G-49 gereksinimlerini kapsar.
Denetim raporunun 15, 16 ve 17 numaralı işleri DNS'i kapsar.
Bu işler için [DNS notuna](dns-records.md) bakın.

## Görev sahibi

Hüseyin Cengiz yedek ayarlarını ve geri yüklemeyi doğrular.

## Bağımlılıklar

Hazırlık ortamında Press ve bir test sitesi çalışmalıdır.
Press, kiracı sitelerini kuran ve yöneten uygulamadır.
İki ayrı depolama konumu hazır olmalıdır.
Hüseyin Cengiz gerekli erişimleri [sır yönetimi notuna](secrets-management.md) göre alır.

## Adımlar

1. Hüseyin Cengiz Press'te yedek depolama alanını tanımlar.
2. Hüseyin Cengiz test planında dış konuma yedeklemeyi açar.
3. Hüseyin Cengiz Agent yamasını test eder.
4. Hüseyin Cengiz kiracı sitesinde yedek şifrelemesini açar.
5. Hüseyin Cengiz yedeği hazırlıkta ikinci konuma kopyalar.
6. Hüseyin Cengiz yedek saklama kurallarını doğrulama listesine yazar.
7. Hüseyin Cengiz Press veritabanı yedeğini ayrı bir dizine alır.
8. Hüseyin Cengiz Press yedeğini şifreli olarak iki konumda tutar.

Agent, Press'in yedeği yükleyen parçasıdır.
Yama, Agent'ın Hetzner depolama adresini kullanmasını sağlar.
Ana konum `fsn1` olur. İkinci konum `nbg1` olur.
Saklama planı 7 günlük, 4 haftalık ve 12 aylık kopya içerir.
Plan ayrıca yılda bir alınan 10 kopyayı içerir.

## Anahtarın yeri

Press, yedek anahtarını “Site Configuration” ekranında tutar.
Anahtarın alan adı `backup_encryption_key` olur. Alan türü “Password” olur.
Press, uygulamanın Fernet anahtarını da ayrı bir Password alanında tutar.
Fernet, uygulamanın kayıtlı gizli alanlarını şifreler.
Hüseyin Cengiz Press veritabanı yedeğini age veya KMS ile şifreler.
age bir şifreleme aracıdır. KMS bir anahtar yönetim hizmetidir.
Press veritabanı yedeğinin kendi anahtarı vardır.
Bu anahtar, yedek dosyasından ayrı ve korunan anahtar alanında tutulur.

## Doğrulama

1. Hüseyin Cengiz örnek veriden 5 GB üzeri yedek alır.
2. Hüseyin Cengiz yedeğin ana konuma yüklendiğini doğrular.
3. Hüseyin Cengiz yedeği Press'in “Remote File” bağlantısından indirir.
4. Hüseyin Cengiz ikinci konumdaki kopyayı doğrular.
5. Hüseyin Cengiz saklama kurallarını test kayıtlarıyla karşılaştırır.
6. Hüseyin Cengiz anahtar biçimi testinin geçtiğini doğrular.
7. Hüseyin Cengiz şifreli yedeği doğru anahtarla test ortamına yükler.
8. Hüseyin Cengiz geri gelen örnek veriyi ilk veriyle karşılaştırır.

## Kabul ölçütü

G-5 kanıtı yükleme ve indirme sonucunu içerir.
Kanıt ikinci kopyayı, saklama kurallarını ve Agent yama testini de içerir.
G-49 kanıtı anahtar biçimini ve geri yükleme sonucunu içerir.
Press veritabanı yedeği iki konumda ve kiracı yedeklerinden ayrı görünür.

Bu not doğrulama adımlarını kaydeder. Hazırlık ortamındaki deneme bekliyor.
