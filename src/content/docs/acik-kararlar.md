---
title: "Açık kararlar, riskler ve bağımlılıklar"
nav: "Açık kararlar"
order: 18
---

Bu bölüm açık kararları ve dış bağımlılıkları gösterir. Kararlar üç türdür ve **Tür** sütununda yazılıdır. Sabit kullanıcı kararları [Kararlar](/frappesetup/kararlar/) sayfasındadır (K1 ile K10). Bu tabloda **ürün sahibi**, **mali müşavir/finans**, **hukuk** kararı isteyenler ayrı gösterilir. **Teknik varsayımlar** onaya kadar geçici kuraldır. Onaya kadar gereksinimler bu varsayımla yazılır. Etkilenen kimlikler aynı satırdadır. "Öneri" sütunundaki sayılar ölçülmüş kapasite veya kabul edilmiş taahhüt değildir. Ekip kapanan kararları karar notuna yazar (X-19). GoDaddy kaydını DevOps sorumlusu hazırlar. Alan adı sorumlusu kaydı uygular. DevOps sorumlusu sonucu doğrular.

## Açık kararlar

| # | Karar | Tür | Seçenekler | Öneri | Faz |
| --- | --- | --- | --- | --- | --- |
| K-1 | Platform uygulamalarının lisansı (G-118) | Ürün sahibi + hukuk | AGPL-3.0 / GPL-3.0 / MIT, uygulama bazında | Öneri yok: bağımlılık lisansları girdidir (Frappe Framework MIT, ERPNext/HRMS GPL-3.0, Press/Agent/CRM/Helpdesk AGPL-3.0); kod ilişkisi ve dağıtım biçimiyle hukuk değerlendirir, ürün sahibi onaylar. 2 Aralık 2026 Çarşamba günü eki: proje sahibi varsayılan lisansı MIT yaptı. GPL ya da AGPL koda bağlanan uygulama kaynağın lisansını korur. İstisna listesi G-118 kalemindedir | P0 |
| K-2 | DNS yetkisi (G-2) | Teknik varsayım | Apex bölgenin tamamı Route 53 / yalnız `app.atonota.net` alt bölgesi | MVP sonrası hedef: alt bölge, kiracılar `<kiracı>.app.atonota.net`; `panel.`, `press.`, `operator.`, `ops.`, `agent.` GoDaddy'de kalır. Keycloak ayrı `atonota.net` alanındadır (K-61). DevOps sorumlusu kayıt değerlerini hazırlar, alan adı sorumlusu GoDaddy'de NS kayıtlarını yazar, DevOps sorumlusu wildcard sertifikayı doğrular. MVP'de NS devri yoktur: kayıtlar GoDaddy'dedir ve marka alanı `atonota.net` olur (backend Ç-2, Ç-3). Alan adının kayıt yeri doğrulanmadı (backend O-1). Proje sahibi DNS'in GoDaddy'de olduğunu söyledi (backend Ç-7) | P0 |
| K-3 | Güvenlik ajanları ve nöbet (G-36, G-115, X-08) | Ürün sahibi | Wazuh, YARA ve Malware Scan kapsamı ile yedek nöbetçi | Wazuh ve auditd P0 kapsamındadır. İlk nöbet DevOps sorumlusundadır. Ürün sahibi yedek kişiyi atar. | P0 |
| K-4 | Yinelenen tahsilat modeli (G-19, G-20) | Ürün sahibi | Press Usage Record + iyzico saklı karttan tahsilat / iyzico Subscription ürünü | Press defteri + saklı kart: ay içi plan değişimi, kredi ve Havale/EFT tek defterde kalır | P1 |
| K-5 | App Release onay kapısı (G-14) | Ürün sahibi | `bypass_automated_audit` + otomatik Approved / App Release Approval Request | alpha ve beta'da otomatik, rc ve prod Release Group'ta Approval Request zorunlu | P1 |
| K-7 | SMTP relay (G-47) | Ürün sahibi | Hetzner'de Postfix / AB bölgeli sağlayıcı | AB bölgeli sağlayıcı teslimat itibarı için seçilir. Ekip sağlayıcıyı KVKK envanterine ekler. DevOps sorumlusu kurulumu yapar. Alan adı sorumlusu DNS değerlerini uygular. | P1 |
| K-8 | Ürün parametreleri | Ürün sahibi | `rounding_method` (G-41), `track_views` (G-64), `apply_strict_user_permissions` (G-52). Oturum ayarı G-43 kapsamında ayrı ele alındı. | Banker's Rounding, track\_views yalnızca hassas doctype'larda, strict açık | P1 |
| K-9 | GİB özel entegratörü ve e-belge kodu (G-22, G-65) | Mali müşavir + ürün sahibi | Hazır Frappe e-belge uygulaması / `tr_edocs` geliştirme; Sovos, Logo, Uyumsoft, eLogo | Entegratör mali müşavirle seçilir; UBL-TR katmanı tek kez yazılır, operasyon sitesi (`press_tr_finance`) ve kiracılar paylaşır | P2 |
| K-10 | Yurt dışı müşteri ve USD (G-10) | Ürün sahibi | iyzico USD/EUR / AB tüzel kişiliğiyle Stripe | P2'de yalnızca TRY; USD yolu P5 sonrasında ayrı ADR | P2 |
| K-11 | P5 kararları (G-33, G-109) | Ürün sahibi | Partner programı açılışı; Webshop vitrini Frappe web sayfası / ayrı SSR | P5 başında kanal talebi ve segment verisiyle; vitrinde satıcı tarayıcı SDK'sı yalnız ayrı oturumsuz origin seçeneğinde (G-134) | P5 |
| K-12 | Yinelenen iyzico tahsilatı (SA-7) | Ürün sahibi | API + Card Storage (kendi kart formu, PCI SAQ A-EP/D) / iyzico Abonelik ürünü | API + Card Storage: K-4 ile aynı defter mantığı; `X-IYZ-SIGNATURE-V3` aktivasyonu için iyzico desteğine P2 başında başvurulur | P2 |
| K-13 | Finans olay–belge zamanlaması (SA-41, G-22, SA-19, SA-21) | Mali müşavir + Finans | A: kredi yükleme = satış faturası; B: yükleme = alınan avans, tüketim = aylık gelir tahakkuku (JE). Fatura kesinleşmesinde (Unpaid/Paid) e-belge / yalnız ödenmiş fatura (Press yerel davranışı) | Öneri yok: vergi ve belge zamanlaması mali müşavir kararıdır; teknik tasarım iki seçeneği de destekler, seçilen seçenek SA-41 matrisine işlenir ve seçilmeyen yol kapatılır | P2 |
| K-14 | e-belge entegratörü (SA-35, G-22) | Mali müşavir + ürün sahibi | Turkish Delight çatalı v16'ya taşınır / ticari özel entegratör REST API'si `press_tr_finance` içinde sarmalanır | Ticari entegratörü küçük bir bağlantı katmanı bağlar. Mali mühür ve GİB portal yetkisi mali müşavirdedir. DevOps sorumlusu teknik anahtarı age veya sops ile saklar. | P2 |
| K-15 | Müşteriye sunulan resmi fatura belgesi | Mali müşavir | Press Invoice PDF'i / operasyon sitesinden geri çekilen e-Arşiv Sales Invoice PDF'i | e-Arşiv PDF'i (`fetch_invoice_pdf` override); upstream kalıp bunu destekler | P2 |
| K-16 | Operatör kimliği köprüsü (SA-1, SA-25) | Teknik varsayım | Yalnız OIDC Social Login / yalnız operatör başına API key + BFF | İkisi birlikte: Press'e OIDC girişi (Press Desk/MCP), BFF (`ops-bff`) yalnız özel ağdaki `operator.` origin'inde, operatör moduyla aynı origin'de, operatör başına kimlikle `press_tr.api.ops`; tarayıcı operasyon sitesine doğrudan istek atmaz | P1 |
| K-17 | Frappe CRM ve Helpdesk dalı (SA-17) | Teknik varsayım | `main` (v15/v16 uyumlu) / `develop` (v17, Python 3.14, whatsapp zorunlu) | `main` etiketleri; v17 geçişi ERPNext v17 kararıyla birlikte (G-33) | P6 |
| K-18 | Hocuspocus barındırma ve kayıt (SA-29) | Teknik varsayım | Press ile aynı düğüm / ayrı servis; imleç akışı saklanır / saklanmaz | Ayrı Node servisi + Redis; imleç/olay akışı saklanmaz, yalnız oturum olayları denetim kaydına | P6 |
| K-19 | Login-as ve temsil kapsamı (SA-27, SA-28, SA-44) | Ürün sahibi + hukuk | Administrator (`Site.login_as_admin`) / belirli kullanıcı (`user.impersonate`) / kapsamı daraltılmış destek kullanıcısı | Varsayılan Administrator değil: belirli kullanıcının rızasıyla temsil veya kapsamı daraltılmış destek kullanıcısı; Administrator yalnız ayrı yükseltme rızası ve daha kısa süreyle (SA-42) | P6 |
| K-20 | Tenant ticket yolu (SA-30) | Ürün sahibi | Agent servisi relay / doğrudan Keycloak SSO ile Helpdesk portalı | Relay ile başla; Helpdesk portalına SSO P6 sonunda | P6 |
| K-21 | Customer yaratmanın tek sahibi | Teknik varsayım | Press Team olayı / CRM Deal Won | Press Team olayı (`press_ops_bridge`, P2); Deal Won yalnız Team'i tetikler | P2 |
| K-22 | Banka entegrasyonu (SA-34) | Ürün sahibi + Finans | CSV/MT940 manuel içe aktarma / banka API-açık bankacılık / iyzico Korumalı Havale-EFT | CSV/MT940 ile başla (P2 asgari mutabakat); hacim eşiği aşılınca banka API ADR'si | P2 |
| K-23 | Saklama süreleri (SA-36) | Hukuk | VUK/TTK 10 yıl mali kayıt; destek oturumu ve temsil kayıtları 12 / 24 ay | Mali kayıt 10 yıl; Support Session ve temsil 24 ay, sonra anonimleştirme; hukuk onayı | P6 |
| K-24 | Press Desk'in operatör kullanımı (SA-39) | Ürün sahibi | Tüm infra eylemleri panelde / infra Press Desk + MCP'de kalır | Infra (bench restart, snapshot, sunucu) Press Desk + Press MCP'de; günlük müşteri operasyonu panelde | P6 |
| K-25 | Tarayıcı belirteç modeli (G-148; etkilenen G-59, G-77, G-82, G-85, G-129, SA-29, SA-40) | Teknik varsayım | A: tarayıcıda Keycloak erişim belirteci (public PKCE istemci) / B: BFF, HttpOnly oturum + site tarafından basılan kısa ömürlü aracı belirteci | B: tarayıcıda kalıcı belirteç yok. HttpOnly çerez belirteç çalınmasını azaltır, XSS'in kullanıcı adına işlem yapmasını tek başına önlemez (G-145) | P1 |
| K-26 | Güvenlik yaması hedef süreleri (G-142) | Ürün sahibi + DevOps sorumlusu | Danışmanlık şiddetine göre hedef süre | Önerilen üst süre, kullanılan veya kritik açık için 72 saattir. Yüksek açık için 7 gündür. Bu süreler onay öncesinde taahhüt sayılmaz. | P0 |
| K-27 | Pazarlama etiketleri rıza modeli (G-134, G-135) | Hukuk | Google Consent Mode temel (rıza öncesi etiket yüklenmez) / gelişmiş (rıza öncesi çerezsiz ping) | Temel; adapterlar platformda etkin kalır, aktarım rıza ve yapılandırmayla başlar | P2 |
| K-28 | Kampanya atıf verisinin saklanma dayanağı (G-133) | Hukuk | Kayıt/ödeme anında sunucuda / rızayla cihazda birinci taraf çerez | Sunucuda (Account Request/Team); cihazda saklama rızaya bağlı | P2 |
| K-29 | "Bağlantıya sahip herkes" paylaşımı (G-131) | Ürün sahibi + hukuk | Kapalı / kiracı politikasıyla açılabilir | Varsayılan kapalı; açılırsa tek kayıt, salt okuma, süreli ve iptal edilebilir | P4 |
| K-30 | Metabase kapsamı (G-136) | Ürün sahibi | Yalnız operatör BI (açık kaynak, imzalı gömme) / kiracıya gömülü BI (satır izolasyonu: ticari sürüm veya kiracı başına şema) | Yalnız operatör BI ile başla | P6 |
| K-33 | Destek kapsam süreleri (SA-42) | Ürün sahibi + hukuk | Görüntüle/takip Support Access süresi (3–168 saat); kontrol devri; temsil; Administrator yükseltmesi | Öneri: kontrol devri ≤ 30 dk, temsil ≤ 60 dk, Administrator yükseltmesi ≤ 15 dk; kabul edilene kadar taahhüt değildir | P6 |
| K-34 | Hassas müşteri izolasyon kademesi (G-147) | Ürün sahibi + DevOps sorumlusu | Paylaşımlı bench / ayrı bench + ayrı DB kullanıcısı ve anahtar / ayrı sunucu-VM | Ekip veri hassasiyetine ve sözleşmeye göre seçim yapar. Release Group tek başına güvenlik sınırı oluşturmaz. | P5 |
| K-35 | Tur erteleme süresi ve öneri sıklığı (G-139, G-140) | Ürün sahibi | Erteleme bir sonraki oturuma / N güne; oturum başına öneri sayısı | Kullanım ölçümüyle (G-149) belirlenir | P4 |
| K-61 | idp pass ürünü, adresi ve ücretli kullanımı (G-157..G-167) | Ürün sahibi | Ürün, ad, adres ve lisans kapandı (23 Kasım 2026 Pazartesi). Plan, fiyat ve ölçü birimi açık | Ürün bağımsızdır. Giriş adresi `login.idpass.dev` olur. Geçit adresi `api.idpass.dev` olur. alpha, beta ve rc için adresler `login.<ortam>.idpass.dev` ve `api.<ortam>.idpass.dev` olur. Adres 30 Kasım 2026 Pazartesi günü değişti (AJA-4396). Ürün kodu MIT, Keycloak Apache-2.0 lisanslıdır. Fiyatı ürün sahibi belirler. Belgede fiyat yazılmaz. Ayrıntı [idp pass](/frappesetup/atonota-login/) sayfasındadır. 2 Aralık 2026 Çarşamba günü eki: Business Owner plan, fiyat ve ölçü birimi kararını verdi. Başlangıç planı aylık 49 dolardır ve 5.000 aylık etkin kullanıcıya kadardır. Büyüme planı aylık 199 dolardır ve 25.000 aylık etkin kullanıcıya kadardır. Kurumsal planda fiyat yazılmaz. Kurumsal planın sınırı teklifte belirlenir. Ölçü birimi aylık etkin kullanıcıdır. Ödeme yapmayan müşteri hesabının durumu açık kalır. Gerekçe G-166 kalemindedir. 2 Aralık 2026 Çarşamba günü ikinci eki (AJA-5805): Business Owner ödeme yapmayan müşteri hesabı kararını verdi. Ödeme alınamazsa hesap 14 gün uyarı döneminde kalır. Uyarı döneminde hizmet sürer. Sistem hesap sahibine e-posta ile haber verir. Ödeme 14 günde gelmezse hesap "askıda" olur. Askıdaki hesabın paneli yalnız okunur. Yeni son kullanıcı kaydı kapanır. Mevcut son kullanıcılar ödemenin alınamadığı günden sonraki 30. güne kadar giriş yapar. Sonra son kullanıcı girişi de durur. Ödeme gelince hesap hemen eski durumuna döner. Sistem ödeme yüzünden veri silmez. Veri silme ve veri saklama süresi açık karardır. Karar maddeleri ve gerekçe G-166 kalemindedir | P7 |
| K-64 | KVKK veri işleyen sözleşmesi, aktarım şablonu ve kendi VERBİS değerlendirmemiz (G-116, G-171) | Hukuk ve ürün sahibi | Müşteri sözleşmesinde veri işleyen maddesi, Standart Sözleşme 2 veya 3 seçimi ("doğrulanmadı"), kendi şirketimizin VERBİS muafiyet durumu ("doğrulanmadı") ve 72 saatlik ihlal kuralı teyidi ("doğrulanmadı") | Teknik ekip veri işleyen sözleşmesi ve düzenlenebilir veri envanteri özeti önerir (G-171). Kesin hukuki görüş verilmez. Nihai sözleşme, şablon ve Kurul bildirimleri avukat incelemesiyle kapanır. Ayrıntı [KVKK ve VERBİS](/frappesetup/kvkk-roller-verbis/) sayfasındadır | P2 |
| K-65 | corecore dağıtım modeli (G-172..G-177, KM-17) | Ürün sahibi + hukuk | Lisans kapandı: corecore'un kendi kodu MIT lisanslıdır (30 Kasım 2026 Pazartesi, D-19). Açık kalan soru dağıtım modelidir: yalnız SaaS mı, müşteriye kurulum da var mı | Öneri yok. Bağlı bileşenlerin lisansı değişmez: ERPNext ve HRMS GPL-3.0, Press AGPL-3.0, Keycloak Apache-2.0, Frappe MIT. idp pass için karar kapandı: Keycloak tabanlı SaaS uygulaması. Paket yayını (G-172) dağıtım modeli kapanmadan başlamaz. Lisans listesi karar notu 0022'dedir | P5 |

