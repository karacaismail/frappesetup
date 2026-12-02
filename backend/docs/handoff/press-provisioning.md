# Press ile sunucu kurma

## Kapsam ve görev sahibi

Denetim raporunun 5. bölümündeki 18. iş bu notun kapsamındadır.
Kapsanan gereksinimler G-1, G-3, G-4, G-6 ve G-55'tir.
Görev sahibi DevOps sorumlusudur. Press uygulama ekibi kurulum akışına destek verir.

## Bağımlılıklar

- [Hazırlık sunucusu](staging-server.md) çalışmalıdır.
- DevOps sorumlusu, deneme sunucularına ve paket deposuna erişebilmelidir.
- Yedek deposu ve boş kurtarma veritabanı hazır olmalıdır.
- Press sürüm farkını DevOps sorumlusu ve Press uygulama ekibi kayıt altına almalıdır.

## Adımlar

1. Eski yayın hedefini proje kaydıyla karşılaştırın. Denetim raporunda eski hedef Frappe 15 ve Python 3.11 olarak geçer. O-9 ve O-52, Frappe 16 ile Python 3.14 kullanır.
2. Denenecek Press sürümünü ve commit kodunu kaydedin. O-52, Press v0.154.1 için beş uyum yaması tanımlar.
3. [Press imajı belgesine](../dagitim/press-imaji.md) göre paketi derleyin.
4. Press'e gerekli sunucu kayıtlarını ekleyin. Liste aşağıdadır.
5. Press temel ayarlarını tamamlayın. Ayar listesi aşağıdadır.
6. Press kayıtlarından deneme sunucusu kurma akışını başlatın.
7. Derlenen uygulama paketini Registry adlı paket deposuna yükleyin.
8. Yüklenen paketten bir test sitesi açın.
9. Ağ ve erişim kontrollerini hazırlık ortamında uygulayın.
10. MariaDB ayarlarını Press'teki Database Server kaydına uygulayın.
11. İşlem günlüğünün yedek deposuna aktarıldığını doğrulayın.
12. Son bir saatin işlemlerini ayrı test veritabanına geri yükleyin.

### Sunucu kayıtları ve Press ayarları

- Proxy, uygulama, derleme ve veritabanı sunucularını kaydedin. Paket deposu, izleme ve günlük sunucularını kaydedin. Yeni siteler için uygulama sunucusunu seçin. Derleme sunucusu x86_64 olmalıdır.
- Fiziksel sunucuları `Generic` kümesine alın. Hetzner Cloud sunucularını `Hetzner` kümesine alın.
- Alan adı, küme, paket deposu adresi ve ad alanını kaydedin.
- Derleme, izleme ve günlük sunucularını seçin.
- Sertifika dizini, kayıt e-postası ve RSA anahtar boyutunu belirleyin.
- Anlık iş bildirimini açın. Hazır site havuzunu ayarlayın. Sertifika yenileme kuyruğunun boyutunu belirleyin.
- Telegram ve e-posta bildirim alıcılarını doğrulayın.
- Google OAuth ve ön e-posta doğrulamasını kapatın. Tek kullanımlık e-postayı engelleyin. Deneme sitesi sınırını 1 yapın.
- Yeni çalışma grupları için `bench_configuration` varsayılanını kontrol edin.

### Ağ ve veritabanı

- Press ağ kurulumunda özel ağı ve güvenlik duvarını etkinleştirin.
- SSH erişimini özel ağ ve yetkili sertifikalarla sınırlayın.
- Başarısız giriş korumasını ve sistem denetim günlüğünü açın.
- MariaDB bellek ve bağlantı sınırlarını sunucu kapasitesine göre ayarlayın.
- Fiziksel yedeği ve işlem günlüğü dizinini etkinleştirin.
- İşlem günlüğü saklama süresini Press kaydına yazın.
- Felaket kurtarma için veritabanının ikinci kopyasını doğrulayın.

## Doğrulama

- **G-1.** Hazırlık ortamında `bench migrate` ile veri güncellemesini deneyin. Etkinleştirme testini çalıştırın. Yama ve sürüm farkını sonuçla birlikte kaydedin.
- **G-3.** Press sunucu kayıtlarını kontrol edin. Paket kodunu ve test sitesinin açılışını kaydedin.
- **G-4.** Press Settings ayarlarını ve bildirim teslimini kontrol edin. Yeni çalışma grubunun varsayılanlarını doğrulayın.
- **G-6.** Özel ağdan operatör erişimini doğrulayın. Açık internetten operatör erişiminin engellendiğini kontrol edin. Panelin Press ve Socket.IO yollarını doğrulayın. Güvenlik duvarı kayıtlarını inceleyin.
- **G-55.** `SHOW GLOBAL VARIABLES;` çıktısını Press değerleriyle karşılaştırın. Bellek, bağlantı ve denetim ayarlarını kontrol edin. Yazma günlüğünün 365 gün saklandığını doğrulayın. Yedek deposundaki işlem günlüğünden son 1 saati kurtarın. Beklenen test kayıtlarını kurtarılan kayıtlarla karşılaştırın.

## Kabul ölçütü

Press, Frappe 16 üzerinde bir hazırlık sunucusu kurar. DevOps sorumlusu test sitesinin paket deposundan açıldığını gösterir.
Sürüm farkı kayıtla çözülür. DevOps sorumlusu beş gereksinimin doğrulama sonuçlarını kaydeder.
Press'in canlıya çıkış engeli, hazırlıkta sunucu kurma akışı geçince kapanır.

- [Proje kaydı](../../PROJECT-RECORD.md)
- [Press uygulama notu](../tasks/press-tr.md)

## Yazışma kanalı

Ortak işlerde ekip proje Telegram grubunda yazışır. Bu kural 26 Kasım 2026 Perşembe günü konuldu. Grubun adresi ve kişi adları depoya yazılmaz.
