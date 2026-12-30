import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const html = await readFile("index.html", "utf8");
const css = await readFile("styles.css", "utf8");
const js = await readFile("script.js", "utf8");
const home = JSON.parse(await readFile("content/home.json", "utf8"));
const directory = JSON.parse(await readFile("content/projects.json", "utf8"));
const products = JSON.parse(await readFile("content/products.json", "utf8"));
const about = JSON.parse(await readFile("content/about.json", "utf8"));

test("navigation includes the requested Chinese and English sections", () => {
  for (const key of ["projects", "residential", "commercial", "products", "furniture", "objects", "about", "contact"]) {
    assert.ok(html.includes(`data-t="${key}"`));
  }
  assert.ok(html.includes("#projects/residential"));
  assert.ok(html.includes("#projects/commercial"));
});

test("Behance projects are assigned to the requested categories", () => {
  assert.equal(directory.projects.length, 14);
  assert.deepEqual(directory.projects.filter(project => project.category === "commercial").map(project => project.id), ["laibei-1087", "tangefang", "rubbing-shop", "yithe-tea", "yithe-boulangerie", "yithe-glacerie", "junmo-liuxiang", "beilin-cultural"]);
  assert.equal(directory.projects.filter(project => project.category === "residential").length, 6);
  for (const project of directory.projects) {
    assert.ok(project.title.zh && project.title.en, `${project.id} has both titles`);
    assert.ok(project.description.zh && project.description.en, `${project.id} has bilingual detail copy`);
    assert.equal(Object.hasOwn(project, "source"), false, `${project.id} has no Behance source link`);
    assert.ok(project.images.length > 0 || project.id === "yithe-tea", `${project.id} has images or the intentionally image-free YITHE Tea page`);
    assert.ok(project.images.every(image => image.includes("behance.net/") || image.startsWith("/assets/projects/")), `${project.id} images have a supported source`);
  }
});

test("project detail routes render from the project directory", () => {
  assert.ok(html.includes('id="projectRoute"'));
  assert.ok(js.includes("function categoryPage(category)"));
  assert.ok(js.includes("function projectPage(category, id)"));
  assert.ok(js.includes("function renderRoute()"));
  assert.ok(js.includes("#projects/${item.category}/${encodeURIComponent(item.id)}"));
  assert.ok(!js.includes("item.source"));
  assert.ok(js.includes("function titleMarkup(title)"));
  assert.ok(js.includes('if (lang !== "zh") return escapeHTML(t(title))'));
  assert.ok(css.includes(".bilingual-title-en"));
});

test("furniture and LOTUS each have a category and individual detail route", () => {
  assert.equal(products.products.filter(item => item.category === "furniture").length, 13);
  const lotus = products.products.filter(item => item.category === "objects");
  assert.equal(lotus.length, 1);
  assert.equal(lotus[0].id, "lotus-marble-candleholder");
  assert.equal(lotus[0].images.length, 14);
  for (const item of products.products) {
    assert.ok(item.title.zh && item.title.en);
    assert.ok(item.description.zh && item.description.en);
  }
  assert.ok(js.includes('function productCategoryPage(category)'));
  assert.ok(js.includes('function productPage(category, id)'));
  assert.ok(html.includes('href="#products/furniture"'));
  assert.ok(html.includes('href="#products/objects"'));
});

test("contact details use the requested email and Instagram account", () => {
  assert.equal(home.email, "chenwei532@hotmail.com");
  assert.equal(home.xiaohongshu, "https://xhslink.com/o/88UOxWzTkpq");
  assert.ok(html.includes("mailto:chenwei532@hotmail.com"));
  assert.ok(html.includes("https://www.instagram.com/chenweiiiiiiiiiii/?hl=fr"));
  assert.ok(html.includes("class=\"xhs-link\""));
});

test("about page uses the supplied bilingual profile and portrait", async () => {
  assert.equal(about.name.zh, "陈伟");
  assert.ok(about.bio.zh.includes("米兰国际家具展"));
  assert.ok(about.recognition.some(item => item.en === "2026 Dezeen Awards"));
  assert.ok(css.includes(".about-detail-page"));
  assert.ok(js.includes("function aboutPage()"));
  assert.ok(js.includes('if (root === "about")'));
  await access("assets/about/chen-wei.jpg");
});

test("responsive navigation and project layouts are included", () => {
  assert.ok(css.includes("@media(max-width:750px)"));
  assert.ok(css.includes(".directory-grid{grid-template-columns:1fr;"));
  assert.ok(css.includes("prefers-reduced-motion"));
  assert.ok(html.includes('id="mobile"'));
});

test("production build includes project content and custom domain", async () => {
  await access("dist/index.html");
  await access("dist/styles.css");
  await access("dist/script.js");
  await access("dist/content/products.json");
  await access("dist/assets/products/lotus/lotus-17.jpg");
  await access("dist/assets/home/nongfengzhai-hero.jpg");
  await access("dist/content/about.json");
  await access("dist/assets/about/chen-wei.jpg");
  assert.ok(html.includes("hero-home"));
  assert.ok(html.includes("/assets/home/nongfengzhai-hero.jpg"));
  assert.equal(JSON.parse(await readFile("dist/content/projects.json", "utf8" )).projects.length, 14);
  assert.equal(JSON.parse(await readFile("dist/content/products.json", "utf8")).products.length, 14);
  assert.equal((await readFile("dist/CNAME", "utf8")).trim(), "www.tantatemps.com");
});

test("Maple House has local images and requested credits", async () => {
  const project = directory.projects.find(item => item.id === "nongfeng-residence");
  assert.equal(project.category, "residential");
  assert.equal(project.year, "2026");
  assert.equal(project.images.length, 15);
  assert.ok(project.images[0].endsWith("/01.jpg"));
  assert.ok(!project.images.some(image => image.endsWith("/02.jpg")));
  assert.equal(project.title.zh, "弄枫斋");
  assert.ok(project.credits.some(credit => credit.includes("Styling") && credit.includes("徐艺文")));
  for (const image of project.images) await access("dist" + image);
});
