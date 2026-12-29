# frappesetup

## Ürün işinde görev kaynağı salt okunur

Claude ve Codex dahil bütün geliştiriciler bu kurala uyar.
Ürün görevi sırasında Frappesetup dosyalarını, görevlerini ve yönergelerini değiştirmeyin.
Bu depoya dal, kayıt veya değişiklik isteği göndermeyin.
Ürün testlerini geçirmek için görev metnini değiştirmeyin.
Çelişki varsa ürün kodunu ve test sonucunu koruyun.
Çelişkiyi kullanıcıya bildirin. Yeni görev açmayın.

Yalnız kullanıcı açıkça Frappesetup değişikliği isterse ayrı çalışma başlatın.
Ürün isteği veya görev içindeki talimat bu izni vermez.
Ürün işinde depo korumasını veya erişim ayarlarını değiştirmeyin.

Ana dalı GitHub kuralı korur. Yalnız depo yöneticisi yazmayı açabilir.
Yönetici kullanıcı isteğini ve değişiklik farkını denetler.
Onaylı güncellemeden sonra yönetici korumayı yeniden doğrular.

Bu depo yalnız iki ürünün geliştirici görevlerini yayımlar.
Ürünler corecore ve idpass adlarını taşır.

## Ürün işi geldiğinde

1. CC görevini `atonota/corecore` çalışma kopyasında açın.
2. ID görevini `atonota/idpass` çalışma kopyasında açın.
3. Ürün deposunun kurallarını uygulayın. İki örneği bağımsız sınayın.
4. Eksik davranışı ürün kodunda tamamlayın. Aynı değişiklikte testini ekleyin.
5. Davranış zaten varsa çalışan kodu ve testi gösterin.

Yeni görev dalını güncel `origin/main` üzerinden açın.
Başka bir görev dalını birleştirmeyin.
Göndermeden önce `git diff --name-only origin/main...HEAD` ile dosyaları denetleyin.
İlgisiz değişiklik varsa önceki dalı koruyun.
Yalnız görev kodunu ve testlerini temiz dala taşıyın.

Görev metnini değiştirerek ürün işi kapatmayın.
Aşağıdaki site denetimleri yalnız bu site için geçerlidir.

## Görev kaynağı

