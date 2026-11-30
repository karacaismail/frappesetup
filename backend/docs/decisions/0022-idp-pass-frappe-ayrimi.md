
## Depo ayırma: üç kod bağı ve ön koşullar (30 Kasım 2026 Pazartesi)

Orkestratörün ajanı idp pass kodunu yerelde ayırmayı denedi. Hiçbir şey GitHub'a gönderilmedi. Bu bölüm provanın bulgularına karşılık yazıldı.

### Ayırma yolu (orkestratörün seçimi, onaylandı)

1. `atonota/corecore` deposunun `main` dalı olduğu gibi `atonota/idpass` deposuna gönderilir. Geçmiş yeniden yazılmaz. Hiçbir commit'in yazarı değişmez.
2. Sonra tek bir commit idp pass dışındaki dosyaları kaldırır. Bu commit'in yazarı karacaismail olur. Yazar koruması atlanmaz.

Mimari açıdan bu yol doğrudur. Geçmişi yeniden yazmak kimlikleri değiştirir ve yazar korumasıyla çakışır.

### Kapsam

Bu ayırma Keycloak ürün klasörlerini taşır. Frappe bağı bu ayırmayla taşınmaz. Frappe bağı (`platform_core.api.atonota_login`, `identity/atonota`) SDK'dan sonra gelir. Bu karar yukarıda yazıldı.

| Klasör | Karar |
| --- | --- |
| `backend/identity/atonota_login` | idp pass'e gider. |
| `backend/identity/keycloak` (realm, tema, event-listener, `magic-link-fork`) | idp pass'e gider. |
| `backend/dev/compose.keycloak.yaml`, `backend/brand.env` | idp pass'e kopyalanır. corecore da kullanır. |
| `backend/identity/identity_sync` | corecore'da kalır (G-81). Gerekçe aşağıda. |
| `backend/libs/oidc_verify` | corecore'da kalır. SDK paketi olur. |
| ADR 0015 ve 0016 (`oidc_verify`, Press) | corecore'da kalır. |
| `docs/handoff/press-identity-tests.md` | corecore'da kalır. Press corecore'un parçasıdır. |
| `e2e/` klasöründe `mcp_oauth` | Bu klasör depoda bulunamadı. Orkestratör yolu doğrulasın. Varsa corecore'da kalır (ADR 0017 yapay zekâ erişimidir). |

### Üç kod bağının çözümü

**Bağ 1: `keycloak_apply.py`, `platform_core/identity/enterprise_rules.py` dosyasını okur.**

- Dosya 335 satırdır. Yalnız standart kitaplık kullanır. Frappe'ye bağlı değildir.
- Dosya kurumsal giriş kurallarıdır (G-160). Hem `platform_core` hem idp pass kullanır.
- Yol: **paket olarak yayımlanır.** Dosya `backend/libs/enterprise_rules` paketine çıkar. `platform_core` ve `keycloak_apply` paketten içe aktarır. Yol bağı kalkar.
- Ayırmada paket idp pass deposuna ilk adımda kopyalanır. Kaynağı corecore olur. Kopya, SDK paketleri yayımlanınca bağımlılığa çevrilir. Paketin sürüm numarası kopyalarda aynı olmalıdır.

**Bağ 2: `bin/atonota-login`, `deploy/release.py` içinden `load_environments` işlevini içe aktarır.**

- `release.py` 408 satırdır. Press ve sürüm sırasını bilir. Bunlar corecore'a aittir.
- Yol: **idp pass'e daraltılmış bir okuyucu yazılır.** `atonota_login` kendi `environments` modülünü alır. Modül yalnız idp pass'in ihtiyacı olan anahtarları okur. Örnekler ortam adı, ana makine etiketi ve marka alan adıdır. `release.py` kopyalanmaz.
- Gerekçe: Kopya Press'e ait kuralları idp pass'e taşırdı. Bu kurallar değiştikçe iki kopya ayrışırdı.

**Bağ 3: identity_sync Dockerfile'ı `libs/oidc_verify` klasörünü kopyalar.**

- identity_sync corecore kiracılarını Press ve Frappe'ye açar (G-81). Bu corecore'un işidir.
- Yol: **identity_sync corecore'da kalır.** Bu bağ idp pass deposunda hiç oluşmaz.
- Orkestratör identity_sync'i idp pass deposuna da taşımak isterse yedek yol şudur: `oidc_verify` paketi derleme bağlamına paket olarak girer. Yol bağı olmaz.

### Ön koşullar ve işler

Ön koşulların hepsi `atonota/idpass` deposuna kod gönderilmeden önce karşılanır. Her iş için sahip PO'dur. Süre yazılmadı.

**A. Ayırmadan önce corecore deposunda**

1. `enterprise_rules` paketini `backend/libs` altına çıkar. `platform_core` ve `keycloak_apply` paketten içe aktarsın. Mevcut testler geçsin.
2. `atonota_login` içine `environments` modülünü yaz. `bin/atonota-login` artık `release.py` içe aktarmasın. Önce test yaz.
3. Her iki değişiklik için "corecore'a uzanan yol yok" testi ekle. Test, `atonota_login` içinde `platform_core`, `deploy` ve `libs` yollarını arar ve bulursa düşer.

**B. Ayırma commit'inde (`atonota/idpass` deposunda)**

4. Testlerin aradığı dosyaları depoya al: `brand.env`, `dev/compose.keycloak.yaml` ve kimlik ayar örnekleri.
5. Kökte MIT `LICENSE` dosyası ekle. `magic-link-fork` klasörüne Apache-2.0 `LICENSE` dosyası ekle. Bu işte lisans seçimi yapılmaz. Dosyaları yalnız orkestratörün bildirdiği lisanslarla yaz. Lisans kararı proje sahibinindir.
6. Kökte `README.md`, `.gitignore` ve bir CI iş akışı ekle. CI üç test takımını çalıştırsın.
7. `atonota_login/pyproject.toml` içindeki depo adresini yeni depoya çevir.
8. Üç test takımı idp pass deposunda tek başına geçsin. Bu ayırmadan önce hazırlık sınavıdır.

**C. Ayırmadan sonra `atonota/corecore` deposunda**

9. Taşınan klasörleri kaldır. Kalan testler geçsin.
10. corecore, `enterprise_rules` ve `oidc_verify` paketlerini SDK kitaplığı olarak sürümlendirsin.
11. ADR 0001, 0003, 0012 ve 0021 notlarındaki dosya yollarını yeni depoya çevir.
12. Site ve gereksinim kayıtlarındaki yolları güncelle: G-157, G-152, G-144.
13. Karar notundaki içe aktarma denetimi (iki yönlü yasak) CI'a eklenir.

### Bilgi

- Yerel parola kararı geçerlidir. Geliştirme kullanıcıları dosyası depoda kalabilir.
- Commit başlıklarındaki `#NN` numaraları yeni depoda yanlış PR'a bağlanır. Bu bir görünüm sorunudur.
- Bu bölümün yolları depo okumasına dayanır. Ayırmayı gerçek bir kopya üzerinde denemedim (`not_run`).
