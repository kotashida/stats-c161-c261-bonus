'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=__dirname,port=Number(process.env.PORT||8081);
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.ico':'image/x-icon','.woff2':'font/woff2','.woff':'font/woff','.mp3':'audio/mpeg','.txt':'text/plain; charset=utf-8','.csv':'text/csv; charset=utf-8','.sok':'text/plain; charset=utf-8','.xsb':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
  let file;
  try{const url=new URL(req.url,'http://localhost');const decoded=decodeURIComponent(url.pathname);if(decoded.includes('\0')||decoded.includes('\\')||decoded.split('/').some(p=>p.startsWith('.'))){res.writeHead(403);return res.end('Forbidden');}file=path.resolve(root,'.'+decoded);if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);return res.end('Forbidden');}}
  catch{res.writeHead(400);return res.end('Bad request');}
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405);return res.end();}
  fs.stat(file,(err,stat)=>{if(err){res.writeHead(404);return res.end('Not found');}if(stat.isDirectory())file=path.join(file,'index.html');fs.readFile(file,(err,data)=>{if(err){res.writeHead(404);return res.end('Not found');}res.writeHead(200,{'Content-Type':types[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(req.method==='HEAD'?undefined:data);});});
}).listen(port,'127.0.0.1',()=>console.log(`Games: http://127.0.0.1:${port}/`)).on('error',err=>{console.error(err.message);process.exitCode=1;});
