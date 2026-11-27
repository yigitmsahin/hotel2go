# Hotel2Go

Hotel2Go için mobil uyumlu, çok sayfalı ve Pages CMS ile düzenlenebilir statik web sitesi. Canlı sitede yalnızca HTML, CSS, JavaScript, görsel ve yazı tipi dosyaları çalışır. Veritabanı veya çalışan bir Node.js sunucusu gerekmez. Node.js yalnızca geliştirmede ve GitHub Actions yayın adımında HTML dosyalarını üretmek için kullanılır.

## Müşteri değerlendirmesi

- Önizleme adresi: <https://yigitmsahin.github.io/hotel2go/>
- Kaynak deposu: <https://github.com/yigitmsahin/hotel2go>
- Hedef özel alan adı: `hotel2goo.com`. DNS bağlantısı henüz yapılmamıştır.
- Müşteriye yönelik PDF kılavuz: [Kullanım ve değerlendirme kılavuzu](output/pdf/Hotel2Go_Kullanim_Kilavuzu.pdf).

Önizleme GitHub Pages üzerinde yayımlanmıştır; örnek içeriklerle değerlendirme içindir ve arama motorlarına kapalıdır. Pages CMS editör alanları hazırdır; yönetici hesabının GitHub uygulaması/depo erişimi ilk girişte ayrıca bağlanmalıdır. Siteyi incelemek için CMS hesabına ihtiyaç yoktur.

PDF kılavuz, müşteri için inceleme/geri bildirim şablonu, editöre giriş, otel ve etkinlik ekleme, iletişim ayarları ve son yayın adımlarını içerir. Güncellemek için ReportLab ve Pillow kurulu bir Python ortamında `python scripts/create-guide.py` çalıştırın. Betik Windows Segoe UI yazı tiplerini kullanır; başka bir sistemde aynı font dosyalarının bulunduğu klasörü `HOTEL2GO_GUIDE_FONT_DIR` ortam değişkeniyle belirtin. Kapak görselinin kaynağı `docs/images/site-preview.png` dosyasıdır. PDF üretimi normal site yayınının bir parçası değildir.

## Yerelde açma

Node.js 22 veya üstü ile proje klasöründe:

```sh
npm ci
npm run build
npm run preview
```

Önizleme: <http://127.0.0.1:4173>. Terminali açık bırakın; kapatmak için Ctrl+C kullanın. İçerik veya şablon değiştiğinde `npm run build` komutunu yeniden çalıştırıp tarayıcıyı yenileyin.

```sh
npm run check
```

Bu kontrol, üretilen sayfaların yerel bağlantılarını ve dosyalarını, CMS yapılandırmasını, taslakların dışlanmasını ve önizleme indeksleme ayarlarını denetler.

## İçerik editörü

1. Kaynak dosyaları seçilen GitHub deposuna yükleyin. Ana dal `main` olmalıdır.
2. <https://app.pagescms.org> adresine GitHub hesabınızla giriş yapın.
3. Pages CMS GitHub uygulamasına yalnızca bu depo için erişim verin.
4. Depoyu açın. Kök dizindeki `.pages.yml` hazır editör alanlarını oluşturur.
5. Site ayarları, otel incelemeleri veya etkinlikler bölümünü açıp alanları doldurun ve kaydedin.
6. Kaydetme GitHub'da dosya değişikliği oluşturur. GitHub Actions başarıyla tamamlandıktan sonra değişiklik canlı siteye geçer; anlık değildir.

Müşterinin kod veya JSON düzenlemesi gerekmez. Fotoğraflar editörden yüklenebilir. Fotoğraf açıklamalarını erişilebilirlik için doldurun. Büyük fotoğrafları yüklemeden önce WebP/JPEG olarak sıkıştırın; mevcut fotoğraflar optimize edilmiştir, yeni yüklemeler otomatik dönüştürülmez.

### Otel incelemesi ekleme

Başlık, sayfa adresi, tarih, bölge, konum, tatil tipi, içerik dayanağı, kapak fotoğrafı, açıklama ve yazıyı doldurun. Sayfa adresinde küçük İngilizce harf, rakam ve tire kullanın: `kemer-yeni-inceleme`. Sayfa adresini yayımdan sonra değiştirmek eski bağlantıları bozar. Dosyanın adı ile sayfa adresi farklı olabilir; sayfa adresini `slug` alanı belirler.

