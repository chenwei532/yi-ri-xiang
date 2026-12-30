const copy = {
  en: {
    projects: "Projects", residential: "Residential", commercial: "Commercial", products: "Objects", furniture: "Furniture", objects: "Objects", about: "About", contact: "Contact", press: "Honors & Press",
    kicker: "SPACE · OBJECTS · EVERYDAY", headline: "A slower way to live.", explore: "Discover our work　↗", intro: "We begin with space, and the relationship between light, material and people. Between China and France, we shape places that feel quiet, honest and made to last.", meet: "Meet the studio　↗", selected: "SELECTED WORK / 2021—2026", projectTitle: "Spaces shaped around life.", homeTitle: "Red House", cafeTitle: "Laibei 1087", approach: "OUR APPROACH", quote: "Less noise, more time.<br>Materials as they are; space free to breathe.", productTitle: "Made for everyday rituals.", chair: "Take a seat. Stay awhile.", poem: "Small poems for home", aboutTitle: "Between two cultures,<br>finding a shared everyday.", aboutCopy: "Founded by designer Chen Wei, TANT A TEMPS works between Paris and Xi'an. We believe design need not be loud. Through light, touch and proportion, it responds to the way people really live.", sayHi: "Tell us what you imagine　↗", aboutPageKicker: "THE FOUNDER", aboutBiography: "PROFILE", aboutPublications: "FEATURED IN", aboutRecognition: "AWARDS & RECOGNITION", backHome: "Back to home ↗", xiaohongshu: "Xiaohongshu", contactTitle: "Let's begin a<br>new everyday.", back: "BACK TO TOP ↑",
    categoryIntro: { residential: "Homes shaped around the people who live in them.", commercial: "Spaces for gathering, culture and everyday exchange.", furniture: "Furniture and objects shaped by material, form and daily use.", objects: "Small objects that bring warmth and character to everyday rituals." },
    categoryNote: "Selected projects", backProjects: "All projects", viewProject: "View project ↗", project: "Project", area: "Program", year: "Year", location: "Location", credits: "Project credits", productYear: "Year", previous: "Back to", notFound: "This project could not be found."
  },
  zh: {
    projects: "项目", residential: "家", commercial: "商业", products: "产品", furniture: "家具", objects: "饰品", about: "关于我们", contact: "联系方式", press: "荣誉报道",
    kicker: "空间 · 家具 · 日常", headline: "让时间，住进空间。", explore: "探索作品　↗", intro: "我们以空间为起点，观察光、材料与人的关系。在中国与法国之间，为生活创造安静、真诚而长久的场所。", meet: "认识一日向　↗", selected: "精选作品 / 2021—2026", projectTitle: "空间，因生活而成形。", homeTitle: "红屋", cafeTitle: "来碑 1087", approach: "一种设计态度", quote: "少一点喧哗，多一点时间。<br>让材料如其所是，让空间自在呼吸。", productTitle: "触手可及的日常。", chair: "坐下来，慢一些", poem: "日常里的小诗", aboutTitle: "在两种文化之间，<br>寻找共通的日常。", aboutCopy: "一日向空间设计由设计师陈伟创立，工作往来于巴黎与西安。我们相信，好的设计不必喧哗；它在光线、触感与尺度之间，回应每个人真实的生活。", sayHi: "聊聊你的想法　↗", aboutPageKicker: "创始人简介", aboutBiography: "个人简介", aboutPublications: "刊物报道", aboutRecognition: "奖项与荣誉", backHome: "返回首页 ↗", xiaohongshu: "小红书", contactTitle: "一起开始一段<br>新的日常。", back: "回到顶部 ↑",
    categoryIntro: { residential: "以居住者的生活为起点，设计每一处家的日常。", commercial: "为相遇、文化与日常交流创造空间。", furniture: "探索以材料、形态与日常使用为起点的家具作品。", objects: "以小件器物为日常增添温度与细节。" },
    categoryNote: "精选项目", backProjects: "全部项目", viewProject: "查看项目 ↗", project: "项目", area: "空间类型", year: "年份", location: "地点", credits: "项目团队", productYear: "年份", previous: "返回", notFound: "暂未找到这个项目。"
  }
};

