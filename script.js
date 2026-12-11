// The address is assembled in the browser so that it is never left in the page source for spam harvesters.
const CONTACT_USER = "dominika";
const CONTACT_DOMAIN = "dmrenovations.net";
const CONTACT_EMAIL = CONTACT_USER + String.fromCharCode(64) + CONTACT_DOMAIN; // Enquiry form opens a prefilled email to this address.

document.querySelectorAll("a.contact-mail").forEach((link) => {
  link.href = "mailto:" + CONTACT_EMAIL;
  link.textContent = CONTACT_EMAIL;
});

const tabs = Array.from(document.querySelectorAll('[role="tab"][data-view]'));
const panels = Array.from(document.querySelectorAll("[data-panel]"));

function activateView(view, focusPanel = false) {
  const selectedTab = tabs.find((tab) => tab.dataset.view === view);
  const selectedPanel = panels.find((panel) => panel.dataset.panel === view);
  if (!selectedTab || !selectedPanel) return;

  tabs.forEach((tab) => {
    const selected = tab === selectedTab;
    tab.classList.toggle("is-active", selected);
    tab.setAttribute("aria-selected", String(selected));
    tab.tabIndex = selected ? 0 : -1;
  });

  panels.forEach((panel) => {
    const selected = panel === selectedPanel;
    panel.hidden = !selected;
    panel.classList.toggle("is-active", selected);
  });

  const frame = document.querySelector(".site-frame");
  if (frame) frame.dataset.view = view;

  if (focusPanel) selectedPanel.focus({ preventScroll: true });
}

activateView("home");

document.querySelectorAll("[data-view]").forEach((control) => {
  control.addEventListener("click", () => activateView(control.dataset.view));
});

tabs.forEach((tab, index) => {
  tab.addEventListener("keydown", (event) => {
    let nextIndex = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    tabs[nextIndex].focus();
    activateView(tabs[nextIndex].dataset.view);
  });
});

const form = document.querySelector("#enquiry-form");
const formStatus = document.querySelector("#form-status");

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.classList.remove("is-error", "is-success");

    if (!CONTACT_EMAIL) {
      formStatus.textContent = "The enquiry form is ready. Add your business email in script.js before publishing.";
      formStatus.classList.add("is-error");
      return;
    }

    const data = new FormData(form);
    const subject = encodeURIComponent("Website enquiry from " + data.get("name"));
    const body = encodeURIComponent(
      "Name: " + data.get("name") +
      "\nEmail: " + data.get("email") +
      "\nProject: " + (data.get("project-type") || "Not specified") +
      "\n\n" + data.get("message")
    );
    window.location.href = "mailto:" + CONTACT_EMAIL + "?subject=" + subject + "&body=" + body;
    formStatus.textContent = "Your email app is opening with your enquiry.";
    formStatus.classList.add("is-success");
  });
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

// Respect "reduce motion": show a still frame of the hero video instead of playing it.
const heroVideo = document.querySelector(".hero-video");
const HERO_VIDEO_SPEED = 1; // 1 = original speed; lower is slower.
if (heroVideo) {
  heroVideo.defaultPlaybackRate = HERO_VIDEO_SPEED;
  heroVideo.playbackRate = HERO_VIDEO_SPEED;
  heroVideo.addEventListener("loadedmetadata", () => { heroVideo.playbackRate = HERO_VIDEO_SPEED; });
  heroVideo.addEventListener("play", () => { heroVideo.playbackRate = HERO_VIDEO_SPEED; });
}
if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  heroVideo.removeAttribute("autoplay");
  heroVideo.pause();
}

