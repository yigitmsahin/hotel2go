import fs from 'node:fs/promises';
import path from 'node:path';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const out=path.join(root,'dist');
const info=JSON.parse(await fs.readFile(path.join(out,'build-info.json'),'utf8'));
const site=JSON.parse(await fs.readFile(path.join(root,'content/site.json'),'utf8'));
const config=parse(await fs.readFile(path.join(root,'.pages.yml'),'utf8'));
const errors=[];
const base=(process.env.BASE_PATH||'').replace(/\/$/,'');
let links=0;
for (const route of info.pages) {
  const file=route==='/404.html'?'404.html':`${route.slice(1)}index.html`;
  const html=await fs.readFile(path.join(out,file),'utf8');
  if((html.match(/<h1[ >]/g)||[]).length!==1) errors.push(`${route}: exactly one h1 required`);
  if(!html.includes('<html lang="tr">')) errors.push(`${route}: Turkish language declaration missing`);
  if(site.previewMode&&!html.includes('noindex,nofollow')) errors.push(`${route}: preview must not be indexed`);
  if(!info.guides&&html.includes('href="'+base+'/dijital-rehberler/')) errors.push(`${route}: hidden guide linked`);
  const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
  if(new Set(ids).size!==ids.length) errors.push(`${route}: duplicate element ID`);
  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const raw=match[1].replace(/&amp;/g,'&');
    if(!raw.startsWith('/')||raw.startsWith('//'))continue;
    const url=new URL(raw,'https://local.test');
    if(base&&!url.pathname.startsWith(base+'/')) {errors.push(`${route}: URL missing base path: ${raw}`);continue;}
    let local=decodeURIComponent(url.pathname.slice(base.length));
    if(local.endsWith('/'))local+='index.html';
    const target=path.join(out,local);
    try {await fs.access(target);links++;}catch{errors.push(`${route}: broken link ${raw}`);}
    if(url.hash&&local.endsWith('.html')) {
      const targetHtml=await fs.readFile(target,'utf8').catch(()=>'');
      if(!targetHtml.includes(`id="${url.hash.slice(1)}"`)) errors.push(`${route}: missing fragment ${raw}`);
    }
  }
}
assert.equal(config.media.input,'assets/images');
for (const entry of config.content) {
  const target=path.join(root,entry.path);
  try {await fs.access(target);}catch{errors.push(`CMS entry missing: ${entry.path}`);}
  if(entry.type==='collection'&&!entry.fields.some(field=>field.name==='published')) errors.push(`CMS publication control missing: ${entry.name}`);
}
for(const name of ['manrope-latin-ext.woff2','inter-latin-ext.woff2','manrope-OFL.txt','inter-OFL.txt']) {
  try{assert.ok((await fs.stat(path.join(out,'assets/fonts',name))).size>100);}catch{errors.push(`Font or license missing: ${name}`);}
}
const sitemap=await fs.readFile(path.join(out,'sitemap.xml'),'utf8');
if(site.previewMode&&sitemap.includes('<loc>'))errors.push('Preview URLs must not appear in sitemap');
const draft=JSON.parse(await fs.readFile(path.join(root,'content/guides/misir-tatil-rehberi.json'),'utf8'));
if(!draft.published&&info.pages.includes(`/dijital-rehberler/${draft.slug}/`))errors.push('Unpublished guide leaked into output');
const assetSize=(await Promise.all((await fs.readdir(path.join(out,'assets/images'))).map(async name=>(await fs.stat(path.join(out,'assets/images',name))).size))).reduce((sum,size)=>sum+size,0);
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log(`Passed: ${info.pages.length} pages, ${links} local links/assets, CMS configuration, draft exclusion, preview indexing. Images: ${(assetSize/1024/1024).toFixed(2)} MB total.`);
