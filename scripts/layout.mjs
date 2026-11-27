import { e, href, image, icon, external, whatsapp, safeUrl } from './shared.mjs';

export function layout({site,path='/',title,description,body,noindex=false,schema=null,heroImage=null,active=''}) {
  const titleText = title ? `${title} | Hotel2Go` : `Hotel2Go — ${site.slogan}`;
  const desc = description || site.description;
  const canonical = new URL(href(path),site.url).href;
  const indexable = !site.previewMode && !noindex;
  const instagram = safeUrl(site.instagram);
  const navLink = (url,label,key) => `<a href="${href(url)}" ${active===key?'aria-current="page"':''}>${label}</a>`;
  return `<!doctype html>
<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#164b2b">
<title>${e(titleText)}</title><meta name="description" content="${e(desc)}"><meta name="robots" content="${indexable?'index,follow':'noindex,nofollow'}"><link rel="canonical" href="${e(canonical)}">
<meta property="og:locale" content="tr_TR"><meta property="og:type" content="website"><meta property="og:site_name" content="Hotel2Go"><meta property="og:title" content="${e(titleText)}"><meta property="og:description" content="${e(desc)}"><meta property="og:url" content="${e(canonical)}"><meta property="og:image" content="${e(new URL(image(heroImage||site.heroImage),site.url).href)}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${href('/assets/favicon.svg')}" type="image/svg+xml"><link rel="preload" href="${href('/assets/fonts/manrope-latin-ext.woff2')}" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${href('/assets/fonts.css')}"><link rel="stylesheet" href="${href('/assets/styles.css')}">
${heroImage?`<link rel="preload" as="image" href="${image(heroImage)}">`:''}
${indexable && schema?`<script type="application/ld+json">${JSON.stringify(schema).replace(/</g,'\\u003c')}</script>`:''}
<script src="${href('/assets/app.js')}" defer></script></head><body data-email="${e(site.email)}" data-whatsapp="${e(site.whatsapp)}">
<a class="skip-link" href="#main">İçeriğe geç</a>
<div class="topbar"><div class="container topbar-inner"><span>Oteller. Deneyimler. Yeni hikâyeler.</span><a href="${e(instagram)}" aria-label="Hotel2Go Instagram hesabı" ${external}>${icon('instagram')}<span>${e(site.instagramHandle)}</span></a></div></div>
<header class="site-header"><div class="container header-inner"><a class="brand" href="${href('/')}" aria-label="Hotel2Go ana sayfa"><img src="${href('/assets/images/logo.webp')}" alt="Hotel2Go" width="184" height="92"></a>
<button class="menu-toggle" aria-expanded="false" aria-controls="main-nav" aria-label="Menüyü aç">${icon('menu')}<span>Menü</span></button>
<nav class="main-nav" id="main-nav" aria-label="Ana menü">
${navLink('/','Ana Sayfa','home')}
<details class="nav-group" ${active==='hotels'?'data-active':''}><summary>Otel İncelemeleri ${icon('chevron')}</summary><div class="nav-dropdown">${navLink('/otel-incelemeleri/','Tüm Otel İncelemeleri','hotels')}${navLink('/otel-incelemeleri/?bolge=Antalya','Antalya Otelleri')}${navLink('/otel-incelemeleri/?bolge=Bodrum%20%26%20Ege','Bodrum & Ege Otelleri')}${navLink('/otel-incelemeleri/?bolge=M%C4%B1s%C4%B1r','Mısır Otelleri')}</div></details>
<details class="nav-group" ${active==='events'?'data-active':''}><summary>Etkinlikler & Deneyimler ${icon('chevron')}</summary><div class="nav-dropdown">${navLink('/etkinlikler/','Tüm Etkinlikler','events')}${navLink('/etkinlikler/?durum=upcoming','Yaklaşan Etkinlikler')}${navLink('/etkinlikler/?durum=past','Geçmiş Etkinlikler')}</div></details>
${site.guidesEnabled?navLink('/dijital-rehberler/','Dijital Rehberler','guides'):''}
<details class="nav-group" ${active==='business'?'data-active':''}><summary>Kurumsal İş Birlikleri ${icon('chevron')}</summary><div class="nav-dropdown">${navLink('/kurumsal-is-birlikleri/','Otel & Marka İş Birlikleri','business')}${navLink('/kurumsal-is-birlikleri/inspection-days/','Hotel2Go Inspection Days')}</div></details>
${navLink('/hakkimizda/','Hakkımızda','about')}${navLink('/iletisim/','İletişim','contact')}
</nav></div></header>
${site.previewMode?'<div class="preview-banner"><div class="container">Tasarım önizlemesi <span>·</span> İncelemeler, etkinlikler ve kullanılan seyahat fotoğrafları örnektir.</div></div>':''}
<main id="main">${body}</main>
<footer class="site-footer"><div class="container"><div class="footer-grid"><div class="footer-brand"><a href="${href('/')}" aria-label="Hotel2Go ana sayfa"><img src="${href('/assets/images/logo.webp')}" alt="Hotel2Go" width="168" height="84" loading="lazy"></a><p>Keşfetmenin Doğru Adresi.</p><span>Otel incelemeleri, özel etkinlikler,<br>seyahat rehberleri ve daha fazlası.</span></div><div><h2>Biraz keşif</h2><a href="${href('/otel-incelemeleri/')}">Otel İncelemeleri</a><a href="${href('/etkinlikler/')}">Etkinlikler & Deneyimler</a>${site.guidesEnabled?`<a href="${href('/dijital-rehberler/')}">Dijital Rehberler</a>`:''}<a href="${href('/hakkimizda/')}">Hakkımızda</a></div><div><h2>Birlikte üretelim</h2><a href="${href('/kurumsal-is-birlikleri/')}">Otel & Marka İş Birlikleri</a><a href="${href('/kurumsal-is-birlikleri/inspection-days/')}">Inspection Days</a><a href="${href('/iletisim/')}">İletişim</a></div><div><h2>Bağlantıda kalalım</h2><a class="footer-social" href="${e(instagram)}" ${external}>${icon('instagram')}${e(site.instagramHandle)}</a><a class="footer-social" href="${whatsapp(site)}" ${external}>${icon('whatsapp')}${e(site.phone)}</a>${site.email?`<a class="footer-social" href="mailto:${e(site.email)}">${icon('mail')}${e(site.email)}</a>`:''}</div></div><div class="footer-note">Hotel2Go bir seyahat acentası değildir. Site üzerinden otel rezervasyonu ve ödeme alınmaz.</div><div class="footer-bottom"><span>© ${new Date().getUTCFullYear()} ${e(site.copyright)}. Tüm hakları saklıdır.</span><div><a href="${href('/gizlilik/')}">Gizlilik & İletişim Bilgilendirmesi</a><a href="${href('/gorsel-kaynaklari/')}">Görsel kaynakları</a></div><span>Biraz ilham, bolca keşif.</span></div></div></footer>
<a class="floating-whatsapp" href="${whatsapp(site)}" ${external} aria-label="Hotel2Go ile WhatsApp üzerinden iletişim kur">${icon('whatsapp')}</a>
<div class="toast" role="status" aria-live="polite" hidden></div>
</body></html>`;
}

export function pageIntro({eyebrow,title,accent='',description='',crumb='Ana Sayfa'}) {
  return `<section class="page-intro container"><div class="breadcrumbs"><a href="${href('/')}">${e(crumb)}</a><span>/</span><span>${e(eyebrow)}</span></div><div class="eyebrow">${e(eyebrow)}</div><h1>${e(title)}${accent?` <em>${e(accent)}</em>`:''}</h1>${description?`<p>${e(description)}</p>`:''}</section>`;
}
export function emptyState(title,text) { return `<div class="empty-state">${icon('compass')}<h3>${e(title)}</h3><p>${e(text)}</p></div>`; }