let lang = typeof localStorage === "undefined" ? "zh" : (localStorage.getItem("tt-lang") || "zh");
let projectList = [];
let productList = [];
let aboutProfile = null;
let recognitionLogos = [];
let pressEntries = [];
const homeMain = typeof document === "undefined" ? null : document.querySelector("#top");
const routeMain = typeof document === "undefined" ? null : document.querySelector("#projectRoute");

function t(value) { return typeof value === "string" ? value : (value?.[lang] || value?.zh || ""); }
function escapeHTML(value = "") { return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]); }
function titleMarkup(title) {
  if (lang !== "zh") return escapeHTML(t(title));
  return `<span>${escapeHTML(title?.zh || t(title))}</span><small class="bilingual-title-en" lang="en">${escapeHTML(title?.en || "")}</small>`;
}
function setLang() {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-t]").forEach(el => { const value = copy[lang][el.dataset.t]; if (value) el.innerHTML = value; });
  document.querySelector("#lang").innerHTML = lang === "zh" ? "文 <small>EN</small>" : "文 <small>中</small>";
  if (projectList.length) renderHomeCards();
}
function projectURL(item) { return `#projects/${item.category}/${encodeURIComponent(item.id)}`; }
function renderHomeCards() {
  const features = [
    ["#home", "residential", "la-maison-rouge"],
    ["#cafe", "commercial", "laibei-1087"]
  ];
  for (const [selector, category, id] of features) {
    const item = projectList.find(project => project.id === id);
    const card = document.querySelector(selector);
    if (!item || !card) continue;
    card.href = projectURL(item);
    card.querySelector("img").src = item.images[0];
    card.querySelector("img").alt = t(item.title);
    card.querySelector("h3").innerHTML = titleMarkup(item.title);
    card.querySelector("small").textContent = copy[lang][category];
    card.querySelector("label").textContent = `${t(item.location).toUpperCase()} · ${item.year}`;
  }
}
function categoryPage(category) {
  const items = projectList.filter(item => item.category === category);
  if (!items.length) return `<section class="directory-page"><a class="route-back" href="#projects">${copy[lang].backProjects}</a><p>${copy[lang].notFound}</p></section>`;
  const cards = items.map((item, index) => `<a class="directory-card ${index % 3 === 1 ? "directory-card-offset" : ""}" href="${projectURL(item)}">${item.cover || item.images[0] ? `<img src="${escapeHTML(item.cover || item.images[0])}" alt="${escapeHTML(t(item.title))}" loading="lazy">` : `<div class="project-image-placeholder" aria-hidden="true">${escapeHTML(t(item.title))}</div>`}<div class="directory-card-meta"><small>${escapeHTML(t(item.subtitle))}</small><span>${escapeHTML(t(item.location))}${item.year ? ` · ${escapeHTML(item.year)}` : ""}</span></div><h2>${titleMarkup(item.title)}</h2><span class="card-arrow">↗</span></a>`).join("");
  return `<section class="directory-page"><div class="route-kicker"><a href="#projects">${copy[lang].projects}</a><span>/</span><span>${copy[lang][category]}</span></div><div class="directory-intro"><small>${copy[lang].categoryNote} / ${items.length.toString().padStart(2, "0")}</small><h1>${copy[lang][category]}</h1><p>${copy[lang].categoryIntro[category]}</p></div><div class="directory-grid">${cards}</div><a class="route-back route-back-bottom" href="#projects">← ${copy[lang].backProjects}</a></section>`;
}
function productURL(item) { return `#products/${item.category}/${encodeURIComponent(item.id)}`; }
function productCategoryPage(category) {
  const items = productList.filter(item => item.category === category);
  if (!items.length) return `<section class="directory-page"><a class="route-back" href="#products">${copy[lang].products}</a><p>${copy[lang].notFound}</p></section>`;
  const cards = items.map((item, index) => `<a class="directory-card ${index % 3 === 1 ? "directory-card-offset" : ""}" href="${productURL(item)}"><img src="${escapeHTML(item.images[0])}" alt="${escapeHTML(t(item.title))}" loading="lazy"><div class="directory-card-meta"><small>${escapeHTML(t(item.subtitle))}</small><span>${item.year ? `${copy[lang].productYear} · ${escapeHTML(item.year)}` : copy[lang][category]}</span></div><h2>${titleMarkup(item.title)}</h2><span class="card-arrow">↗</span></a>`).join("");
  return `<section class="directory-page"><div class="route-kicker"><a href="#products">${copy[lang].products}</a><span>/</span><span>${copy[lang][category]}</span></div><div class="directory-intro"><small>${copy[lang].categoryNote} / ${items.length.toString().padStart(2, "0")}</small><h1>${copy[lang][category]}</h1><p>${copy[lang].categoryIntro[category]}</p></div><div class="directory-grid">${cards}</div><a class="route-back route-back-bottom" href="#products">← ${copy[lang].products}</a></section>`;
}
function productPage(category, id) {
  const item = productList.find(product => product.id === id && product.category === category);
  if (!item) return `<section class="directory-page"><a class="route-back" href="#products/${category}">${copy[lang][category]}</a><p>${copy[lang].notFound}</p></section>`;
  const gallery = item.images.slice(1).map((src, index) => `<figure class="detail-image ${index === 0 ? "detail-image-featured" : ""}"><img src="${escapeHTML(src)}" alt="${escapeHTML(t(item.title))} — ${index + 2}" loading="${index < 2 ? "eager" : "lazy"}"></figure>`).join("");
  const year = item.year ? `<dl><div><dt>${copy[lang].productYear}</dt><dd>${escapeHTML(item.year)}</dd></div></dl>` : "";
  return `<article class="project-page product-page"><div class="route-kicker"><a href="#products">${copy[lang].products}</a><span>/</span><a href="#products/${category}">${copy[lang][category]}</a><span>/</span><span>${titleMarkup(item.title)}</span></div><div class="project-heading"><div><small>${escapeHTML(t(item.subtitle))}</small><h1>${titleMarkup(item.title)}</h1></div></div><div class="project-lead">${item.images[0] ? `<img src="${escapeHTML(item.images[0])}" alt="${escapeHTML(t(item.title))}" fetchpriority="high">` : ""}<div class="project-summary"><p>${escapeHTML(t(item.description))}</p>${year}</div></div>${gallery ? `<div class="project-gallery">${gallery}</div>` : ""}<div class="project-footer"><div><small>${copy[lang][category]}</small></div><a class="route-back" href="#products/${category}">← ${copy[lang].previous} ${copy[lang][category]}</a></div></article>`;
}
function aboutPage() {
  const profile = aboutProfile || {};
  const portrait = profile.portrait || "/assets/about/chen-wei.jpg";
  const publications = (profile.publications || []).map(item => `<li>${escapeHTML(t(item))}</li>`).join("");
  const recognition = (profile.recognition || []).map(item => `<li>${escapeHTML(t(item))}</li>`).join("");
  const media = recognitionLogos.filter(item => !["if", "ad100", "alist", "cda"].includes(item.id));
  const logos = media.map(item => `<div class="recognition-mark"><div class="recognition-mark-image">${item.image ? `<img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}" loading="lazy">` : `<span>${escapeHTML(item.name)}</span>`}</div></div>`).join("");
  const cda = recognitionLogos.find(item => item.id === "cda");
  const cdaMark = cda ? `<div class="cda-award"><img src="${escapeHTML(cda.image)}" alt=""> <span>${escapeHTML(cda.name)}</span></div>` : "";
  const mediaNames = media.map(item => `<li>${escapeHTML(item.name)}</li>`).join("");
  return `<article class="about-detail-page"><div class="route-kicker"><a href="#top">${copy[lang].backHome}</a><span>/</span><span>${copy[lang].about}</span></div><div class="about-profile about-layout"><img class="about-layout-art" src="/assets/about/chen-wei-layout.png" alt="" aria-hidden="true"><div class="about-profile-copy"><img class="about-logo-image" src="/assets/studio-logo.png" alt="一日向 TANT A TEMPS DESIGN"><h1>${titleMarkup(profile.name || { zh: "陈伟", en: "Wei Chen" })}</h1><p class="about-role">${escapeHTML(t(profile.role))}</p><p class="about-bio">${escapeHTML(t(profile.bio))}</p><p class="about-bio">${escapeHTML(t(profile.practice))}</p><a class="about-contact-link" href="#contact">${copy[lang].sayHi}</a></div></div><section class="recognition-section"><h2>${copy[lang].aboutPublications}</h2><div class="recognition-marks">${logos}</div><ul class="media-names">${mediaNames}</ul><section class="recognition-awards"><h2>${copy[lang].aboutRecognition}</h2><ul>${recognition}</ul>${cdaMark}</section></section></article>`;
}
function projectPage(category, id) {
  const item = projectList.find(project => project.id === id && project.category === category);
  if (!item) return `<section class="directory-page"><a class="route-back" href="#projects/${category}">${copy[lang][category]}</a><p>${copy[lang].notFound}</p></section>`;
  const gallery = item.images.slice(1).map((src, index) => `<figure class="detail-image ${index === 0 ? "detail-image-featured" : ""}"><img src="${escapeHTML(src)}" alt="${escapeHTML(t(item.title))} — ${index + 2}" loading="${index < 2 ? "eager" : "lazy"}"></figure>`).join("");
  const credits = item.credits.map(credit => `<li>${escapeHTML(credit)}</li>`).join("");
  return `<article class="project-page"><div class="route-kicker"><a href="#projects">${copy[lang].projects}</a><span>/</span><a href="#projects/${category}">${copy[lang][category]}</a><span>/</span><span>${titleMarkup(item.title)}</span></div><div class="project-heading"><div><small>${escapeHTML(t(item.subtitle))}</small><h1>${titleMarkup(item.title)}</h1></div></div><div class="project-lead">${item.images[0] ? `<img src="${escapeHTML(item.images[0])}" alt="${escapeHTML(t(item.title))}" fetchpriority="high">` : `<div class="project-image-placeholder" aria-hidden="true">${escapeHTML(t(item.title))}</div>`}<div class="project-summary"><p>${escapeHTML(t(item.description))}</p><dl><div><dt>${copy[lang].location}</dt><dd>${escapeHTML(t(item.location))}</dd></div><div><dt>${copy[lang].year}</dt><dd>${escapeHTML(item.year || "—")}</dd></div><div><dt>${copy[lang].area}</dt><dd>${escapeHTML(t(item.area))}</dd></div></dl></div></div>${gallery ? `<div class="project-gallery">${gallery}</div>` : ""}<div class="project-footer"><div><small>${copy[lang].credits}</small><ul>${credits}</ul></div><a class="route-back" href="#projects/${category}">← ${copy[lang].previous} ${copy[lang][category]}</a></div></article>`;
}

