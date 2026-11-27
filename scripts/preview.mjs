// Local development helper only. GitHub Pages serves dist/ without Node.js.
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../dist');
const port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.xml':'application/xml; charset=utf-8'};
http.createServer(async(req,res)=>{
  try {
    let urlPath=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    let target=path.resolve(root,`.${urlPath}`);
    if(target!==root&&!target.startsWith(`${root}${path.sep}`)){res.writeHead(403);res.end();return;}
    let info=await fs.stat(target).catch(()=>null);
    if(info?.isDirectory()) {
      if(!urlPath.endsWith('/')) {res.writeHead(308,{Location:`${urlPath}/${new URL(req.url,'http://localhost').search}`});res.end();return;}
      target=path.join(target,'index.html');
    }
    let data=await fs.readFile(target).catch(()=>null);
    const found=!!data;
    if(!found){target=path.join(root,'404.html');data=await fs.readFile(target);}
    res.writeHead(found?200:404,{'Content-Type':mime[path.extname(target)]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(data);
  } catch {res.writeHead(400);res.end('Bad request');}
}).listen(port,'127.0.0.1',()=>console.log(`Hotel2Go local preview: http://127.0.0.1:${port}`));
