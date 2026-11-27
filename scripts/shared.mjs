import { marked } from 'marked';
import sanitizeHtml from 'sanitize-html';

export const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const e = escape;
export const base = (process.env.BASE_PATH || '').replace(/\/$/, '');
if (base && !/^\/[a-zA-Z0-9_/-]+$/.test(base)) throw new Error('BASE_PATH must be an absolute URL path.');
export const href = path => `${base}${path.startsWith('/') ? path : `/${path}`}`;
export const safeUrl = value => {
  const str = String(value || '');
  if (str.startsWith('/') && !str.startsWith('//') && !str.includes('\\')) return href(str);
  try { const url = new URL(str); return ['https:', 'http:'].includes(url.protocol) ? url.href : ''; } catch { return ''; }
};
export const image = path => safeUrl(path) || href('/assets/images/pool-retreat.webp');
export const date = value => value ? new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' }).format(new Date(`${value.slice(0,10)}T12:00:00+03:00`)) : 'Tarih duyurulacak';
export const whatsapp = (site, message = 'Merhaba Hotel2Go, bilgi almak istiyorum.') => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(message)}`;
export const external = 'target="_blank" rel="noopener noreferrer"';
export const icons = {
  pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  leaf: '<path d="M20 4C8 2 2 8 5 15s17 7 15-11Z"/><path d="M4 21 15 10M8 17v-5m0 5h5"/>',
  compass: '<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  whatsapp: '<path d="M21 11.5a9 9 0 0 1-13.3 8L3 21l1.5-4.7A9 9 0 1 1 21 11.5Z"/><path d="M8 7.5c.5 4.5 3 7 7.5 8l1-2.5-2.5-1-1 1c-1.5-.5-2.5-1.5-3-3l1-1L10 6.5l-2 1Z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  spark: '<path d="m12 2 2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2Z"/>',
  camera: '<rect x="3" y="6" width="18" height="15" rx="2"/><path d="m8 6 1-3h6l1 3"/><circle cx="12" cy="13" r="4"/>',
  people: '<circle cx="9" cy="8" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 3 4v3"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  book: '<path d="M12 5v16M3 3c4-1 6 0 9 2 3-2 5-3 9-2v16c-4-1-6 0-9 2-3-2-5-3-9-2V3Z"/>'
};
export const icon = name => `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.spark}</svg>`;
export function markdown(body) {
  const clean = sanitizeHtml(marked.parse(String(body || '')), {
    allowedTags: ['p','br','h2','h3','h4','ul','ol','li','strong','em','blockquote','a','img','hr','table','thead','tbody','tr','th','td'],
    allowedAttributes: { a: ['href','title','rel'], img: ['src','alt','title','loading','decoding'] },
    allowedSchemes: ['https','http','mailto'], allowProtocolRelative: false,
    transformTags: {
      a: (tagName, attrs) => ({ tagName, attribs: { href: /^mailto:[^\s<>]+$/i.test(attrs.href||'') ? attrs.href : safeUrl(attrs.href) || '#', rel: 'noopener noreferrer' } }),
      img: (tagName, attrs) => ({ tagName, attribs: { src: image(attrs.src), alt: attrs.alt || '', loading: 'lazy', decoding: 'async' } })
    }
  });
  return clean;
}
export const hotelPath = h => `/otel-incelemeleri/${h.slug}/`;
export const eventPath = v => `/etkinlikler/${v.slug}/`;
export function hotelCard(h) {
  return `<article class="hotel-card" data-hotel data-region="${e(h.region)}" data-type="${e(h.holidayType)}" data-search="${e([h.title,h.summary,h.location,h.holidayType].join(' '))}">
    <a class="card-image" href="${href(hotelPath(h))}" tabindex="-1" aria-hidden="true"><img src="${image(h.image)}" alt="${e(h.imageAlt)}" width="720" height="540" loading="lazy" decoding="async"><span class="image-label">${e(h.holidayType)}</span>${h.sample ? '<span class="sample-label">Örnek içerik</span>' : ''}</a>
    <div class="card-location">${icon('pin')}${e(h.location)}</div>
    <h3><a href="${href(hotelPath(h))}">${e(h.title)}</a></h3>
    <p>${e(h.summary)}</p><div class="card-meta"><span>${e(h.experience)}</span><span>${e(h.readingMinutes || 4)} dk okuma</span></div>
  </article>`;
}
export function eventState(event, today) {
  if (event.status === 'cancelled') return 'cancelled';
  if (event.status === 'past' || ((event.endDate || event.date) && (event.endDate || event.date).slice(0,10) < today)) return 'past';
  return event.status || 'planning';
}
export const stateNames = { planning:'Duyuru bekleniyor', open:'Başvuruya açık', full:'Kontenjan doldu', past:'Geçmiş etkinlik', cancelled:'İptal edildi' };
export function eventCard(v, today) {
  const state = eventState(v,today);
  return `<article class="event-card" data-event data-event-end="${e(v.endDate||v.date)}" data-state="${state}" data-category="${e(v.category)}"><a class="event-image" href="${href(eventPath(v))}" tabindex="-1" aria-hidden="true"><img src="${image(v.image)}" alt="${e(v.imageAlt)}" width="800" height="560" loading="lazy" decoding="async">${v.sample?'<span class="sample-label">Örnek etkinlik</span>':''}</a><div class="event-content"><div class="eyebrow">${e(v.category)}</div><h3><a href="${href(eventPath(v))}">${e(v.title)}</a></h3><p>${e(v.summary)}</p><div class="event-info"><span>${icon('calendar')}${e(v.date ? date(v.date) : 'Tarih duyurulacak')}</span><span>${icon('pin')}${e(v.location)}</span></div><div class="event-bottom"><span class="tag">${stateNames[state]}</span><a class="text-link" href="${href(eventPath(v))}" aria-label="${e(v.title)} detayları">Detayları incele</a></div></div></article>`;
}
