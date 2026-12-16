# frappesetup — ajan talimatları

Astro 7 + React 19 + Mantine 9 statik dokümantasyon sitesi; GitHub Pages'te `https://karacaismail.github.io/frappesetup/` (`base: /frappesetup`, `trailingSlash: always`). Node ≥ 22.23.4 (astro 7.4 alt sınırı; yerelde ve CI'da 24). Site, kapalı SaaS ürününün tasarım ve karar çerçevesidir; SaaS henüz kurulmadı: sayfalardaki kontroller gereksinimdir, uygulanmış güvenlik gibi sunulmaz.

## Komutlar

- Geliştirme sunucusu: `astro dev --background` (durdur/izle: `astro dev stop`, `astro dev status`, `astro dev logs`).
- Üretim: `npm run build` → `dist/`; `npm run preview`.
- Testleri `npm run build && npm run test:e2e` komutuyla çalıştırın. Playwright, Chromium ve WebKit kullanır. Testler 320, 360, 375 ve 390 piksel genişliklerini kapsar. Yatay telefon, tablet ve masaüstü de denenir. iPhone 13 emülasyonu yalnız `@touch` senaryolarında çalışır. 4329 portu doluysa `PW_PORT=<port> npm run test:e2e` kullanın. Tarayıcılar eksikse `npx playwright install chromium webkit` çalıştırın.
- `npm run test:e2e` Playwright'ı `scripts/agir-test` ile çalıştırır. Bu betik ortak test kilidini alır. Aynı anda en çok 2 ağır test koşar. Doğrudan `npx playwright test` komutu yerelde hata verir. `GITHUB_ACTIONS=true` iken kilit gerekmez. Yerelde kök ayar en çok 4 işçi açar. Bu bağın testlerini `node --test scripts/tests/agir-test-bagla.test.mjs` komutuyla çalıştırın.
- Firefox testi yalnız bu iş için açık kullanıcı talimatıyla çalışır. Varsayılan yerel testler ve CI, Firefox çalıştırmaz. Eski test kayıtları korunur.
- Görsel regresyon: `tests/visual.spec.ts` yalnız Linux'ta koşar (yazı işleme işletim sistemine göre değişir; macOS'ta atlanır, yerel geçiş görsel kapının kanıtı değildir). Referanslar `tests/__screenshots__/<proje>/` altındadır ve yalnız GitHub'ın `ubuntu-24.04` koşucusunda üretilir (test işleri bu etikete sabitlidir; `ubuntu-latest` 19 Ekim 2026'da Ubuntu 26'ya geçer; koşucu imajı ya da Playwright sürümü değişince referanslar aynı prosedürle yeniden üretilip onaylanır): dalı push et, `gh workflow run deploy.yml --ref <dal> -f visual_baseline=true` (bu kip yalnız referans artifact'ı üretir; deploy işi ve Pages adımları main dışında ve bu kipte koşmaz), artifact'ı indir, uygulayıcıdan bağımsız salt okunur görsel onaydan sonra commit et, sonra aynı dalda `visual_baseline=false` ile gerçek karşılaştırmayı koştur. Referans eksikse Linux kapısı başarısız olur; referanslar sessizce veya toplu güncellenmez. Diyagram görüntülerinde sabit başlık `tests/visual-hide-chrome.css` ile gizlenir (`stylePath`). `deploy.yml` eşzamanlılık grubu main dışındaki ref'lerde ayrıdır; dal koşusu bekleyen main dağıtımını iptal ettiremez.
- Diyagramlar: `python3 scripts/gen-diagrams.py` (`Rails.astro`, `Timeline.astro`; faz sırası çizimi `phases.json`'daki `after` bağımlılıklarından üretilir; elle düzenlenmez).
- Markdown eklentisi (`src/lib/satteri-table-wrap.mjs`) değişince içerik önbelleğini temizleyin: `rm -rf node_modules/.astro`.
- Tip denetimi için ayrı bir `astro check` kurulumu yok; derleme ve testler kapıdır.

## Mimari kararlar

- Site marka ayarını kökteki `brand.env` dosyasından okur. Dosyada gizli bilgi bulunmaz.
- `brand.env`, metafrappe/backend deposunun `main` dalındaki dosyanın kopyasıdır. CI kopyayı `node scripts/brand-copy-gate.mjs` ile kaynakla karşılaştırır. Kopyayı güncellemek için betiğin yazdığı `curl` komutunu çalıştırın.
- `src/data/site.ts`, `PRODUCT_NAME` ve `BRAND_DOMAIN` değerlerini verir. Ortak ayrıştırıcı `src/lib/brand.mjs` dosyasındadır.
- Güncel Markdown metinleri `{{PRODUCT_NAME}}` ve `{{BRAND_DOMAIN}}` işaretlerini kullanır. Sätteri eklentisi bu işaretleri derlemede doldurur.
- Eklenti adı marka ayarından üretilen bir özet taşır. Ayar değişince Astro eski içerik önbelleğini bırakır.
- Başlıkları, gezinme adlarını ve JSON metinlerini gösteren bileşenler aynı ayarı kullanır. Teknik adresler ve gereksinim kimlikleri değişmez.
- Tarihsel sayfalar `acik-kararlar.md`, `karar-katalogu.md` ve `izlenebilirlik.md` dosyalarıdır. `task-board.json` içindeki geçmiş notlar da korunur. Tam liste kökteki `brand-exclusions.txt` dosyasındadır.
- Görev panosundaki epic adı ve düzey kuralı `{{PRODUCT_NAME}}` kullanır. Sayfa ve kural tablosu veriyi `fillBrandData` ile çözer.
- Görev panosunun tamamı tarama dışı bırakılamaz. Yalnız `audit.note` ve `update.note` alanları geçmiş not sayılır. Liste, bu alanları `dosya::/alan/not` biçiminde belirtir. Her kaydın nedeni yazılır. Eksik alan testi düşürür.
- Marka taramasını `python3 -m unittest discover -s tests -p test_site_brand.py` komutuyla denetleyin. Tarayıcı `scripts/brand_scanner.py` dosyasındadır. Backend deposu kendi dosyalarını kendi tarayıcısıyla tarar. `npm run test:brand-build`, değişen marka ile epic süzgecini ve düzey kuralını da dener.
- Diyagram üreticisi marka değerini çıktıya yazmaz. Üretilen Astro bileşeni marka değerini site ayarından alır. Marka değişince yalnız siteyi derlemek yeterlidir.
- Diyagram etiketi, gerçek yazı genişliğini ölçer. Ad kutuya sığmazsa etiket “Giriş ürünü” olur. Tam ad, diyagram açıklamasında görünür kalır. Yazı küçültülmez.
- `npm run build`, önce `npm run test:brand` kontrolünü çalıştırır. `npm run test:brand-build`, farklı ayarla ayrı çıktı üretir. Bu kontrol geçici olarak marka dosyasını değiştirir. Kontrol bitince dosya geri yüklenir. Bu kontrolü aynı klasördeki diğer derlemelerle birlikte çalıştırmayın.
- Ürün adı yer tutucusundan sonra kesme işaretiyle ek yazılmaz. Cümlede örneğin `{{PRODUCT_NAME}} ürününü` kullanılır. Site taraması bu kuralı denetler. Derleme testi dört sayfayı farklı ürün adlarıyla denetler.
- Marka derleme testi, Chromium ile uzun adı ve diyagram işaretlerini denetler. Mevcut CI akışları testi ilk tarayıcı parçasında çalıştırır.

- İçerik `src/content/docs/*.md` (glob loader, şema: `title`, `nav`, `order`). Başlıklar `##`/`###`; `<`/`>` kod dışında kaçışlı.
- `src/data/requirements.json` gereksinimlerin tek doğruluk kaynağıdır (G ve SA serileri, kimlikler korunur, yeni kalem sona eklenir). Gezgin, dağılım özeti (`RequirementSummary.astro`) ve faz tablosundaki kimlik listesi (`PhaseTable.astro`) derleme anında bundan üretilir; markdown'da elle tablo kopyası tutulmaz. `tests/consistency.spec.ts` kimlik bütünlüğünü, G/SA/K atıflarını, iç bağlantıları ve rapor faz kararlarını denetler.
- `src/data/task-board.json` görev panosunun sunum verisidir. Dosyada epic listesi, durum kuralları ve olgunluk düzeyi kuralları vardır. Her gereksinimin epiği, durumu ve düzeyi de bu dosyadadır. Durumlar `done`, `in-progress`, `not-started` ve `unverified` değerleridir. Düzeyler `poc`, `mvp`, `post-mvp`, `scale` ve `enterprise` değerleridir. `requirements.json` kayıtlarına dokunulmaz. "Bitti" yalnız kanıtla yazılır: commit ve depoda var olan test dosyası. Düzey elle seçilmez: faz eşlemesi ve adı yazılı istisna listesinden türer. `tests/consistency.spec.ts` kapsamayı, kuralları ve kanıtı denetler. Gezgin aynı veriyi tablo ve gruplu (faz, sonra epic) görünümde gösterir. Kurallar tablosu `TaskBoardRules.astro` ile `task-rules` yer tutucusuna derlenir.
- Görev panosu güncel kalır. Bir gereksinimi bitiren ya da ilerleten dal, aynı dalda `task-board.json` kaydını da günceller. Dal kaydın `status` alanını değiştirir. "Bitti" için `evidence` alanına commit ve test dosyasını yazar. Dal `update` bloğunu da günceller. Blokta tarih, commit, `release`, not ve `reviewed` listesi vardır. Commit, güncellemenin dayandığı son birleşmedir. `reviewed` listesinde yalnız denetim dışında kalan ve güncellemenin okuduğu kalemler bulunur. Örnek: G-155 bir P3 kalemidir ama denetimden sonra eklendi. Bu kalem ancak `reviewed` listesindeyse durum alabilir. Sayfa tarihi ve commit'i "Durumlar … günü backend dalındaki … commit'ine göre güncellendi." cümlesiyle gösterir. Canlıya eş ortamda denenmemiş dağıtım işi "Bitti" olmaz, "Sürüyor" kalır.
- "Bitti" tanımı kanıt sınıfına bağlıdır. Bu, Business Owner'ın 3 Aralık 2026 Perşembe günkü kararıdır. Kaynak işler AJA-6558 ve AJA-6622 kayıtlarıdır.
  - Her "Bitti" kalemi `evidenceClass` alanı taşır. Sınıflar `kod`, `ayar` ve `dagitim` değerleridir. Sınıfı kalemin kabul ölçütü belirler.
  - `kod` sınıfında commit, test dosyası ve yerel yığında geçen test yeter. Örneğin ekran, API ucu ve yetki kuralı bu sınıftadır.
  - `ayar` sınıfında canlıya eş ortamda geçen otomatik deneme de gerekir. Örneğin Frappe ayarı ve site_config bu sınıftadır.
  - `dagitim` sınıfında ayrıca hazır bir canlı deneme betiği gerekir. Örneğin yedek, sır ve e-posta bu sınıftadır.
  - Canlıya eş ortam yerelde kurulur. Ortam aynı imajı, aynı Frappe ve Press sürümünü, aynı site_config anahtarlarını ve TLS'li yerel alan adını kullanır.
  - `ayar` ve `dagitim` sınıfındaki "Bitti" kalemi `liveCheck` alanı taşır. Bu alan kalemin canlı deneme borcudur.
  - `liveCheck` alanında beş bilgi vardır: `environment`, `script`, `parityTest`, `order` ve `result`. `order` değeri `liveCheckOrder` listesindeki alpha sırasıdır. `result` alpha ortamı kurulana kadar `null` kalır.
  - Sayfa açık borçları "Canlı deneme borcu" başlığında alpha sırasıyla listeler. Listeyi `src/lib/live-check-debt.ts` dosyasındaki `liveCheckDebt` işlevi üretir. `result` değeri `null` olan kalem açık borçtur.
  - Kanıtı eksik kalem "Sürüyor" kalır. Kalem sınıfını `evidenceClass`, eksik kanıtını `missingEvidence` alanına yazar.
  - `mvp` düzeyindeki kalem alpha ortamı kurulana kadar `live-only` alt durumunu almaz. Alpha ortamındaki canlı denemesi düşen kalem "Sürüyor" olur ve bu alt durumu alır.
  - Borçlar kapanmadan beta ortamı açılmaz. "MVP bitmeden backend sunucuya kurulmaz" kararı aynen geçerlidir.
  - `tests/consistency.spec.ts` bu kuralları `evidenceClassProblems` işleviyle denetler.
- Kanıt commit'leri `backend` dalındadır. Bu dal GitHub'a gitmez. `main` dalına her yayın tek commit olarak girer. Bu yüzden `audit`, `update` ve her `evidence` kaydında `release` alanı vardır. Alan `{ "pr": <numara>, "commit": "<main yayın commit'i>" }` biçimindedir. Commit henüz yayımlanmadıysa alan `null` olur. Alan doluysa sayfa PR bağlantısını gösterir. Alan `null` ise sayfa "henüz yayımlanmadı" yazar. Eşlemeyi git kaydından çıkarın. `main` yayın commit'i metninde "Birleşmeler" listesini ve "Kaynak:" satırını taşır. Kanıt commit'inin kısa adı bu listede geçer. PR numarası yayın commit'ini birleştiren PR'dır. Örnek komut: `gh pr list --state merged --json number,mergeCommit`. Yayın birleşince sonraki pano güncellemesi `null` alanları doldurur.
- Kanıt başka bir depoda olabilir. Bu kural AJA-5522 kararıdır. Testi AJA-5528 işi yazdı.
  1. Başka depodaki kanıt `evidence` kaydında `repo` alanı taşır. Değer `sahip/depo` biçimindedir. Örnek: `atonota/corecore`.
  2. `repo` alanı yoksa kanıt bu depodadır. Bugünkü denetim aynen sürer.
  3. `repo` değeri izin listesinde olmalıdır. Liste `src/lib/task-evidence.ts` dosyasındaki `EVIDENCE_REPOS` dizisidir. Liste bugün yalnız `atonota/corecore` değerini taşır.
  4. Bu deponun kanıtına `repo` alanı yazılmaz. `karacaismail/frappesetup` değeri testi düşürür.
  5. `repo` alanı olan kayıtta `release` alanı `null` olamaz. `release.pr`, kanıtı o deponun `main` dalına birleştiren PR'dır. `release.commit`, o PR'ın birleşme commit'idir. Birleşmemiş iş "Sürüyor" kalır.
  6. `tests` yolları kanıtın deposunun köküne göredir. Test bu yolları bu kopyada aramaz. Yol `/` ile başlayamaz ve `..` içeremez.
  7. Test bu kayıtta bu deponun yayın commit'i denetimini çalıştırmaz. Test yalnız biçimi denetler ve ağa çıkmaz.
  8. Commit'in o depoda gerçekten var olduğunu ayrı bir betik ağdan doğrular. Betik ayrı bir işte yazılır.
  9. Sayfa bu kanıtta depo adını gösterir. PR bağlantısı o deponun PR sayfasına gider. Metni `evidenceView` işlevi kurar.
- `tests/consistency.spec.ts` kanıt commit'lerini her kopyada denetler. Denetim kopyanın türüne göre ayrılır:
  1. Commit yerelde varsa `HEAD` geçmişinde olmalıdır. `release` doluysa yayın commit'i de yerelde olmalıdır. Yayın commit'i metninde kanıt commit'ini adlandırmalıdır. `release` alanı `null` ise `origin/main` dalındaki hiçbir yayın commit'i onu adlandırmamalıdır.
  2. Backend geçmişi yerelde varsa eksik commit hatadır. Örneğin `refs/heads/backend` varsa uydurma commit kodu testi düşürür. Yayın commit'inin "Kaynak:" satırındaki commit yerelde varsa da backend geçmişi var sayılır.
  3. Tam geçmişli `main` kopyasında backend commit'leri yoktur. `release` doluysa yayın commit'i `HEAD` geçmişinde olmalı ve kanıt commit'ini adlandırmalıdır. `release` alanı `null` ise `HEAD` geçmişindeki bir yayın commit'i onu adlandırmalıdır. Bu yayın, dosyayı `main` dalına getiren yayındır.
  4. CI kopyası sığdır. Sığ kopyada yayın commit'i yerelde varsa kanıt commit'ini adlandırmalıdır. Yoksa yalnız alan biçimi denetlenir. `release` alanı `null` ise kayıt "henüz yayımlanmadı" sayılır.
  `update.commit`, iki commit de yerelde varsa `audit.commit` commit'inin torunu olmalıdır.
- Başka depodaki kanıtı `scripts/evidence_remote.py` betiği ağdan doğrular. Betik yalnız `evidence.repo` alanı olan kayıtları okur. Her kayıtta dört şeyi denetler. `evidence.commit` o depoda olmalıdır. `release.pr` birleşmiş olmalıdır. PR'ın birleşme commit'i `release.commit` olmalıdır. `evidence.commit`, `release.commit` geçmişinde olmalıdır. Her test dosyası `release.commit` anında depoda olmalıdır. Betik yalnız okur. Ağ hatasında bir isteği en çok 3 kez dener. Yine olmazsa betik düşer. `repo` alanı olan kayıt yoksa betik ağa çıkmaz ve başarılı biter. CI bu betiği `site-gates` işinde `GITHUB_TOKEN` ile koşar. Denetim komutu `python3 -I scripts/evidence_remote.py` olur. Betiğin testi ağa çıkmaz. Test komutu `python3 -I -m unittest discover -s scripts -p 'test_evidence_remote.py'` olur. Yerelde ağ denetimi için `GITHUB_TOKEN=$(gh auth token)` verilebilir. Token yazılmaz ve yazdırılmaz.
- `src/data/phases.json`: faz hedefi, çıkış ölçütü, sahip ve `after` önkoşul listesi (yalnız P2'de `entryGate`); yol haritası tablosu, ana sayfa kartları ve faz sırası çizimi aynı kaynaktan.
- Fazlara ve görevlere süre, hafta, story point ya da efor tahmini yazılmaz. Sıra yalnız bağımlılıkla anlatılır. `tests/consistency.spec.ts` site dosyalarını denetler. Ürün kuralı olan süreler (log saklama, deneme sitesi, oturum, K-26 yama hedefleri, yasal süreler, yedek sıklığı) bu yasağın dışındadır.
- `DocumentContent.astro`, Markdown'daki `<div data-embed="ad">` yer tutucularını derleme sırasında Astro bileşenleriyle değiştirir (`rails`, `timeline`, `phase-table`, `task-rules`, `dl-*`, `product-logo`). Bileşenler `src/pages/[slug].astro` dosyasında slot olarak tanımlanır. Gereksinim dağılımı doğrudan sayfanın sonunda üretilir. Bilinmeyen yer tutucu derlemeyi durdurur. Aynı yer tutucu yinelenirse derleme durur. Playwright betiksiz sayfada blokların sırasını ve kabuk düğmelerini denetler.
- Mermaid blokları Shiki dışında bırakılır (`excludeLangs: ['mermaid']`) ve `Mermaid.tsx` adasında çizilir; mermaid yalnızca ilgili sayfada dinamik import ile yüklenir. Figür adları sayfada benzersizdir.
- Diyagramlar statik SVG; renkler yalnız `--fs-*` / `--mantine-*` CSS değişkenlerinden. Kaydırma bölgesi (`role=region`, `tabindex=0`) figürün içindeki `div.diagram-scroll`'dur; figcaption'lı `<figure>` role=region almaz.
- Mantine `Shell.tsx` tek `client:load` adasıdır; markdown içeriği statik HTML olarak slot'tan geçer. Kabuk JS bütçesi için kabukta yalnız gerekli Mantine bileşenleri kullanılır: gezinme bağlantıları ve simge düğmeleri sade `a`/`button` öğeleridir ve `global.css`'teki token kurallarıyla çizilir (Tooltip, ScrollArea, NavLink, ActionIcon yok). Gezgin adası ikinci bir `MantineProvider` kullanır ama CSS değişkeni/global sınıf enjekte etmez (`withCssVariables={false}`) ve renk şemasını `html[data-mantine-color-scheme]` özniteliğinden `forceColorScheme` ile izler.
- Sunucu tek gereksinim tablosu gönderir. Dar kapsayıcıda CSS satırları kart biçiminde gösterir. JavaScript kapalıyken de metin okunur. Kutu yalnız yatay taşınca Tab sırasına girer. Ekran genişliği değişince arama ve süzgeçler korunur.
- Sayfa içi gereksinim bağlantısını tarayıcı kaydırır. Gezgin yalnız ilk açılışta satıra odak verir. Satırda ayrı odak işareti gösterilmez. Tab tuşu hedef satırdan devam eder.
- Gezgin ada JS'i inmeden yazılan arama metnini ve anahtar durumunu bağlanınca duruma alır (React 19.3 hidrasyonda erken girdiyi yeniden oynatmaz); durum tutmayan düğmelere hidrasyondan önce yapılan tıklama işlem yapmaz (veri kaybı yok, bilinçli kabul).
- Yazı tipleri kendinden barındırılır (`@fontsource-variable/outfit`, `@fontsource/jetbrains-mono`; SIL OFL 1.1); üçüncü taraf font isteği yoktur (KVKK). Varsayılan arayüz ve belge fontu Outfit'tir (başlık, gövde, diyagram; `src/theme.ts`, `scripts/gen-diagrams.py`, `Mermaid.tsx` yedeği), kod JetBrains Mono. Outfit latin + latin-ext ile gelir (Türkçe harfler dahil); Yunanca gibi diğer betikler sistem yedeğinden çizilir.
- Ürün logosu `public/brand/idp-pass-logo.svg` dosyasıdır. Dosya depo dışındaki logo çalışmasından bir programla üretilir. Dosyayı elle değiştirmeyin. Ürün sayfası logoyu `ProductLogo.astro` ile gösterir. Bileşen dosyayı `<object>` içinde açar. Logo, dosyanın kendi betiğiyle hareket eder. Dosyayı sayfanın HTML koduna yapıştırmayın. Hareket kendiliğinden başlar. Bu yüzden zeminde "Logoyu durdur" düğmesi vardır (WCAG 2.2.2). Düğme, logo betiği hazır olunca görünür. Harfler koyu zemin için seçildi. Zemin ve düğme iki temada da `--fs-logo-*` tokenlarını kullanır. Düğmenin odak işareti çerçeve değil, alt çizgidir. Logo ürün adını çizer. Bu yüzden dosya marka taramasının dışındadır. Sayfa metni adı yalnız `{{PRODUCT_NAME}}` ile yazar.
- Genel sabitler (`AS_OF`, `REPO_URL`, karar ve ray sayısı) `src/data/site.ts`; bölüm üst verisi ve gruplar (Çerçeve, Raylar, Sözleşmeler, Teslim) `src/data/sections.ts`.
- Kenar çubuğunda `AI` grubu (`ai-*` sayfaları: genel bakış, MCP, skills, agents, Press yetkinliği, geliştirme planı, ProPR, sağlayıcı bağlantısı) açılır-kapanır tek üst öğedir (`COLLAPSIBLE_GROUPS` → `Shell.tsx` `CollapsibleGroup`: gerçek `<button aria-expanded>` + `hidden` panel; bağlantılar kapalıyken de HTML'dedir; kabuk bağlanana kadar düğme devre dışıdır. İlk görünümde yalnız AI sayfaları grubu açık tutar. Betiksiz masaüstü görünümünde `noscript` stili bağlantıları açar). AI sayfalarının içeriği depo incelemesine dayanır; kanıt tarihi ve "bulunamadı" ifadesi korunur, doğrulanmamış yetenek "çalışıyor" diye yazılmaz.
- Betiksiz masaüstü görünümünde AI bağlantıları adlandırılmış bir grupta kalır. Betiksiz telefonda “Doküman bölümlerini aç” bağlantısı ana sayfadaki bölüm listesine gider.
- Renk şeması: `ColorSchemeScript defaultColorScheme="auto"` + `data-mantine-color-scheme`; koyu tema tokenları `global.css` içinde yeniden tanımlanır.

## MVP tanımı

Bu bölüm proje sahibinin 16 Aralık 2026 Çarşamba günkü kararıdır. MVP, ürünün ilk kullanılabilir sürümüdür.

- corecore genel bir SaaS çerçevesidir. Çerçeve içerik türüne ve hedef kitleye bağlı değildir.
- MVP'yi sektöre özel bir ürünle tanımlamayın. Örneğin HRMS, CRM ya da e-ticaret ile tanımlamayın.
- MVP'yi nötr bir örnek uygulamayla kanıtlayın. Örnek uygulama uydurma kayıt türleri kullanır.
- Kimlik ürünü bağlantısı MVP sonrasına kalır. MVP'de giriş Frappe'nin kendi kullanıcı hesabıyla olur.
- Yapay zekâ katmanı MVP sonrasında biter. MVP yalnız zemini hazırlar.
- Sektöre özel ürünler platformun yol haritasında yer almaz.
- Tanımın tamamı `src/content/docs/yol-haritasi.md` dosyasındaki “Yeni MVP tanımı” bölümündedir.
- Görev panosunda `mvp` düzeyinde 76 kalem kalır. Karar 57 kalemi `post-mvp` düzeyinin istisna listesine aldı. `tests/consistency.spec.ts` bu listeyi denetler.
- Faz tablosu ve gereksinim listesi bu karara henüz uymaz. Bu iki yer ayrı işlerde güncellenir.
- MVP'nin küçük görevleri `src/content/docs/mvp-gorevleri.md` dosyasındadır. Yeni iş seçerken bu listeyi esas alın.
- Bu listeye sektöre özel iş, Keycloak bağlantısı, yapay zekâ katmanı ya da ödeme işi yazmayın. `tests/consistency.spec.ts` listeyi denetler.

## Depo düzeni: yalnız belge (AJA-5308, AJA-5341)

- Bu depo yalnız belge sitesini tutar. Kod iki ayrı depodadır.
- Backend kodu ve press-ai paketi metafrappe/backend deposundadır. Paket orada `tools/press-ai` klasöründedir. Paketin testleri ve kontrat denetimi o deponun CI'ında koşar.
- Panel kodu metafrappe/frontend deposundadır.
- Kural belgeleri metafrappe/backend deposundaki `docs/standards` klasöründedir.
- Eski backend, press-ai ve standartlar kod klasörleri depodan silindi. `tests/site-separation.test.mjs` klasörlerin depoda olmadığını denetler. Test, belgelerde bu klasörlere giden yolu da arar.
- Belge backend dosyasını `metafrappe/backend:<yol>` biçiminde yazar. Örnek: `metafrappe/backend:PROJECT-RECORD.md`.
- `izlenebilirlik.md` tarihsel kayıttır. Kayıt o günkü commit'e bağlı eski yolu korur.
- CI işlerinde eski klasörleri silen adım kaldı. Bu adım artık yalnız ek güvencedir. Klasörler zaten yoktur.
- Site press-ai için ZIP üretmez. AI sayfaları `PressAiSource.astro` ile paket klasörüne bağlantı verir. Bu bir PM kararıdır.
- Görev panosunda backend kanıt yolu `metafrappe/backend:<yol>` biçimindedir. Site dosya listesini `src/data/backend-sources.json` içinde tutar. Liste backend commit'ini ve dosya adlarını yazar. Test bu listeye bakar ve ağa çıkmaz. Listeyi `node scripts/backend-sources.mjs --repo <metafrappe/backend kopyası>` ile denetleyin.

## Arayüz kuralları (kalıcı)

- Site, WCAG 2.2 AA standardını izler. Ortak arayüz kararları `~/.claude/skills/coding-standards/references/ai-first-ui.md` dosyasındadır. Bu site Outfit kullanır. Gövde 1rem büyüklüğündedir. Gövde metninin satır yüksekliği yazı boyutunun 1,5 katıdır. Sayfa başlıkları 1,75 ile 2rem arasındadır. 320 pikselde sayfa başlığı bölüm başlığından en az 4 piksel büyüktür. Site, otomatik denetimde axe 4.13.0 kullanır. Araç, WCAG 2.2 ile gelen kurallardan yalnız `target-size` kuralını denetler. Diğer 2.2 ölçütleri elle denetlenir.
- Tasarım tokenları: `src/theme.ts` (Mantine) ve `src/styles/global.css` (`--fs-ink`, `--fs-quiet`, `--fs-line`, `--fs-grid`, `--fs-surface*`, `--fs-accent*`, `--fs-tint`, `--fs-focus`). Bileşen içinde sabit renk/boyut yazılmaz.
- Okunabilir metin en az 1rem olur. Mantine, `fontSizes.xs`, `fontSizes.sm` ve `fontSizes.md` için 1rem kullanır. Sabit SVG çizimlerinde yazı en az 16 birimdir. Çizimin en az 65rem genişliği, ölçeği 1'in altına düşürmez. Mermaid çizimleri `Mermaid.tsx` içinde doğal genişliklerinde kalır. Okur gerektiğinde çizimin kutusunu yatay kaydırır. Kök yazı %125 veya %200 olunca metin yeni 1rem'in altına inmez. Sayfa yatay taşmaz. Ana sayfa sütunları kapsayıcı genişliğine göre değişir. Dar kapsayıcıda numara ve metin alt alta gelir. 320 pikselde ve %100 kök yazıda marka adı fare ve dokunma girişinde tam görünür. Kök yazı %125 veya %200 olunca marka adı kısalır. Eylem düğmeleri görünür kalır. Kenar düğmelerinde `--fs-icon-box` görünen kutunun boyutunu belirler. `--fs-hit` ise tıklama ve dokunma alanını belirler. `cssVariablesResolver`, ikincil metin rengini `gray-7` veya `dark-1` yapar. Açık temada vurgu rengi `sea-8` olur. Bağlantı içindeki kod `--fs-accent-ink` kullanır. Rozetler zemin dolgusu ve `autoContrast` kullanır.
- Tek odak göstergesi: yalnız `:focus-visible`, `outline: 2px solid var(--fs-focus)` (`--fs-focus` = Mantine birincil dolgu rengi); global `:focus { outline: none }` ve odakta `border-radius` yazılmaz; kapsayıcıya `:focus-within` çerçevesi verilmez. Mantine girişlerinde odakta kenarlık rengi değişmez (`--input-bd-focus` dinlenme kenarlığına eşit), gösterge yalnız outline'dır; hata/başarı kenarlıkları korunur. Gereksiz `tabindex="0"` eklenmez; yalnız klavyeyle kaydırma için gerekli odaklanabilirlik (tablo sarmalayıcısı `.table-wrap`, `div.diagram-scroll`, taşan satır içi kod kutusu) korunur.
- Gereksinimler kutusu klavye odağını üst kenarda tek çizgiyle gösterir. Bu kural yalnız gezginin kaydırma kutusunda çalışır. Diğer kutuların odak düzeni ayrı bir işte ele alınır. Kutu daralınca mevcut odak korunur. Kullanıcı kutudan çıkınca gereksiz Tab durağı kaldırılır.
- Etkili dokunma alanı görsel boyuttan ayrı tokendır: `--fs-hit` (ince işaretçi 44 px, `any-pointer: coarse` iken 48 px). Tek başına duran her kontrol (gezinme ve içindekiler bağlantıları, simge ve menü düğmeleri, sayfa geçişleri, ana sayfa bağlantı/kartları, gezginin düğme, özet, anahtar ve arama alanı, Mermaid kaynak özeti) bu alanı karşılar; metin içi bağlantılar açık istisnadır. `tests/smoke.spec.ts` 'touch targets' iki profilde ölçer.
- Tema düğmesi `useComputedColorScheme` ile adlanır: kayıtlı tercih yokken (`auto`) işletim sistemi şeması esas alınır.
- Satır kırılımı. Metin boşluklarda, tirelerde ve doğal kırılma yerlerinde sarılır. `overflow-wrap: anywhere` ve `word-break: break-all` kullanmayın. Bu kurallar sığan sözcükleri de böler. `.page` yalnız satırdan uzun dizgiler için `overflow-wrap: break-word` kullanır. Kod sığarsa boşluklardan sarılabilir. Gezgin kesintisiz kodu bütün tutar. `[slug].astro` sığmayan kodu ölçer. Gerçekten taşan kutu tek satırda yatay kayar. Yalnız bu kutular Tab sırasına girer. WebKit bu kutuları kendiliğinden odaklamaz. Betik kutuya `role="group"` verir. Kutu adı “Kaydırılabilir kod” olur. Kod metni kutunun içinde kalır. Test 320 CSS px genişlikte en çok 186 kod durağına izin verir. Testte kök yazı %100 kalır. Betik çalışana kadar `break-word` yedek kuralı geçerlidir. Metne `<wbr>` veya ZWSP eklemeyin.
- Tablolar kendi kapsayıcısında yatay kayar (Sätteri hast eklentisi `src/lib/satteri-table-wrap.mjs` → `div.table-wrap[tabindex=0][role=region]`, ad sayfada benzersiz: önceki başlık + sıra; gezginde Mantine `Table.ScrollContainer`, ayrıntı hücresi `contain: inline-size` ile 1280/1366 px'te sığar); hücrelerde `word-break: normal`, kelime ortasından bölünmez; `body` yatay taşmayı gizlemez, testler `scrollWidth` ile yakalar.
- Açılır listeler Mantine `Select` ile yapılır (native `<select>` yok). Gezginin faz/ray/kaynak süzgeçleri açılır liste değil `aria-pressed` düğme gruplarıdır (yerel `<details>` içinde); açılır panel kodu adayı bütçeden taşırdı.
- Mobil öncelik: 320 px'ten başlar; test matrisi `tests/smoke.spec.ts` içinde: taşma + ≥1rem + sözcük bölünmesi (satırına sığan sözcük iki harf arasından bölünmez, zorlayıcı kırma kuralı yok) tüm sayfalarda 320'de, 6 sayfada 7 viewport; uzun satır içi kod (kendi kutusunda kayar, yalnız taşan kutu Tab sırasında, üç motor); %125/%200 kök yazı; odak (tek görünür outline yalnız odaklanan öğede ya da görünmez Switch girdisinin izinde; kenarlık/gölge ikinci çerçeve yok; Tab/Shift+Tab); süzgeç düğmeleri klavye; hidrasyon öncesi tek yazım (masaüstü ve 320 `@touch`); yön değişimi; reduced-motion; axe (tüm sayfalar × açık/koyu; WCAG 2.0/2.1/2.2 A-AA + best-practice; her etki düzeyi başarısızlık; otomatik kural kapsamıdır, tam AA uyumu iddiası değildir); ağ bütçesi; iPhone 13 dokunma profili. Yeni bileşen bu testlere eklenmeden teslim edilmez. Gerçek macOS/iOS Safari ve Android ayrı raporlanır; çalıştırılmayan kontrol `not_run` yazılır.

## Performans bütçesi (ölçüm: `npm run build` + Playwright ağ testi, gzip zlib varsayılan düzey, 22 Kasım 2026, astro 7.4.7 ve mermaid 12.2.0)

| Varlık | Ölçülen (gzip) | Bütçe |
| --- | --- | --- |
| Kabuk JS: ilk görünümde gereken tüm parçalar (React/ReactDOM `client`, `Shell`, paylaşılan Mantine/tema ve React parçaları) | 97,4 KB (giriş parçaları `client` + `Shell` 78,5 KB, ayrıca raporlanır) | ≤ 100 KB |
| Gezgin adası: Gereksinimler sayfasının kabuğa ek indirdiği JS | 19,0 KB (görev panosuyla, 23 Kasım 2026) | ≤ 30 KB |
| Mermaid yükleyici (`Mermaid`); mermaid çekirdeği yalnız diyagramlı sayfada dinamik | 2,1 KB (+ mermaid parçaları isteğe bağlı; `rail-4-keycloak` sayfasında kabuğa ek 196,4 KB, KaTeX inmez) | — |
| CSS (Mantine + global + fontsource bildirimleri) | 55,8 KB toplam (23 Kasım 2026) | ≤ 70 KB |
| Yazı tipleri (Outfit Variable latin + latin-ext; JetBrains Mono 400/600) | ilk görünümde 88,0 KB (Inter ile 172,2 KB) | ≤ 200 KB |
| HTML: ana sayfa / Kararlar / Gereksinimler | 20,6 KiB / 14,9 KiB / 155,8 KiB (25 Kasım 2026, site karar farkları taşındıktan sonra) | 25 / 25 / 180 KiB |
| HTML: Ölçüm ve gözlem | 24,2 KiB (25 Kasım 2026) | 25 KiB |
| Ürün logosu: `atonota-login` sayfasının `<object>` ile indirdiği SVG (betiği dosyanın içindedir, öteki sayfalar indirmez) | 19,0 KB (30 Kasım 2026) | ≤ 25 KB |

Kabuk bütçesi ilk görünümde inen tüm JavaScript dosyalarını kapsar. Giriş parçaları ayrıca ölçülür. Eski 85 KB hesabı yalnız giriş parçalarını saymıştı. Aynı derlemenin toplamı 125,2 KB idi. Kabuktan Tooltip, ScrollArea, NavLink ve ActionIcon çıktı. Gezgin süzgeçleri düğme grubuna geçti. Kabuk 96,7 KB oldu. Tema ve gezinme düzeltmelerinden sonra 96,9 KB ölçüldü. Astro 7.4.7 sürümü satır içi betiğe yaklaşık 0,2 KB gzip ekledi. Astro 7.3.7 ile eski HTML ölçümü 199,6 KB idi. Önceki sürüm, sunucuda kartları hazırlardı. Tarayıcı geniş ekranda boşta kaldığında tabloyu kurardı. Okur kartlara kaydırınca veya bir kart odaktayken görünüm değişmezdi. Bu dalda sunucu tek tablo gönderir. CSS, kapsayıcı genişliğine göre görünümü değiştirir. Gezgin, alan adları tekrarlanmayan kısa bir JSON dizisi alır. JSON, veriyi yazıyla taşıyan bir biçimdir. Bütçe aşımı teslimi durdurur.

## Teslim ve Git

- Git yazarı/committer: `karacaismail <35493655+karacaismail@users.noreply.github.com>`; AI/bot `Co-Authored-By` veya üretim imzası eklenmez; yazar koruma hook'ları atlanmaz.
- Depo public ve açık kaynaktır: kod MIT (`LICENSE`), içerik CC BY 4.0 (`LICENSE-CONTENT`); kod lisansı MIT onaylandı (D-19, 30 Kasım 2026); içerik lisansının onay kaydı açık karardır (K-32). Secret, gerçek `.env`, kişisel veri eklenmez.
- Dağıtım: `main`'e push → `.github/workflows/deploy.yml` önce `npm ci`, derleme ve Playwright koşar; testler geçmeden Pages artifact'ı yüklenmez. `ci.yml` pull request'lerde aynı kapıyı çalıştırır. Playwright HTML raporu her koşuda artifact olarak yüklenir.
- CI yapısı (23 Kasım 2026): derleme bir kez yapılır (`dist` artifact'ı) → Playwright 4 parçalı matris (`e2e (n/4)`, `--shard`, `fail-fast: false`, parça başına blob raporu, `PW_BLOB=1`) → toplayıcı iş `needs.*.result` değerlerinin hepsi `success` değilse başarısız olur ve blob raporlarını tek `playwright-report` artifact'ına birleştirir. ProPR'ın beklediği denetim adı `build-and-test` toplayıcıdır; ad değişmez, toplayıcı `if: always()` ile koşar (atlanan zorunlu denetim yeşil sayılmasın diye). `deploy.yml` toplayıcısı (`build`, ad "Build and test") Pages artifact'ını test edilen aynı `dist`'ten yükler. Tarayıcı ve apt kurulumu `.github/actions/playwright-browsers` bileşik action'ıdır: `~/.cache/ms-playwright` Playwright sürümüyle, `.deb` paketleri Playwright sürümü + koşucu imajı sürümüyle (`ImageOS`-`ImageVersion`, anahtarın sonunda) önbelleğe alınır; önbellek varsa `apt-get update` çalışmaz. Tam anahtar yoksa aynı işletim sisteminin en yeni eski imaj paketleri denenir (`restore-keys`). Önbellekteki dosyalar önce `/var/cache/apt/archives` klasörüne kopyalanır: `apt-get install --no-download` bu klasör dışındaki dosyaları kurmaz (24 Kasım 2026 bulgusu, AJA-364; o güne kadar önbellek hiç kullanılmamıştı). Önbellekten kurulum olmazsa ağdan kurulur. Ağ denemesinin süre sınırı 240 sn, deneme sayısı 3'tür; her başarısız denemeden sonra `/etc/apt/apt-mirrors.txt` içindeki ilk ayna sona alınır (yavaş ama yanıt veren aynaya apt kendiliğinden hata vermez). Ölçüm: eski tek iş akışında `playwright install --with-deps` 42–1453 sn (apt ayna hızı), testler 2 işçiyle 553–902 sn sürüyordu. Parça sayısı değişirse `--shard` toplamı `npx playwright test --list` toplamıyla karşılaştırılır. Action'lar tam commit SHA'sına sabitlidir (yorumda sürüm); güncellemede etiket→SHA eşleşmesi `gh api repos/<owner>/<repo>/commits/<etiket>` ile doğrulanır. Gerçek macOS/iOS Safari doğrulaması emülasyondan ayrı raporlanır.
- `site-gates` işi derlemeyle aynı anda koşar. İş marka kopya kapısını ve kaynak defteri kapısını çalıştırır. Toplayıcı bu işi de bekler. Eski `press-ai` işi metafrappe/backend CI'ına taşındı (AJA-5308).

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