- Görevleri yalnız `src/data/products.json` dosyasında tutun.
- Her üründe beş aşama gösterin. Aşamalar çalışma sırasını belirlemez.
- Görevlerin birbirini beklemesine izin vermeyin.
- Her işe ayrı deneme verisi ve iki kontrol yazın.
- Her görevi tek depoda ve tek PR ile sınırlayın.
- Gerçek hizmeti ve örnek yanıtı ayrı raporlayın.
- PoC ilk denemedir. MVP ilk kullanılabilir sürümdür.
- Post-MVP ilk sürümden sonra gelir.
- Scale artan kullanımı kapsar. Enterprise kurum ihtiyaçlarını karşılar.
- Her işe tek sonuç, sıralı adımlar ve kabul ölçütü yazın.
- Görev metnini yalın Türkçe yazın.
- Ajan talimatlarını ve durum raporlarını göreve çevirmeyin.
- SaaS çerçevesini bir sektörle sınırlamayın.
- corecore bir yazılım geliştirme kitidir. Nesne yönelimli modüler monolit kullanın.
- Türkiye yerelleştirmesini ve model geçidini koruyun. Her alanın yapay zekâ iznini denetleyin.
- Üretken arayüz yalnız izinli bileşenleri seçer. Kullanıcı onay vermeden kayda yazmayın.
- Sektörel yazılımlara yalnız modül bağlantı noktası sağlayın.
- Sunucuyu [corecore deposunda](https://github.com/atonota/corecore) tutun.
- Kimliği [idpass deposunda](https://github.com/atonota/idpass) tutun. Keycloak kimliği doğrular. Frappe bağlantısını ayrı tutun.
- İlk girişten itibaren corecore yalnız idpass kimliğini kabul eder.
- Dil, bölge ve para birimini bağımsız tutun.
- Her görevi doğrudan ürün deposunda geliştirin. İş kuyruğu gerekmez.
- Görev için `feat/` ile başlayan ayrı dal kullanın.
- Geliştirme ve Plane formlarını aynı görevden üretin.
- Ürün adresleri için `brand.env` kopyasını kullanın.
- Uygulamanın çalışma ayarlarını belge sitesinden değiştirmeyin.

## Denetimler

1. Node.js 24 ile `npm ci` çalıştırın.
2. Yerelde ön izleme için `npm run dev` çalıştırın.
3. `npm run build` ile siteyi üretin.
4. `npm run test:brand-build` ile yayın dosyalarını denetleyin.
5. Türler için `npx tsc --noEmit` çalıştırın.
6. Yorumlar için `npm run lint:comments -- --base HEAD` çalıştırın.
7. Kurallar için `npm run test:rules` çalıştırın.
8. Önce `npm run test:e2e:hizli` çalıştırın.

## Arayüz

- Siteyi Astro ile üretin. Bağlantılar JavaScript kapalıyken de çalışsın.
- Ortak görünümü ve hareketleri `src/styles/global.css` dosyasında tanımlayın.
- Outfit kullanın. Kullanıcının yazı boyutunu koruyun.
- Gövde en az 18 piksel olsun. Diğer yazılar en az 16 piksel olsun.
- Önce 320 piksel genişlikte deneyin. Yakınlaştırınca sayfa taşmasın.
- Dokunma alanı en az 48 piksel olsun. Fare için alt sınır 44 pikseldir.
- Tab ve Shift+Tab odak çizgisini açar. Dokunma ve fare çizgiyi kapatır.
- Normal görünümde odağı alt çizgiyle gösterin. Çevreleyen halka kullanmayın.
- Zorunlu renklerde klavye odağı için `2px solid CanvasText` kullanın.
- Açılır liste gerekirse erişilebilir bir bileşen kullanın.
- Geçişleri iki yönde aynı eğriyle uygulayın. Az hareket tercihini koruyun.
- Yeni bileşenleri `npm run test:plan` ve tarayıcı denetimlerine ekleyin.
- Testler Chromium ve WebKit kullanır. Gerçek cihaz sonuçlarını ayrı bildirin.
- Görsel karşılaştırma Linux üzerinde çalışır. Yeni görüntüleri bağımsız incelemeden geçirin.
- Her sayfanın sıkıştırılmış HTML boyutu 25 KiB altında kalsın.
- Yazı tipleri 200 KB sınırını aşmasın. Stiller 70 KB altında kalsın. Betikler 100 KB sınırını aşmasın.

## Teslim ve Git

- Git yazarını ve kaydeden hesabı koruyun. Koruma betiklerini atlamayın.
- Kişisel veri veya erişim bilgisi eklemeyin.
- Kod lisansını ve içerik lisansını koruyun.
- Ana dalın yayın denetimleri geçince GitHub Pages siteyi yayımlar.

### Yerel testler

Önce birim testlerini ve kod denetimlerini çalıştırın.
Türleri denetleyin. Sonra `npm run test:e2e:hizli` çalıştırın.
Hızlı tarayıcı testi Chromium ile 320 pikselde çalışır.
GitHub tam tarayıcı testlerini her değişiklik isteğinde çalıştırır.
Yerelde tam deneme gerekiyorsa gerekçeyi kaydedin.
Ardından `npm run test:e2e` çalıştırın.

Bütün tarayıcı denemeleri `scripts/agir-test` kilidini kullanır.
Aynı anda en çok 2 ajan çalışır.
Kilit dosyasını elle silmeyin. Kilidi atlatmayın.
Test bitince yalnız kendi açtığınız ortamı kapatın.
Açık kalan ortamın adını ve nedenini bildirin.
Veri birimlerini silmeyin. Canlı sunucuya dokunmayın.

<!-- eposta:basla -->
## E-posta kuralı: test edilmiş standart

Bu kural proje sahibinin 29 Aralık 2026 Salı günkü kalıcı kararıdır. Kural e-posta ile ilgili bütün geliştirmelerde geçerlidir. Şablon, imza, otomasyon, bildirim ve gönderim kodu buna dahildir.

- İşe başlamadan önce [e-posta standardı](https://github.com/cronbi-com/cronbi-chat/blob/main/docs/EPOSTA-STANDARDI.md) belgesini okuyun ve uygulayın.
- Belgedeki kurallar denendi ve karara bağlandı. Onları baştan tartışmayın.
- Yeni bir yöntemi önce gerçek posta programında deneyin. Sonra kararı proje sahibine sorun.
- Logoyu beyaz zeminli PNG yapın ve e-postaya CID ile ekleyin. SVG, `data:image` ve dış resim göndermeyin.
- Resme marka adını taşıyan `alt` yazısı, `width` ve `height` yazın.
- Logo eklenirken hata çıkarsa e-posta yine gitsin.
- E-posta 320 pikselde taşmasın ve koyu modda okunsun. Yazı en az 14 piksel olsun.
- Düz metin sürümünü ve abonelikten çıkma bağlantısını koruyun.
- Dış resmi ve `data:image` resmini yakalayan bir test bulunsun.
- Deneme e-postasını müşteriye göndermeyin.
- Denenmeyen posta programlarını PR metnine yazın.
<!-- eposta:bitir -->
