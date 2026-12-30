import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
const types={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".svg":"image/svg+xml",".json":"application/json; charset=utf-8",".xml":"application/xml; charset=utf-8",".txt":"text/plain; charset=utf-8",".webp":"image/webp",".jpg":"image/jpeg",".png":"image/png"};
createServer(async(q,s)=>{
  try{
    let u=decodeURIComponent(new URL(q.url,"http://localhost").pathname);
    if(u.endsWith("/"))u+="index.html";
    const f=join(process.cwd(),"dist",normalize(u).replace(/^([.][.][/\\])+/,""));
    const body=await readFile(f);
    s.writeHead(200,{"content-type":types[extname(f)]||"application/octet-stream"});s.end(body);
  }catch{s.writeHead(404);s.end("Not found");}
}).listen(4173,()=>console.log("Preview at http://localhost:4173"));