// Gallery project dialog with photo carousel
(() => {
  const dialog = document.getElementById("project-dialog");
  if (!dialog) return;
  const $ = (id) => document.getElementById(id);
  const media = dialog.querySelector(".pd-media");
  let photos = [], index = 0;
  function show(i) {
    index = (i + photos.length) % photos.length;
    $("pd-track").style.transform = `translateX(${-index * 100}%)`;
    $("pd-count").textContent = `${index + 1} / ${photos.length}`;
    [...$("pd-thumbs").children].forEach((b, n) => b.setAttribute("aria-current", String(n === index)));
  }
  document.querySelectorAll(".glass-card").forEach((card) => {
    card.addEventListener("click", () => {
      const first = card.querySelector(".glass-src");
      dialog.classList.toggle("is-compare", !!card.dataset.compare);
      if (card.dataset.compare) {
        photos = [];
        $("pd-track").innerHTML = `<iframe src="${card.dataset.compare}?embed" title="${card.querySelector(".glass-title").textContent}: before and after comparison"></iframe>`;
        $("pd-thumbs").innerHTML = "";
        media.dataset.single = "true";
        $("pd-track").style.transform = "";
        $("pd-title").textContent = card.querySelector(".glass-title").textContent;
        $("pd-desc").textContent = "";
        $("pd-tags").innerHTML = "";
        dialog.showModal();
        return;
      }
      photos = card.dataset.images ? card.dataset.images.split("|") : [first.getAttribute("src")];
      $("pd-track").innerHTML = photos.map((src) => `<img src="${src}" alt="${first.alt}" />`).join("");
      $("pd-thumbs").innerHTML = photos.length > 1 ? photos.map((src, n) => `<button type="button" style="background-image:url('${src}')" aria-label="Show photo ${n + 1}"></button>`).join("") : "";
      [...$("pd-thumbs").children].forEach((b, n) => b.addEventListener("click", () => show(n)));
      media.dataset.single = String(photos.length < 2);
      $("pd-title").textContent = card.querySelector(".glass-title").textContent;
      $("pd-desc").textContent = card.querySelector(".glass-desc").textContent;
      $("pd-tags").innerHTML = card.querySelector(".glass-tags").innerHTML;
      $("pd-track").style.transition = "none"; show(0); void $("pd-track").offsetWidth; $("pd-track").style.transition = "";
      dialog.showModal();
    });
  });
  $("pd-prev").addEventListener("click", () => show(index - 1));
  $("pd-next").addEventListener("click", () => show(index + 1));
  dialog.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") show(index - 1); if (e.key === "ArrowRight") show(index + 1); });
  let startX = null;
  media.addEventListener("pointerdown", (e) => { startX = e.clientX; });
  media.addEventListener("pointerup", (e) => { if (startX !== null && Math.abs(e.clientX - startX) > 40) show(index + (e.clientX < startX ? 1 : -1)); startX = null; });
  $("pd-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => { if (dialog.classList.contains("is-compare")) $("pd-track").innerHTML = ""; });
  $("pd-quote").addEventListener("click", () => { dialog.close(); activateView("contact"); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) dialog.close(); });
})();

// Opening status (London time)
(() => {
  const el = document.getElementById("open-status");
  if (!el) return;
  const OPEN = 9 * 60, CLOSE = 17 * 60, DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  function update() {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
    const day = DAYS.indexOf(p.weekday), mins = +p.hour * 60 + +p.minute;
    const weekday = day >= 1 && day <= 5;
    let text, open = false;
    if (weekday && mins >= OPEN && mins < CLOSE) { open = true; text = "Open now"; }
    else if (weekday && mins < OPEN) text = "Closed now";
    else { const next = day === 5 || day === 6 || day === 0 ? "Monday" : "tomorrow"; text = "Closed now"; }
    document.querySelectorAll('.hours-list > div').forEach((r) => { r.dataset.today = String(+r.dataset.day === day); });
    el.textContent = text; el.dataset.open = open; el.hidden = false;
  }
  update(); setInterval(update, 60000);
})();

