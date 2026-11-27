"""Create the customer-facing PDF. Requires reportlab and Pillow.

Run from the project root with a Python environment providing these packages.
Override HOTEL2GO_GUIDE_FONT_DIR when Segoe UI fonts are stored elsewhere.
"""
from pathlib import Path
from io import BytesIO
from xml.sax.saxutils import escape
import os
import json

from PIL import Image as PILImage
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle, PageBreak,
    KeepTogether,
)

ROOT = Path(__file__).resolve().parent.parent
OWNER = json.loads((ROOT / 'content/site.json').read_text(encoding='utf-8'))['founderName']
OUT = ROOT / 'output/pdf/Hotel2Go_Kullanim_Kilavuzu.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
FONT_DIR = Path(os.environ.get('HOTEL2GO_GUIDE_FONT_DIR', 'C:/Windows/Fonts'))
pdfmetrics.registerFont(TTFont('H2G', str(FONT_DIR / 'segoeui.ttf')))
pdfmetrics.registerFont(TTFont('H2G-Bold', str(FONT_DIR / 'segoeuib.ttf')))
pdfmetrics.registerFont(TTFont('H2G-Italic', str(FONT_DIR / 'segoeuii.ttf')))
pdfmetrics.registerFontFamily('H2G', normal='H2G', bold='H2G-Bold', italic='H2G-Italic', boldItalic='H2G-Bold')
GREEN = colors.HexColor('#164b2b')
INK = colors.HexColor('#20362a')
MUTED = colors.HexColor('#626d62')
SOFT = colors.HexColor('#f2f5ef')
LINE = colors.HexColor('#dfe5dd')
LIME = colors.HexColor('#dce9b5')
WHITE = colors.white
WIDTH, HEIGHT = A4
CONTENT_WIDTH = WIDTH - 96
PREVIEW = 'https://yigitmsahin.github.io/hotel2go/'
REPO = 'https://github.com/yigitmsahin/hotel2go'
CMS = 'https://app.pagescms.org'

styles = {
    'body': ParagraphStyle('Body', fontName='H2G', fontSize=10, leading=15.5, textColor=INK, spaceAfter=10),
    'small': ParagraphStyle('Small', fontName='H2G', fontSize=8.5, leading=12.5, textColor=MUTED, spaceAfter=7),
    'h1': ParagraphStyle('H1', fontName='H2G-Bold', fontSize=28, leading=33, textColor=GREEN, spaceAfter=13),
    'h2': ParagraphStyle('H2', fontName='H2G-Bold', fontSize=14, leading=19, textColor=GREEN, spaceBefore=14, spaceAfter=8),
    'eyebrow': ParagraphStyle('Eyebrow', fontName='H2G-Bold', fontSize=8, leading=12, textColor=GREEN, spaceAfter=9, charSpace=1),
    'cover': ParagraphStyle('Cover', fontName='H2G-Bold', fontSize=35, leading=41, textColor=GREEN, spaceAfter=17),
    'intro': ParagraphStyle('Intro', fontName='H2G', fontSize=12, leading=19, textColor=MUTED, spaceAfter=14),
    'cell': ParagraphStyle('Cell', fontName='H2G', fontSize=9, leading=13, textColor=INK),
    'cell_head': ParagraphStyle('CellHead', fontName='H2G-Bold', fontSize=9, leading=13, textColor=GREEN),
    'white': ParagraphStyle('White', fontName='H2G-Bold', fontSize=10, leading=15, textColor=WHITE),
}

def p(text, style='body'):
    return Paragraph(text, styles[style])

def link(url, label=None):
    return f'<link href="{escape(url)}" color="#164b2b"><u>{escape(label or url)}</u></link>'

def bullet(text):
    return p(f'<font color="#607d46">•</font>  {text}')

def heading(kicker, title, description=None):
    kicker = kicker.translate(str.maketrans({'i': 'İ', 'ı': 'I'})).upper()
    items = [p(kicker, 'eyebrow'), p(title, 'h1')]
    if description:
        items.append(p(description, 'intro'))
    return items

def table(rows, widths=None, header=True):
    formatted = [[p(str(cell), 'cell_head' if header and i == 0 else 'cell') for cell in row] for i, row in enumerate(rows)]
    t = Table(formatted, colWidths=widths or [CONTENT_WIDTH * .31, CONTENT_WIDTH * .69], hAlign='LEFT')
    t.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('LEFTPADDING', (0, 0), (-1, -1), 12), ('RIGHTPADDING', (0, 0), (-1, -1), 12),
        ('TOPPADDING', (0, 0), (-1, -1), 10), ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
        ('BACKGROUND', (0, 0), (-1, 0), SOFT if header else WHITE),
        ('LINEBELOW', (0, 0), (-1, 0), .7, LINE),
        ('LINEBELOW', (0, 1), (-1, -1), .4, LINE),
    ]))
    return t

