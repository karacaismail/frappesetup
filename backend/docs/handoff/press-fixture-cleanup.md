# Hazır kayıt temizliğini doğrulayın

Bu iş G-8 gereksiniminin bir parçasıdır. Git dalı `pc/fixture-cleanup` adını taşır.

Frappe, güncelleme sırasında önce Press'in hazır kayıtlarını yükler. Sonra Frappe, `after_migrate` bağlantısıyla temizliği çalıştırır. Temizlik, Press dosyasındaki site planlarını ve eski kayıt işini kapatır. Temizlik kayıtları silmez. Yerel planlar ayrı adlar kullanırsa açık kalır.

Temizlik mevcut `after_migrate` listesine eklendi. Liste önce rol adımını, sonra temizliği çalıştırır. Yeni atama satırı yazılmadı.

Sabit Press sürümü `7a4384d5` commit'idir. Bu sürümün plan dosyasında 686 kayıt var. Bu sayı 22 Aralık 2026 Salı günü ölçüldü.

## Testi çalıştırın

Test Frappe ve veri tabanı istemez. Komutu `backend/apps/press_tr` klasöründe çalıştırın:

```bash
python3.14 -B -m unittest tests.test_fixture_cleanup
```

Gerçek Press dosyasıyla denemek için `PRESS_SITE_PLAN_FIXTURE` değişkenine dosyanın yolunu verin.

## Ayrı deneme sitesinde yapılacaklar

1. Dalı ayrı bir Press deneme sitesine kurun.
2. Press'in hazır plan dosyasında 686 kayıt olduğunu doğrulayın.
3. Deneme sitesine ayrı adlı bir yerel plan ekleyin.
4. Deneme sitesinde `bench --site <test-site> migrate` çalıştırın.
5. Hazır planların `enabled=0` olduğunu doğrulayın.
6. Yerel planın açık kaldığını doğrulayın.
7. `press.signup_e2e.run_signup_e2e` işinde `stopped=1` olduğunu doğrulayın.
8. Aynı güncellemeyi yeniden çalıştırın.
9. Plan ve iş sayılarının aynı kaldığını doğrulayın.

## Açık kalan G-8 işleri

Altı Team Tier kaydı için onaylı TRY ve USD eşikleri gerekir. Bu kayıtlar takım harcama sınırlarını etkiler.

Cloud Region, sunucu bölgesi kaydıdır. Sabit Press sürümünde bu kaydın kapatma alanı yoktur. Server Plan, sunucu planı kaydıdır. Hangi sunucu planlarının kapatılacağı henüz belirlenmedi.

Canlı sunucuda ve çalışan 7400 ortamında veri güncellemesi yapılmadı.