function pressPage(id) {
  const entry = pressEntries.find(item => item.id === id);
  const back = lang === "zh" ? "全部荣誉报道" : "All honors & press";
  if (id && !entry) return `<section class="directory-page"><a href="#press">← ${back}</a><p>${copy[lang].notFound}</p></section>`;
  if (entry) {
    const gallery = entry.images.map((src, i) => `<figure><img src="${escapeHTML(src)}" alt="${escapeHTML(t(entry.title))} — ${i+1}" loading="lazy"></figure>`).join("");
    const links = entry.links.map(url => `<a href="${escapeHTML(url)}" target="_blank" rel="noopener noreferrer">${lang === "zh" ? "查看原报道" : "Read original"} ↗</a>`).join("");
    return `<article class="press-detail"><div class="route-kicker"><a href="#press">${back}</a><span>/</span><span>${escapeHTML(t(entry.title))}</span></div><h1>${escapeHTML(t(entry.title))}</h1><div class="press-links">${links}</div><div class="press-gallery">${gallery}</div><a class="route-back" href="#press">← ${back}</a></article>`;
  }
  const cards = pressEntries.map(item => `<a class="press-card" href="#press/${encodeURIComponent(item.id)}"><img src="${escapeHTML(item.images[0])}" alt="${escapeHTML(t(item.title))}" loading="lazy"><h2>${escapeHTML(t(item.title))} <span>↗</span></h2></a>`).join("");
  return `<section class="press-page"><div class="route-kicker"><a href="#top">${copy[lang].backHome}</a><span>/</span><span>${copy[lang].press}</span></div><h1>${copy[lang].press}</h1><div class="press-grid">${cards}</div></section>`;
}

