# frappesetup

Frappe üzerinde çok kiracılı SaaS için **mimari karar çerçevesi ve yol haritası** — Press kontrol düzlemi (Frappe 16), ERPNext v16 müşteri siteleri, Keycloak kimlik, Ant Design tabanlı headless React panel, sağlayıcıdan bağımsız MCP ve AI katmanı ve superadmin operasyon düzlemi. On sabit karar, altı ray, ürün sözleşmeleri (kalite kuralları, URL ve paylaşım, ölçüm, yardım ve tur, KVKK ve VERBİS), 223 numaralı gereksinim (G-1..G-179, SA-1..SA-44) ve sekiz fazlı yol haritası. SaaS henüz kurulmadı: sayfalardaki kontroller tasarım sözleşmesidir, uygulanmış güvenlik sayılmaz.

Bu kurallarla kurulan ürünün adı corecore olur. Ad tamamen küçük harfle yazılır. Proje sahibi bu tanımı 30 Kasım 2026 Pazartesi günü verdi.

corecore, SaaS uygulamaları yazmak için bir SDK'dır. SaaS, internetten hizmet olarak satılan ve kullanılan yazılımdır. SDK, geliştiricilerin kendi yazılımını kurduğu araç takımıdır. Bu araç takımını biz kullanırız. Dış geliştiriciler de kullanır.

corecore şöyle çalışır:

