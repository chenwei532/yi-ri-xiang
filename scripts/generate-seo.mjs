import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { copy, escapeHTML as esc, staticRoute, staticTitle } from "../script.js";

const origin = "https://www.tantatemps.com";
const languages = ["zh", "en"];
const parse = async path => JSON.parse(await readFile(path, "utf8"));
const data = {
  projects: (await parse("content/projects.json")).projects,
  products: (await parse("content/products.json")).products,
  about: await parse("content/about.json"),
  recognition: await parse("content/recognition.json"),
  press: (await parse("content/press.json")).entries,
  home: await parse("content/home.json")
};
const template = await readFile("index.html", "utf8");
const brand = {zh:"一日向空间设计",en:"TANT A TEMPS DESIGN"};
const langCode = lang => lang === "zh" ? "zh-CN" : "en";
const prefix = lang => lang === "en" ? "/en" : "";
const loc = (lang, path) => prefix(lang) + path;
const label = (value, lang) => typeof value === "string" ? value : (value?.[lang] || "");
const trim = (value, lang) => {
  const text = String(value).replace(/\s+/g," ").trim();
  const max = lang === "zh" ? 105 : 160;
  if (text.length <= max) return text;
  const snippet = Array.from(text).slice(0,max).join("");
  const last = lang === "en" ? snippet.lastIndexOf(" ") : Math.max(snippet.lastIndexOf("。"), snippet.lastIndexOf("，"));
  return (last > max * 0.65 ? snippet.slice(0,last) : snippet) + "…";
};
const abs = value => new URL(value, origin).href;
const meta = (name, value, attr = "name") => '<meta '+attr+'="'+esc(name)+'" content="'+esc(value)+'">';
const nav = (href, lang) => {
  if (!href.startsWith("#")) return href;
  const parts = href.slice(1).split("/");
  if (["top","projects","products","contact"].includes(parts[0]) && parts.length === 1) {
    return loc(lang, "/") + (parts[0] === "top" ? "" : "#" + parts[0]);
  }
  if (parts[0] === "projects" || parts[0] === "products") {
    return loc(lang, "/" + parts[0] + "/" + (parts[2] || parts[1]) + "/");
  }
  if (parts[0] === "about" || parts[0] === "press") return loc(lang, "/" + parts.join("/") + "/");
  return href;
};
const homeSEO = {
  title: {zh:"一日向空间设计｜西安私宅、商业及原创家具设计",en:"TANT A TEMPS DESIGN | Interior & Furniture Design in Xi’an"},
  description: {zh:"一日向空间设计（TANT A TEMPS DESIGN）立足西安，往来于巴黎与西安，专注高端私宅、文化商业空间及原创家具设计。探索来碑1087、红屋、弄枫斋等代表作品。",en:"TANT A TEMPS DESIGN is a Xi’an-based design studio working between China and France, creating private residences, cultural and commercial interiors, and original furniture."}
};
const categories = {
  residential:{zh:"西安私宅与住宅空间设计",en:"Private Residential Interior Design in Xi’an"},
  commercial:{zh:"文化与商业空间设计",en:"Cultural & Commercial Interior Design"},
  furniture:{zh:"原创家具设计",en:"Original Furniture Design"},
  objects:{zh:"原创家居饰品设计",en:"Original Objects & Accessories"}
};
const featuredDesc = {
  "la-maison-rouge": {zh:"红屋（LA MAISON ROUGE）是一日向空间设计于2025年完成的西安347㎡私宅设计项目。浏览项目实景、空间信息及设计团队。",en:"Red House (La Maison Rouge) is a 347 m² private residence in Xi’an, designed by TANT A TEMPS DESIGN and completed in 2025. Explore the interiors and project credits."},
  "laibei-1087": {zh:"来碑1087位于西安碑林博物馆，一日向空间设计以最小干预与可逆式设计保护历史建筑，融合咖啡茶饮、拓印体验和文创展示。",en:"Laibei 1087 at Xi’an Stele Forest Museum by TANT A TEMPS DESIGN combines a cafe, rubbing workshops and cultural displays in a conservation-minded renovation."}
};