function renderRoute() {
  const [root, category, ...tail] = decodeURIComponent(location.hash.slice(1)).split("/");
  const id = tail.join("/");
  if (root === "press") {
    routeMain.innerHTML = pressPage(category);
    homeMain.hidden = true; routeMain.hidden = false;
    document.title = `${copy[lang].press} — TANT A TEMPS DESIGN`;
    window.scrollTo(0, 0); return;
  }
  if (root === "about") {
    routeMain.innerHTML = aboutPage();
    homeMain.hidden = true;
    routeMain.hidden = false;
    document.title = `${copy[lang].about} — TANT A TEMPS DESIGN`;
    window.scrollTo(0, 0);
    return;
  }
  if (root === "products" && ["furniture", "objects"].includes(category)) {
    routeMain.innerHTML = id ? productPage(category, id) : productCategoryPage(category);
    homeMain.hidden = true;
    routeMain.hidden = false;
    document.title = id ? `${t(productList.find(item => item.id === id)?.title)} — TANT A TEMPS DESIGN` : `${copy[lang][category]} — TANT A TEMPS DESIGN`;
    window.scrollTo(0, 0);
    return;
  }
  if (root !== "projects" || !["residential", "commercial"].includes(category)) {
    homeMain.hidden = false;
    routeMain.hidden = true;
    routeMain.innerHTML = "";
    document.title = "一日向 — TANT A TEMPS DESIGN";
    return;
  }
  routeMain.innerHTML = id ? projectPage(category, id) : categoryPage(category);
  homeMain.hidden = true;
  routeMain.hidden = false;
  document.title = id ? `${t(projectList.find(item => item.id === id)?.title)} — TANT A TEMPS DESIGN` : `${copy[lang][category]} — TANT A TEMPS DESIGN`;
  window.scrollTo(0, 0);
}

