// Preview the compiled site without installing dependencies. Only serves build/ on this computer.
import {createServer} from 'node:http';
import {readFile, realpath, stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {sep,join,extname} from 'node:path';

const root=await realpath(fileURLToPath(new URL('./build/',import.meta.url)));
const types={'.xml':'application/xml','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.png':'image/png','.svg':'image/svg+xml','.webp':'image/webp','.json':'application/json','.pdf':'application/pdf','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf'};
const port=Number(process.env.PORT||3000);
const prefix=(process.env.BASE_URL||'/gamedocs/').replace(/^\/+|\/+$/g,'');
const base=prefix?'/'+prefix:'';
const server=createServer(async (req,res)=>{
 try{
   const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(base && (path==='/'||path===base)) {
     res.writeHead(302,{Location:base+'/'}); res.end(); return;
   }
   if(!['GET','HEAD'].includes(req.method)||!path.startsWith(base+'/'))throw Error();
   let target=join(root,path.slice(base.length));
   if((await stat(target)).isDirectory())target=join(target,'index.html');
   target=await realpath(target);
   if(!target.startsWith(root+sep))throw Error();
   const data=await readFile(target);
   res.writeHead(200,{'Content-Type':types[extname(target)]||'application/octet-stream','X-Content-Type-Options':'nosniff'});
   res.end(req.method==='HEAD'?undefined:data);
 }catch{
   res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'});
   res.end('Page not found.');
 }
});
server.listen(port,'127.0.0.1',()=>console.log('Rimebridge is ready at http://127.0.0.1:'+port+base+'/  (Ctrl+C to stop)'));