def note(title, text):
    t = Table([[p(f'<b>{title}</b><br/>{text}', 'body')]], colWidths=[CONTENT_WIDTH])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), SOFT),
        ('BOX', (0, 0), (-1, -1), .5, LINE),
        ('LINEBEFORE', (0, 0), (0, -1), 3, colors.HexColor('#8aa269')),
        ('LEFTPADDING', (0, 0), (-1, -1), 15), ('RIGHTPADDING', (0, 0), (-1, -1), 15),
        ('TOPPADDING', (0, 0), (-1, -1), 12), ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
    ]))
    return t

def photo(path, width, height, crop=True):
    im = PILImage.open(path).convert('RGB')
    if crop:
        from PIL import ImageOps
        im = ImageOps.fit(im, (int(width * 2), int(height * 2)), method=PILImage.Resampling.LANCZOS, centering=(.5, 0))
    buff = BytesIO()
    im.save(buff, format='JPEG', quality=90)
    buff.seek(0)
    return Image(buff, width=width, height=height)

def header_footer(c, doc):
    c.saveState()
    if doc.page > 1:
        c.setFont('H2G-Bold', 8)
        c.setFillColor(GREEN)
        c.drawString(48, HEIGHT - 35, 'HOTEL2GO / KULLANIM & DEĞERLENDİRME')
        c.setFont('H2G', 8)
        c.setFillColor(MUTED)
        c.drawRightString(WIDTH - 48, HEIGHT - 35, 'Müşteri önizlemesi')
        c.setStrokeColor(LINE)
        c.line(48, HEIGHT - 46, WIDTH - 48, HEIGHT - 46)
    c.setStrokeColor(LINE)
    c.line(48, 43, WIDTH - 48, 43)
    c.setFillColor(MUTED)
    c.setFont('H2G', 8)
    c.drawString(48, 28, '27 Kasım 2026  |  Sürüm 1.1  |  hotel2goo.com')
    c.drawRightString(WIDTH - 48, 28, str(doc.page))
    c.restoreState()

story = []
# 1 - Cover and live customer access.
story += [Spacer(1, 3), photo(ROOT / 'assets/images/logo.webp', 180, 90, crop=False), Spacer(1, 22)]
story += [p('HOTEL2GO / MÜŞTERİ ÖNİZLEMESİ', 'eyebrow'), p('Kullanım ve<br/>değerlendirme<br/>kılavuzu', 'cover')]
story += [p('Siteyi keşfedin, içerikleri yönetin ve geri bildirimlerinizi tek bir çerçevede paylaşın.', 'intro')]
cover_shot = ROOT / 'docs/images/site-preview.png'
story += [photo(cover_shot, CONTENT_WIDTH, 210), Spacer(1, 15)]
story += [p('<b>Siteyi inceleyin</b><br/>' + link(PREVIEW), 'body')]
story += [p(f'<b>Hazırlanan:</b> {escape(OWNER)}<br/><b>Hedef alan adı:</b> hotel2goo.com<br/><b>İletişim:</b> hotel2goo@outlook.com  |  +90 534 507 61 86', 'small')]
story += [note('Bu sürüm değerlendirme içindir.', 'Otel yazıları, etkinlikler ve seyahat fotoğrafları örnektir. Dijital rehber satışı kapalıdır. Özel alan adı henüz bağlanmamıştır.')]
story += [PageBreak()]

# 2 - Feedback process, not a claim that feedback has already been collected.
story += heading('İlk inceleme', 'Geri bildirimi nasıl verelim?', 'Önce ziyaretçi gibi gezin. Sonra değiştirilmesini istediğiniz noktaları sayfa ve gerekçesiyle not alın.')
story += [p('Telefon ve bilgisayarda inceleyin', 'h2')]
story += [bullet('Ana sayfanın ilk ekranı markayı ve sunduğu deneyimi yeterince anlatıyor mu?'),
          bullet('Otel incelemelerinde bölge, tatil tipi ve anahtar kelimeyle arama yapın.'),
          bullet('Bir inceleme yazısını açın; fotoğrafı büyütün ve içeriğin okunabilirliğine bakın.'),
          bullet('Etkinlik listesi, detayları ve geçmiş etkinlik filtresini kontrol edin.'),
          bullet('Kurumsal iş birlikleri, Inspection Days ve Hakkımızda metinlerini inceleyin.'),
          bullet('İletişim alanında WhatsApp veya e-posta taslağını açın. Test yaparken mesajı göndermek zorunda değilsiniz.')]
