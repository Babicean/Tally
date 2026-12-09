/* Catalogue behaviour. Ports of Tally's component logic (Sheet.tsx, useToast.ts,
   fly.ts, burst.ts, Hero.tsx ring, TrendChart.tsx, WeightCard.tsx, MacroStat.tsx,
   TopBar.tsx). Pure DOM, no dependencies. Not part of the design system API. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = function () { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var fmt = new Intl.NumberFormat();

  /* ---------- haptic (fly.ts) ---------- */
  function haptic(ms) { if (navigator.vibrate) { try { navigator.vibrate(ms || 10); } catch (e) {} } }

  /* ---------- theme + accent (theme.ts) ---------- */
  function radio(group, btn, attr) {
    $$(attr ? "[" + attr + "]" : ".seg-btn, .accent-btn", group).forEach(function (b) {
      var on = b === btn; b.classList.toggle("active", on);
      if (b.getAttribute("role") === "tab") b.setAttribute("aria-selected", String(on)); else b.setAttribute("aria-checked", String(on));
    });
  }
  $("#pv-theme").addEventListener("click", function (e) {
    var b = e.target.closest("[data-theme-opt]"); if (!b) return;
    radio(this, b, "data-theme-opt");
    var t = b.getAttribute("data-theme-opt");
    if (t === "system") delete root.dataset.theme; else root.dataset.theme = t;
    paintSwatches();
  });
  $("#pv-accent").addEventListener("click", function (e) {
    var b = e.target.closest("[data-accent-opt]"); if (!b) return;
    radio(this, b, "data-accent-opt");
    var a = b.getAttribute("data-accent-opt");
    if (a === "azure") delete root.dataset.accent; else root.dataset.accent = a;
    paintSwatches();
  });
  document.addEventListener("click", function (e) {
    var seg = e.target.closest("[data-pv-seg] .seg-btn"); if (seg) radio(seg.parentNode, seg);
    var sw = e.target.closest("[data-pv-switch]"); if (sw) { var on = !sw.classList.contains("on"); sw.classList.toggle("on", on); sw.setAttribute("aria-checked", String(on)); }
    var pin = e.target.closest("[data-pv-pin]");
    if (pin) { var p = !pin.classList.contains("pinned"); pin.classList.toggle("pinned", p); pin.setAttribute("aria-pressed", String(p)); pin.querySelector("path").setAttribute("fill", p ? "currentColor" : "none"); haptic(6); }
  });
  $("#pv-hit-toggle").addEventListener("click", function () {
    var on = !this.classList.contains("on"); this.classList.toggle("on", on); this.setAttribute("aria-checked", String(on));
    document.body.classList.toggle("pv-hit", on);
  });

  /* ---------- swatches ---------- */
  var TOKENS = [
    ["--bg", "Page background; wells"], ["--card", "Raised surface"], ["--card-press", "Pressed row"], ["--ink", "Primary text"], ["--ink-2", "Secondary text"], ["--ink-3", "Tertiary text"],
    ["--accent", "Progress, switch on, bars"], ["--accent-strong", "Filled primary"], ["--accent-ink", "On filled accent"], ["--accent-soft", "Tinted fill"], ["--accent-text", "Accent at text size"],
    ["--fill-quiet", "Quiet raised fill"], ["--danger", "Destructive, errors"], ["--warn", "Over target (never red)"], ["--hairline", "Dividers, tracks"], ["--blur-bg", "Frosted tab bar"], ["--focus-ring", "Keyboard focus"]];
  function paintSwatches() {
    var host = $("#pv-swatches"); var cs = getComputedStyle(root);
    host.innerHTML = TOKENS.map(function (t) {
      var v = cs.getPropertyValue(t[0]).trim();
      return '<div class="pv-swatch" title="' + t[1] + '"><span class="pv-chip" style="background:var(' + t[0] + ')"></span><code>' + t[0] + '</code><span class="pv-val">' + v + '</span><span class="pv-role">' + t[1] + "</span></div>";
    }).join("");
  }
  paintSwatches();
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", paintSwatches);

  /* ---------- easing demo ---------- */
  var CURVES = [["standard-spring 320ms", "cubic-bezier(0.3, 0.9, 0.35, 1)", 320], ["press-spring 200ms", "cubic-bezier(0.3, 0.9, 0.4, 1)", 200], ["gentle-out 320ms", "cubic-bezier(0.25, 0.8, 0.35, 1)", 320], ["progress 700ms", "cubic-bezier(0.3, 0.8, 0.3, 1)", 700], ["overshoot-pop 380ms", "cubic-bezier(0.34, 1.4, 0.5, 1)", 380], ["material 260ms", "cubic-bezier(0.4, 0, 0.2, 1)", 260]];
  $("#pv-motion").innerHTML = CURVES.map(function (c) { return '<div class="pv-curve"><span class="tstat-l">' + c[0] + '</span><span class="pv-track"><span class="pv-dot" style="transition: transform ' + c[2] + "ms " + c[1] + '"></span></span></div>'; }).join("");
  var motionOn = false;
  $("#pv-motion-run").addEventListener("click", function () { motionOn = !motionOn; $$(".pv-dot").forEach(function (d) { d.style.transform = motionOn ? "translateX(calc(var(--pv-run) - 0.75rem))" : "none"; }); });

  /* ---------- category glyphs (CategoryIcon.tsx) ---------- */
  var S = 'stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  var GLYPHS = {
    meal: '<g ' + S + '><path d="M3.5 10.5h13a6.5 6.5 0 01-4.5 6h-4a6.5 6.5 0 01-4.5-6z"/><path d="M7 7.5c0-1.2 1-1.4 1-2.5M11 7.5c0-1.2 1-1.4 1-2.5"/></g>',
    meat: '<g ' + S + '><ellipse cx="12.6" cy="7.4" rx="5.3" ry="4.3" transform="rotate(-45 12.6 7.4)"/><path d="M8.2 10.8l-2 2a2.2 2.2 0 10-1.6 4 2.2 2.2 0 104-1.6l2-2"/></g>',
    drink: '<g ' + S + '><path d="M5.5 7h9l-1.1 9.2a1.5 1.5 0 01-1.5 1.3H8.1a1.5 1.5 0 01-1.5-1.3L5.5 7z"/><path d="M9.5 7l2.2-4.5"/></g>',
    coffee: '<g ' + S + '><path d="M4.5 8h9v4.5a4 4 0 01-4 4h-1a4 4 0 01-4-4V8z"/><path d="M13.5 9h1a2 2 0 010 4h-1M7 5.5c0-1 .8-1.1.8-2M10.5 5.5c0-1 .8-1.1.8-2"/></g>',
    snack: '<g ' + S + '><circle cx="10" cy="10.5" r="6"/><circle cx="7.4" cy="8.6" r="0.45" fill="currentColor"/><circle cx="11.9" cy="7.6" r="0.45" fill="currentColor"/><circle cx="9.3" cy="11.2" r="0.45" fill="currentColor"/><circle cx="12.8" cy="12.1" r="0.45" fill="currentColor"/><circle cx="7.9" cy="13.5" r="0.45" fill="currentColor"/></g>',
    sweet: '<g ' + S + '><path d="M6.2 10.6l3.1 6.6a.8.8 0 001.4 0l3.1-6.6"/><path d="M13.9 7.4a3.9 3.9 0 00-7.8 0"/><path d="M13.9 7.4a1.6 1.6 0 010 3.2H6.1a1.6 1.6 0 010-3.2"/></g>',
    junk: '<g ' + S + '><path d="M5.5 9l1 8h7l1-8"/><path d="M7 9V4.5M10 9V3.5M13 9V4.5"/><path d="M4.5 9h11"/></g>',
    shake: '<g ' + S + '><path d="M7 6.5h6l-.8 10a1.2 1.2 0 01-1.2 1H9a1.2 1.2 0 01-1.2-1L7 6.5z"/><path d="M7.5 4.5h5V6.5h-5zM9 2.5h2"/><path d="M8 10.5h4"/></g>',
  };
  var icon = function (id) { return '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">' + (GLYPHS[id] || '<circle cx="10" cy="10" r="2.5" fill="currentColor" opacity="0.5"/>') + "</svg>"; };
  function catGrid(host, selected) {
    host.innerHTML = Object.keys(GLYPHS).map(function (id) {
      var on = id === selected; var label = id[0].toUpperCase() + id.slice(1);
      return '<button type="button" role="radio" aria-checked="' + on + '" class="cat-option' + (on ? " selected" : "") + '" data-id="' + id + '">' + icon(id) + "<span>" + label + "</span></button>";
    }).join("");
    host.addEventListener("click", function (e) {
      var b = e.target.closest(".cat-option"); if (!b) return;
      var was = b.classList.contains("selected");
      $$(".cat-option", host).forEach(function (x) { x.classList.remove("selected"); x.setAttribute("aria-checked", "false"); });
      if (!was) { b.classList.add("selected"); b.setAttribute("aria-checked", "true"); }
    });
  }
  catGrid($("#pv-cat"), "shake");

  /* ---------- meal checklist ---------- */
  var TICK = '<svg width="11" height="11" viewBox="0 0 12 12" fill="none"><path d="M2 6.4l2.7 2.7L10 3.6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $("#pv-meal").addEventListener("click", function (e) {
    var b = e.target.closest(".meal-option"); if (!b) return;
    var on = !b.classList.contains("on"); b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on));
    var c = b.querySelector(".meal-check"); c.classList.toggle("on", on); c.innerHTML = on ? TICK : "";
    var total = $$(".meal-option.on", this).reduce(function (s, x) { return s + Number(x.dataset.cal); }, 0);
    $("#pv-meal-total").textContent = fmt.format(total) + " cal";
  });

  /* ---------- toasts (Toast.tsx + useToast.ts) ---------- */
  var CONFIRMATIONS = ["Logged", "Counted", "On the tally", "Noted"];
  var toastTimer = 0, toastDur = 0, held = false, toastId = 0;
  var STAR = '<svg class="toast-spark" width="15" height="15" viewBox="0 0 15 15" fill="currentColor" aria-hidden="true"><path d="M7.5 0.8l1.7 4.9 4.9 1.8-4.9 1.8-1.7 4.9-1.7-4.9L.9 7.5l4.9-1.8L7.5.8z"/></svg>';
  var CHECK = '<svg class="toast-check" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function dismiss() { clearTimeout(toastTimer); $("#pv-toast-wrap").innerHTML = ""; }
  function showToast(kind, message, ms, action) {
    clearTimeout(toastTimer); toastDur = ms; held = false; toastId++;
    var wrap = $("#pv-toast-wrap");
    wrap.innerHTML = '<div class="toast toast-' + kind + '" data-id="' + toastId + '">' + (kind === "streak" ? STAR : kind === "confirm" ? CHECK : "") + "<span>" + message + "</span>" + (action ? '<button class="toast-action">' + action.label + "</button>" : "") + "</div>";
    var t = wrap.firstChild;
    var hold = function () { held = true; clearTimeout(toastTimer); };
    var release = function () { if (!held) return; held = false; clearTimeout(toastTimer); toastTimer = setTimeout(dismiss, toastDur); };
    ["pointerenter", "pointerdown", "focusin"].forEach(function (ev) { t.addEventListener(ev, hold); });
    ["pointerleave", "pointerup", "pointercancel", "focusout"].forEach(function (ev) { t.addEventListener(ev, release); });
    if (action) t.querySelector(".toast-action").addEventListener("click", function () { action.onPress(); haptic(10); dismiss(); });
    toastTimer = setTimeout(dismiss, ms);
  }
  function confirmToast() { showToast("confirm", CONFIRMATIONS[Math.floor(Math.random() * CONFIRMATIONS.length)], 1600); }
  $$("[data-pv-toast]").forEach(function (b) {
    b.addEventListener("click", function () {
      var k = b.getAttribute("data-pv-toast");
      if (k === "confirm") confirmToast();
      if (k === "undo") showToast("undo", "Entry deleted", 5000, { label: "Undo", onPress: function () {} });
      if (k === "streak") { showToast("streak", "4 day streak", 2600); }
    });
  });

  /* ---------- fly to total (fly.ts) ---------- */
  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function fly(text, fromEl) {
    var target = document.getElementById("hero-total"); if (!fromEl || !target || reduce()) return;
    var f = fromEl.getBoundingClientRect(), to = target.getBoundingClientRect();
    var sx = f.left + f.width / 2, sy = f.top + f.height / 2, tx = to.left + to.width / 2, ty = to.top + to.height / 2;
    var chip = document.createElement("span"); chip.className = "fly-cal"; chip.textContent = text; chip.style.left = sx + "px"; chip.style.top = sy + "px"; document.body.appendChild(chip);
    var arc = 56 + Math.min(110, Math.abs(ty - sy) * 0.28), cx = sx + (tx - sx) * 0.24, cy = Math.min(sy, ty) - arc;
    var frames = []; for (var i = 0; i <= 22; i++) { var t = i / 22, e = ease(t), u = 1 - e;
      var x = u * u * sx + 2 * u * e * cx + e * e * tx, y = u * u * sy + 2 * u * e * cy + e * e * ty;
      var sc = t < 0.16 ? 0.5 + (t / 0.16) * 0.58 : t < 0.72 ? 1.08 - ((t - 0.16) / 0.56) * 0.12 : 0.96 - ((t - 0.72) / 0.28) * 0.52;
      var op = t < 0.06 ? t / 0.06 : t > 0.84 ? (1 - t) / 0.16 : 1;
      frames.push({ transform: "translate(" + (x - sx) + "px," + (y - sy) + "px) translate(-50%,-50%) scale(" + sc.toFixed(3) + ") rotate(" + (-5 + t * 8).toFixed(1) + "deg)", opacity: op }); }
    chip.animate(frames, { duration: 720, easing: "linear" }).onfinish = function () { chip.remove(); };
  }
  /* ---------- burst (burst.ts) ---------- */
  function celebrate(el) {
    if (!el || reduce()) return; var r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    var cs = getComputedStyle(root), colors = ["--accent", "--warn", "--ink-3"].map(function (v) { return cs.getPropertyValue(v).trim(); });
    for (var i = 0; i < 20; i++) { var p = document.createElement("span"); p.className = "burst-p"; var size = 4 + Math.random() * 4;
      p.style.width = size + "px"; p.style.height = size + "px"; p.style.left = cx + "px"; p.style.top = cy + "px"; p.style.background = colors[i % 3]; if (Math.random() < 0.4) p.style.borderRadius = "1.5px"; document.body.appendChild(p);
      var a = (i / 20) * Math.PI * 2 + Math.random() * 0.5, d = 55 + Math.random() * 65, dx = Math.cos(a) * d, dy = Math.sin(a) * d - 24, fall = 30 + Math.random() * 26;
      (function (p) { p.animate([{ transform: "translate(-50%,-50%) scale(0.4)", opacity: 1 }, { transform: "translate(calc(-50% + " + dx + "px), calc(-50% + " + dy + "px)) scale(1)", opacity: 1, offset: 0.55 }, { transform: "translate(calc(-50% + " + dx * 1.15 + "px), calc(-50% + " + (dy + fall) + "px)) scale(0.5)", opacity: 0 }], { duration: 620 + Math.random() * 280, easing: "cubic-bezier(0.2, 0.7, 0.35, 1)" }).onfinish = function () { p.remove(); }; })(p);
    }
  }

  /* ---------- ring, count-up, sparkles, unit flip (Hero.tsx, AnimatedNumber.tsx) ---------- */
  var GOAL = 2200, C = 2 * Math.PI * 116, total = 0, shown = 0, unit = "kcal", raf = 0;
  var SPARK_COLORS = ["var(--accent)", "var(--warn)", "var(--ink-3)"];
  var SPARKS = []; for (var i = 0; i < 16; i++) { var ang = i * 137.508 * Math.PI / 180, rad = 64 + ((i * 31) % 40);
    SPARKS.push({ x: 120 + Math.cos(ang) * rad, y: 120 + Math.sin(ang) * rad, size: 1.6 + ((i * 13) % 10) / 6, star: i % 3 === 0, color: SPARK_COLORS[i % 3], delay: (i % 7) * 0.55, dur: 2.6 + (i % 4) * 0.7 }); }
  function star(r) { var n = r * 0.38; return "M0 " + -r + " L" + n + " " + -n + " L" + r + " 0 L" + n + " " + n + " L0 " + r + " L" + -n + " " + n + " L" + -r + " 0 L" + -n + " " + -n + " Z"; }
  var disp = function (kcal) { return unit === "kj" ? Math.round(kcal * 4.184) : Math.round(kcal); };
  function countTo(v) {
    cancelAnimationFrame(raf); var from = shown;
    if (reduce() || from === v) { shown = v; $("#hero-total").textContent = fmt.format(v); return; }
    var start = performance.now();
    var tick = function (now) { var t = Math.min(1, (now - start) / 480), e = 1 - Math.pow(1 - t, 3); var cur = Math.round(from + (v - from) * e); shown = cur; $("#hero-total").textContent = fmt.format(cur); if (t < 1) raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
  }
  function setTotal(kcal) {
    total = kcal; var progress = Math.min(total / GOAL, 1), over = total > GOAL * 1.02;
    var ring = $("#pv-ring-progress"); ring.setAttribute("stroke-dashoffset", String(C * (1 - progress))); ring.classList.toggle("over", over);
    var n = Math.min(16, Math.floor(progress * 16));
    $("#pv-sparkles").innerHTML = SPARKS.slice(0, n).map(function (s) { return '<g class="sparkle" style="--tw-delay:' + s.delay + "s;--tw-dur:" + s.dur + 's" transform="translate(' + s.x + " " + s.y + ')" fill="' + s.color + '">' + (s.star ? '<path d="' + star(s.size * 1.9) + '"/>' : '<circle r="' + s.size + '"/>') + "</g>"; }).join("");
    var h = $("#hero-total"); h.classList.remove("pulse"); void h.offsetWidth; h.classList.add("pulse");
    countTo(disp(total));
    // the tab ring mirrors the hero ring (TabRing.tsx)
    var arc = $("#pv-tabring-arc"), tc = 2 * Math.PI * 6.5; arc.setAttribute("stroke-dashoffset", String(tc * (1 - progress))); arc.style.opacity = progress > 0 ? 1 : 0; $(".tab-ring").classList.toggle("over", over);
    $("#pv-range-v").textContent = Math.round(total / GOAL * 100) + "%"; $("#pv-range").value = Math.round(total / GOAL * 100);
  }
  $("#pv-range").addEventListener("input", function () { setTotal(Math.round(GOAL * this.value / 100)); });
  requestAnimationFrame(function () { setTotal(1290); });
  $("#pv-flip").addEventListener("click", function () {
    var btn = this; haptic(6);
    var swap = function () { unit = unit === "kcal" ? "kj" : "kcal"; shown = disp(total); $("#hero-total").textContent = fmt.format(shown); $("#pv-ring-caption").textContent = "of " + fmt.format(disp(GOAL)) + (unit === "kj" ? " kJ" : " cal"); };
    if (reduce()) { swap(); return; }
    btn.classList.add("eflip-out");
    btn.addEventListener("animationend", function step(e) {
      if (e.animationName === "stat-flip-out") { swap(); btn.classList.remove("eflip-out"); btn.classList.add("eflip-in"); }
      else if (e.animationName === "stat-flip-in") { btn.classList.remove("eflip-in"); btn.removeEventListener("animationend", step); }
    });
  });
  $("#pv-fly").addEventListener("click", function () { fly("+120", this); haptic(10); setTimeout(function () { setTotal(total + 120); }, 380); confirmToast(); });
  $("#pv-burst").addEventListener("click", function () { celebrate(document.getElementById("hero-total")); haptic(24); showToast("streak", "Target reached", 2600); });
  $$("[data-pv-log]").forEach(function (b) { b.addEventListener("click", function () { var c = Number(b.dataset.pvLog); fly("+" + c, b); haptic(10); setTimeout(function () { setTotal(total + c); }, 380); confirmToast(); }); });

  /* ---------- add form: invalid + submit ---------- */
  var form = $("#pv-addform");
  form.addEventListener("submit", function (e) {
    e.preventDefault(); var inp = form.querySelector('input[aria-label="Calories"]'); var v = Number(inp.value.replace(/,/g, ""));
    var field = inp.closest(".field"); var err = form.querySelector(".add-error");
    if (!(v > 0 && v <= 20000)) {
      field.classList.remove("invalid"); void field.offsetWidth; field.classList.add("invalid"); inp.setAttribute("aria-invalid", "true");
      if (!err) { err = document.createElement("p"); err.className = "add-error"; err.setAttribute("role", "alert"); form.appendChild(err); }
      err.textContent = inp.value.trim() === "" ? "Enter how many calories to add." : "Calories must be a positive number up to 20,000."; inp.focus(); return;
    }
    fly("+" + fmt.format(v), form.querySelector(".add-submit")); haptic(10); setTimeout(function () { setTotal(total + v); }, 380); confirmToast();
    form.reset(); field.classList.remove("invalid"); if (err) err.remove(); inp.focus();
  });
  form.addEventListener("input", function () { var f = form.querySelector(".field.invalid"); if (f) f.classList.remove("invalid"); var err = form.querySelector(".add-error"); if (err) err.remove(); });
  $("[data-pv-reveal]").addEventListener("click", function () { this.hidden = true; form.querySelector(".add-macros").style.display = ""; });
  $("#pv-invalid-btn").addEventListener("click", function () { var f = $("#pv-invalid-field"); f.classList.remove("invalid"); void f.offsetWidth; f.classList.add("invalid"); $("#pv-invalid-error").hidden = false; });
  $("#pv-invalid-field input").addEventListener("input", function () { $("#pv-invalid-field").classList.remove("invalid"); $("#pv-invalid-error").hidden = true; });
  $("#pv-pw-toggle").addEventListener("click", function () { var p = $("#pv-pw"), show = p.type === "password"; p.type = show ? "text" : "password"; this.setAttribute("aria-pressed", String(show)); this.setAttribute("aria-label", show ? "Hide password" : "Show password"); });
  $("#pv-when").addEventListener("change", function () { var d = new Date(this.value); if (!isNaN(d)) $("#pv-when-label").textContent = d.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) + " · " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }); });

  /* ---------- entry list (EntryList.tsx) ---------- */
  var entries = [["Greek yoghurt", "6:05 pm · 15 g protein · 4 g fat", 150, 1], ["Flat white", "3:10 pm · 12 g protein · 12 g fat", 240, 2], ["Chicken salad wrap", "12:50 pm · 38 g protein · 18 g fat", 520, 1]];
  var REP = '<svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M7 2.5v9M2.5 7h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function entryHTML(e, i) {
    return '<div class="entry-shell" data-i="' + i + '"><div class="entry-clip"><div class="entry-row"><button class="entry-main" aria-label="Edit ' + e[0] + '"><span class="entry-text"><span class="entry-title">' + e[0] + (e[3] > 1 ? '<span class="entry-count">×' + e[3] + "</span>" : "") + '</span><span class="entry-time">' + e[1] + '</span></span><span class="entry-cal">+' + fmt.format(e[2]) + '<span class="unit">cal</span></span></button>' +
      '<button class="entry-repeat" aria-label="Log ' + e[0] + ' again">' + REP + '</button><button class="entry-delete" aria-label="' + (e[3] > 1 ? "Remove one " : "Delete ") + e[0] + '"><svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="' + (e[3] > 1 ? "M3 7h8" : "M3 3l8 8M11 3l-8 8") + '" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div></div></div>';
  }
  function renderEntries() { $("#pv-entries").innerHTML = entries.map(entryHTML).join(""); $("#pv-entry-count").textContent = entries.length; }
  renderEntries();
  $("#pv-entries").addEventListener("click", function (ev) {
    var shell = ev.target.closest(".entry-shell"); if (!shell) return; var i = Number(shell.dataset.i), e = entries[i];
    if (ev.target.closest(".entry-repeat")) { fly("+" + (e[2] / e[3]), ev.target.closest(".entry-repeat")); haptic(10); confirmToast(); setTimeout(function () { setTotal(total + e[2] / e[3]); }, 380); }
    if (ev.target.closest(".entry-delete")) {
      haptic(8);
      if (e[3] > 1) { var unitCal = e[2] / e[3]; e[3]--; e[2] -= unitCal; renderEntries(); showToast("undo", "Removed one", 5000, { label: "Undo", onPress: function () { e[3]++; e[2] += unitCal; renderEntries(); } }); return; }
      shell.classList.add("leaving");
      setTimeout(function () { var removed = entries.splice(i, 1)[0]; renderEntries(); showToast("undo", "Entry deleted", 5000, { label: "Undo", onPress: function () { entries.splice(i, 0, removed); renderEntries(); var s = $$(".entry-shell")[i]; if (s) s.classList.add("entering"); } }); }, 240);
    }
  });

  /* ---------- menu rows (MenuScreen.tsx) ---------- */
  var MENU = [["Flat white", "120 cal · 6 g protein · 6 g fat", "coffee", true], ["Protein shake", "210 cal · 30 g protein · 3 g fat", "shake", true], ["Usual breakfast", "2 items · 500 cal · 20 g protein · 15 g fat", "meal", false], ["Chicken salad wrap", "520 cal · 38 g protein · 18 g fat", "meat", false]];
  var STARP = "M8 1.8l1.85 3.75 4.15.6-3 2.92.71 4.13L8 11.25l-3.71 1.95.71-4.13-3-2.92 4.15-.6L8 1.8z";
  $("#pv-menu").innerHTML = MENU.map(function (m) {
    return '<div class="menu-row"><button class="menu-main" aria-label="Edit ' + m[0] + '"><span class="menu-tile" aria-hidden="true">' + icon(m[2]) + '</span><span class="menu-text"><span class="menu-name">' + m[0] + '</span><span class="menu-detail">' + m[1] + "</span></span></button>" +
      '<button class="menu-pin' + (m[3] ? " pinned" : "") + '" data-pv-pin aria-pressed="' + m[3] + '" aria-label="Pin ' + m[0] + '"><svg width="16" height="16" viewBox="0 0 16 16"><path d="' + STARP + '" fill="' + (m[3] ? "currentColor" : "none") + '" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/></svg></button>' +
      '<button class="menu-log" aria-label="Log ' + m[0] + '"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button></div>';
  }).join("");
  $("#pv-menu").addEventListener("click", function (e) { var b = e.target.closest(".menu-log"); if (!b) return; var c = Number(b.closest(".menu-row").querySelector(".menu-detail").textContent.match(/(\d+) cal/)[1]); fly("+" + c, b); haptic(10); confirmToast(); setTimeout(function () { setTotal(total + c); }, 380); });

  /* ---------- day groups (HistoryScreen.tsx) ---------- */
  var CHEV = '<svg class="day-chevron" width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 2l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DAYS = [["Today", 1290, [["7:45 am", "Oat porridge with berries", 380], ["10:30 am", "Flat white", 120], ["12:50 pm", "Chicken salad wrap", 520]]], ["Yesterday", 1815, [["7:50 am", "Oat porridge with berries", 380], ["8:15 pm", "Salmon and rice", 690]]], ["Saturday, 5 December", null, null], ["Friday, 4 December", 1135, [["10:20 am", "Flat white", 120], ["1:00 pm", "Burrito bowl", 760]]]];
  $("#pv-days").innerHTML = DAYS.map(function (d) {
    if (!d[1]) return '<div class="day-group day-gap"><button class="day-toggle"><span class="day-label">' + d[0] + '</span><span class="day-gap-note">nothing logged</span><span class="day-gap-add" aria-hidden="true">+</span></button></div>';
    return '<div class="day-group"><button class="day-toggle" aria-expanded="false"><span class="day-label">' + d[0] + '</span><span class="day-total">' + fmt.format(d[1]) + '<span class="unit">cal</span></span>' + CHEV + '</button><div class="day-detail"><div class="day-detail-clip">' +
      d[2].map(function (r) { return '<div class="day-entry"><span class="day-entry-time">' + r[0] + '</span><span class="day-entry-title">' + r[1] + '</span><span class="day-entry-cal">+' + r[2] + '<span class="unit">cal</span></span></div>'; }).join("") +
      (d[0] !== "Today" ? '<button class="backdate-btn">+ Add to this day</button>' : "") + "</div></div></div>";
  }).join("");
  $("#pv-days").addEventListener("click", function (e) {
    var t = e.target.closest(".day-toggle"); if (!t) return; var g = t.parentNode;
    if (g.classList.contains("day-gap")) { openSheet("pv-sheet-form", "Add to Saturday"); return; }
    var open = !g.classList.contains("open"); $$(".day-group.open", this).forEach(function (x) { x.classList.remove("open"); x.querySelector(".day-toggle").setAttribute("aria-expanded", "false"); });
    if (open) { g.classList.add("open"); t.setAttribute("aria-expanded", "true"); }
  });

  /* ---------- tab bar ---------- */
  $$("[data-pv-tab]").forEach(function (b) {
    b.addEventListener("click", function () {
      var i = Number(b.dataset.pvTab); $("#pv-tab-indicator").style.transform = "translateX(" + i * 100 + "%)";
      $$("[data-pv-tab]").forEach(function (x) { var on = x === b; x.classList.toggle("active", on); if (on) x.setAttribute("aria-current", "page"); else x.removeAttribute("aria-current"); });
    });
  });

  /* ---------- carousel + dots ---------- */
  var track = $("#pv-track");
  track.addEventListener("scroll", function () { var p = Math.round(track.scrollLeft / track.clientWidth); $$("[data-pv-dot]").forEach(function (d, i) { d.classList.toggle("active", i === p); d.setAttribute("aria-selected", String(i === p)); }); });
  $$("[data-pv-dot]").forEach(function (d) { d.addEventListener("click", function () { haptic(4); track.scrollTo({ left: Number(d.dataset.pvDot) * track.clientWidth, behavior: reduce() ? "auto" : "smooth" }); }); });

  /* ---------- top bar (TopBar.tsx) ---------- */
  var PERIOD = {
    morning: '<path d="M2 12h12M4.5 12a3.5 3.5 0 0 1 7 0"/><path d="M8 3.5v2M3.6 6l1.4 1.4M12.4 6 11 7.4"/>',
    afternoon: '<circle cx="8" cy="8" r="2.75"/><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.4 3.4l1.4 1.4M11.2 11.2l1.4 1.4M3.4 12.6l1.4-1.4M11.2 4.8l1.4-1.4"/>',
    evening: '<path d="M11.5 10.2A5 5 0 0 1 5.8 4.5a5 5 0 1 0 5.7 5.7z"/>',
    night: '<path d="M10.5 10.7A4.5 4.5 0 0 1 5.3 5.5a4.5 4.5 0 1 0 5.2 5.2z"/><path d="M12.5 2.5v2M11.5 3.5h2"/>' };
  function greet() {
    var h = new Date().getHours(); var p = h >= 5 && h <= 11 ? "morning" : h >= 12 && h <= 16 ? "afternoon" : h >= 17 && h <= 22 ? "evening" : "night";
    var text = { morning: "Good morning", afternoon: "Good afternoon", evening: "Good evening", night: "Late night" }[p];
    var host = $("#pv-wordmark"); host.innerHTML = '<span class="topbar-label greeting"><svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="period-icon" aria-hidden="true">' + PERIOD[p] + "</svg>" + text + "</span>";
    setTimeout(function () { host.innerHTML = '<span class="topbar-label day">' + new Date().toLocaleDateString(undefined, { weekday: "long" }) + "</span>"; }, 3800);
  }
  greet();
  $("#pv-wordmark").addEventListener("click", function () { this.classList.add("spinning"); haptic(8); });
  $("#pv-wordmark").addEventListener("animationend", function (e) { if (e.animationName === "wordmark-spin") this.classList.remove("spinning"); });
  $("#pv-gear").addEventListener("click", function () { this.classList.add("spinning"); openSheet("pv-sheet-settings", "Settings"); });
  $("#pv-gear").addEventListener("animationend", function () { this.classList.remove("spinning"); });

  /* ---------- charts (TrendChart.tsx, WeightCard.tsx) ---------- */
  var W = 320, H = 148, TOP = 26, BOTTOM = 22, PH = H - TOP - BOTTOM, BW = 26, R = 4;
  var pts = [["T", 1815], ["F", 1135], ["S", 0], ["S", 2180], ["M", 1750], ["T", 2050], ["W", 1290]], avg = 1451, active = null;
  function barPath(x, y, w, h) { var r = Math.min(R, h / 2, w / 2), b = TOP + PH; return "M " + x + " " + b + " V " + (y + r) + " Q " + x + " " + y + " " + (x + r) + " " + y + " H " + (x + w - r) + " Q " + (x + w) + " " + y + " " + (x + w) + " " + (y + r) + " V " + b + " Z"; }
  function drawBars() {
    var max = Math.max.apply(null, pts.map(function (p) { return p[1]; }).concat([avg, 1])), slot = W / pts.length, sc = function (v) { return v / max * PH; };
    var s = '<line class="avg-line" x1="0" x2="' + W + '" y1="' + (TOP + PH - sc(avg)) + '" y2="' + (TOP + PH - sc(avg)) + '"/>';
    pts.forEach(function (p, i) { var x = slot * i + (slot - BW) / 2, h = sc(p[1]), today = i === pts.length - 1;
      var dim = active === null ? !today : active !== i;
      s += p[1] > 0 ? '<path class="bar' + (dim ? " dim" : "") + '" d="' + barPath(x, TOP + PH - h, BW, h) + '"/>' : '<rect class="stub" x="' + x + '" y="' + (TOP + PH - 3) + '" width="' + BW + '" height="3" rx="1.5"/>';
      s += '<text class="axis-label' + (today ? " today" : "") + '" x="' + (slot * i + slot / 2) + '" y="' + (H - 6) + '">' + p[0] + "</text>";
      s += '<rect class="bar-hit" data-i="' + i + '" x="' + slot * i + '" y="0" width="' + slot + '" height="' + H + '"/>'; });
    s += '<line class="baseline" x1="0" x2="' + W + '" y1="' + (TOP + PH + 0.5) + '" y2="' + (TOP + PH + 0.5) + '"/>';
    if (active !== null && pts[active][1] > 0) s += '<text class="tip-value" x="' + Math.min(Math.max(slot * active + slot / 2, 20), W - 20) + '" y="' + Math.max(TOP + PH - sc(pts[active][1]) - 8, 12) + '">' + fmt.format(pts[active][1]) + "</text>";
    $("#pv-bars").innerHTML = s;
  }
  drawBars();
  $("#pv-bars").addEventListener("click", function (e) { var h = e.target.closest(".bar-hit"); if (!h) return; var i = Number(h.dataset.i); active = active === i ? null : i; drawBars(); });
  (function line() {
    var kg = [78.4, 78.6, 78.1, 78.0, 77.9, 78.2, 77.8, 77.6, 77.7, 77.4, 77.5, 77.2, 77.3, 77.0, 76.9, 77.1, 76.8, 76.7];
    var lo = Math.min.apply(null, kg), hi = Math.max.apply(null, kg), span = hi - lo || 1;
    var px = function (i) { return 10 + i / (kg.length - 1) * 300; }, py = function (v) { return 84 - (v - lo) / span * 68; };
    var s = '<polyline class="exline" points="' + kg.map(function (v, i) { return px(i) + "," + py(v); }).join(" ") + '"/>';
    kg.forEach(function (v, i) { var last = i === kg.length - 1; s += '<circle class="exdot' + (last ? " now" : "") + '" cx="' + px(i) + '" cy="' + py(v) + '" r="' + (last ? 4 : 3) + '"/>'; if (i === 0 || last) s += '<text class="axis-label exval" x="' + px(i) + '" y="' + (py(v) - 8) + '">' + v + "</text>"; });
    s += '<text class="axis-label" x="10" y="97" text-anchor="start">21 Nov</text><text class="axis-label" x="310" y="97" text-anchor="end">8 Dec</text>';
    $("#pv-line").innerHTML = s;
  })();

  /* ---------- flippable stat (MacroStat.tsx) ---------- */
  var faces = [["", "83", "protein / day"], ["", "41", "fat / day"], ["≈ ", "162", "carbs / day"]], fi = 0;
  $("#pv-macrostat").addEventListener("click", function () {
    var b = this; haptic(6);
    var swap = function () { fi = (fi + 1) % faces.length; var f = faces[fi]; b.innerHTML = '<span class="tstat-v">' + (f[0] ? '<span class="u">' + f[0] + "</span>" : "") + f[1] + '<span class="u"> g</span></span><span class="tstat-l">' + f[2] + "</span>"; };
    if (reduce()) { swap(); return; }
    b.classList.add("flip-out");
    b.addEventListener("animationend", function step() { if (b.classList.contains("flip-out")) { b.classList.remove("flip-out"); swap(); b.classList.add("flip-in"); } else { b.classList.remove("flip-in"); b.removeEventListener("animationend", step); } });
  });

  /* ---------- sheets (Sheet.tsx) ---------- */
  var DISMISS_PX = 96, FLICK = 0.55;
  var rubber = function (dy) { return 44 * (1 - 1 / (dy / 60 + 1)); };
  function openSheet(tplId, title) {
    var titles = { "pv-sheet-form": "Edit item", "pv-sheet-list": "From the Menu", "pv-sheet-settings": "Settings" };
    var tpl = document.getElementById(tplId);
    var backdrop = document.createElement("div"); backdrop.className = "sheet-backdrop";
    backdrop.innerHTML = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + (title || titles[tplId]) + '"><div class="sheet-handle"><div class="sheet-grabber" aria-hidden="true"></div><h2 class="sheet-title">' + (title || titles[tplId]) + '</h2></div><div class="sheet-body"></div><button type="button" class="sheet-close" aria-label="Close"><svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>';
    var panel = backdrop.firstChild, body = panel.querySelector(".sheet-body");
    body.appendChild(tpl.content.cloneNode(true));
    var cg = body.querySelector("[data-pv-catgrid]"); if (cg) catGrid(cg, "shake");
    var pl = body.querySelector("[data-pv-picklist]"); if (pl) pl.innerHTML = MENU.map(function (m) { return '<button class="pick-row" aria-label="Log ' + m[0] + '"><span class="menu-tile" aria-hidden="true">' + icon(m[2]) + '</span><span class="menu-text"><span class="menu-name">' + m[0] + '</span><span class="menu-detail">' + m[1] + '</span></span><span class="menu-log" aria-hidden="true"><svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></button>'; }).join("");
    document.body.appendChild(backdrop);
    var first = panel.querySelector("input, button"); if (first) first.focus();
    var closing = false, dy = 0, dragging = false, d = { startY: 0, lastY: 0, lastT: 0, v: 0 };
    function close() {
      if (closing) return; closing = true; panel.style.setProperty("--drag-y", Math.max(0, dy) + "px"); panel.style.transform = "";
      backdrop.classList.add("closing"); panel.classList.add("closing"); window.removeEventListener("keydown", onKey);
      setTimeout(function () { backdrop.remove(); }, 200);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    window.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", close);
    panel.addEventListener("click", function (e) { e.stopPropagation(); if (e.target.closest(".sheet-close")) close(); if (e.target.closest(".sheet-actions .add-submit")) { e.preventDefault(); close(); } if (e.target.closest(".pick-row")) { var row = e.target.closest(".pick-row"); fly("+" + row.querySelector(".menu-detail").textContent.match(/(\d+) cal/)[1], row); confirmToast(); close(); } });
    panel.querySelector("form") && panel.querySelector("form").addEventListener("submit", function (e) { e.preventDefault(); close(); });
    var two = panel.querySelector(".sheet-secondary:not(.quiet)"); if (two) { var armed = false; two.addEventListener("click", function () { if (!armed) { armed = true; two.textContent = "Tap again to delete"; return; } close(); }); }
    var handle = panel.querySelector(".sheet-handle");
    handle.addEventListener("pointerdown", function (e) { if (!e.isPrimary || closing) return; d = { startY: e.clientY, lastY: e.clientY, lastT: e.timeStamp, v: 0 }; dragging = true; panel.classList.add("dragged", "dragging"); handle.setPointerCapture(e.pointerId); });
    handle.addEventListener("pointermove", function (e) { if (!dragging || !e.isPrimary) return; var dt = e.timeStamp - d.lastT; if (dt > 0) d.v = (e.clientY - d.lastY) / dt; d.lastY = e.clientY; d.lastT = e.timeStamp; var raw = e.clientY - d.startY; dy = raw >= 0 ? raw : -rubber(-raw); panel.style.transform = "translateY(" + dy + "px)"; });
    var up = function (e) { if (!dragging) return; dragging = false; panel.classList.remove("dragging"); var stale = e.timeStamp - d.lastT > 120, flung = !stale && dy > 20 && d.v > FLICK; if (dy > DISMISS_PX || flung) close(); else { dy = 0; panel.style.transform = ""; } };
    handle.addEventListener("pointerup", up); handle.addEventListener("pointercancel", up);
  }
  window.pvOpenSheet = openSheet;
  $$("[data-pv-open]").forEach(function (b) { b.addEventListener("click", function () { openSheet(b.getAttribute("data-pv-open")); }); });
  $("#pv-twotap").addEventListener("click", function () { if (this.dataset.armed) { this.textContent = "Delete meal"; delete this.dataset.armed; showToast("undo", "Meal deleted", 5000, { label: "Undo", onPress: function () {} }); return; } this.dataset.armed = "1"; this.textContent = "Tap again to delete"; });

  /* ---------- reference screenshots ---------- */
  var SHOTS = ["welcome", "today", "today-scrolled", "today-hero-page2", "today-no-goal", "today-over-goal", "today-empty", "toast-confirm", "toast-undo", "toast-streak", "menu", "menu-empty", "history", "history-days", "history-empty",
    "sheet-settings-top", "sheet-settings-middle", "sheet-settings-bottom", "sheet-account-signed-out", "sheet-account-login", "sheet-account-signed-in", "sheet-account-delete-confirm", "sheet-edit-entry", "sheet-menu-item-new", "sheet-menu-item-edit", "sheet-meal", "sheet-menu-pick", "sheet-goal", "sheet-weight", "sheet-backdate"];
  $("#pv-shots").innerHTML = SHOTS.map(function (n) { return '<figure class="pv-shot"><div class="pv-shot-pair"><img loading="lazy" alt="' + n + ' light" src="references/screens/' + n + '--light.png"><img loading="lazy" alt="' + n + ' dark" src="references/screens/' + n + '--dark.png"></div><figcaption class="pv-caption">' + n + "</figcaption></figure>"; }).join("");
  $$(".pv-shot img").forEach(function (img) { img.addEventListener("error", function () { img.closest(".pv-shot").classList.add("pv-missing"); }); });
})();
