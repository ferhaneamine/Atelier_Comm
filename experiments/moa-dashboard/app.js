/* NETOPTIM · MOA dashboard experiment — self-contained interactions */
(() => {
  const NS = "http://www.w3.org/2000/svg";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const CIRC = 2 * Math.PI * 70; // donut circumference

  /* ── 1. Procedural skyline + stars ─────────────────── */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function buildSkyline() {
    const sky = $("#skyline");
    if (!sky) return;
    const rnd = mulberry32(0x5eed1);
    const stars = document.createElementNS(NS, "g");
    for (let i = 0; i < 90; i++) {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", (rnd() * 1300).toFixed(1));
      c.setAttribute("cy", (rnd() * 120).toFixed(1));
      c.setAttribute("r", (rnd() * 1.25 + 0.25).toFixed(2));
      c.setAttribute("fill", rnd() > 0.3 ? "#8fe9ff" : "#ffe6ad");
      c.setAttribute("opacity", (0.12 + rnd() * 0.5).toFixed(2));
      c.style.animation = `twinkle ${(2.4 + rnd() * 4).toFixed(1)}s ${(rnd() * 4).toFixed(1)}s ease-in-out infinite`;
      stars.appendChild(c);
    }
    sky.appendChild(stars);

    const buildings = document.createElementNS(NS, "g");
    let x = -16;
    while (x < 1320) {
      const w = 14 + rnd() * 26;
      const h = 26 + Math.pow(rnd(), 1.32) * 92;
      const y = 200 - h;
      const rect = document.createElementNS(NS, "rect");
      rect.setAttribute("x", x.toFixed(1));
      rect.setAttribute("y", y.toFixed(1));
      rect.setAttribute("width", w.toFixed(1));
      rect.setAttribute("height", (h + 2).toFixed(1));
      rect.setAttribute("fill", rnd() > 0.55 ? "url(#bldg2)" : "url(#bldg1)");
      buildings.appendChild(rect);

      const cols = Math.max(1, Math.floor(w / 8));
      const rows = Math.max(1, Math.floor(h / 12));
      for (let ci = 0; ci < cols; ci++) {
        for (let ri = 0; ri < rows; ri++) {
          if (rnd() > 0.63) {
            const win = document.createElementNS(NS, "rect");
            win.setAttribute("x", (x + 3 + ci * 8).toFixed(1));
            win.setAttribute("y", (y + 4 + ri * 11).toFixed(1));
            win.setAttribute("width", "2.2");
            win.setAttribute("height", "3.4");
            win.setAttribute("rx", ".6");
            win.setAttribute("fill", rnd() > 0.84 ? "#ffd27a" : "#4fd8ff");
            win.setAttribute("opacity", (0.2 + rnd() * 0.55).toFixed(2));
            buildings.appendChild(win);
          }
        }
      }
      if (h > 88 && rnd() > 0.45) {
        const mast = document.createElementNS(NS, "line");
        mast.setAttribute("x1", (x + w / 2).toFixed(1));
        mast.setAttribute("x2", (x + w / 2).toFixed(1));
        mast.setAttribute("y1", y.toFixed(1));
        mast.setAttribute("y2", (y - 9).toFixed(1));
        mast.setAttribute("stroke", "#2b6d8c");
        mast.setAttribute("stroke-width", ".8");
        buildings.appendChild(mast);
        const lamp = document.createElementNS(NS, "circle");
        lamp.setAttribute("cx", (x + w / 2).toFixed(1));
        lamp.setAttribute("cy", (y - 9).toFixed(1));
        lamp.setAttribute("r", "1.3");
        lamp.setAttribute("fill", "#ff6b8a");
        lamp.setAttribute("opacity", ".8");
        buildings.appendChild(lamp);
      }
      x += w + 2 + rnd() * 6;
    }
    sky.appendChild(buildings);
  }

  /* ── 2. Animated number counters ───────────────────── */
  function animateTo(el, to, dec = 0, dur = 1200) {
    const from = parseFloat(el.dataset.current || "0");
    if (reduced) { el.textContent = to.toFixed(dec); el.dataset.current = to; return; }
    const t0 = performance.now();
    const frame = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 3);
      const v = from + (to - from) * e;
      el.textContent = v.toFixed(dec);
      el.dataset.current = v.toFixed(4);
      if (p < 1) requestAnimationFrame(frame);
      else { el.textContent = to.toFixed(dec); el.dataset.current = to; }
    };
    requestAnimationFrame(frame);
  }

  function initCounters() {
    $$(".num").forEach((el, i) => {
      const to = parseFloat(el.dataset.target);
      const dec = parseInt(el.dataset.dec || "0", 10);
      setTimeout(() => animateTo(el, to, dec, 1300), 420 + i * 110);
    });
  }

  /* ── 3. KPI sparklines ─────────────────────────────── */
  function initSparklines() {
    $$(".spark").forEach((svg) => {
      let html = "";
      for (let i = 0; i < 12; i++) {
        const h = 4 + Math.random() * 18;
        html += `<rect class="bar" x="${(i * 4.3 + 1).toFixed(1)}" y="${(26 - h).toFixed(1)}" width="2.5" height="${h.toFixed(1)}" rx="1" fill="currentColor" style="animation-delay:${(i * 0.045).toFixed(2)}s"/>`;
      }
      svg.innerHTML = html;
    });
  }

  /* ── 4. Donut chart ────────────────────────────────── */
  const segs = $$(".donut-seg");
  function renderDonut(vals, animate = true) {
    let cum = 0;
    segs.forEach((el, i) => {
      const len = Math.max(0, (vals[i] / 100) * CIRC - 3.5);
      el.style.transition = animate ? "" : "none";
      el.style.strokeDasharray = `${len.toFixed(2)} ${(CIRC - len).toFixed(2)}`;
      el.style.strokeDashoffset = (-cum).toFixed(2);
      cum += (vals[i] / 100) * CIRC;
      const leg = $(`[data-leg="${i}"]`);
      if (leg) leg.textContent = vals[i] + "%";
    });
    const main = $("#donutMain");
    if (main) main.textContent = vals[0] + "%";
  }

  function initDonut() {
    segs.forEach((el) => {
      el.style.strokeDasharray = `0 ${CIRC}`;
      el.style.strokeDashoffset = "0";
    });
    setTimeout(() => renderDonut([45, 30, 25]), 420);
    $$(".leg").forEach((btn) => {
      const i = parseInt(btn.dataset.seg, 10);
      btn.addEventListener("mouseenter", () => {
        segs.forEach((s, j) => {
          s.style.strokeWidth = j === i ? "21" : "17";
          s.style.opacity = j === i ? "1" : ".35";
        });
      });
      btn.addEventListener("mouseleave", () => {
        segs.forEach((s) => { s.style.strokeWidth = "17"; s.style.opacity = "1"; });
      });
      btn.addEventListener("click", () => {
        const order = [0, 1, 2];
        const picked = order.filter((n) => n === i).concat(order.filter((n) => n !== i));
        const labels = { 0: "Video Streaming", 1: "IoT Devices", 2: "VoIP Calls" };
        $("#donutMain").textContent = btn.querySelector("b").textContent.replace("%", "") + "%";
        $("#donutCap").innerHTML = labels[i].replace(" ", "<br>");
      });
    });
  }

  /* ── 5. Parameter sliders ──────────────────────────── */
  function initSliders() {
    $$(".param input[type='range']").forEach((inp) => {
      const out = inp.closest(".param").querySelector(".val");
      const update = () => {
        const min = +inp.min, max = +inp.max, v = +inp.value;
        inp.style.setProperty("--p", ((v - min) / (max - min) * 100).toFixed(1) + "%");
        if (out) out.textContent = (inp.id === "alpha" || inp.id === "beta") ? v.toFixed(2) : v;
      };
      update();
      inp.addEventListener("input", update);
    });
  }

  /* ── 6. Environmental chart draw-in ────────────────── */
  function initEnvChart() {
    const paths = $$(".draw-line");
    const area = $("#envAreaPath");
    paths.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
      p.style.transition = "none";
    });
    if (area) { area.style.opacity = "0"; area.style.transition = "none"; }
    setTimeout(() => {
      paths.forEach((p, i) => {
        p.style.transition = `stroke-dashoffset 1.7s cubic-bezier(.2,.8,.2,1) ${i * 0.25}s`;
        p.style.strokeDashoffset = "0";
      });
      if (area) {
        area.style.transition = "opacity 1.4s ease .4s";
        area.style.opacity = "1";
      }
      // restore the dashed "initial" series once its draw-in has finished
      setTimeout(() => {
        const first = paths[0];
        if (first) {
          first.style.transition = "none";
          first.style.strokeDasharray = "4 5";
          first.style.strokeDashoffset = "0";
        }
      }, 2600);
    }, 550);
  }

  /* ── 7. Toast + Run MOA simulation ─────────────────── */
  const runBtn = $("#runBtn");
  const mapPanel = $(".map-panel");
  const statusEl = $("#optStatus");
  const toastEl = $("#toast");
  const toastMsg = $("#toastMsg");
  let running = false;
  let toastTimer = null;

  function showToast(msg) {
    toastMsg.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 4600);
  }

  function applyOptimized() {
    const updates = [["numPerf", 96.8, 1], ["numQos", 97.4, 1], ["numEnergy", 259, 0], ["numCo2", 131, 0]];
    updates.forEach(([id, to, dec]) => {
      const el = document.getElementById(id);
      if (el) animateTo(el, to, dec, 1400);
    });
    const deltas = [["dPerf", "▲ +3.0%"], ["dQos", "▲ +2.9%"], ["dEnergy", "▼ −9.1%"], ["dCo2", "▼ −9.8%"]];
    deltas.forEach(([id, text]) => { const el = document.getElementById(id); if (el) el.textContent = text; });

    renderDonut([40, 24, 36]);
    const badge = $("#envBadge");
    if (badge) badge.textContent = "−9.8% CO₂";
    const obj = $("#objVal");
    if (obj) obj.textContent = "0.68";
    $$(".env-chart text").forEach((t) => { if (t.textContent === "−7.2%") t.textContent = "−9.8%"; });
    const envPanel = $(".env-panel");
    if (envPanel) envPanel.classList.add("optimized");
  }

  function runMOA() {
    if (running) return;
    running = true;
    const iter = +$("#iterations").value;
    const pop = +$("#population").value;
    const prog = runBtn.querySelector(".run-progress");

    runBtn.disabled = true;
    runBtn.classList.add("is-running");
    runBtn.querySelector(".run-text").textContent = "Optimizing…";
    mapPanel.classList.add("running");
    statusEl.className = "status running";
    statusEl.innerHTML = "<i></i>Running";
    prog.style.width = "0%";

    const dur = reduced ? 500 : 1000 + Math.min(1500, iter * 7);
    const t0 = performance.now();

    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      prog.style.width = (p * 100).toFixed(1) + "%";
      if (p < 1) requestAnimationFrame(tick);
      else finish();
    };

    const finish = () => {
      running = false;
      runBtn.disabled = false;
      runBtn.classList.remove("is-running");
      runBtn.classList.add("is-done");
      runBtn.querySelector(".run-text").textContent = "Optimization complete";
      mapPanel.classList.remove("running");
      statusEl.className = "status done";
      statusEl.innerHTML = "<i></i>Optimized";
      applyOptimized();
      showToast(`MOA converged · ${pop} particles · ${iter} iterations · CO₂ −9.8%`);
      setTimeout(() => {
        runBtn.classList.remove("is-done");
        runBtn.querySelector(".run-text").textContent = "Run MOA";
        prog.style.width = "0%";
      }, 3600);
    };

    requestAnimationFrame(tick);
  }

  if (runBtn) runBtn.addEventListener("click", runMOA);

  /* ── 8. Map layer toggles + zoom ───────────────────── */
  $$(".leg-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      const off = btn.classList.toggle("off");
      $$(`.zone[data-layer="${btn.dataset.layer}"]`).forEach((z) => z.classList.toggle("muted", off));
    });
  });

  let zoom = 1;
  const scene = $("#mapScene");
  const setZoom = (z) => {
    zoom = Math.min(1.6, Math.max(0.8, z));
    scene.setAttribute("transform", `translate(230 125) scale(${zoom}) translate(-230 -125)`);
  };
  const zin = $("#zoomIn"), zout = $("#zoomOut");
  if (zin) zin.addEventListener("click", () => setZoom(zoom + 0.15));
  if (zout) zout.addEventListener("click", () => setZoom(zoom - 0.15));

  /* ── 9. Sidebar navigation ─────────────────────────── */
  $$(".nav-item").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".nav-item").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const page = btn.dataset.page;
      if (page === "run") runMOA();
      else if (page !== "home") showToast(`Prototype — the “${btn.textContent.trim()}” view isn't built in this experiment.`);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "r" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) runMOA();
  });

  /* ── 10. Fit-to-screen board ────────────────────────── */
  const board = $("#board");
  const viewport = $("#viewport");
  const DESIGN = { w: 1400, h: 860 };
  let fitMode = true;

  function fitBoard() {
    if (!fitMode) return;
    const s = Math.min(
      (window.innerWidth - 20) / DESIGN.w,
      (window.innerHeight - 20) / DESIGN.h,
      1.12
    );
    board.style.transform = `scale(${Math.max(0.3, s)})`;
  }

  const fitBtn = $("#viewFit");
  const actualBtn = $("#viewActual");
  if (fitBtn && actualBtn) {
    fitBtn.addEventListener("click", () => {
      fitMode = true;
      viewport.classList.remove("actual");
      fitBtn.classList.add("active");
      actualBtn.classList.remove("active");
      fitBoard();
    });
    actualBtn.addEventListener("click", () => {
      fitMode = false;
      viewport.classList.add("actual");
      actualBtn.classList.add("active");
      fitBtn.classList.remove("active");
      board.style.transform = "none";
    });
  }
  window.addEventListener("resize", fitBoard);

  /* ── 11. Boot ──────────────────────────────────────── */
  buildSkyline();
  initCounters();
  initSparklines();
  initDonut();
  initSliders();
  initEnvChart();
  fitBoard();

  setTimeout(() => showToast("Animated prototype ready — press Run MOA or the R key."), 2200);

})();
