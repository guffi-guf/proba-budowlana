// Inside the site's gallery dialog: photo only, and the slideshow starts by itself (a touch or drag stops it).
if (new URLSearchParams(location.search).has("embed")) {
  document.documentElement.classList.add("embed");
  document.addEventListener("DOMContentLoaded", () => { const b = document.getElementById("play"); if (b && !matchMedia("(prefers-reduced-motion: reduce)").matches) b.click(); });
}
