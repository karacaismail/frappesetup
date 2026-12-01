# Sır yönetimi

## Kapsam

Bu not G-112 gereksinimini kapsar.
Sır, erişim veren parola veya anahtar gibi gizli bilgidir.
G-49 yedek anahtarları için [yedek notuna](offsite-backup.md) bakın.

## Görev sahibi

Hüseyin Cengiz sırların yerini, erişimini ve yenilenmesini doğrular.

## Bağımlılıklar

Press, GitHub Actions ve hazırlık sunucusu hazır olmalıdır.
GitHub Actions, deponun otomatik kontrollerini çalıştırır.
Kimlik eşitleme servisi, test giriş sistemiyle çalışmalıdır.
Yetkili operatörün özel ağ erişimi hazır olmalıdır.

## Adımlar

1. Hüseyin Cengiz Press sırlarını “Password” türündeki alanlara koyar.
2. Hüseyin Cengiz otomatik kontrol sırlarını “GitHub Actions secrets” alanına koyar.
3. Hüseyin Cengiz sunucu ayar dosyasını age veya SOPS ile şifreler.
4. Hüseyin Cengiz ayar anahtarını korunan ayrı alanda tutar.
5. Hüseyin Cengiz sunucu erişimini özel ağla sınırlar.
6. Hüseyin Cengiz sunucu oturumunda SSH sertifikası kullanır.
7. Hüseyin Cengiz anahtar yenileme planını kaydeder.

Kimlik eşitleme servisi Keycloak istemci sırlarını üretir.
Bu servis sırları Press'e yazar.
Hüseyin Cengiz iyzico, Anthropic ve SMTP anahtarlarını 90 günlük plana alır.
SMTP, e-posta göndermek için kullanılan bir yöntemdir.
age ve SOPS, ayar dosyalarını şifrelemek için kullanılır.
SSH, sunucuya güvenli giriş yöntemidir.

## Doğrulama

1. Hüseyin Cengiz kayıt öncesi sır taramasının çalıştığını doğrular.
2. Hüseyin Cengiz otomatik depo taramasının sonucunu kontrol eder.
3. Hüseyin Cengiz yetkili hesabı hazırlık ortamında dener.
4. Hüseyin Cengiz yetkisiz hesabın erişemediğini doğrular.
5. Hüseyin Cengiz sırların korunan alanlarda durduğunu doğrular.
6. Hüseyin Cengiz 90 günlük yenileme planını kontrol eder.

## Kabul ölçütü

Depoda sır bulunmaz. İki taramanın sonucu kayda girer.
Kanıt, yetkili erişimi ve yetkisiz erişimin reddini gösterir.
Kanıt, korunan alanları ve 90 günlük yenileme planını gösterir.
Kanıtta sır değeri yer almaz.

Bu not doğrulama adımlarını kaydeder. Hazırlık ortamındaki deneme bekliyor.

## Yazışma kanalı

Ortak işlerde ekip proje Telegram grubunda yazışır. Bu kural 26 Kasım 2026 Perşembe günü konuldu. Grubun adresi ve kişi adları depoya yazılmaz.
