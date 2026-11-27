import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { layout } from './layout.mjs';
import * as pages from './pages.mjs';
import { href, hotelPath, eventPath, e } from './shared.mjs';

export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root,'dist');
const site = JSON.parse(await fs.readFile(path.join(root,'content/site.json'),'utf8'));
// GitHub Pages provides its actual origin at build time, including during review.
// Keep the final custom domain in CMS settings until DNS is connected.
if (process.env.SITE_URL) site.url = process.env.SITE_URL;
const today = new Intl.DateTimeFormat('en-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Istanbul'}).format(new Date());
if (!/^\d{10,15}$/.test(site.whatsapp)) throw new Error('WhatsApp numarası ülke koduyla, yalnızca rakamlardan oluşmalı.');
if (site.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(site.email)) throw new Error('Geçersiz iletişim e-posta adresi.');
if (!/^https:\/\//.test(site.url)) throw new Error('Site adresi HTTPS olmalı.');
const sections = site.sections || [];
if (new Set(sections).size !== sections.length) throw new Error('Ana sayfa bölümleri tekrar edemez.');
async function collection(dir) {
  const files = (await fs.readdir(path.join(root,'content',dir))).filter(f=>f.endsWith('.json'));
  const all = await Promise.all(files.map(async file => {
    const item=JSON.parse(await fs.readFile(path.join(root,'content',dir,file),'utf8'));
    if (!item.title || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)) throw new Error(`Başlık veya adres geçersiz: ${dir}/${file}`);
    for (const key of ['date','endDate']) if(item[key] && (!/^\d{4}-\d{2}-\d{2}$/.test(item[key]) || Number.isNaN(Date.parse(item[key])))) throw new Error(`Tarih geçersiz: ${dir}/${file}/${key}`);
    if (dir==='events' && !['planning','open','full','past','cancelled'].includes(item.status)) throw new Error(`Etkinlik durumu geçersiz: ${file}`);
    if (dir==='events' && item.status==='open' && !item.date) throw new Error(`Başvuruya açık etkinlik için tarih gerekli: ${file}`);
    return item;
  }));
  if(new Set(all.map(x=>x.slug)).size!==all.length) throw new Error(`${dir}: Aynı sayfa adresi birden fazla kullanılmış.`);
  return all.filter(x=>x.published && (site.previewMode || !x.sample)).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
}
const hotels = await collection('hotels');
const events = await collection('events');
const guides = await collection('guides');
const showGuides = site.guidesEnabled && guides.length>0;
const ctx={site:{...site,guidesEnabled:showGuides},hotels,events,guides,today};

// Only the generated directory is cleared. Source files and original assets are preserved.
if (path.dirname(out)!==root || path.basename(out)!=='dist') throw new Error('Unsafe output path.');
await fs.rm(out,{recursive:true,force:true});
await fs.mkdir(out,{recursive:true});
await fs.cp(path.join(root,'assets'),path.join(out,'assets'),{recursive:true,filter:source=>!source.endsWith('.jpg')});
await fs.writeFile(path.join(out,'.nojekyll'),'');
if (!new URL(site.url).hostname.endsWith('.github.io')) {
  await fs.writeFile(path.join(out,'CNAME'),`${new URL(site.url).hostname}\n`);
}
const generated=[];
async function write(urlPath, options) {
  const file=urlPath==='/404.html'?'404.html':path.join(urlPath.replace(/^\//,''),'index.html');
  const target=path.join(out,file);
  await fs.mkdir(path.dirname(target),{recursive:true});
  await fs.writeFile(target,layout({site:ctx.site,path:urlPath,...options}),'utf8');
  generated.push({urlPath,file,noindex:!!options.noindex});
}
await write('/',{body:pages.homePage(ctx),active:'home',heroImage:site.heroImage,schema:{'@context':'https://schema.org','@type':'WebSite',name:site.name,url:site.url,description:site.description,inLanguage:'tr-TR'}});
await write('/otel-incelemeleri/',{title:'Otel İncelemeleri',description:'Antalya, Bodrum, Ege ve Mısır otelleri için deneyim ve araştırma notları. Bölge ve tatil tipine göre yeni rotalar keşfet.',body:pages.hotelsPage(ctx),active:'hotels'});
for (const hotel of hotels) await write(hotelPath(hotel),{title:hotel.seoTitle||hotel.title,description:hotel.seoDescription||hotel.summary,body:pages.hotelDetail({...ctx,hotel}),active:'hotels',heroImage:hotel.image,noindex:hotel.sample,schema:hotel.sample?null:{'@context':'https://schema.org','@type':'Article',headline:hotel.title,description:hotel.summary,datePublished:hotel.date,dateModified:hotel.date,author:{'@type':'Person',name:site.founderName},publisher:{'@type':'Organization',name:'Hotel2Go'},inLanguage:'tr-TR'}});
await write('/etkinlikler/',{title:'Etkinlikler & Deneyimler',description:'Hotel2Go Experiences: wellness, gastronomi, yaratıcı atölyeler ve sosyal buluşmalar.',body:pages.eventsPage(ctx),active:'events'});
for (const event of events) await write(eventPath(event),{title:event.title,description:event.summary,body:pages.eventDetail({...ctx,event}),active:'events',heroImage:event.image,noindex:event.sample});
await write('/hakkimizda/',{title:'Hakkımızda',description:site.aboutIntro,body:pages.aboutPage(ctx),active:'about'});
await write('/kurumsal-is-birlikleri/',{title:'Kurumsal İş Birlikleri',description:site.businessIntro,body:pages.businessPage(ctx),active:'business'});
await write('/kurumsal-is-birlikleri/inspection-days/',{title:'Hotel2Go Inspection Days',body:pages.businessPage({...ctx,inspection:true}),active:'business'});
await write('/iletisim/',{title:'İletişim',description:'Hotel2Go ile otel içerikleri, etkinlikler ve kurumsal iş birlikleri hakkında iletişime geç.',body:pages.contactPage(ctx),active:'contact'});
await write('/gizlilik/',{title:'Gizlilik & İletişim Bilgilendirmesi',body:pages.privacyPage(ctx)});
await write('/gorsel-kaynaklari/',{title:'Görsel Kaynakları',body:pages.creditsPage(),noindex:true});
if (showGuides) {
  await write('/dijital-rehberler/',{title:'Dijital Rehberler',body:pages.guidesPage(ctx),active:'guides'});
  for(const guide of guides) await write(`/dijital-rehberler/${guide.slug}/`,{title:guide.title,description:guide.summary,body:pages.guideDetail({...ctx,guide}),active:'guides',noindex:guide.sample});
}
await write('/404.html',{title:'Sayfa bulunamadı',body:pages.notFoundPage(),noindex:true});
const urls=site.previewMode?[]:generated.filter(x=>!x.noindex).map(x=>new URL(href(x.urlPath),site.url).href);
await fs.writeFile(path.join(out,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(url=>`\n<url><loc>${e(url)}</loc></url>`).join('')}\n</urlset>\n`);
await fs.writeFile(path.join(out,'robots.txt'),`User-agent: *\n${site.previewMode?'Disallow: /':'Allow: /'}\nSitemap: ${new URL(href('/sitemap.xml'),site.url).href}\n`);
await fs.writeFile(path.join(out,'build-info.json'),JSON.stringify({pages:generated.map(x=>x.urlPath),preview:site.previewMode,guides:showGuides},null,2));
console.log(`Built ${generated.length} static pages → dist/ (${site.previewMode?'design preview; search indexing disabled':'production'})`);