// Gallery carousel: the cursor position scrolls the row and the middle card stands out.
(() => {
  const row = document.querySelector(".glass-row");
  const track = row && row.querySelector(".glass-track");
  if (!row || !track) return;
  const cards = [...track.querySelectorAll(".glass-card")];
  const panel = document.getElementById("view-gallery");
  const mq = window.matchMedia("(min-width: 901px) and (hover: hover)");
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  let inited = false, cw = 0, step = 0, rowW = 0, pad = 0, range = 0, cur = 0, target = 0, idle = null, running = false;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function measure() {
    cw = cards[0].offsetWidth;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    step = cw + gap; rowW = row.clientWidth; pad = (rowW - cw) / 2; range = (cards.length - 1) * step;
    track.style.paddingLeft = pad + "px";
    track.style.width = pad + cards.length * step + pad + "px";
    if (!inited && cw > 0) { inited = true; target = cur = Math.min(1, cards.length - 1) * step; }
  }
  function paint() {
    cards.forEach((card, i) => {
      const d = (pad + i * step + cw / 2 - cur - rowW / 2) / step;
      const ad = Math.min(Math.abs(d), 3);
      const c = Math.max(0, 1 - ad);
      const scale = 1.14 - Math.min(ad, 2) * 0.1;
      const ty = -26 * c;
      const ry = clamp(-d * 10, -22, 22);
      card.style.transform = `translateX(${-cur}px) translateY(${ty}px) rotateY(${ry}deg) scale(${scale})`;
      card.style.setProperty("--c", c.toFixed(3));
      card.style.zIndex = String(10 - Math.round(ad * 3));
      card.style.opacity = String(ad > 2.4 ? 0.6 : 1);
    });
  }
  function loop() {
    if (!row.classList.contains("is-carousel")) { running = false; return; }
    cur += (target - cur) * (still.matches ? 1 : 0.055);
    if (Math.abs(target - cur) < 0.2) cur = target;
    paint();
    requestAnimationFrame(loop);
  }
  function snap() { target = clamp(Math.round(target / step) * step, 0, range); }
  function enable() {
    row.classList.add("is-carousel"); measure();
    if (!running) { running = true; requestAnimationFrame(loop); }
  }
  function disable() {
    row.classList.remove("is-carousel"); running = false;
    track.style.paddingLeft = track.style.width = "";
    cards.forEach((c) => { c.style.transform = c.style.opacity = c.style.zIndex = ""; c.style.removeProperty("--c"); });
  }
  function sync() { if (mq.matches) enable(); else disable(); }
  row.addEventListener("pointermove", (e) => {
    if (!row.classList.contains("is-carousel") || e.pointerType === "touch") return;
    const r = row.getBoundingClientRect();
    const t = clamp((e.clientX - r.left - r.width * 0.1) / (r.width * 0.8), 0, 1);
    target = t * range;
    clearTimeout(idle); idle = setTimeout(snap, 650);
  });
  row.addEventListener("pointerleave", () => { clearTimeout(idle); snap(); });
  cards.forEach((card, i) => card.addEventListener("focus", () => { if (row.classList.contains("is-carousel")) target = i * step; }));
  window.addEventListener("resize", () => { if (row.classList.contains("is-carousel")) { measure(); target = clamp(Math.round(target / step) * step, 0, range); cur = target; paint(); } });
  mq.addEventListener("change", sync);
  // Measure when the gallery tab opens (it is hidden at load).
  new MutationObserver(() => { if (panel && !panel.hidden) { sync(); if (row.classList.contains("is-carousel")) { measure(); paint(); } } }).observe(panel || document.body, { attributes: true, attributeFilter: ["hidden"] });
  sync();
})();

