import{cp,mkdir,rm,writeFile,readFile}from"node:fs/promises";await rm("dist",{recursive:true,force:true});await mkdir("dist",{recursive:true});for(const f of["index.html","styles.css","script.js","favicon.svg","site.js"])await cp(f,"dist/"+f);await cp("content","dist/content",{recursive:true});await cp("assets","dist/assets",{recursive:true});await writeFile("dist/CNAME","www.tantatemps.com\n");if(!(await readFile("dist/index.html","utf8")).includes('name="viewport"'))throw Error("viewport missing");console.log("Production build: dist/");

await import("./generate-seo.mjs");