if (typeof document !== "undefined") {
document.querySelector("#lang").addEventListener("click", () => {
  lang = lang === "zh" ? "en" : "zh";
  localStorage.setItem("tt-lang", lang);
  setLang();
  renderRoute();
});
document.querySelector("#hamb").addEventListener("click", () => document.body.classList.toggle("menu"));
document.querySelectorAll("#mobile a").forEach(link => link.addEventListener("click", () => document.body.classList.remove("menu")));
window.addEventListener("hashchange", renderRoute);
setLang();

fetch("/content/projects.json?v=media-check-20261224").then(response => {
  if (!response.ok) throw new Error("Project content unavailable");
  return response.json();
}).then(data => {
  projectList = Array.isArray(data.projects) ? data.projects : [];
  renderHomeCards();
  renderRoute();
}).catch(() => renderRoute());

fetch("/content/products.json?v=goods-bilingual-20261218").then(response => {
  if (!response.ok) throw new Error("Product content unavailable");
  return response.json();
}).then(data => {
  productList = Array.isArray(data.products) ? data.products : [];
  renderRoute();
}).catch(() => renderRoute());

fetch("/content/home.json?v=products-bilingual-20261218").then(response => response.json()).then(data => {
  if (data.email) {
    const link = document.querySelector(".email");
    link.href = `mailto:${data.email}`;
    link.textContent = `${data.email}　↗`;
  }
  if (data.xiaohongshu) document.querySelector(".xhs-link")?.setAttribute("href", data.xiaohongshu);
}).catch(() => {});

fetch("/content/about.json?v=about-profile-20261220").then(response => response.json()).then(data => {
  aboutProfile = data;
  if (location.hash === "#about") renderRoute();
}).catch(() => {});

fetch("/content/press.json?v=clean-press-20261231").then(response => response.json()).then(data => {
  pressEntries = Array.isArray(data.entries) ? data.entries : [];
  if (location.hash.startsWith("#press")) renderRoute();
}).catch(() => {});

fetch("/content/recognition.json?v=media-check-20261224").then(r => r.json()).then(data => { recognitionLogos = data; if (location.hash === "#about") renderRoute(); }).catch(() => {});

}

// The production build uses the same templates as the original dynamic routes,
// without requiring a DOM, network request or JavaScript in a visitor's browser.
export { copy, escapeHTML };
export function staticRoute(language, data, route) {
  lang = language;
  projectList = data.projects;
  productList = data.products;
  aboutProfile = data.about;
  recognitionLogos = data.recognition;
  pressEntries = data.press;
  const [root, category, id] = route;
  if (root === "about") return aboutPage();
  if (root === "press") return pressPage(category);
  if (root === "projects") return id ? projectPage(category, id) : categoryPage(category);
  if (root === "products") return id ? productPage(category, id) : productCategoryPage(category);
  throw new Error("Unknown static route: " + route.join("/"));
}
export function staticTitle(language, title) {
  lang = language;
  return titleMarkup(title);
}
