# Başka konumda yedek

## Kapsam

Bu not G-5 ve G-49 gereksinimlerini kapsar.
Denetim raporunun 15, 16 ve 17 numaralı işleri DNS'i kapsar.
Bu işler için [DNS notuna](dns-records.md) bakın.

## Görev sahibi

DevOps sorumlusu yedek ayarlarını ve geri yüklemeyi doğrular.

## Bağımlılıklar

Deneme ortamında Press ve bir test sitesi çalışmalıdır.
Deneme ortamı beta ya da rc ortamıdır. DevOps sorumlusu ortamı seçer.
Ç-4 kararına göre bu notta "staging" adı kullanılmaz.
Press, kiracı sitelerini kuran ve yöneten uygulamadır.
İki ayrı depolama konumu hazır olmalıdır.
DevOps sorumlusu gerekli erişimleri [sır yönetimi notuna](secrets-management.md) göre alır.

Aşağıdaki iki kod işi depoda henüz yoktur.
Bu iki iş bitmeden 3. adım ve 6. doğrulama adımı yapılamaz.

1. Agent yaması yazılmalıdır. G-5 bu yamayı ister.
   - Yama, Agent'ın Hetzner depolama adresini okumasını sağlar.
   - G-5'e göre işin sahibi DevOps sorumlusudur.
   - Kodu hangi geliştiricinin yazacağı belli değildir. Takımın PO ajanı bu işi atar.
2. Anahtar biçimi denetimi yazılmalıdır. G-49 bu denetimi ister.
   - Denetim, `press_tr` uygulamasında Site kaydı kaydedilirken çalışır.
   - G-49'a göre işin sahibi DevOps sorumlusudur.
   - Kodu hangi geliştiricinin yazacağı belli değildir. Takımın PO ajanı bu işi atar.

## Adımlar

1. DevOps sorumlusu Press'te yedek depolama alanını tanımlar.
2. DevOps sorumlusu test planında dış konuma yedeklemeyi açar.
3. DevOps sorumlusu Agent yamasını test eder.
4. DevOps sorumlusu kiracı sitesinde `System Settings.encrypt_backup=1` ayarını açar.
5. DevOps sorumlusu yedeği deneme ortamında ikinci konuma kopyalar.
6. DevOps sorumlusu yedek saklama kurallarını doğrulama listesine yazar.
7. DevOps sorumlusu Press veritabanı yedeğini ayrı bir dizine alır.
8. DevOps sorumlusu Press yedeğini şifreli olarak iki konumda tutar.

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
DevOps sorumlusu Press veritabanı yedeğini age veya KMS ile şifreler.
age bir şifreleme aracıdır. KMS bir anahtar yönetim hizmetidir.
Press veritabanı yedeğinin kendi anahtarı vardır.
Bu anahtarın yeri henüz seçilmedi. Depoda bu konuda bir karar yoktur.
G-49'a göre kararı DevOps sorumlusu verir.
DevOps sorumlusu iki seçenekten birini seçer:

1. age kullanılırsa anahtar Press sunucusunun dışında saklanır. Yer adı karara yazılır.
2. KMS kullanılırsa anahtar seçilen KMS hizmetinde durur. Hizmetin adı karara yazılır.

Her iki seçenekte anahtar yedek dosyasıyla aynı yerde tutulmaz.
DevOps sorumlusu kararı yazmadan 7. ve 8. adımları yapmaz.

## Doğrulama

1. DevOps sorumlusu örnek veriden 5 GB üzeri yedek alır.
2. DevOps sorumlusu yedeğin ana konuma yüklendiğini doğrular.
3. DevOps sorumlusu yedeği Press'in “Remote File” bağlantısından indirir.
4. DevOps sorumlusu ikinci konumdaki kopyayı doğrular.
5. DevOps sorumlusu saklama kurallarını test kayıtlarıyla karşılaştırır.
6. DevOps sorumlusu anahtar biçimi testinin geçtiğini doğrular.
7. DevOps sorumlusu şifreli yedeği doğru anahtarla test ortamına yükler.
8. DevOps sorumlusu geri gelen örnek veriyi ilk veriyle karşılaştırır.

## Kabul ölçütü

G-5 kanıtı yükleme ve indirme sonucunu içerir.
Kanıt ikinci kopyayı, saklama kurallarını ve Agent yama testini de içerir.
G-49 kanıtı anahtar biçimini ve geri yükleme sonucunu içerir.
Press veritabanı yedeği iki konumda ve kiracı yedeklerinden ayrı görünür.

Bu not doğrulama adımlarını kaydeder. Deneme ortamındaki deneme bekliyor.

## Yazışma kanalı

Ortak işlerde ekip proje Telegram grubunda yazışır. Bu kural 26 Kasım 2026 Perşembe günü konuldu. Grubun adresi ve kişi adları depoya yazılmaz.