// Gallery on touch screens: native swipe with snap; the centre card is enlarged.
(() => {
  const row = document.querySelector(".glass-row");
  if (!row) return;
  const cards = [...row.querySelectorAll(".glass-card")];
  const touchMode = () => !row.classList.contains("is-carousel");
  function paint() {
    if (!touchMode()) return;
    const rr = row.getBoundingClientRect(), mid = rr.left + rr.width / 2;
    cards.forEach((card) => {
      const r = card.getBoundingClientRect();
      if (!r.width) return;
      const d = Math.min(1.5, Math.abs((r.left + r.width / 2 - mid) / r.width));
      const c = Math.max(0, 1 - d);
      card.style.transform = `translateY(${(-10 * c).toFixed(1)}px) scale(${(0.92 + 0.16 * c).toFixed(3)})`;
      card.style.setProperty("--c", c.toFixed(3));
    });
  }
  let ticking = false;
  row.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { ticking = false; paint(); }); } }, { passive: true });
  window.addEventListener("resize", paint);
  const panel = document.getElementById("view-gallery");
  if (panel) {
    new MutationObserver(() => { if (!panel.hidden) { const cw = cards[1]; if (touchMode() && cw && !row.dataset.centred) { row.dataset.centred = "1"; const mid = cards[Math.floor(cards.length / 2)]; row.scrollLeft = mid.offsetLeft - (row.clientWidth - mid.offsetWidth) / 2; } setTimeout(paint, 50); } }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  }
  setTimeout(paint, 300);
})();

// Locations: centre the map (and the D&M pin) in the part of the panel that the cards do not cover.
(() => {
  const panel = document.getElementById("view-locations");
  const card = panel && panel.querySelector(".location-card");
  const frame = card && card.querySelector("iframe");
  const pin = card && card.querySelector(".map-pin");
  const copy = panel && panel.querySelector(".locations-copy");
  const cap = card && card.querySelector(".map-caption");
  if (!frame || !pin || !copy) return;
  function place() {
    const c = card.getBoundingClientRect();
    if (!c.width) return;
    const W = c.width, H = c.height, k = copy.getBoundingClientRect(), p = cap ? cap.getBoundingClientRect() : null;
    let cx, cy;
    if (k.width > W * 0.6) { // stacked layout (phone / tablet): map shows between the text card and the hours card
      const top = k.bottom - c.top, bottom = p ? Math.min(H, p.top - c.top) : H;
      cx = W / 2; cy = bottom - top > 90 ? (top + bottom) / 2 + 10 : top + 70;
    } else { // desktop: map shows to the right of the text card
      cx = (k.right - c.left + W) / 2; cy = H / 2 + 20;
    }
    const fw = Math.ceil(2 * Math.max(cx, W - cx)) + 4;
    const fh = Math.ceil(2 * Math.max(cy + 180, H - cy)) + 4; // keeps the embed's own address card above the top edge
    Object.assign(frame.style, { left: cx - fw / 2 + "px", top: cy - fh / 2 + "px", width: fw + "px", height: fh + "px" });
    pin.style.left = cx + "px"; pin.style.top = cy + "px";
  }
  window.addEventListener("resize", place);
  new MutationObserver(() => { if (!panel.hidden) { place(); setTimeout(place, 150); } }).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  place();
})();

// Hero video: some phones need an explicit play() call, or a first touch, before autoplay starts.
(() => {
  const v = document.querySelector(".hero-video");
  if (!v || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  v.muted = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.setAttribute("webkit-playsinline", "");
  const go = () => { if (v.paused && !v.ended) { const p = v.play(); if (p && p.catch) p.catch(() => {}); } };
  const retryOnTouch = () => { go(); };
  ["touchstart", "pointerdown", "scroll", "click"].forEach((e) => window.addEventListener(e, retryOnTouch, { once: true, passive: true }));
  v.addEventListener("canplay", go);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) go(); });
  window.addEventListener("pageshow", go);
  go();
})();

