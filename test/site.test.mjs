import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const html = await readFile("index.html", "utf8");
const css = await readFile("styles.css", "utf8");
const js = await readFile("script.js", "utf8");
const home = JSON.parse(await readFile("content/home.json", "utf8"));
const directory = JSON.parse(await readFile("content/projects.json", "utf8"));

test("navigation includes the requested Chinese and English sections", () => {
  for (const key of ["projects", "residential", "commercial", "products", "furniture", "objects", "about", "contact"]) {
    assert.ok(html.includes(`data-t="${key}"`));
  }
  assert.ok(html.includes("#projects/residential"));
  assert.ok(html.includes("#projects/commercial"));
});

test("Behance projects are assigned to the requested categories", () => {
  assert.equal(directory.projects.length, 7);
  assert.deepEqual(directory.projects.filter(project => project.category === "commercial").map(project => project.id), ["laibei-1087", "rubbing-shop"]);
  assert.equal(directory.projects.filter(project => project.category === "residential").length, 5);
  for (const project of directory.projects) {
    assert.ok(project.title.zh && project.title.en, `${project.id} has both titles`);
    assert.ok(project.description.zh && project.description.en, `${project.id} has bilingual detail copy`);
    assert.ok(project.source.startsWith("https://www.behance.net/gallery/"), `${project.id} has a Behance source`);
    assert.ok(project.images.length > 0, `${project.id} has images`);
    assert.ok(project.images.every(image => image.includes("behance.net/")), `${project.id} images point to Behance`);
  }
});

test("project detail routes render from the project directory", () => {
  assert.ok(html.includes('id="projectRoute"'));
  assert.ok(js.includes("function categoryPage(category)"));
  assert.ok(js.includes("function projectPage(category, id)"));
  assert.ok(js.includes("function renderRoute()"));
  assert.ok(js.includes("#projects/${item.category}/${encodeURIComponent(item.id)}"));
  assert.ok(js.includes("View original on Behance"));
});

test("contact details use the requested email and Instagram account", () => {
  assert.equal(home.email, "chenwei532@hotmail.com");
  assert.ok(html.includes("mailto:chenwei532@hotmail.com"));
  assert.ok(html.includes("https://www.instagram.com/chenweiiiiiiiiiii/?hl=fr"));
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
  assert.equal(JSON.parse(await readFile("dist/content/projects.json", "utf8")).projects.length, 7);
  assert.equal((await readFile("dist/CNAME", "utf8")).trim(), "www.tantatemps.com");
});