“Yayımla” kapalıysa içerik taslak kalır ve `dist/` içerisine alınmaz. “Örnek içerik” açık olanlar yalnızca önizleme modunda görünür. “Bizzat deneyimledim” seçeneğini yalnızca gerçekten ziyaret edilen oteller için kullanın. Kapak dışında fotoğraf galerisi, harici video bağlantısı ve ayrı SEO alanları da düzenlenebilir.

### Etkinlik ekleme

Kategori, tarih, saat, mekân, eğitmen/konuk, dahil olan hizmetler ve katılım/iptal koşullarını doldurun. Durumu “Duyuru bekleniyor”, “Başvuruya açık”, “Kontenjan doldu”, “Geçmiş etkinlik” veya “İptal edildi” olarak seçin. Başvuruya açık etkinliklerde tarih gereklidir. Örnek etkinlikler için başvuru düğmesi gösterilmez.

Tarih bilgileri Türkiye saatine göre değerlendirilir. Tarihi geçmiş bir etkinlik, sonraki site üretiminde geçmiş etkinlikler altında görünür. Güncel durum ayrıca sayfa açılışında kontrol edilir.

Başvurular veritabanında tutulmaz; etkinlik adı iletişim ekranına taşınır ve ziyaretçi mesajı WhatsApp'ta gönderir. Kontenjan otomatik azalmaz. Katılım onayı ve kapasite takibi site dışında yapılır.

### Site ayarları

Ana ekran yazıları ve görseli, kurucu adı soyadı, hakkımızda metinleri, kurumsal giriş metni, iletişim bilgileri ve ana sayfa bölüm sıralaması düzenlenebilir. Kurucu adı `Esen Türemiş` olarak ayarlanmıştır; Hakkımızda sayfası ve yazıların yazar bilgisi bu alanı kullanır. Bir bölümü sıralama listesinden çıkarmak yalnızca ana sayfadaki o bölümü gizler; ilgili iç sayfa ve menü bağlantısı korunur.

WhatsApp numarası `905345076186`, görünen telefon `+90 534 507 61 86`, Instagram `@hotel2goo` ve iletişim e-postası `hotel2goo@outlook.com` olarak ayarlanmıştır. E-posta bağlantıları ve mesaj taslağı seçeneği etkindir. E-posta yönlendirmesi için ziyaretçinin cihazında bir e-posta uygulaması tanımlı olmalıdır.

### Dijital rehberler

Bölüm başlangıçta gizlidir ve Mısır rehberi taslaktır. Gerçek ürün, açıklama ve harici satış sağlayıcısı hazır olduğunda rehberi yayımlayın ve site ayarlarında dijital rehberler bölümünü açın. En az bir görünür rehber yoksa menü yine gizli kalır. Site ödeme almaz veya güvenli dosya teslimi yapmaz; satın alma düğmesi harici sağlayıcıya yönlendirir. Örnek ürünler için satın alma düğmesi gösterilmez. Satılacak PDF dosyalarını herkese açık GitHub deposuna veya statik `assets/` klasörüne koymayın.

## Önizlemeden gerçek yayına geçme

Başlangıçta `previewMode: true` kullanılır. Tüm sayfalarda önizleme uyarısı, arama motorları için `noindex,nofollow` ve `robots.txt` içinde tarama engeli bulunur. Önizleme bir erişim kontrolü değildir; barındırılırsa bağlantıyı bilen kişiler sayfaları açabilir.

Gerçek ve onaylı içerikleri, ilgili tesise/etkinliğe ait izinli fotoğrafları, iletişim e-postasını ve işletmeye uygun gizlilik metnini hazırlayın. Gerçek içeriklerde “Örnek içerik” seçeneğini kapatın. Ardından site ayarlarında “Tasarım önizlemesi” seçeneğini kapatıp kaydedin. Örnek işaretli kayıtlar gerçek siteden otomatik çıkar; kaynak depoda kalır. Taslak içerikler ve kaynak JSON dosyaları yayınlanan `dist/` içerisine kopyalanmaz. Kaynak depo herkese açıksa kaynak dosyalarının yine herkese açık olacağını dikkate alın.

Arama motorları için her sayfada statik başlık, açıklama, canonical ve sosyal paylaşım bilgileri vardır. Gerçek yayın modunda sitemap ve ilgili temel yapılandırılmış veriler üretilir. Gerçek incelemeler oluşturulmadan örnek metinleri doğrulanmış içerik gibi yayımlamayın. Analiz ve reklam betikleri eklenmemiştir; mevcut akışta çerez bildirimi gerektiren bir analiz aracı çalıştırılmaz. GA4 ve Search Console hesap bağlantıları henüz yapılmamıştır.

