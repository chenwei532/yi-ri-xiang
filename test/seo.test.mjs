import { test } from "node:test";
import assert from "node:assert/strict";
import { access, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
const origin = "https://www.tantatemps.com";
async function walk(dir) {
  const entries=await readdir(dir,{withFileTypes:true});
  return (await Promise.all(entries.map(e=>e.isDirectory()?walk(join(dir,e.name)):join(dir,e.name)))).flat();
}
const files=(await walk("dist")).filter(f=>f.endsWith("/index.html") && !f.includes("/admin/"));
const sitemap=await readFile("dist/sitemap.xml","utf8");
const urls=[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);
test("all bilingual pages contain static content, unique canonical and reciprocal alternate",async()=>{
  const seen=new Set();
  for(const file of files){
    const html=await readFile(file,"utf8");
    const path="/"+file.slice("dist/".length,-"index.html".length);
    const canonical=html.match(/<link rel="canonical" href="([^"]+)">/)?.[1];
    assert.equal(canonical,origin+path,file);
    assert.ok(!seen.has(canonical));seen.add(canonical);
    assert.ok(html.match(/<h1(?:\s[^>]*)?>[\s\S]+?<\/h1>/),file);
    assert.ok(html.includes('name="description"'),file);
    assert.ok(!html.includes('src="undefined"'),file);
    const en=path.startsWith("/en/");
    const other=en?path.slice(3):"/en"+path;
    const alt=origin+other;
    assert.ok(html.includes('hreflang="'+(en?"zh-CN":"en")+'" href="'+alt+'"'),file);
    assert.ok(html.includes('id="lang" href="'+other+'"'),file);
    const altHtml=await readFile("dist"+other+"index.html","utf8");
    assert.ok(altHtml.includes('href="'+canonical+'"'));
    const json=html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    assert.ok(JSON.parse(json)["@graph"].length>=3,file);
    for(const link of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]+)"/g)){
      const target=link[1].split("#")[0];
      if(target.endsWith("/")) await access("dist"+target+"index.html");
    }
    if(!html.includes('content="noindex, follow"')) assert.ok(urls.includes(canonical),file);
    else assert.ok(!urls.includes(canonical),file);
  }
  assert.equal(urls.length,new Set(urls).size);
  assert.ok(files.length>=70);
});
test("project HTML is directly crawlable in both languages and links to related press",async()=>{
  const zh=await readFile("dist/projects/laibei-1087/index.html","utf8");
  const en=await readFile("dist/en/projects/laibei-1087/index.html","utf8");
  assert.match(zh,/<main id="projectRoute">/);
  assert.ok(zh.includes("西安碑林博物馆"));
  assert.ok(en.includes("minimum-intervention"));
  assert.ok(zh.includes('href="/press/press-08/"'));
  assert.ok(en.includes('href="/en/press/press-08/"'));
  const red=await readFile("dist/projects/la-maison-rouge/index.html","utf8");
  assert.ok(red.includes("歌剧院"));
  assert.ok(red.includes('href="/press/press-04/"'));
  assert.ok((await readFile("dist/press/press-04/index.html","utf8")).includes('adstyle.com.cn/home/home-tour'));
  const yithe=await readFile("dist/projects/yithe-tea/index.html","utf8");
  assert.ok(yithe.includes("project-image-placeholder"));
  assert.ok(!yithe.includes('src="undefined"'));
});
test("robots declares sitemap and leaves public pages crawlable",async()=>{
  const robots=await readFile("dist/robots.txt","utf8");
  assert.ok(robots.includes("Sitemap: "+origin+"/sitemap.xml"));
  assert.ok(!robots.includes("Disallow: /\n"));
  for(const url of urls) await access("dist"+new URL(url).pathname+"index.html");
});
test("previously shared hash routes go to new canonical paths in either language",async()=>{
  const vm=await import("node:vm");
  const script=await readFile("site.js","utf8");
  for(const [path,hash,expected] of [
    ["/","#projects/residential/la-maison-rouge","/projects/la-maison-rouge/"],
    ["/en/","#projects/commercial/laibei-1087","/en/projects/laibei-1087/"],
    ["/","#products/furniture","/products/furniture/"],
    ["/","#press/press-04","/press/press-04/"],
    ["/","#contact",null]
  ]){
    let result=null;
    vm.runInNewContext(script,{document:{querySelector:()=>null},window:{addEventListener:()=>{}},location:{pathname:path,hash,replace:value=>{result=value;}}});
    assert.equal(result,expected);
  }
});
