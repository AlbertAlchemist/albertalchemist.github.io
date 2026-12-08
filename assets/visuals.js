/* ---------------------------------------------------------------------
 *  Live "screens" for each project. Every screen is a small, looping,
 *  illustrative simulation of what the system does (no real metrics).
 *  Screens only animate while on-screen.
 * ------------------------------------------------------------------- */
(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rnd = (a, b) => a + Math.random() * (b - a);

  const io = new IntersectionObserver(es => es.forEach(e => { e.target.__on = e.isIntersecting; }), { threshold: 0.05 });
  // waits (without spinning) until the screen is visible again
  async function whenOn(el) { while (!el.__on) await sleep(300); }
  function every(el, ms, fn) { setInterval(() => { if (el.__on || reduce) fn(); }, ms); }

  function chrome(el, title, right) {
    el.innerHTML = "";
    const bar = h("div", "v-bar", `<span class="v-lights"><i></i><i></i><i></i></span><span class="v-title">${title}</span><span class="v-right">${right || ""}</span>`);
    const body = h("div", "v-body");
    el.append(bar, body);
    io.observe(el);
    return body;
  }
  async function typeInto(node, text, speed = 22) {
    node.textContent = "";
    if (reduce) { node.textContent = text; return; }
    for (const ch of text) { node.textContent += ch; await sleep(speed); }
  }

  /* =============================================================
   * 1. NICT — self-evolving agentic translation
   * ============================================================= */
  function evo(el) {
    const body = chrome(el, "Self-evolving translation", `<span class="v-live"><i></i>TTT</span>`);
    body.classList.add("evo");
    const ring = `
      <svg viewBox="-50 -14 320 252" class="evo-ring">
        <defs><path id="evoP" d="M110 30 A80 80 0 1 1 109.9 30"/></defs>
        <circle cx="110" cy="110" r="80" class="evo-orbit"/>
        <circle cx="110" cy="110" r="56" class="evo-orbit faint"/>
        ${["Translate", "Critique", "Revise", "Judge"].map((t, i) => {
          const a = -Math.PI / 2 + i * Math.PI / 2, x = 110 + 80 * Math.cos(a), y = 110 + 80 * Math.sin(a);
          const lx = 110 + 80 * Math.cos(a) + (i === 1 ? 0 : i === 3 ? 0 : 0), ly = y + (i === 2 ? 34 : i === 0 ? -26 : 4);
          const anchor = "middle";
          return `<g class="evo-node" data-i="${i}"><circle cx="${x}" cy="${y}" r="17"/><text x="${x}" y="${y + 4}" class="evo-n">${i + 1}</text>
                  <text x="${i === 1 ? x + 26 : i === 3 ? x - 26 : lx}" y="${i === 1 || i === 3 ? y + 4 : ly}" text-anchor="${i === 1 ? "start" : i === 3 ? "end" : anchor}" class="evo-l">${t}</text></g>`;
        }).join("")}
        <circle r="4" class="evo-pulse"><animateMotion dur="2.4s" repeatCount="indefinite"><mpath href="#evoP"/></animateMotion></circle>
        <text x="110" y="106" class="evo-gen-k" text-anchor="middle">GENERATION</text>
        <text x="110" y="136" class="evo-gen" text-anchor="middle">1</text>
      </svg>`;
    body.innerHTML = `
      <div class="evo-left">${ring}</div>
      <div class="evo-right">
        <div class="evo-block"><span class="tag">JA · source</span><p class="evo-src">この先には、まだ誰も見たことのない景色がある。</p></div>
        <div class="evo-block out"><span class="tag">EN · output</span><p class="evo-out"><span class="t"></span><span class="caret"></span></p></div>
        <div class="evo-note"><span class="k">critic</span><span class="v"></span></div>
        <div class="evo-q"><span class="k">quality</span><svg viewBox="0 0 200 40" preserveAspectRatio="none"><polyline class="evo-line" points=""/><circle class="evo-dot" r="3"/></svg></div>
      </div>`;
    const gens = [
      { out: "Ahead there is a scenery nobody saw.", note: "literal · unnatural", q: 0.28 },
      { out: "Ahead is a view that no one saw yet.", note: "tense fixed", q: 0.5 },
      { out: "Ahead lies a view no one has seen.", note: "fluency ↑", q: 0.72 },
      { out: "Beyond here lies a view no one has ever seen.", note: "accepted ✓", q: 0.92 },
    ];
    const genT = $(".evo-gen", body), outT = $(".evo-out .t", body), noteT = $(".evo-note .v", body);
    const line = $(".evo-line", body), dot = $(".evo-dot", body), nodes = [...body.querySelectorAll(".evo-node")];
    const hist = [];
    (async function run() {
      for (let g = 0; ; g = (g + 1) % gens.length) {
        await whenOn(el);
        if (g === 0) hist.length = 0;
        genT.textContent = g + 1;
        for (let i = 0; i < 4; i++) {
          nodes.forEach((n, k) => n.classList.toggle("on", k === i));
          if (i === 0) typeInto(outT, gens[g].out, 26);
          if (i === 1) { noteT.textContent = gens[g].note; noteT.parentElement.classList.toggle("ok", g === 3); }
          await sleep(reduce ? 0 : 650);
        }
        hist.push(gens[g].q);
        const pts = hist.map((q, i) => `${(i / 3) * 196 + 2},${38 - q * 34}`).join(" ");
        line.setAttribute("points", pts);
        const lp = pts.split(" ").pop().split(",");
        dot.setAttribute("cx", lp[0]); dot.setAttribute("cy", lp[1]);
        await sleep(reduce ? 100000 : g === 3 ? 2200 : 700);
      }
    })();
  }

  /* =============================================================
   * 2. NAIST — panel-level sliding-window context
   * ============================================================= */
  function panels(el) {
    const body = chrome(el, "Long-context agent", `<span class="v-mono ctx-count">ctx 0.0k / 8k</span>`);
    body.classList.add("pan");
    const widths = [74, 52, 96, 60, 84, 48, 110, 66, 58, 92, 70, 54, 100, 62];
    const panel = w => {
      const b = Math.random() < 0.6 ? `<i class="bub" style="left:${rnd(8, 40)}%;top:${rnd(8, 30)}%;width:${rnd(26, 46)}%"></i>` : "";
      const lines = Array.from({ length: 3 }, () => `<i class="ln" style="width:${rnd(30, 80)}%"></i>`).join("");
      return `<div class="pn" style="width:${w}px">${b}<div class="lns">${lines}</div></div>`;
    };
    const row = widths.map(panel).join("");
    body.innerHTML = `
      <div class="pan-view"><div class="pan-strip">${row}${row}</div>
        <div class="pan-win"><span>window</span></div></div>
      <div class="pan-legend"><span>context</span><span><i class="sw pin"></i>kept <i class="sw cur"></i>in window <i class="sw old"></i>evicted</span></div>
      <div class="ctx"><div class="ctx-pin"></div><div class="ctx-run"></div></div>`;
    const run = $(".ctx-run", body), pin = $(".ctx-pin", body), cnt = $(".ctx-count", el);
    let tokens = 0;
    every(el, 520, () => {
      const c = h("i", "chip new");
      run.appendChild(c);
      requestAnimationFrame(() => c.classList.remove("new"));
      tokens = Math.min(8, tokens + rnd(0.25, 0.45));
      if (Math.random() < 0.12 && pin.children.length < 4) { const p = h("i", "chip pinned"); pin.appendChild(p); }
      const max = 18;
      while (run.children.length > max) {
        const old = run.firstElementChild;
        old.classList.add("gone");
        run.removeChild(old);
        tokens = Math.max(5.6, tokens - 0.35);
      }
      [...run.children].forEach((ch, i) => ch.classList.toggle("old", i < 5));
      cnt.textContent = `ctx ${tokens.toFixed(1)}k / 8k`;
    });
  }

  /* =============================================================
   * 3. Super Agent OS — live ops console
   * ============================================================= */
  function os(el) {
    const body = chrome(el, "super-agent-os — runtime", `<span class="v-live"><i></i>running</span><span class="v-mono os-ev">events 0</span>`);
    body.classList.add("os");
    body.innerHTML = `
      <div class="os-col">
        <div class="os-h"><span>Inbox → Router</span><span class="v-mono">batch ≤ 16</span></div>
        <ul class="os-inbox"></ul>
      </div>
      <div class="os-col">
        <div class="os-h"><span>Workers</span><span class="v-mono">sandboxed · ×4</span></div>
        <ul class="os-workers">${[1, 2, 3, 4].map(i => `<li data-i="${i}"><span class="w-id">W${i}</span><span class="w-task">idle</span><span class="w-st">—</span><span class="w-bar"><i></i></span></li>`).join("")}</ul>
        <div class="os-dog"><span class="dog-dot"></span><span class="dog-t">watchdog · all workers healthy</span></div>
      </div>
      <div class="os-foot v-mono"><span>HMAC ✓ idempotent</span><span>SQLite WAL</span><span>54 tests ✓</span></div>`;
    const feed = [
      ["IM", "#dev · deploy failed on main?", "spawn", "investigate deploy"],
      ["GitHub", "PR #42 · please add tests", "spawn", "write tests for #42"],
      ["IM", "#random · lunch anyone?", "ignore"],
      ["CI", "build ✗ test_api.py", "spawn", "fix test_api.py"],
      ["IM", "#dev · staging URL?", "reply"],
      ["GitHub", "issue #57 · README typo", "spawn", "patch README"],
      ["IM", "#general · 👍", "ignore"],
      ["CI", "nightly ✓ all green", "ignore"],
      ["IM", "#ops · rotate the API key", "spawn", "rotate key (ask)"],
      ["GitHub", "PR #43 · review requested", "spawn", "review PR #43"],
    ];
    const inbox = $(".os-inbox", body), workers = [...body.querySelectorAll(".os-workers li")];
    const dog = $(".os-dog", body), dogT = $(".dog-t", body), evT = $(".os-ev", el);
    const busy = new Set();
    let k = 0, n = 0;
    function startWorker(task) {
      const w = workers.find(w => !busy.has(w));
      if (!w) return;
      busy.add(w);
      const bar = $(".w-bar i", w), st = $(".w-st", w);
      $(".w-task", w).textContent = task;
      w.className = "run"; st.textContent = "running";
      bar.style.transition = "none"; bar.style.width = "0%";
      const fail = Math.random() < 0.18, dur = rnd(2600, 4800);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        bar.style.transition = `width ${dur}ms linear`; bar.style.width = fail ? "62%" : "100%";
      }));
      setTimeout(() => {
        if (fail) {
          w.className = "bad"; st.textContent = "timed out";
          dog.classList.add("alert"); dogT.textContent = `watchdog · W${w.dataset.i} reclaimed → requeued`;
          setTimeout(() => {
            dog.classList.remove("alert"); dogT.textContent = "watchdog · all workers healthy";
            w.className = "run"; st.textContent = "retry";
            bar.style.transition = "none"; bar.style.width = "0%";
            requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = "width 2400ms linear"; bar.style.width = "100%"; }));
            setTimeout(() => done(w), 2400);
          }, 1300);
        } else done(w);
      }, dur);
    }
    function done(w) {
      w.className = "ok"; $(".w-st", w).textContent = "done ✓";
      setTimeout(() => { busy.delete(w); w.className = ""; $(".w-task", w).textContent = "idle"; $(".w-st", w).textContent = "—"; $(".w-bar i", w).style.width = "0%"; }, 1500);
    }
    every(el, 1150, () => {
      const [src, text, dec, task] = feed[k++ % feed.length];
      n++; evT.textContent = `events ${n}`;
      const li = h("li", "new", `<span class="src src-${src.toLowerCase()}">${src}</span><span class="txt">${text}</span><span class="dec"></span>`);
      inbox.prepend(li);
      requestAnimationFrame(() => li.classList.remove("new"));
      setTimeout(() => {
        const d = $(".dec", li);
        d.textContent = dec; d.className = `dec d-${dec}`;
        if (dec === "ignore") li.classList.add("ign");
        if (dec === "spawn") startWorker(task);
      }, 520);
      while (inbox.children.length > 7) inbox.lastElementChild.remove();
    });
  }

  /* =============================================================
   * 4. Localization Dots — always-on multilingual sync
   * ============================================================= */
  function dots(el) {
    const body = chrome(el, "localization-dots · docs/", `<span class="v-live"><i></i>always on</span>`);
    body.classList.add("dots");
    const card = (lang, file, src) => `
      <div class="doc ${src ? "src" : ""}" data-l="${lang}">
        <div class="doc-h"><span class="lang">${lang}</span><span class="file">${file}</span><span class="st">${src ? "source" : "synced"}</span></div>
        <div class="doc-b"><i class="g" style="width:82%"></i><i class="g" style="width:64%"></i><p class="nl"></p><i class="g" style="width:74%"></i><i class="g" style="width:48%"></i></div>
      </div>`;
    body.innerHTML = `
      <div class="docs">${card("EN", "README.md", true)}<div class="beam"><i></i></div>${card("JA", "README.ja.md")}${card("ZH", "README.zh.md")}</div>
      <div class="tiers"><span data-t="auto">auto</span><span data-t="pre">if_preapproved</span><span data-t="ask">ask</span><span data-t="handoff">handoff</span><em class="tier-msg"></em></div>`;
    const pairs = [
      ["Offline mode is now available.", "オフラインモードが利用可能になりました。", "现已支持离线模式。"],
      ["Exports now include PDF.", "PDF 形式でのエクスポートに対応しました。", "导出功能现已支持 PDF。"],
      ["Sign-in is twice as fast.", "サインインが 2 倍高速になりました。", "登录速度提升至两倍。"],
    ];
    const docs = [...body.querySelectorAll(".doc")], beam = $(".beam", body);
    const tiers = [...body.querySelectorAll(".tiers span")], msg = $(".tier-msg", body);
    const tier = (t, m, bad) => { tiers.forEach(s => s.classList.toggle("on", s.dataset.t === t)); tiers.forEach(s => s.classList.toggle("bad", bad && s.dataset.t === t)); msg.textContent = m || ""; };
    (async function run() {
      for (let p = 0; ; p = (p + 1) % pairs.length) {
        await whenOn(el);
        docs.forEach(d => { d.classList.remove("hot", "done"); $(".nl", d).textContent = ""; $(".st", d).textContent = d.classList.contains("src") ? "source" : "synced"; });
        tier(null);
        await sleep(500);
        // 1. source edited
        docs[0].classList.add("hot"); $(".st", docs[0]).textContent = "edited +1";
        await typeInto($(".nl", docs[0]), "+ " + pairs[p][0], 30);
        await sleep(300);
        // 2. sync beam + auto tier
        tier("auto", "translate changed chunk only");
        beam.classList.remove("go"); void beam.offsetWidth; beam.classList.add("go");
        await sleep(reduce ? 0 : 900);
        // 3. targets update
        for (const [i, d] of [[1, docs[1]], [2, docs[2]]]) {
          d.classList.add("hot"); $(".st", d).textContent = "translating…";
          await typeInto($(".nl", d), "+ " + pairs[p][i], 34);
          d.classList.remove("hot"); d.classList.add("done"); $(".st", d).textContent = "synced ✓";
        }
        docs[0].classList.remove("hot"); $(".st", docs[0]).textContent = "source ✓";
        await sleep(1200);
        // 4. a destructive action is always handed to a human
        tier("handoff", "delete README.zh.md → needs a human", true);
        await sleep(reduce ? 100000 : 2200);
      }
    })();
  }

  /* =============================================================
   * 5. CCPA2026 — classical poetry eval with schema repair
   * ============================================================= */
  function poem(el) {
    const body = chrome(el, "ccpa2026 · eval pipeline", `<span class="v-mono">Qwen · ≤10B</span>`);
    body.classList.add("poem");
    body.innerHTML = `
      <div class="pm-text">
        <div class="pm-v"><span class="pm-title">静夜思</span>
          <span class="pm-l">床前<b>明月</b>光</span><span class="pm-l">疑是地上霜</span><span class="pm-l">举头望<b>明月</b></span><span class="pm-l">低头思<b>故乡</b></span></div>
      </div>
      <div class="pm-code">
        <div class="pm-task v-mono">task · emotion &amp; allusion</div>
        <pre class="pm-json"></pre>
        <div class="pm-val v-mono"></div>
        <div class="pm-metrics"><div><span>Accuracy</span><i><b></b></i></div><div><span>BLEU</span><i><b></b></i></div><div><span>BERTScore</span><i><b></b></i></div></div>
      </div>`;
    const pre = $(".pm-json", body), val = $(".pm-val", body), bars = [...body.querySelectorAll(".pm-metrics b")];
    const draft = ['{', '  "id": "t2-0137",', '  "emotion": "思乡",', '  "options": ["B"]', '}'];
    const fixed = ['{', '  "id": "t2-0137",', '  "emotion": "思乡",', '  "allusion": false,', '  "options": ["B"]', '}'];
    const render = (lines, mark) => lines.map((l, i) => `<span class="${i === mark ? "add" : ""}">${l.replace(/"([^"]+)":/g, '<em>"$1"</em>:')}</span>`).join("\n");
    (async function run() {
      for (;;) {
        await whenOn(el);
        bars.forEach(b => (b.style.width = "0"));
        val.className = "pm-val v-mono"; val.textContent = "";
        pre.innerHTML = "";
        for (let i = 1; i <= draft.length; i++) { pre.innerHTML = render(draft.slice(0, i)); await sleep(reduce ? 0 : 260); }
        await sleep(400);
        val.className = "pm-val v-mono bad"; val.textContent = "✗ schema · missing \"allusion\" → repair 1/5";
        await sleep(reduce ? 0 : 1300);
        pre.innerHTML = render(fixed, 3);
        await sleep(600);
        val.className = "pm-val v-mono ok"; val.textContent = "✓ schema valid · submitted";
        await sleep(300);
        bars.forEach((b, i) => setTimeout(() => (b.style.width = ["78%", "56%", "84%"][i]), i * 200));
        await sleep(reduce ? 100000 : 3200);
      }
    })();
  }

  const MAP = { evo, panels, os, dots, poem };
  document.querySelectorAll(".vis[data-vis]").forEach(el => {
    try { MAP[el.dataset.vis](el); } catch (e) { console.error(e); }
  });
})();