## GitHub Pages yayını

Hazır iş akışı: `.github/workflows/pages.yml`.

1. Depoda **Settings → Pages → Source → GitHub Actions** seçin.
2. Dosyalar `main` dalına gönderildiğinde veya Actions ekranından iş akışı başlatıldığında bağımlılıklar kurulur, site üretilir ve bağlantı kontrolleri çalışır.
3. Yalnızca `dist/` klasörü GitHub Pages'e yüklenir. `node_modules/`, proje brifi, kaynak JSON dosyaları ve geliştirme araçları site çıktısına dahil değildir.
4. Bir üretim veya kontrol hatasında yeni yayın yapılmaz. Hatayı Actions ekranından inceleyin.

GitHub Actions iş akışı, gerçek yayın origin'ini ve alt yolu GitHub Pages ayarlarından otomatik alır. Böylece müşteri önizlemesindeki `/hotel2go/` alt yolu ve ileride bağlanacak özel alan adı için doğru bağlantılar üretilir. CMS'deki hedef alan adını değiştirmek gerekmez. Aynı yapılandırmayı yerelde denemek için `SITE_URL` ve `BASE_PATH` ortam değişkenlerini kullanın. Özel alan adında `BASE_PATH` boş olmalıdır. Örnek PowerShell kullanımı:

```powershell
$env:BASE_PATH='/hotel2go'
$env:SITE_URL='https://yigitmsahin.github.io'
npm run build
npm run check
Remove-Item Env:BASE_PATH
Remove-Item Env:SITE_URL
```

### hotel2goo.com

Site adresi şimdiden `https://hotel2goo.com` olarak ayarlanmıştır. DNS kaydı veya GitHub alan adı ayarı henüz yapılmamıştır. GitHub Actions ile yayınlarken çıktıdaki `CNAME` dosyası tek başına yeterli değildir; Pages ayarlarında özel alan adını ayrıca tanımlayın.

1. Alan adını ilgili GitHub hesabı veya organizasyonu üzerinde doğrulayın.
2. Pages ayarlarında **Custom domain → hotel2goo.com** girin.
3. Alan adının DNS sağlayıcısında kök alan için GitHub'ın güncel A kayıtlarını, `www` için yayıncı hesabının `kullanici.github.io` adresine CNAME kaydını tanımlayın. CNAME hedefine depo adını eklemeyin.
4. GitHub'ın DNS ve sertifika işlemleri tamamlandığında **Enforce HTTPS** seçin.

Kullanılacak güncel değerler ve doğrulama adımları: [GitHub özel alan adı dokümanı](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

## Müşteri sahipliği ve devir

Depo geliştiricinin hesabında da çalışabilir. Kalıcı sahiplik için müşteri hesabı veya müşteriye ait GitHub organizasyonu tercih edilebilir. Alan adı ve ilgili hesapların sahipliği müşteriyle netleştirilmelidir. Depo devredilirse Pages alan adı ayarlarını, DNS hedefini, CMS uygulamasının erişimini ve Git remote adresini yeniden kontrol edin. [GitHub depo devir dokümanı](https://docs.github.com/en/repositories/creating-and-managing-repositories/transferring-a-repository).

CMS'de yalnızca gereken depoya erişim verin; erişim anahtarlarını istemci JavaScript'ine veya içerik dosyalarına eklemeyin. Git geçmişi değişiklik takibi sağlar; ayrıca müşteri hesabında repo kopyası/yedeği tutulabilir.

## Proje düzeni

- `content/site.json`: site ayarları ve ana sayfa metinleri.
- `content/hotels/`, `content/events/`, `content/guides/`: CMS içerikleri.
- `assets/`: tarayıcıdaki CSS/JS, yerel fontlar ve optimize görseller.
- `images/`: müşterinin sağladığı orijinal marka referansları; korunmuştur.
- `scripts/`: statik HTML üretimi, yerel önizleme ve kontroller.
- `.pages.yml`: Türkçe alanlarla CMS editör yapılandırması.
- `.github/workflows/pages.yml`: otomatik üretim ve yayın.
- `dist/`: üretilen statik site; Git tarafından takip edilmez.

Görsel kaynakları ve font lisansları sitenin “Görsel kaynakları” sayfasında yer alır. Örnek fotoğraflar ziyaret edilmiş tesis veya gerçekleştirilmiş etkinlik iddiası taşımaz.