### Bu dokümantasyon deposuna ait kararlar

| # | Karar | Tür | Durum | Öneri |
| --- | --- | --- | --- | --- |
| K-32 | Bu deponun içerik lisansı onayı (içerik CC BY 4.0) | Ürün sahibi | Kod lisansı kapandı: kod MIT (30 Kasım 2026 Pazartesi, D-19). İçerik lisansı için proje sahibi yeni karar vermedi | İçerik lisansına dokunulmaz. Onay ADR olarak yazılır; onay yoksa içerik lisansı kararı yeniden açılır |

## Karar notlarından gelen kararlar ve çelişkiler

Kararların metni [Karar kataloğu](/frappesetup/karar-katalogu/) sayfasındadır. K-37 ile K-43 arasındaki kararlar açıktır. K-44 kapandı. K-45 ile K-60 arasındaki satırlar notlardaki çelişkileri gösterir. Notlardaki fazlar yol haritası fazlarıyla eşlenmedi.

| # | Karar | Tür | Seçenekler | Öneri | Faz |
| --- | --- | --- | --- | --- | --- |
| K-37 | Tenant modeli (KM-04) | Ürün sahibi | Tek Frappe site + organizasyon izolasyonu / müşteri başına site (repo: K2 sabit, müşteri başına bir site) | Onay bekliyor | Faz yok |
| K-38 | Magic link (KM-10) | Ürün sahibi | Özgün eklenti (bağımsız güvenlik incelemesiyle) / Phase Two ile ticari lisans / ertele | Notta öneri yok | Faz yok |
| K-39 | Telefonla giriş (KM-11) | Ürün sahibi | E-postayla tanıma + SMS kodu / telefon = kullanıcı adı / özgün authenticator | Not öneri vermez. İlk seçenek bugün mümkündür. | Faz yok |
| K-40 | E-postasız hesap (KM-12) | Ürün sahibi | E-posta zorunlu / ayrı model | Repo e-posta zorunlu varsayar | Faz yok |
| K-41 | Oturum süreleri (KM-14) | Ürün sahibi | Boşta kalma ve toplam süre | Kiracı ve telefon için boşta kalma sınırı 1 saattir. Toplam süre 24 saattir. Press için boşta kalma sınırı 7 gündür. Toplam süre 30 gündür (O-25, G-78). Erişim belirteci 5 dakika yaşar. Bu karar K-8 içindeki oturum seçeneğinin yerini alır. | Faz yok |
| K-42 | Giriş süresi hedefi (KM-15) | Ürün sahibi | Yük altında azami süre | PERF-01 k6 hipotezdir, sayı yok | Faz yok |
| K-43 | Teknik inceleyici (KM-16) | Ürün sahibi | Ekipten geliştirici / dış güvenlik danışmanı | Notta öneri yok | Faz yok |
| K-44 | Casdoor yeniden değerlendirme (KM-13) | Ürün sahibi | Ekip CERT/CC bulgularının ve CVE-2026-90942 açığının hedef sürümde düzeldiğini gösterir. İmza ve anahtar işlemlerinde yeni kritik açık bulunmamalıdır. Güvenlik ekibi bildirimlere yanıt vermelidir. | Kapandı. Proje sahibi 30 Kasım 2026 Pazartesi günü şöyle dedi: "yeniden değerlendirmeyeceğim. keycloack arkada, idpass ürünü, geliştirilecek." Başka bir giriş sunucusu aday değildir (karar notu 0028, `metafrappe/backend:docs/decisions/0028-idp-pass-frappe-layer.md`) | Faz yok |
| K-45 | Keycloak sürüm serisi (KM-01) | Teknik | 26.7 serisi sabit / repo: 26.x, son 26.8.0 (G-76) | Onay bekliyor | Faz yok |
| K-46 | Organizations (KM-02) | Teknik | MVP'de kullanılmaz / repo: her Press Team bir Organization (G-77), identity-sync açar | Onay bekliyor | Faz yok |
| K-47 | Frappe kimlik köprüsü (KM-03) | Teknik + güvenlik | Not, doğrulanmış e-postayla ilk bağ ve e-posta değişikliği için ayrı köprü önerir. Site kendi Keycloak dönüş ucunu kullanır. Kullanıcıyı `(iss, sub)` bağıyla bulur (G-44, G-12, G-120). Kullanıcı önceden açılır. E-posta değişikliğini identity-sync işler. Gerekirse sistem `rename_doc` çağırır. | Onay bekliyor | Faz yok |
| K-48 | Kimlik veri modeli (KM-05) | Ürün sahibi + teknik | Not kendi kayıt türlerini önerir. Depo Custom Field ve Press Team kullanır (G-120, G-16, G-77). Depoda kişi ve işletme doğrulama kayıtları yoktur. | Onay bekliyor | Faz yok |
| K-49 | Alan adı düzeni (KM-06) | Teknik | Tek ana alan, `/crm` yolları / repo: `panel.`, `<kiracı>.app.`, `operator.`, `ops.` (K-2). Giriş adresi `login.idpass.dev` olur (K-61). MVP'de backend ad haritası şu adları açar: `<kiracı>.app.atonota.net`, `press.atonota.net`, `login.idpass.dev` ve `api.idpass.dev`. Kiracının paneli `/panel` yoludur. `panel.`, `operator.` ve `ops.` adları MVP sonrası hedeftir | Onay bekliyor | Faz yok |
| K-50 | Passkey zorunluluğu (KM-07) | Ürün sahibi + güvenlik | Yönetici ve KYC için passkey zorunlu / repo: TOTP ve passkey kabul (G-78) | Onay bekliyor | Faz yok |
| K-51 | Depo düzeni (KM-08) | Teknik | Dört depo / repo: `press_tr`, `platform_core`, pnpm monorepo | Onay bekliyor | Faz yok |
| K-52 | Lisans kapısı (KM-09) | Ürün sahibi + hukuk | AGPL yasak, SBOM her PR / repo: AGPL bileşenleri kullanılır (K-1 açık), SEC-09 her sürümde SBOM | Onay bekliyor | Faz yok |
| K-53 | AI yazma yetkisi (AI-04) | Ürün sahibi + hukuk | Seviye 3–4 yalnız taslak / repo: önizle + onayla ile `submit` ve `delete` (rail-5-ai) | Onay bekliyor | Faz yok |
| K-54 | Dış LLM'e veri (AI-11) | Hukuk | Yerel modelle sınırlı / repo: maskelenmiş alanlar model geçidinin seçtiği dış sağlayıcıya (G-90) | Onay bekliyor | — |
| K-55 | Kaizen hook ve global talimat (KZ-10, KZ-11) | Ürün sahibi | Uygula / kullanıcının kalıcı politikası: kural değişikliği yalnız açık talimatla, genel hook otomatik kurulmaz | Depoya kanca veya genel ayar dosyası eklenmedi. | Faz yok |
| K-56 | Kanıt sonuç değerleri (KZ-12) | Teknik | pass, fail, blocked, unknown / repo: pass, fail, not_run, not_applicable | Onay bekliyor | Faz yok |
| K-57 | Bütçe kümeleri (AU-17) | Ürün sahibi + teknik | Not: 20/8 KB kritik CSS, 150/250 ya da 120 KB JS / repo: G-66 ilk yük JS ≤ 300 KB, docs kabuğu ≤ 100 KB | Onay bekliyor | Faz yok |
| K-58 | Notun küçük ölçüleri (AU-05) | Ürün sahibi | 15 px clamp, 32 px hedef / kalıcı kural: ≥ 1rem, 44/48 px | Kalıcı kural geçerlidir. Notun değerleri uygulanmadı. | Faz yok |
| K-59 | Doğrulanamayan AI olguları (AI-15) | Ürün sahibi | Not: üç depo var, OpenAEC MIT / 8 Ekim klon denemesi: 404, LGPL v3 metni | Depoya dayanan öneriler doğrulanana kadar uygulanmaz | Faz yok |
| K-60 | Mimari adı (AU-01) | Ürün sahibi | Üç not, üç ad | Resmi ad kaydı yok | Faz yok |

