
// Video chapters. To add a recording, either upload an .mp4 to proposal/video/ under the file name below,
// or paste a Loom, YouTube or Vimeo share link into "embed" (an embed link wins over the file).
const VIDEOS = [
  { key: "v1", file: "video/01-what-i-heard.mp4", poster: "video/01-what-i-heard.jpg", embed: "" },
  { key: "v2", file: "video/02-the-plan.mp4", embed: "" },
  { key: "v3", file: "video/03-website-direction.mp4", embed: "" },
  { key: "v4", file: "video/04-website-tour.mp4", embed: "" },
  { key: "v5", file: "video/05-next-steps.mp4", embed: "" }
];

(function () {
  const LANGS = ["en", "ru"];
  let L = "en";
  try {
    const h = location.hash.slice(1), s = localStorage.getItem("cradelle-proposal-lang");
    L = LANGS.includes(h) ? h : LANGS.includes(s) ? s : "en";
  } catch (e) {}
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const C = () => COPY[L];

  /* ---------- page copy ---------- */
  function applyCopy() {
    document.documentElement.lang = L;
    document.querySelectorAll("[data-t]").forEach(el => {
      const v = C()[el.dataset.t];
      if (v != null) el.textContent = v;
    });
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === L ? "true" : "false"));
    document.title = C().title;
  }

  /* ---------- the plan (ported from the interactive strategy plan) ---------- */
  const W = PLAN.weeks || 12;
  const pos = (a, b) => `left:${(a - 1) / W * 100}%;width:${(b - a + 1) / W * 100}%`;
  const tick = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line x1="${x1}" y1="${y1 - 4}" x2="${x1}" y2="${y1 + 4}"/><line x1="${x2}" y1="${y2 - 4}" x2="${x2}" y2="${y2 + 4}"/>`;
  const icon = body => `<svg viewBox="0 0 160 92" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const ICONS = [
    icon(`<path d="M62 30l6-8h24l6 8"/><rect x="40" y="30" width="80" height="46" rx="3"/><circle cx="80" cy="53" r="15"/><circle class="a" cx="80" cy="53" r="8"/><rect x="104" y="36" width="9" height="5"/>${tick(40, 86, 120, 86)}`),
    icon(`<path d="M40 78V20l58 58z"/><path d="M50 68V44l24 24z"/><path d="M44 30h4M44 40h6M44 50h4M44 60h6"/><g class="a"><path d="M108 76l26-52 8 4-26 52z"/><path d="M108 76l-1 10 9-6"/></g>`),
    icon(`<rect x="30" y="12" width="100" height="70" rx="2"/><line x1="30" y1="22" x2="130" y2="22"/><circle cx="36" cy="17" r="1.5"/><circle cx="41" cy="17" r="1.5"/><rect class="a" x="38" y="30" width="26" height="20"/><rect x="67" y="30" width="26" height="20"/><rect x="96" y="30" width="26" height="20"/><rect x="38" y="55" width="26" height="20"/><rect x="67" y="55" width="26" height="20"/><rect x="96" y="55" width="26" height="20"/>`),
    icon(`${tick(30, 14, 130, 14)}<rect x="30" y="50" width="100" height="6"/><path d="M42 56v18l16-18M118 56v18l-16-18"/><path class="a" d="M50 50c-6-4-6-12 0-18h-3v-4h10v4h-3c6 6 6 14 0 18z"/><rect x="88" y="34" width="7" height="16"/><rect x="96" y="30" width="7" height="20"/><path d="M104 50l5-17 6 2-5 15"/>`),
    icon(`<path d="M80 20c-16-6-36-6-48-2v58c12-4 32-4 48 2 16-6 36-6 48-2V18c-12-4-32-4-48 2z"/><line x1="80" y1="20" x2="80" y2="78"/><path d="M42 30h28M42 38h28M42 46h22M42 54h28M42 62h18"/><rect class="a" x="90" y="28" width="28" height="22"/><path d="M90 58h28M90 66h20"/>`)
  ];
  const planRoot = document.getElementById("plan");
  const mq = matchMedia("(max-width:760px)");
  let cur = 0, gantt, panel, rows = [];

  function renderPlan() {
    const d = PLAN[L], u = d.ui, months = Math.ceil(W / 4);
    planRoot.innerHTML = `
      <p class="plan-hint">${esc(d.hint)}</p>
      <div class="g" id="gantt" role="group" aria-label="${esc(u.stagesAria)}" style="--wk:${W}">
        <div class="gh"><span class="sp"></span><div class="dimrow">${(PLAN.dimSpans || []).map((s, i) => `<div class="dim" style="${pos(s[0], s[1])}"><span>${esc(d.dims[i])}</span></div>`).join("")}</div></div>
        <div class="gh"><span class="sp"></span><div class="ruler">
          <div class="months" style="grid-template-columns:repeat(${months},minmax(0,1fr))">${Array.from({ length: months }, (_, i) => `<span>${esc(u.month)} ${i + 1}</span>`).join("")}</div>
          <div class="wks" style="grid-template-columns:repeat(${W},minmax(0,1fr))">${Array.from({ length: W }, (_, i) => `<span>${i + 1}</span>`).join("")}</div>
        </div></div>
        ${d.stages.map((s, i) => { const b = PLAN.bars[i] || [1, 1]; return `<button type="button" class="gr" data-i="${i}" aria-controls="detail" aria-expanded="false">
          <span class="lab">${ICONS[i % ICONS.length]}<span><span class="n">${esc(u.stage)} ${esc(s.k)}</span><span class="t">${esc(s.t)}</span><span class="w">${esc(s.w)}</span></span></span>
          <span class="trk"><span class="bar${s.later ? " later" : ""}" style="${pos(b[0], b[1])}"><span class="k">${esc(s.k)}</span></span></span></button>`; }).join("")}
      </div>
      <section id="detail" aria-live="polite" aria-label="${esc(u.detailsAria)}"></section>`;
    gantt = document.getElementById("gantt");
    panel = document.getElementById("detail");
    rows = [...gantt.querySelectorAll(".gr")];
    document.getElementById("nextText").innerHTML = `<strong>${esc(d.nextLead)}</strong> ${esc(d.next)}`;
    document.getElementById("titleBlock").innerHTML = d.tb.map(r => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join("");
    show(cur);
  }
  const list = a => `<ul>${a.map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ul>`;
  function mapHTML(d) {
    return `<div class="map"><p class="cap">${esc(d.mapCap)}</p><span class="home">${esc(d.ui.home)}</span><div class="kids">${d.map.map(m => `<b class="${m[2] ? "f" : ""}">${esc(m[0])}${m[1] ? `<small>${esc(m[1])}</small>` : ""}</b>`).join("")}</div></div>`;
  }
  function aim() {
    if (!panel || mq.matches || !rows[cur]) return;
    const r = rows[cur].querySelector(".bar").getBoundingClientRect(), p = panel.getBoundingClientRect();
    panel.style.setProperty("--x", (r.left + r.width / 2 - p.left) + "px");
  }
  function place() {
    if (!rows[cur]) return;
    if (mq.matches) rows[cur].after(panel); else gantt.after(panel);
    aim();
  }
  function show(i) {
    const d = PLAN[L], u = d.ui;
    cur = Math.max(0, Math.min(i, d.stages.length - 1));
    const s = d.stages[cur];
    rows.forEach((x, j) => x.setAttribute("aria-expanded", j === cur ? "true" : "false"));
    panel.innerHTML = `<span class="lead" aria-hidden="true"></span>
      <div class="dh"><span class="call" aria-hidden="true">${esc(s.k)}</span><div><p class="sub">${esc(u.detail)} ${esc(s.k)}${s.later ? ", " + esc(u.later) : ""}</p><h3>${esc(s.t)}</h3><p class="goal">${esc(s.goal)}</p></div></div>
      ${s.map ? mapHTML(d) : ""}
      <div class="cols"><div><h4>${esc(d.cols[0])}</h4>${list(s.work)}</div><div><h4>${esc(d.cols[1])}</h4>${list(s.get)}</div><div><h4>${esc(d.cols[2])}</h4>${list(s.need)}</div></div>
      <p class="when"><span class="wl">${esc(d.timingLabel)}</span><span>${esc(s.when)}</span></p>`;
    place();
  }
  planRoot.addEventListener("click", e => {
    const gr = e.target.closest(".gr");
    if (gr) show(+gr.dataset.i);
  });
  planRoot.addEventListener("keydown", e => {
    const r = e.target.closest && e.target.closest(".gr");
    if (!r) return;
    const dir = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const n = (+r.dataset.i + dir + rows.length) % rows.length;
    show(n); rows[n].focus();
  });
  mq.addEventListener("change", place);
  if ("ResizeObserver" in window) new ResizeObserver(aim).observe(planRoot);

  /* ---------- video chapters ---------- */
  const stage = document.getElementById("vstage");
  const chapters = document.getElementById("vchapters");
  let vcur = 0;
  function embedUrl(u) {
    let m;
    if ((m = u.match(/loom\.com\/(?:share|embed)\/([\w-]+)/))) return `https://www.loom.com/embed/${m[1]}`;
    if ((m = u.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/))) return `https://www.youtube-nocookie.com/embed/${m[1]}`;
    if ((m = u.match(/vimeo\.com\/(?:video\/)?(\d+)/))) return `https://player.vimeo.com/video/${m[1]}`;
    return u;
  }
  function placeholder(i) {
    return `<div class="vsoon"><span class="vnum">${String(i + 1).padStart(2, "0")}</span><span class="vt">${esc(C()[VIDEOS[i].key])}</span><span class="vs">${esc(C().vSoon)}</span></div>`;
  }
  function renderStage() {
    const v = VIDEOS[vcur];
    if (v.embed) {
      stage.innerHTML = `<iframe src="${esc(embedUrl(v.embed))}" title="${esc(C()[v.key])}" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    } else if (v.file) {
      stage.innerHTML = placeholder(vcur);
      const vid = document.createElement("video");
      vid.controls = true; vid.preload = "metadata"; vid.playsInline = true;
      if (v.poster) vid.poster = v.poster;
      vid.addEventListener("loadedmetadata", () => { stage.innerHTML = ""; stage.appendChild(vid); }, { once: true });
      vid.src = v.file;
    } else {
      stage.innerHTML = placeholder(vcur);
    }
    chapters.querySelectorAll("button").forEach((b, j) => b.setAttribute("aria-current", j === vcur ? "true" : "false"));
  }
  function renderChapters() {
    chapters.innerHTML = VIDEOS.map((v, i) => `<li><button type="button" data-v="${i}"><span class="cn">${String(i + 1).padStart(2, "0")}</span><span>${esc(C()[v.key])}</span></button></li>`).join("");
    renderStage();
  }
  chapters.addEventListener("click", e => {
    const b = e.target.closest("[data-v]");
    if (!b) return;
    vcur = +b.dataset.v; renderStage();
  });

  /* ---------- language ---------- */
  function setLang(l) {
    L = l;
    try { localStorage.setItem("cradelle-proposal-lang", L); } catch (e) {}
    try { history.replaceState(null, "", "#" + L); } catch (e) {}
    applyCopy(); renderPlan(); renderChapters();
  }
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));
  window.addEventListener("hashchange", () => { const h = location.hash.slice(1); if (LANGS.includes(h) && h !== L) setLang(h); });

  /* ---------- reveal on scroll ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduce && "IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -10% 0px" });
    document.querySelectorAll(".reveal").forEach(el => io.observe(el));
  } else {
    document.querySelectorAll(".reveal").forEach(el => el.classList.add("in"));
  }

  applyCopy(); renderPlan(); renderChapters();
})();
