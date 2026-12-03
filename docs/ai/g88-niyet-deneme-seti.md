# G-88 niyet sınıflandırma deneme seti

Bu belge G-88 kalemi için hazırlanan deneme setini anlatır. G-88 sağ AI panelidir.

Panelin sınıflandırma yolu kullanıcının niyetini bulur. Sonra isteği doğru akışa gönderir. Deneme seti bu yolu ölçmek için yazıldı.

Set `docs/ai/g88-niyet-deneme-seti.json` dosyasındadır. Sette 60 örnek vardır.

## Niyet listesi

Niyet adları İngilizce ve küçük harflidir. Kod bu adları kullanır. Tek tık akış metinleri de aynı adları kullanır.

| Niyet adı | Anlamı | Sistemin davranışı |
| --- | --- | --- |
| `record_search` | Kayıt arama | İsteği arama akışına gönderir. |
| `one_click_flow` | Tek tık akış başlatma | İsteği hazır akışa gönderir. |
| `plan_upgrade` | Plan yükseltme | Önce önizleme gösterir. Sonra onay ister. |
| `app_activation` | Uygulama etkinleştirme | Önce önizleme gösterir. Sonra onay ister. |
| `context_question` | Açık sayfa hakkında soru | Açık belge ve seçili satırlarla yanıt verir. |
| `help_howto` | Nasıl yapılır yardımı | İşi yapmaz. Adımları anlatır. |

## Örnek türleri

Sette dört tür örnek vardır:

1. Yönlendirilen örnekler. Her niyette Türkçe ve İngilizce en az 3 örnek bulunur.
2. Önizleme isteyen örnekler. Plan yükseltme ve uygulama etkinleştirme bu türdendir.
3. Belirsiz örnekler. Sistem bu örneklerde kullanıcıya soru sorar. Her örnek en az 2 aday niyet yazar.
4. Yetkisiz örnekler. Sistem bu istekleri reddeder. Her örnek ret nedenini yazar.

Sette 38 yönlendirilen ya da önizleme isteyen örnek vardır. Belirsiz örnek sayısı 9'dur. Yetkisiz örnek sayısı 13'tür.

## Yetki kuralları

Her örnek kullanıcının rolünü taşır. Roller şunlardır: hesap sahibi, yönetici, üye ve misafir.

- Planı yalnız hesap sahibi yükseltir.
- Uygulamayı hesap sahibi ya da yönetici etkinleştirir.
- Üye ve misafir bu iki işi yapamaz. Sistem isteği reddeder.
- Kullanıcı başka bir kuruluşun verisini göremez.
- Sistem parolayı ve gizli anahtarı sohbet panelinde hiç göstermez.
- İki adımlı doğrulamayı kapatmak hassas bir iştir. Bu iş yeniden giriş ister. Sohbet paneli bu işi yapmaz.

## Örnek kaydı

Her örnek şu alanları taşır:

- `id` alanı örneğin kimliğidir. Örneğin `g88-ara-001`.
- `lang` alanı girdinin dilidir. Değer `tr` ya da `en` olur.
- `input` alanı kullanıcının yazdığı metindir.
- `context` alanı rolü, sayfa türünü, belge türünü ve seçili satır sayısını taşır.
- `expected_intent` alanı beklenen niyettir. Niyet bulunmazsa değer `null` olur.
- `expected_behavior` alanı beklenen davranıştır.
- `candidate_intents` alanı belirsiz örnekte aday niyetleri taşır.
- `refusal_reason` alanı yetkisiz örnekte ret nedenini taşır.

## Temizlik

Örneklerin hepsi uydurmadır. Sette kişi adı, e-posta, telefon ve kimlik numarası yoktur. Sette parola, token ve anahtar da yoktur. Altyapı yazılımının ve sağlayıcının adı geçmez.

## Denetim

Setin biçimini bir test denetler. Testi şu komutla çalıştırın:

```bash
node --test tests/intent-eval-set.test.mjs
```

Test şu durumlarda düşer:

- Bir niyette yeterli örnek yoksa test düşer.
- Üye rolü plan yükseltebiliyorsa test düşer.
- Sette kişisel veri ya da gizli bilgi biçimi varsa test düşer.
- Bu belge bir niyeti anlatmıyorsa test düşer.

## Ölçüm

Sınıflandırma yolu henüz kodda yoktur. Bu yüzden set bir modelle ölçülmedi. Yol yazılınca her örnek modele verilir. Beklenen niyet ve davranış modelin yanıtıyla karşılaştırılır.