story += [p('Her öneri için bu kısa şablonu kullanın', 'h2')]
story += [table([
    ['Alan', 'Ne yazılmalı?'],
    ['Sayfa / bağlantı', 'Örneğin: Ana sayfa, ilk ekran veya ilgili sayfanın bağlantısı.'],
    ['Cihaz', 'Telefon / bilgisayar ve mümkünse ekran görüntüsü.'],
    ['İstenen değişiklik', 'Hangi metin, görsel, sıra veya davranış değişsin?'],
    ['Gerekçe', 'Ziyaretçiye veya markaya ne fayda sağlayacak?'],
    ['Öncelik', 'Yayın öncesi gerekli / tercih / ileride yapılabilir.'],
])]
story += [Spacer(1, 17), note('Örnek geri bildirim', '“Ana sayfadaki başlık daha otel odaklı olsun. Telefonda ilk açılan ekranda otel incelemelerine daha hızlı ulaşmak istiyorum. Öncelik: yayın öncesi gerekli.”')]
story += [PageBreak()]

# 3 - Truthful CMS access instructions; no invented admin screenshot.
story += heading('İçerik yönetimi', 'Editöre giriş ve günlük kullanım', 'İçerik eklemek için kod yazmanız gerekmez. Pages CMS ekranlarında alanları doldurup kaydedersiniz.')
story += [p('İlk bağlantı', 'h2'), p('Editör adresi: ' + link(CMS))]
story += [table([
    ['Adım', 'Yapılacak işlem'],
    ['GitHub ile giriş', 'Yetkili GitHub hesabınızla Pages CMS’e giriş yapın.'],
    ['Depo yetkisi', 'İlk kurulumda Pages CMS GitHub uygulamasına yalnızca yigitmsahin/hotel2go deposu için erişim verilir.'],
    ['Projeyi açma', 'Depo listesinden hotel2go projesini seçin.'],
    ['İçerik seçimi', 'Site ayarları, Otel incelemeleri, Etkinlikler veya Dijital rehberler bölümünü açın.'],
    ['Kaydetme', 'Alanları düzenleyip kaydedin. Yeni sürüm GitHub’da hazırlanır; başarılı yayından sonra sitede görünür.'],
])]
story += [Spacer(1, 17), note('Hesap bağlantısı hakkında', 'Editör alanları projede hazırdır. GitHub uygulama kurulumu ve yönetici/müşteri yetkileri ilk girişte hesap sahibiyle tamamlanmalıdır. Web sitesini incelemek için editör girişi gerekmez.')]
story += [p('Her gün için kısa akış', 'h2'), p('<b>İçeriği aç → düzenle → kaydet → yayını bekle → siteyi yenileyip kontrol et.</b>')]
story += [p('Kaydetmek ile sitenin güncellenmesi aynı an değildir. Yayın başarısızsa eski sürüm açık kalır; proje sorumlusundan destek isteyin. Sayfa adresini yayımlandıktan sonra değiştirmeyin; eski bağlantılar bozulabilir.')]
story += [p('Kaynak deposu: ' + link(REPO), 'small'), p('Pages CMS resmî başlangıç rehberi: ' + link('https://pagescms.org/docs/quick-start/'), 'small')]
story += [PageBreak()]

