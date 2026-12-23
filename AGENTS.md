# frappesetup

Bu depo yalnız iki ürünün geliştirici görevlerini yayımlar.
Ürünler corecore ve idpass adlarını taşır.

## Ürün işi geldiğinde

CC kimlikli görevi atonota/corecore, ID kimlikli görevi atonota/idpass çalışma kopyasında uygulayın. Bu depo yalnız görevleri yayımlar. Uygulama işi sırasında burada görev, durum, belge veya site değişikliği yapmayın. Ürün deposunda o deponun kurallarını uygulayın. Aşağıdaki site kontrolleri yalnız bu sitenin dosyaları değiştiğinde geçerlidir.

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
- Türkiye yerelleştirmesini, model geçidini ve her alanın yapay zekâ izinlerini koruyun.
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

### Ortak bitti tanımı: test ortamını kapatma ve paralel test sınırı

Kural A Takımı, B Takımı ve SAFe ekibi için ortaktır. Kural 27 Kasım 2026 Cuma günü yazıldı. Kaynak işler AJA-1799, AJA-1807 ve AJA-1804 kayıtlarıdır.

Bu kuralın bir nedeni var. 27 Kasım 2026 Cuma günü Mac aşırı yüklendi. Yük ortalaması 450 oldu. Makinede 18 işlemci var. 70 eski test kapsayıcısı açık kalmıştı. 40'tan fazla test tarayıcısı aynı anda açıktı.

#### Kural 1: İş bitince kendi ortamınızı kapatın

Ajan bir işi "bitti" saymadan önce şu adımları yapar:

1. Açtığınız `astro dev` sunucusunu kapatın. Komut `astro dev stop` olur.
2. Açtığınız `astro preview` sürecini kapatın. Yalnız kendi başlattığınız süreci kapatın.
3. Açtığınız `fs-dev-ortam-*` kapsayıcılarını kapatın. Adın sonundaki port sizin portunuz olmalıdır.
4. Açtığınız `fs-e2e-*` kapsayıcılarını kapatın. Yalnız kendi işinizin ortamını kapatın.
5. Kapsayıcının kapandığını `docker ps` ile denetleyin.
6. İş kaydına kısa bir not yazın. Örnek: "Ortamlarım kapalı: fs-dev-ortam-43820."

Veri birimlerini silmeyin. Kapatma ile silme ayrı işlerdir.

#### Kural 2: Ortamı bilerek açık bırakırsanız nedenini yazın

Bazen ortam bir sonraki iş için açık kalmalıdır. Bu durumda iki bilgiyi kendi iş kaydınıza yazın:

- Ortamın tam adını yazın. Örnek: `fs-e2e-7150-8ceae9a08e8e3b85fd78`.
- Açık kalma nedenini ve ortamı kimin kapatacağını yazın.

Neden yazılmazsa iş "bitti" sayılmaz.

#### Kural 3: Aynı anda en çok 2 ajan ağır test koşar

Ağır test komutları ortak bir kilitle koşar. Kilidin 2 yeri vardır. Üçüncü ajan bir yer boşalana kadar bekler.

Ağır testler şunlardır:

- `npm run test:e2e` komutu ve her Playwright koşusu,
- metafrappe/backend deposundaki `e2e` uçtan uca test yığını.

Backend yığınının açılışı, testi ve kapanışı aynı kilidin içindedir. İki test türü aynı kilidi paylaşır. `metafrappe` deposu da ağır test koşarsa aynı kilidi kullanır.

Kilit yöntemi şöyledir:

1. Sarmalayıcı betik `scripts/agir-test` dosyasıdır. Betik kilidi alır ve sonra testi çalıştırır.
2. Kilit klasörü `~$(id -un)/.cache/frappesetup-test-kilidi` olur. Betik klasörü kullanıcı adından bulur. Betik `HOME` değişkenine bakmaz. Bazı ajanlar ayrı `HOME` ile koşar.
3. Klasörde iki dosya vardır: `yer-1` ve `yer-2`. Klasörün adı ve yer sayısı değişmez.
4. Betik önce `yer-1` dosyasını dener. Bu yer doluysa `yer-2` dosyasını dener.
5. Kilit macOS'taki `/usr/bin/lockf` aracıyla alınır. Komut `lockf -k -s -t 0` olur. Bu Mac'te `flock` aracı yoktur.
6. İki yer de doluysa betik 10 ile 20 saniye bekler. Sonra yeniden dener. Beklerken ekrana "Test sırası bekleniyor" yazar.
7. Kilidi alan betik `AGIR_TEST_YER` değişkenini koyar. Bu değişken varsa iç içe çağrı yeni kilit almaz.
8. Test bitince kilidi işletim sistemi bırakır. Süreç çökse bile kilit kalmaz.
9. GitHub CI işlerinde kilit atlanır. Betik bunu `GITHUB_ACTIONS=true` değerinden anlar. `CI` değişkeni kilidi atlatmaz.

Doğrudan `npx playwright test` komutu yerelde hata verir. Yerelde her zaman `npm run test:e2e` komutunu kullanın.

Yerel Playwright işçi sayısı 4 olur. CI'daki işçi sayısı değişmez.

Kilidi atlatmayın. Kilit dosyasını elle silmeyin.

#### Yerelde hızlı test, tam matris GitHub CI'da

Bu kural 28 Kasım 2026 Cumartesi günü eklendi. Kaynak iş AJA-2153 kaydıdır.

Yerelde yalnız hızlı testleri koşun. Hızlı testler şunlardır:

- birim testleri,
- lint,
- tip denetimi,
- tek bir Playwright projesi ve yalnız 320 px genişlik.

Tam tarayıcı matrisi GitHub CI'da koşar. PR açılınca CI bu matrisi kendisi koşar.

Yerelde tam matrisi yalnız gerekçe yazınca koşun. Gerekçeyi testten önce göreve yorum olarak yazın.

Playwright testi ağır test kilidinden geçer. Aynı anda en çok 2 ajan Playwright koşar. Test bitince açtığınız ortamı kapatın.

Hızlı Playwright komutu `npm run test:e2e:hizli` olur. Komut yalnız `chromium` projesinde adında 320 geçen testleri koşar.

#### Sınırlar

- Başka ajanın ortamını kapatmayın. Yalnız kendi açtığınız ortamı kapatın.
- Temizlik için cron, rutin veya zamanlanmış iş kurmayın. Temizlik her işin son adımıdır.
- Canlı sunucuya dokunmayın.
