(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SITE = window.SITE, I18N = window.I18N;

  /* ---------------- i18n ---------------- */
  const LANGS = ["ja", "en", "zh"];
  function pick() {
    const saved = localStorage.getItem("lang");
    if (LANGS.includes(saved)) return saved;
    const nav = (navigator.language || "ja").toLowerCase();
    if (nav.startsWith("zh")) return "zh";
    if (nav.startsWith("en")) return "en";
    return "ja";
  }
  function setLang(lang) {
    const dict = I18N[lang] || I18N.ja;
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach(el => {
      const v = dict[el.dataset.i18n];
      if (v != null) el.innerHTML = v;
    });
    $$(".lang button").forEach(b => b.classList.toggle("on", b.dataset.lang === lang));
    localStorage.setItem("lang", lang);
  }
  $$(".lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  setLang(pick());

  /* ---------------- config-driven bits ---------------- */
  $$(".iclr-label").forEach(el => (el.textContent = SITE.iclrLabel));
  const mail = $("#mail");
  if (mail) mail.addEventListener("click", e => {
    e.preventDefault();
    location.href = "mailto:" + SITE.mail.join("@");
  });

  /* ---------------- entrance ---------------- */
  setTimeout(() => document.body.classList.add("ready"), 60);

  /* ---------------- grid overlay ---------------- */
  const gridBtn = $("#gridBtn");
  function setGrid(on) {
    document.body.classList.toggle("show-grid", on);
    gridBtn.setAttribute("aria-pressed", on);
  }
  gridBtn.addEventListener("click", () => setGrid(!document.body.classList.contains("show-grid")));
  addEventListener("keydown", e => {
    if ((e.key === "g" || e.key === "G") && !e.metaKey && !e.ctrlKey && !e.altKey && !/input|textarea/i.test(e.target.tagName)) {
      setGrid(!document.body.classList.contains("show-grid"));
    }
  });
  /* ---------------- bar ---------------- */
  const bar = $(".bar");
  const onScroll = () => bar.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  // Highlight the section the reader is in: the last anchor whose top has passed 40% of the viewport.
  const navLinks = $$(".bar-nav a");
  const anchors = navLinks.map(a => $(a.getAttribute("href")));
  function markActive() {
    const y = innerHeight * 0.4;
    let cur = -1;
    anchors.forEach((s, i) => { if (s.getBoundingClientRect().top < y) cur = i; });
    navLinks.forEach((a, i) => a.classList.toggle("active", i === cur));
  }
  addEventListener("scroll", markActive, { passive: true }); markActive();

  /* ---------------- reveal + count-up ---------------- */
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0;
    if (reduce) { el.textContent = to.toFixed(dec); return; }
    const t0 = performance.now(), dur = 1600;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = (to * e).toFixed(dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const revObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add("in");
    if (el.dataset.count) countUp(el);
    $$("[data-count]", el).forEach(countUp);
    revObs.unobserve(el);
  }), { threshold: 0.2 });
  $$(".reveal, .plate, .stage, .pict, .tile").forEach(el => revObs.observe(el));

  /* ---------------- fast-weights matrix (Fig. 1.1) ---------------- */
  const fw = $(".fw");
  if (fw) {
    const NS = "http://www.w3.org/2000/svg", cols = 8, rows = 12, cells = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const rc = document.createElementNS(NS, "rect");
      rc.setAttribute("x", 778 + c * 17.6); rc.setAttribute("y", 78 + r * 17.6);
      rc.setAttribute("width", 11); rc.setAttribute("height", 11);
      cells.push(rc); fw.appendChild(rc);
    }
    const paint = () => cells.forEach(rc => {
      const v = Math.random();
      rc.setAttribute("fill", v > 0.975 ? "#fc3d21" : v > 0.78 ? "#111111" : v > 0.5 ? "#c7c7cc" : "#ececf0");
    });
    paint();
    if (!reduce) setInterval(paint, 1400);
  }
})();