# 4 - Hotel editorial workflow and example-vs-real distinction.
story += heading('Otel incelemeleri', 'Yeni bir inceleme eklemek', 'Editörde “Otel incelemeleri” bölümünü açın; yeni kayıt ekleyin veya mevcut bir yazıyı düzenleyin.')
story += [table([
    ['Alan', 'Nasıl doldurulur?'],
    ['Başlık ve sayfa adresi', 'Okunur bir başlık yazın. Adreste küçük İngilizce harf, rakam ve tire kullanın: kemer-otel-incelemesi.'],
    ['Bölge ve konum', 'Bölgeyi seçin; ilçe, şehir veya tesis konumunu yazın.'],
    ['Tatil tipi', 'Aile tatili, sakin kaçamak, keşif & deneyim, çiftlere özel veya wellness seçin.'],
    ['İçeriğin dayanağı', 'Bizzat deneyimledim / sektörel değerlendirme / araştırma notları seçeneklerinden doğru olanı seçin.'],
    ['Kapak ve açıklama', 'Kullanım izni olan fotoğrafı yükleyin. Fotoğraf açıklamasını erişilebilirlik için doldurun.'],
    ['Kısa açıklama ve yazı', 'Kısa açıklama kartlarda görünür. Yazıda başlık, paragraf, liste ve görsel kullanabilirsiniz.'],
    ['Galeri ve video', 'İsteğe bağlı galeri fotoğrafları ve harici video bağlantısı ekleyin.'],
    ['Tarih, SEO ve öncelik', 'Güncelleme tarihini ve arama motoru alanlarını düzenleyin. “Öncelikli göster” ana sayfa seçkisini etkiler.'],
])]
story += [p('Önerilen yazı sırası', 'h2'), p('Kimler için uygun? → Konum → Odalar → Yeme içme → Deniz / havuz → Hizmet ve atmosfer → Artılar ve dikkat edilecekler → Genel değerlendirme.')]
story += [note('Taslak ile örnek içeriği ayırın.', '“Yayımla” kapalıysa kayıt taslaktır ve sitede görünmez. “Örnek içerik” açık olan kayıt yalnızca tasarım önizlemesinde görünür. Gerçek bir inceleme eklerken örnek işaretini kapatın.')]
story += [PageBreak()]

# 5 - Events and application handling.
story += heading('Etkinlikler & Deneyimler', 'Bir buluşmayı duyurmak', 'Etkinlik adı, kategori, fotoğraf ve kısa açıklamayla başlayın; katılım koşullarını eksiksiz paylaşın.')
story += [p('Girilmesi gereken bilgiler', 'h2'), p('Tarih, varsa bitiş tarihi, saat aralığı, mekân, eğitmen veya konuk, program, kimlerin katılabileceği, dahil olan hizmetler ve katılım/iptal koşulları. Kontenjan ve ücret açıklaması isteğe bağlı bilgi alanlarıdır.')]
story += [table([
    ['Durum', 'Ziyaretçinin gördüğü davranış'],
    ['Duyuru bekleniyor', 'Etkinlik listelenir; program kesinleşene kadar başvuru bağlantısı açılmaz.'],
    ['Başvuruya açık', 'Gerçek etkinlik ve tarih bilgisi varsa iletişim üzerinden katılım talebi iletilebilir.'],
    ['Kontenjan doldu', 'Kontenjanın dolduğu bilgisi görünür; yeni başvuru bağlantısı kapalıdır.'],
    ['Geçmiş etkinlik', 'Geçmiş etkinlikler altında yer alır. Başvuru bağlantısı kapalıdır.'],
    ['İptal edildi', 'İptal bilgisi gösterilir ve başvuru kapatılır.'],
])]
story += [p('Başvuru nasıl gelir?', 'h2'), p('Ziyaretçi “Katılım için iletişime geç” düğmesini seçtiğinde etkinlik adı mesaj alanına taşınır. Mesaj WhatsApp veya e-posta uygulamasında taslak olarak açılır. Göndermeyi ziyaretçi tamamlar; katılım onayı ayrıca verilir.')]
story += [note('Sitedeki başvuru bir bilet değildir.', 'Sitede ödeme alınmaz ve kontenjan otomatik azalmaz. Gelen talepleri dışarıda takip edin; kontenjan dolduğunda durumu editörden güncelleyin. Örnek etkinliklerde başvuru alınmaz.')]
story += [p('Tarihi geçen etkinlikler Türkiye saatine göre değerlendirilir. Etkinlik tarihi/bitiş tarihi geçince listede geçmiş olarak gösterilir ve başvuru bağlantısı kapanır.', 'small')]
story += [PageBreak()]