## Başlıca riskler ve azaltımlar

| Risk | Etki | Azaltım |
| --- | --- | --- |
| Press semantic-release güncellemesi `press_tr` override'larını kırar (G-1, G-7) | Aktivasyon ve fatura kapanışı durur | DevOps sorumlusu her etiketi rc ortamında sınar. `bench migrate` ve etkinleştirme testi geçmelidir. Üretim güncellemesi bakım saatinde yapılır. |
| FC fixture'ları yerel plan ayarlarını ezer (G-8; doğrulandı) | Yanlış planlar panelde görünür | `press_tr.after_migrate` idempotent; migrate sonrası enabled plan sayısı testi |
| TRY planında `price_usd` boş kalırsa ücretli uygulama ücretsiz sayılır (G-10; doğrulandı) | Gelir kaybı | Her TRY planına USD karşılığı; CI'da `can_install_paid_apps` kapı testi |
| iyzico/EFT yollarında `transaction_amount` boş kalırsa fatura senkronu hiç tetiklenmez (SA-11; doğrulandı) | Operasyon sitesinde Sales Invoice ve e-belge üretilmez | `press_tr` tüm ödeme yollarında alanı Team para birimiyle doldurur; elle başlatılan mutabakat raporu (zamanlanmış iş yok, backend D-6) Paid-ama-senkronsuz faturayı sıfır olarak doğrular |
| Press Support Agent rolü Support Access'siz çapraz-kiracı liste okuyabilir (SA-2, SA-37; doğrulandı) | KVKK ihlali riski | Rol ayrıcalıklı sayılır, yalnız `ops-support` grubuna; her `get_list` çağrısı Operator Audit'e; SA-37 görüntüleme denetimi |
| Hocuspocus bağlantısı veya temsil oturumu iptalden sonra açık kalırsa | İzinsiz görüntüleme veya işlem | İptal ve süre dolumunda sunucu açık bağlantıları kapatır, yeniden kimlik doğrulamayı reddeder ve temsil oturumunu sonlandırır (SA-42); kabul: 2 sn içinde kesilme testi |
| Agent offsite yaması upstream'e alınmaz (G-5) | Hetzner'e yedek yüklenmez | Yama Agent Update ile sürümlenir; `alert_on_sites_with_missing_backups` açık |
| Press DB `encryption_key` kaybı (G-49) | Tüm Password alanları okunmaz | age ile şifreli yedek iki konumda; çeyreklik geri yükleme tatbikatı (G-114) |
| Frappe Version fixture'ında 'Version 15' default (X-04; doğrulandı) | Yeni Release Group yanlış sürümde açılır | `after_migrate` 'Version 16' default=1 |
| AI agent çağrıları kiracı `cpu_time_per_day` limitini tüketir (G-46, X-13) | Kiracı askıya alınır | Agent kiracı başına çağrı kotası; ağır işler `reports`/`long` kuyruğunda |
| Prompt injection ile yetki aşımı (G-85, G-89) | Veri sızıntısı | Araç çağrısı kullanıcı kimliğiyle; kırmızı takım eval seti CI kapısı |
| Dış yapay zekâ ve yurt dışı aktarım (G-90, G-116, K-64) | İdari yaptırım (6698 m.18/2 uyarınca Standart Sözleşme bildirim cezası veri işleyene de kesilebilir) | Sistem kişisel bilgileri maskeler. Ekip aktarımı envantere ve sözleşmeye yazar. Standart Sözleşme 5 iş günü içinde Kuruma bildirilir (6698 m.9/5). Şablon seçimi avukat onayına bağlıdır ("doğrulanmadı"). Takım yöneticisi AI özelliğini kapatabilir. Kaynak: proje kaydı D-11. |
| Tek SSO oturumunun ortak site oturumu sanılması, çapraz kiracı çerez/CSRF hatası (G-119) | Kiracılar arası erişim | Host'a bağlı oturum, CORS yok, negatif testler P1 kapısında |
| Aynı ekonomik olayın iki yoldan kaydı (SA-41) | Çift veya eksik vergi kaydı | Tek olay–belge matrisi, idempotensi anahtarları, elle başlatılan mutabakat |
| Yetki kararı veri yüzeylerinde farklı (rapor, dışa aktarım, `get_all`) (G-121) | Yetkisiz veri | Yüzey kapsama matrisi ve UI'sız negatif testler |
| Press host tek hata noktası (G-114) | Kontrol düzlemi kaybı | Binlog ile RPO ≤ 1 saat, RTO ≤ 8 saat runbook; yıllık DR tatbikatı |