// Locations: interactive satellite map. The pin is a map marker, so it stays on the address when the map is dragged or zoomed.
(() => {
  const panel = document.getElementById("view-locations");
  const card = panel && panel.querySelector(".location-card");
  const el = card && card.querySelector("#loc-map");
  const copy = panel && panel.querySelector(".locations-copy");
  const cap = card && card.querySelector(".map-caption");
  const HQ = [51.610897, -0.149961];
  if (!el || !copy || typeof L === "undefined") return;
  let map = null;
  function focus() { // put the address in the middle of the part of the map the cards do not cover
    const c = card.getBoundingClientRect(), W = c.width, H = c.height, k = copy.getBoundingClientRect(), p = cap ? cap.getBoundingClientRect() : null;
    let cx, cy;
    if (k.width > W * 0.6) { const top = k.bottom - c.top, bottom = p ? Math.min(H, p.top - c.top) : H; cx = W / 2; cy = bottom - top > 90 ? (top + bottom) / 2 + 10 : top + 70; }
    else { cx = (k.right - c.left + W) / 2; cy = H / 2 + 20; }
    const attr = el.querySelector(".leaflet-bottom.leaflet-right"); // keep the attribution visible above the hours card
    if (attr) attr.style.marginBottom = (p ? Math.max(0, c.bottom - p.top + 4) : 0) + "px";
    map.setView(HQ, 18, { animate: false });
    const pt = map.latLngToContainerPoint(HQ);
    map.panBy([pt.x - cx, pt.y - cy], { animate: false });
  }
  function init() {
    if (map || !card.getBoundingClientRect().width) return;
    card.classList.add("has-map");
    map = L.map(el, { zoomControl: true, minZoom: 12, maxZoom: 19, attributionControl: true, worldCopyJump: false });
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19, attribution: "Imagery © Esri, Maxar, Earthstar Geographics" }).addTo(map);
    L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Transportation/MapServer/tile/{z}/{y}/{x}", { maxZoom: 19 }).addTo(map);
    const w = window.innerWidth <= 640 ? 54 : 68, h = Math.round(w * 1.25);
    const icon = L.divIcon({ className: "dm-pin", html: '<img src="assets/map-pin.png" alt="D&M Renovation, 10 Kirby Close" />', iconSize: [w, h], iconAnchor: [w / 2, h - 3] });
    L.marker(HQ, { icon, title: "D&M Renovation, 10 Kirby Close, London N11 3FE", keyboard: false }).addTo(map).on("click", () => window.open("https://www.google.com/maps/search/?api=1&query=10%20Kirby%20Close%2C%20London%20N11%203FE", "_blank", "noopener"));
    focus();
  }
  const show = () => { if (!panel.hidden) { init(); if (map) { map.invalidateSize(); } } };
  new MutationObserver(show).observe(panel, { attributes: true, attributeFilter: ["hidden"] });
  window.addEventListener("resize", () => { if (map) { map.invalidateSize(); focus(); } });
  show();
})();

// Gallery: before & after cards play together, the line sweeping right to left, then the "before" fades back in.
(() => {
  const boxes = [...document.querySelectorAll(".glass-card .ba")];
  const panel = document.getElementById("view-gallery");
  const dialog = document.getElementById("project-dialog");
  if (!boxes.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)");
  const HOLD = 1100, SWEEP = 3200, REST = 1800, FADE = 900, LOOP = HOLD + SWEEP + REST + FADE;
  const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
  let t0 = null;
  function set(cut, bo) {
    boxes.forEach((b) => {
      b.style.setProperty("--cut", cut + "%");
      b.style.setProperty("--cutpx", (b.clientWidth * cut / 100) + "px");
      b.style.setProperty("--bo", bo);
      b.style.setProperty("--lo", cut > 99.5 || cut < 0.5 ? 0 : 1);
      b.dataset.side = cut < 50 || bo < 0.5 ? "after" : "before";
    });
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!panel || panel.hidden || (dialog && dialog.open) || document.hidden) { t0 = null; return; }
    if (still.matches) { set(50, 1); return; }
    if (t0 === null) t0 = now;
    const t = (now - t0) % LOOP;
    if (t < HOLD) set(100, 1);
    else if (t < HOLD + SWEEP) set(100 * (1 - ease((t - HOLD) / SWEEP)), 1);
    else if (t < HOLD + SWEEP + REST) set(0, 1);
    else set(100, ease((t - HOLD - SWEEP - REST) / FADE));
  }
  requestAnimationFrame(frame);
})();
