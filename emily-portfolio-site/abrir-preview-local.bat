@echo off
title Preview Local - Portfolio Emily Silva
cd /d "%~dp0"
start "" "http://127.0.0.1:4173/"
node -e "const h=require('http'),f=require('fs'),p=require('path'),m={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};h.createServer((q,s)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]);const fp=p.join(process.cwd(),u==='/'?'index.html':u);if(!f.existsSync(fp)||f.statSync(fp).isDirectory()){s.writeHead(404);return s.end('Not found');}s.writeHead(200,{'Content-Type':m[p.extname(fp).toLowerCase()]||'application/octet-stream'});f.createReadStream(fp).pipe(s);}).listen(4173,'127.0.0.1',()=>console.log('Site aberto em http://127.0.0.1:4173 (feche esta janela para encerrar)'));"
