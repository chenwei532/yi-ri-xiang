// Production HTML is complete without JavaScript; this only enhances navigation.
const mobile = document.querySelector("#mobile");
const hamburger = document.querySelector("#hamb");
hamburger?.addEventListener("click", () => {
  const expanded = document.body.classList.toggle("menu");
  hamburger.setAttribute("aria-expanded", String(expanded));
});
mobile?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
  document.body.classList.remove("menu");
  hamburger?.setAttribute("aria-expanded", "false");
}));
// Preserve previously shared hash URLs; the generated page itself is canonical.
function legacyRoute() {
  let fragment;
  try { fragment = decodeURIComponent(location.hash.slice(1)); }
  catch { return; }
  const match = fragment.match(/^(projects|products)\/(residential|commercial|furniture|objects)(?:\/([a-z0-9-]+))?$/);
  const prefix = location.pathname.startsWith("/en/") ? "/en" : "";
  let path;
  if (match) path = "/" + match[1] + "/" + (match[3] || match[2]) + "/";
  else if (fragment === "about") path = "/about/";
  else if (/^press(?:\/[a-z0-9-]+)?$/.test(fragment)) path = "/" + fragment + "/";
  if (path) location.replace(prefix + path);
}
legacyRoute();
window.addEventListener("hashchange", legacyRoute);