# 6 - Editable site settings and accurate communication details.
story += heading('Site ayarları & iletişim', 'Markanın sesini güncel tutmak', '“Site ayarları & ana sayfa” bölümünden ana metinleri, görselleri ve iletişim bilgilerini düzenleyebilirsiniz.')
story += [table([
    ['Düzenlenebilir alan', 'Etkisi'],
    ['Ana ekran', 'Üst başlık, ana başlık, vurgulu başlık, açıklama ve fotoğraf.'],
    ['Hakkımızda', 'Kısa tanıtım ve hikâye metinleri.'],
    ['Kurumsal açıklama', 'İş birliği alanının giriş metni.'],
    ['Ana sayfa sıralaması', 'Bölümleri sıralayın. Listeden çıkarılan bölüm yalnızca ana sayfada gizlenir.'],
    ['İletişim bilgileri', 'Telefon, WhatsApp, e-posta ve Instagram bağlantıları.'],
    ['Gizlilik açıklaması', 'İletişim akışına ilişkin bilgilendirme metni.'],
])]
story += [p('Mevcut iletişim bilgileri', 'h2'), p('<b>E-posta:</b> hotel2goo@outlook.com<br/><b>Telefon:</b> +90 534 507 61 86<br/><b>WhatsApp numara alanı:</b> 905345076186<br/><b>Instagram:</b> @hotel2goo<br/><b>Hedef alan adı:</b> hotel2goo.com')]
story += [p('WhatsApp bağlantısı için doğrulama kodu gerekmez. Numara alanına ülke koduyla yalnızca rakam girilir; + işareti ve boşluk kullanılmaz.')]
story += [note('Mesaj taslağını göndermeyi kullanıcı tamamlar.', 'İletişim formu bilgileri bir veritabanına kaydetmez. WhatsApp veya e-posta uygulamasında açılan taslak düzenlenebilir ya da gönderilmeden kapatılabilir. E-posta seçeneği için cihazda bir e-posta uygulaması tanımlı olmalıdır.')]
story += [p('Fotoğraf kullanımı', 'h2'), p('Gerçek tesise ve etkinliğe ait izinli fotoğrafları tercih edin. Büyük görselleri yüklemeden önce sıkıştırın; yeni yüklemeler otomatik küçültülmez. Fotoğrafın neyi gösterdiğini açıklama alanına yazın.')]
story += [PageBreak()]

# 7 - Publish switches, scope and handover checkpoints.
story += heading('Yayın ve sonraki adımlar', 'Önizlemeden gerçek yayına', 'Müşteri geri bildirimleri işlendiğinde gerçek içerikler ve son yayın ayarları tamamlanır.')
story += [table([
    ['Kontrol', 'Davranış'],
    ['Yayımla: kapalı', 'İçerik taslaktır. Yayınlanan site dosyalarına eklenmez.'],
    ['Örnek içerik: açık', 'Yalnızca tasarım önizlemesi açıkken görünür ve örnek olarak etiketlenir.'],
    ['Tasarım önizlemesi: açık', 'Örnek kayıtlar ve uyarı görünür. Sayfalar arama motorlarına kapalı işaretlenir; bağlantıyla erişilebilir.'],
    ['Tasarım önizlemesi: kapalı', 'Örnek kayıtlar gizlenir. Gerçek, yayımlanmış kayıtlar listelenir; SEO çıktıları etkinleşir.'],
])]
story += [p('Dijital rehberler ne zaman açılır?', 'h2'), p('Ürün tamamlandığında rehber kaydını hazırlayın, gerçek ürün olarak yayımlayın ve site ayarlarında dijital rehberler bölümünü açın. En az bir görünür rehber yoksa menü gizli kalır. Ödeme ve güvenli dosya teslimi için harici satış sayfası kullanılır. Satılacak PDF’yi herkese açık kaynak deposuna yüklemeyin.')]
story += [p('Son yayın için kontrol listesi', 'h2')]
story += [bullet('Marka metinleri, sayfa sırası ve tasarım geri bildirimleri onaylandı.'),
          bullet('Gerçek incelemeler ve etkinlik bilgileri, izinli fotoğraflarla hazırlandı.'),
          bullet('WhatsApp ve e-posta yönlendirmeleri gerçek cihazda denendi.'),
          bullet('Editör hesabı/depo yetkisi tanımlandı; bir içerik güncellemesi denendi.'),
          bullet('hotel2goo.com DNS ve HTTPS kurulumu tamamlandı; önizleme modu kapatıldı.')]
story += [Spacer(1, 6), note('Şu anki teslimin kapsamı', 'GitHub Pages üzerinde örnek içerikli müşteri önizlemesi, site kaynakları, hazır CMS alanları ve bu kılavuz. Özel alan adı bağlantısı ile CMS uygulama/hesap yetkilendirmesi ayrıca tamamlanacaktır.')]

doc = SimpleDocTemplate(str(OUT), pagesize=A4, rightMargin=48, leftMargin=48,
                        topMargin=68, bottomMargin=61, title='Hotel2Go Kullanım ve Değerlendirme Kılavuzu',
                        author='Hotel2Go', subject='Müşteri değerlendirmesi ve Pages CMS içerik yönetimi',
                        pageCompression=1)
doc.build(story, onFirstPage=header_footer, onLaterPages=header_footer)
print(OUT)
