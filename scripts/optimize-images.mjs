import sharp from "sharp";
import { readdir, readFile, writeFile, mkdir } from "node:fs/promises";
import { join, extname } from "node:path";
import { createHash } from "node:crypto";

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  return (await Promise.all(entries.map(e => e.isDirectory() ? walk(join(dir, e.name)) : join(dir, e.name)))).flat();
}
const files = await walk("dist");
const texts = files.filter(f => /\.(html|js|css|json)$/.test(f));
const contents = await Promise.all(texts.map(async f => [f, await readFile(f, "utf8")]));
const replacements = new Map();
const responsive = {};
await mkdir("dist/assets/optimized", { recursive: true });

async function optimize(input, key, stem) {
  const base = "/assets/optimized/" + stem;
  const full = await sharp(input).rotate().resize({width:1920,height:1920,fit:"inside",withoutEnlargement:true}).webp({quality:78}).toBuffer({resolveWithObject:true});
  const small = await sharp(input).rotate().resize({width:800,height:800,fit:"inside",withoutEnlargement:true}).webp({quality:74}).toBuffer({resolveWithObject:true});
  await Promise.all([writeFile("dist"+base+".webp",full.data),writeFile("dist"+base+"-800.webp",small.data)]);
  replacements.set(key,base+".webp");
  responsive[base+".webp"]={small:base+"-800.webp",smallWidth:small.info.width,fullWidth:full.info.width};
}
for (const f of files.filter(f => /^dist\/assets\/.*\.(jpe?g|png|webp)$/i.test(f))) {
  if (f.includes("/recognition/") || f.includes("logo")) continue;
  const key="/"+f.slice(5);
  try { await optimize(await readFile(f),key,createHash("sha256").update(key).digest("hex").slice(0,20)); }
  catch (error) { console.warn("Image skipped:", key, error.message); }
}
const urls=[...new Set(contents.flatMap(([,s]) => [...s.matchAll(/https:\/\/(?:[^\s"'<>]+?\.(?:jpe?g|png|webp|avif))(?=[\s"'<>])/gi)].map(m=>m[0])))];
for(let i=0;i<urls.length;i+=8) {
  await Promise.all(urls.slice(i,i+8).map(async url=>{
    try {
      const response=await fetch(url,{signal:AbortSignal.timeout(12000)});
      if(!response.ok) throw Error(String(response.status));
      const input=Buffer.from(await response.arrayBuffer());
      await optimize(input,url,createHash("sha256").update(url).digest("hex").slice(0,20));
    } catch(error) { console.warn("Remote image retained:",url,error.message); }
  }));
}
const ordered=[...replacements].sort((a,b)=>b[0].length-a[0].length);
for (const [f,original] of contents) {
  let s=original;
  for(const [from,to] of ordered) s=s.split(from).join(to);
  if(f.endsWith(".html")) {
    // Optimized gallery and content images remain crawlable even without JS.
    s=s.replace(/(<meta[^>]+(?:og:image|twitter:image)" content=")(\/assets\/[^"]+)/g,"$1https://www.tantatemps.com$2");
    s=s.replace(/(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g, (_,open,json,close) =>
      open+json.replace(/"\/assets\/optimized\//g,'"https://www.tantatemps.com/assets/optimized/')+close);
    s=s.replace(/<img\b[^>]*>/gi, (tag) => {
      const src=tag.match(/\bsrc="([^"]+)"/)?.[1];
      if(!src || !responsive[src] || /\bsrcset=/.test(tag)) return tag;
      const sizes=src===replacements.get("/assets/home/nongfengzhai-hero.jpg") ? "100vw" : "(max-width:750px) 100vw, 65vw";
      const {small,smallWidth,fullWidth}=responsive[src];
      if(smallWidth>=fullWidth) return tag;
      const attributes=' srcset="'+small+' '+smallWidth+'w, '+src+' '+fullWidth+'w" sizes="'+sizes+'"';
      return tag.replace(/>$/,attributes+">");
    });
  }
  await writeFile(f,s);
}
console.log("Optimized images:",replacements.size);
