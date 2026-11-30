# Karar notu 0022: corecore'un kendi kodu MIT lisanslıdır

Not 30 Kasım 2026 Pazartesi günü yazıldı. Notu Team SAFe System Architect yazdı. Kaynak görev AJA-4532 kaydıdır. Karar proje kaydında D-19 adını taşır.

## Karar

Proje sahibi 30 Kasım 2026 Pazartesi günü karar verdi. Yanıtı şudur: “MIT”.

1. corecore'un kendi kodu MIT lisanslıdır.
2. idp pass'in kendi kodu da MIT lisanslıdır. Bu karar 23 Kasım 2026 Pazartesi günü verilmişti (G-157).
3. Bu not K-32 içindeki kod lisansı onayını kapatır.
4. Sitenin içerik lisansına (CC BY 4.0) dokunulmaz. Proje sahibi içerik için yeni karar vermedi. K-32 yalnız içerik lisansı için açık kalır.
5. K-65 yalnız dağıtım modeli için açık kalır.

## Sınır

MIT kararı yalnız corecore'un kendi kodunu kapsar. Bağlı bileşenlerin lisansı değişmez.

| Bileşen | Lisans |
| --- | --- |
| Frappe | MIT |
| ERPNext | GPL-3.0 |
| HRMS ve HRMS TR | GPL-3.0 (K10, O-16) |
| Press | AGPL-3.0. Press'i genişleten kodun lisansını bu kural belirler. |
| Keycloak | Apache-2.0 |

## Depo durumu

Orkestratör depoları 30 Kasım 2026 Pazartesi günü denetledi. Bu not aynı gün paket lisanslarını kaynak dosyalardan okudu.

| Depo | Lisans dosyası | Sonuç |
| --- | --- | --- |
| `metafrappe/backend` | MIT | Var |
| `metafrappe/frontend` | Yok | Ayrı PR ile MIT dosyası eklenir |
| `karacaismail/frappesetup` | Kod MIT, içerik CC BY 4.0 | Değişmedi |

## Paket lisans listesi

Bu not lisansları şu dosyalardan okudu: her paketin `pyproject.toml` ve `license.txt` dosyaları ile `metafrappe/frontend/package-lock.json` dosyası.

### Kendi paketlerimiz (`metafrappe/backend`)

| Paket | Lisans | Not |
| --- | --- | --- |
| `oidc_verify` | MIT | `pyproject.toml` ve `LICENSE` uyumlu |
| `platform_core` | MIT | `pyproject.toml` lisans alanı boş. `license.txt` MIT metni, ama telif satırı `[year] [fullname]` yer tutucusu. Düzeltme ayrı iştir |
| `press_tr` | AGPL-3.0 | Press'i genişletir. MIT kararı bu pakete uygulanmaz |
| `hrms_tr` | GPL-3.0 | HRMS'i genişletir. MIT kararı bu pakete uygulanmaz |

### Önyüz doğrudan bağımlılıkları (`metafrappe/frontend`)

| Paket | Lisans |
| --- | --- |
| `antd`, `@ant-design/x`, `@phosphor-icons/react`, `dayjs`, `openapi-fetch`, `react`, `react-dom`, `react-router-dom` | MIT |
| `@fontsource-variable/outfit`, `@fontsource/jetbrains-mono` | OFL-1.1 |

Geliştirme bağımlılıkları (dağıtılan pakete girmez):

| Paket | Lisans |
| --- | --- |
| `@axe-core/playwright` | MPL-2.0 |
| `@playwright/test`, `typescript` | Apache-2.0 |
| Kalan 20 geliştirme paketi (`vite`, `vitest`, `eslint`, `prettier`, `jsdom`, `msw` ve benzerleri) | MIT |

### Açık kalanlar

- Python üçüncü taraf bağımlılıklarının lisans listesi çıkarılmadı. Durum: açık.
- Önyüzün dolaylı (geçişli) bağımlılıkları taranmadı. Durum: açık.
- `platform_core` paketinin lisans alanı ve telif satırı eksiktir. Durum: açık.

Lisans uydurulmadı. Çıkarılmayan liste "açık" diye yazıldı.

## Yapılacaklar

1. `metafrappe/frontend` deposuna MIT lisans dosyası eklenir. Telif satırı öteki MIT dosyalarıyla aynıdır: `Copyright (c) 2026 karacaismail`.
2. `platform_core` lisans alanı ve telif satırı düzeltilir.
3. Python ve önyüz geçişli bağımlılık taraması ayrı iş olarak açılır.