## Dış bağımlılıklar

| Bağımlılık | Mevcut sürüm | İzlenen değişiklik | Kabul kapısı |
| --- | --- | --- | --- |
| frappe/press | v0.154.x hedef; son sürüm v0.155.3 (2026-10-08); `pyproject` frappe `>=15,<17` beyan eder. Backend v0.154.1 sürümünü Frappe 16.56.0 ve Python 3.14.10 ile yalnız beş yamayla açtı (backend O-52, 23 Kasım 2026, yerel Colima denemesi). Sunucu kurma akışı Frappe 16'da çalışmıyor (E-1). Kanıt KD-05 kaydındadır. | patches.txt, fixture'lar, auth.py, pyproject pinleri, frappe.io senkron kodu | rc ortamında migrate + E2E (DevOps sorumlusu) |
| frappe/agent | master | offsite endpoint PR; Agent Update | rc sunucusunda `auto_rollback` |
| frappe/frappe, erpnext | frappe v16.51.0, erpnext v16.50.0 (doğrulandı); destek: ERPNext v15 2027 sonu, v16 2029 sonu (planlı) | /api/v2, Social Login Key, Workspace Sidebar meta, `user.impersonate` | Çekirdek meta codegen diff CI |
| frappe/crm, frappe/helpdesk | `main` (frappe &gt;=15,&lt;17) | develop dalının v17/Python 3.14 geçişi, telephony/whatsapp bağımlılıkları | Operasyon sitesi rc Deploy Candidate |
| frappe/mcp | Arşivlendi, kullanılmaz (backend karar notu 0002) | Yerine `platform_core.ai` katmanı | MCP el sıkışma testi (gerçek HTTP) |
| ueberdosis/hocuspocus | v4.7.0 (MIT, doğrulandı) | extension-redis/webhook API'si, Yjs sürümü | Destek oturumu E2E |
| Keycloak | 26.x (26.8.0, 2026-10-01, doğrulandı) | Upgrading Guide'daki minor/patch kırıcı değişiklikleri, güvenlik danışmanlıkları (G-142), Account Console v3 | Realm regresyon + tema E2E |
| Ant Design / `@ant-design/x` | antd 6 + X 2 (X 2.9.0 eş bağımlılığı `antd ^6.1.1`, doğrulandı) | breaking changes, X bileşen API'si | Playwright görsel regresyon |
| TanStack Query/Router/Table/Form | güncel majör | Router API | Typecheck + E2E |
| Node / Python | 24.x / 3.14 (G-54) | Bench Dependency Version | İlk Deploy Candidate (DevOps sorumlusu) |
| iyzico iyzipay-python | güncel | 3DS v2, webhook imzası (`X-IYZ-SIGNATURE-V3`), Card Storage, hak ediş SFTP | Sandbox regresyon |
| Hetzner Object Storage | fsn1/nbg1 | zaman aşımı raporları (doğrulanacak) | 5 GB yükleme + indirme testi |
| Model sağlayıcıları | Sağlayıcıdan bağımsız. Model adı ve fiyatı `AI Model` kaydındadır, sitede yazılmaz (O-10, O-13) | bağdaştırıcı biçimi, model kimliği, fiyat | Golden set + bağlantı denetimi |