const pages = [{path:"/",route:[],kind:"home"}];
for (const category of ["residential", "commercial"]) pages.push({path:"/projects/"+category+"/",route:["projects",category],kind:"category",category});
for (const item of data.projects) pages.push({path:"/projects/"+item.id+"/",route:["projects",item.category,item.id],kind:"project",item});
for (const category of ["furniture","objects"]) pages.push({path:"/products/"+category+"/",route:["products",category],kind:"category",category});
for (const item of data.products) pages.push({path:"/products/"+item.id+"/",route:["products",item.category,item.id],kind:"product",item});
pages.push({path:"/about/",route:["about"],kind:"about"},{path:"/press/",route:["press"],kind:"press"});
for(const item of data.press) pages.push({path:"/press/"+item.id+"/",route:["press",item.id],kind:"pressItem",item});

function metadata(page,lang) {
  const zh=lang==="zh", suffix=zh ? "｜一日向空间设计" : " | TANT A TEMPS DESIGN";
  if(page.kind==="home") return {title:homeSEO.title[lang],description:homeSEO.description[lang],image:"/assets/home/nongfengzhai-hero.jpg"};
  if(page.kind==="project" || page.kind==="product") {
    const item=page.item;
    const title=label(item.title,lang);
    const subtitle=label(item.subtitle,lang);
    const descriptor = subtitle ? (zh?"｜":" | ")+subtitle : "";
    const detail = featuredDesc[item.id]?.[lang] || trim(title+(zh?"：":": ")+label(item.description,lang),lang);
    return {title:title+descriptor+suffix,description:detail,image:item.cover||item.images[0]||"/assets/studio-logo.png"};
  }
  if(page.kind==="category") {
    const list=page.route[0]==="projects"?data.projects:data.products;
    const sample=list.filter(i=>i.category===page.category);
    const names=sample.slice(0,4).map(i=>label(i.title,lang)).join(zh?"、":", ");
    return {title:categories[page.category][lang]+suffix,description:zh? `一日向空间设计的${categories[page.category].zh}作品，包括${names}。探索项目实景、设计理念与团队。` : `Explore ${categories[page.category].en.toLowerCase()} by TANT A TEMPS DESIGN, including ${names}.`,image:sample[0].cover||sample[0].images[0]};
  }
  if(page.kind==="about") return {title:zh?"关于一日向空间设计｜陈伟｜西安": "About TANT A TEMPS DESIGN | Chen Wei | Xi’an", description:trim(label(data.about.bio,lang)+" "+label(data.about.practice,lang),lang),image:data.about.portrait};
  if(page.kind==="press") return {title:(zh?"荣誉与媒体报道":"Awards & Press")+suffix,description:zh?"一日向空间设计的设计奖项、作品发表与国内外设计媒体报道。":"Design awards, published projects and international press coverage of TANT A TEMPS DESIGN.",image:"/assets/studio-logo.png"};
  return {title:label(page.item.title,lang)+suffix, description:zh? `${label(page.item.title,lang)}：一日向空间设计荣誉与媒体报道档案。` : `${label(page.item.title,lang)}: TANT A TEMPS DESIGN awards and press archive.`,image:page.item.images[0]};
}
function schema(page,lang,m,url) {
  const org={"@type":"Organization","@id":origin+"/#studio","name":"TANT A TEMPS DESIGN","alternateName":"一日向空间设计","url":origin+"/","logo":abs("/assets/studio-logo.png"),"email":data.home.email,"sameAs":["https://www.behance.net/chenwei33","https://www.instagram.com/chenweiiiiiiiiiii/"],"description":homeSEO.description[lang]};
  const web={"@type":"WebSite","@id":origin+"/#website","url":origin+"/","name":label(brand,lang),"alternateName":lang==="zh"?brand.en:brand.zh,"publisher":{"@id":org["@id"]},"inLanguage":["zh-CN","en"]};
  const doc={"@type":"WebPage","@id":url+"#webpage","url":url,"name":m.title,"description":m.description,"inLanguage":langCode(lang),"isPartOf":{"@id":web["@id"]},"about":{"@id":org["@id"]}};
  const graph=[org,web,doc];
  if(page.kind==="project" || page.kind==="product") {
    const item=page.item;
    const work={"@type":"CreativeWork","@id":url+"#work","name":label(item.title,lang),"description":label(item.description,lang),"creator":{"@id":org["@id"]},"url":url,"inLanguage":langCode(lang),"image":item.images.map(abs)};
    if(item.location) work.locationCreated={"@type":"Place","name":label(item.location,lang)};
    if(/^\d{4}$/.test(item.year)) work.dateCreated=item.year;
    doc.mainEntity={"@id":work["@id"]}; graph.push(work);
  }
  if(page.kind!=="home") {
    const root=page.route[0];
    const crumbs=[{"@type":"ListItem","position":1,"name":lang==="zh"?"首页":"Home","item":origin+loc(lang,"/")}];
    if(page.kind==="project" || page.kind==="product") crumbs.push({"@type":"ListItem","position":2,"name":copy[lang][page.item.category],"item":origin+loc(lang,"/"+root+"/"+page.item.category+"/")});
    if(page.kind==="pressItem") crumbs.push({"@type":"ListItem","position":2,"name":copy[lang].press,"item":origin+loc(lang,"/press/")});
    crumbs.push({"@type":"ListItem","position":crumbs.length+1,"name":page.item?label(page.item.title,lang):m.title,"item":url});
    graph.push({"@type":"BreadcrumbList","itemListElement":crumbs});
  }
  return JSON.stringify({"@context":"https://schema.org","@graph":graph}).replace(/</g,"\\u003c");
}
function localizeTemplate(lang) {
  let html=template.replace(/<html lang="[^"]+">/,`<html lang="${langCode(lang)}">`);
  // Existing translations are trusted, source-controlled markup; project data is escaped.
  html=html.replace(/(<([a-z0-9]+)\b[^>]*\bdata-t="([^"]+)"[^>]*>)([\s\S]*?)(<\/\2>)/gi,
    (all,start,tag,key,body,end)=>copy[lang][key] ? start+copy[lang][key]+end : all);
  html=html.replace(/<a class="work(?: down)?" id="(home|cafe)"[\s\S]*?<\/a>/g,(all,id)=>{
    const item=data.projects.find(p=>p.id===(id==="home"?"la-maison-rouge":"laibei-1087"));
    return all.replace(/src="[^"]+"/, 'src="'+esc(item.images[0])+'"')
      .replace(/alt="[^"]+"/,'alt="'+esc(label(item.title,lang))+'"')
      .replace(/<h3[^>]*>[\s\S]*?<\/h3>/,`<h3>${staticTitle(lang,item.title)}</h3>`)
      .replace(/<label>[^<]*<\/label>/,`<label>${esc(label(item.location,lang).toUpperCase())} · ${esc(item.year)}</label>`);
  });
  html=html.replace(/href="mailto:[^"]+"/,'href="mailto:'+esc(data.home.email)+'"').replace(/(<a class="email"[^>]*>)[^<]*(<\/a>)/,'$1'+esc(data.home.email)+'　↗$2');
  return html;
}
function makeHTML(page,lang) {
  let html=localizeTemplate(lang);
  const url=origin+loc(lang,page.path), m=metadata(page,lang), alternate=loc(lang==="zh"?"en":"zh",page.path);
  const head=[
    "<title>"+esc(m.title)+"</title>",meta("description",m.description),
    '<link rel="canonical" href="'+url+'">',
    ...languages.map(l=>'<link rel="alternate" hreflang="'+langCode(l)+'" href="'+origin+loc(l,page.path)+'">'),
    '<link rel="alternate" hreflang="x-default" href="'+origin+page.path+'">',
    meta("robots",page.kind==="pressItem"?"noindex, follow":"index, follow, max-image-preview:large"),
    meta("og:type","website","property"),meta("og:site_name","TANT A TEMPS DESIGN","property"),
    meta("og:title",m.title,"property"),meta("og:description",m.description,"property"),meta("og:url",url,"property"),
    meta("og:locale",lang==="zh"?"zh_CN":"en_US","property"),meta("og:image",abs(m.image),"property"),
    meta("twitter:card","summary_large_image"),meta("twitter:title",m.title),meta("twitter:description",m.description),meta("twitter:image",abs(m.image)),
    '<script type="application/ld+json">'+schema(page,lang,m,url)+'</script>'
  ].join("\n  ");
  html=html.replace(/\s*<meta name="description"[^>]+>\s*<title>[^<]+<\/title>/,"\n  "+head);
  if(page.kind!=="home") {
    let body=staticRoute(lang,data,page.route);
    // Link the existing project-specific reporting to its subject (no invented awards or links).
    if(page.item?.id==="laibei-1087" || page.item?.id==="la-maison-rouge") {
      const ids=page.item.id==="laibei-1087"?["press-08","press-09","press-10","press-23"]:["press-04"];
      // Project-specific press entries use verified article links and labels.
      const articles=data.press.filter(i=>ids.includes(i.id));
      if(articles.length) {
        body=body.replace("</article>",`<section class="related-press"><h2>${lang==="zh"?"相关报道":"Related press"}</h2><ul>${articles.map(i=>`<li><a href="#press/${esc(i.id)}">${esc(label(i.title,lang))} ↗</a></li>`).join("")}</ul></section></article>`);
      }
    }
    if(page.kind==="pressItem") {
      const related=page.item.id==="press-04"?"la-maison-rouge":["press-08","press-09","press-10","press-23"].includes(page.item.id)?"laibei-1087":null;
      if(related) {
        const project=data.projects.find(i=>i.id===related);
        body=body.replace("</article>",`<section class="related-press"><h2>${lang==="zh"?"相关作品":"Related project"}</h2><a href="#projects/${project.category}/${project.id}">${esc(label(project.title,lang))} ↗</a></section></article>`);
      }
    }
    html=html.replace(/<main id="top">[\s\S]*?<\/main>\s*<main id="projectRoute" hidden><\/main>/,`<main id="projectRoute">${body}</main>`);
  } else html=html.replace('<main id="projectRoute" hidden></main>',"");
  html=html.replace(/href="(#[^"]+)"/g,(all,href)=>'href="'+nav(href,lang)+'"');
  html=html.replace(/<header>/,'<header id="page-top">')
    .replace(/(<a href=")[^"]+(" data-t="back")/,'$1#page-top$2');
  html=html.replace(/<button id="lang"[^>]*>[\s\S]*?<\/button>/,`<a id="lang" href="${alternate}" hreflang="${lang==="zh"?"en":"zh-CN"}" aria-label="${lang==="zh"?"Switch to English":"切换至中文"}">文 <small>${lang==="zh"?"EN":"中"}</small></a>`);
  html=html.replace(/<button id="hamb"[^>]*>/,`<button id="hamb" aria-expanded="false" aria-controls="mobile" aria-label="${lang==="zh"?"打开菜单":"Open menu"}">`);
  html=html.replace(/<script type="module" src="\/script\.js\?[^"]+"><\/script>/,'<script src="/site.js" defer></script>');
  // Keep the existing brand statement; add discoverable, factual service copy in its introduction.
  if(page.kind==="home") {
    const seoIntro=lang==="zh"?"一日向空间设计立足西安，专注高端私宅、文化商业空间与原创家具设计。":"Based in Xi’an, TANT A TEMPS DESIGN creates private residences, cultural and commercial spaces, and original furniture.";
    html=html.replace(/(<p data-t="intro">[\s\S]*?<\/p>)/,'$1<p class="studio-service-copy">'+esc(seoIntro)+'</p>');
  }
  return html;
}
for(const page of pages) for(const lang of languages) {
  const path="dist"+loc(lang,page.path)+"index.html";
  await mkdir(dirname(path),{recursive:true});
  await writeFile(path,makeHTML(page,lang));
}
// Sitemap excludes hash URLs. Every canonical has a reciprocal language alternate.
const xml=pages.filter(page=>page.kind!=="pressItem").flatMap(page=>languages.map(lang=>'<url><loc>'+origin+loc(lang,page.path)+'</loc>'+languages.map(l=>'<xhtml:link rel="alternate" hreflang="'+langCode(l)+'" href="'+origin+loc(l,page.path)+'"/>').join("")+'<xhtml:link rel="alternate" hreflang="x-default" href="'+origin+page.path+'"/></url>')).join("\n");
await writeFile("dist/sitemap.xml",'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'+xml+'\n</urlset>\n');
await writeFile("dist/robots.txt","User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: "+origin+"/sitemap.xml\n");
console.log("Generated "+pages.length*languages.length+" static bilingual pages.");