- Backend, verileri ve iş kurallarını tutan sunucu tarafıdır. corecore backend için Frappe 16 kullanır. Frappe, uygulama yazmaya yarayan açık kaynak bir yazılımdır.
- Press, Frappe sitelerini yöneten bir Frappe uygulamasıdır. Press kiracı sitelerini, planları ve faturaları yönetir. Kiracı, ürünü kullanan müşteri şirkettir.
- Her kiracının kendi Frappe sitesi ve kendi veritabanı olur.
- Son kullanıcılar yalnız ayrı React panelini görür. React, web ekranı yazmaya yarayan bir araçtır.
- Panel tamamen headless yazılır. Headless, arayüzün backend'den ayrı yazılması demektir. Panel backend ile yalnız API üzerinden konuşur. API, yazılımların birbiriyle konuştuğu kapıdır.
- Operatör, platformu işleten ekip üyesidir. Operatörler MVP'de Frappe Desk ekranını kullanır. MVP, ürünün ilk kullanılabilir sürümüdür. Frappe Desk, Frappe'nin hazır yönetim ekranıdır. Operatör paneli MVP'den sonraki hedeftir.
- corecore varsayılan giriş yöntemini ayrı bir kimlik ürününden alır. Varsayılan yöntem, başka bir seçim yapılmazsa kullanılan yöntemdir. Kimlik ürünü Keycloak üzerine kurulu bir SaaS uygulamasıdır. Ayrıntılar [kimlik ürünü sayfasındadır](https://karacaismail.github.io/frappesetup/atonota-login/).

İki ürün tasarım gereği birbirine bağlıdır. corecore girişi kimlik ürününden alır. Kimlik ürününün Frappe parçası da corecore ile yazılır. Bu parça, Keycloak tarafında olmayan işleri yapar.

corecore genel bir SaaS çerçevesidir. SaaS, internetten kullanılan yazılımdır. Çerçeve belli bir sektöre ya da içerik türüne bağlı değildir. İlk sürümde giriş Frappe'nin kendi kullanıcı hesabıyla olur. Kimlik ürünü bağlantısı ilk sürümden sonra gelir. Yapay zekâ katmanı da ilk sürümden sonra biter. Bu, proje sahibinin 16 Aralık 2026 Çarşamba günkü kararıdır. Ayrıntı [yol haritasındadır](https://karacaismail.github.io/frappesetup/yol-haritasi/). corecore'un kendi kodu MIT lisanslıdır. MIT, kodu kullanmaya ve değiştirmeye izin veren açık kaynak lisansıdır. Bağlı bileşenler kendi lisansını korur. Dağıtım modeli henüz açık karardır. Dağıtım modeli, aracın geliştiriciye hangi yolla verileceğidir.

Yayın: **https://karacaismail.github.io/frappesetup/**

## Depolar

Bu depo yalnız belge sitesini tutar. Kod iki ayrı depodadır.

- Backend kodu [metafrappe/backend](https://github.com/metafrappe/backend) deposundadır. press-ai paketi de orada `tools/press-ai` klasöründedir.
- Panel kodu [metafrappe/frontend](https://github.com/metafrappe/frontend) deposundadır.
- Kural belgeleri metafrappe/backend deposundaki `docs/standards` klasöründedir.

## Yığın

- [Astro 7](https://astro.build) — statik site, içerik koleksiyonları (`src/content/docs/*.md`)
- [Mantine 9](https://mantine.dev) + React 19 — kabuk (AppShell), gezgin, tema ve renk şeması
- [Mermaid 12](https://mermaid.js.org) — markdown içindeki ```` ```mermaid ```` blokları istemcide, yalnız ilgili sayfada çizilir
- [Playwright](https://playwright.dev) — Chromium / Firefox / WebKit × 320–1366 px kapıları, axe, ağ bütçesi
- Yazı tipleri: Outfit ve JetBrains Mono (SIL OFL 1.1), fontsource paketleriyle kendinden barındırılır
- GitHub Pages — `.github/workflows/deploy.yml`: site kapıları, `npm ci`, derleme ve Playwright kapısı geçince Pages artifact'ı yüklenir

## Yapı

```
src/
  content/docs/            32 bölüm (frontmatter: title, nav, order)
  data/requirements.json   gereksinimlerin tek kaynağı (id, title, detail, rail, priority, phase, source, owner)
  data/phases.json         P0–P7 faz hedefi, çıkış ölçütü, sahip, önkoşul (`after`)
  data/sections.ts         bölüm grubu, ikon, özet
  components/Shell.tsx     MantineProvider + AppShell adası (gezinme, TOC, tema düğmesi)
  components/RequirementsExplorer.tsx   süzülebilir gereksinim gezgini (Gereksinimler sayfası)
  components/RequirementSummary.astro   dağılım özeti (JSON'dan)
  components/PhaseTable.astro           faz tablosu ve faz başına kimlik listesi (JSON'dan)
  components/Mermaid.tsx   mermaid bloklarını SVG'ye çevirir, temayla yeniden çizer
  components/Rails.astro / Timeline.astro   statik SVG diyagramlar (scripts/gen-diagrams.py üretir)
  layouts/Site.astro, pages/index.astro, pages/[slug].astro
  theme.ts, styles/global.css   tasarım tokenları, tipografi, tablo, odak göstergesi
tests/smoke.spec.ts        taşma, metin boyutu, sözcük bölünmesi, uzun satır içi kod, odak, dokunma hedefi, tema, gezgin, hidrasyon, diyagram, axe, ağ bütçesi
tests/visual.spec.ts       Linux görsel regresyon (referanslar tests/__screenshots__)
tests/consistency.spec.ts  gereksinim/faz/karar/bağlantı tutarlılığı
```

## Komutlar

```bash
npm ci
npm run dev          # http://localhost:4321/frappesetup/
npm run build        # dist/
npm run preview      # üretim çıktısını yerelde sun
npm run test:e2e     # astro preview'ı kendisi başlatır; önce `npm run build` gerekir
PW_PORT=4391 npm run test:e2e   # 4329 doluysa başka port
python3 scripts/gen-diagrams.py # diyagramları phases.json'dan yeniden üretir
```

İlk Playwright çalıştırmasından önce: `npx playwright install chromium firefox webkit`.

## İçerik kuralları

- Her bölüm `src/content/docs/<slug>.md`; `order` navigasyon sırasını belirler.
- Gereksinimler yalnız `src/data/requirements.json` dosyasında tutulur; Gereksinimler sayfasındaki tablo, dağılım özeti ve yol haritasındaki faz başına kimlik listesi derleme anında bundan üretilir. Mevcut kimlikler değiştirilmez; yeni kalem serinin sonuna eklenir.
- Derleme anında üretilen bloklar `<div data-embed="…">` yer tutucusuna taşınır (`rails`, `timeline`, `phase-table`, `req-summary`, `task-rules`).
- Sürüm, lisans ve davranış iddiaları [kaynak defterine](https://karacaismail.github.io/frappesetup/izlenebilirlik/) sürüm/commit ve doğrulama türüyle yazılır; "(doğrulanacak)" işaretli maddeler teyit bekler. Kaynak defterindeki sürüm doğrulamaları 8 Ekim 2026 tarihlidir. Backend durumu 23 Kasım 2026 tarihlidir (`AS_OF`, `src/data/site.ts`).

## Doğrulama kapsamı

Kapılar ve son durum [İzlenebilirlik](https://karacaismail.github.io/frappesetup/izlenebilirlik/) sayfasındaki QA tablosundadır. Görsel regresyon testleri (`tests/visual.spec.ts`) yalnız Linux CI'da koşar; referans üretimi ve onay adımları `AGENTS.md`'dedir. axe kapısı otomatik kuralların kapsadığını kanıtlar, tam WCAG AA uyumu iddiası değildir; WebKit ve iPhone 13 emülasyondur, gerçek macOS/iOS Safari ve Android doğrulaması `not_run` olarak ayrı raporlanır; yerel geçiş CI geçişi sayılmaz.

## Lisans

- Kaynak kod: [MIT](LICENSE)
- İçerik (metin, tablo, diyagram; `src/content/`, `src/data/` ve bunlardan üretilen sayfalar): [CC BY 4.0](LICENSE-CONTENT)
- Kod lisansı MIT'in onayı verildi (30 Kasım 2026 Pazartesi, D-19). İçerik lisansının (CC BY 4.0) onay kaydı açık karardır (K-32). Lisans dosyaları bu sürümde değiştirilmedi.
