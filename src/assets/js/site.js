// Redhawks Electric Racing site behaviour: countdown, hero motion, scroll cutaway and live schedule.
// Content comes from src/_data (edited through /admin); nothing here needs changing for routine updates.
(function () {
  "use strict";
  var data = {};
  try { data = JSON.parse(document.getElementById("site-data").textContent); } catch (e) {}
  var DAY = 86400000, HALF = 43200000;
  var toT = function (d) { return new Date(d + "T12:00:00").getTime(); };
  var fmt = function (d) { return new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" }); };
  var span = function (s, e) { return s === e ? fmt(s) : fmt(s) + " – " + fmt(e); };
  var statusOf = function (s, e, now) { return now > toT(e) + HALF ? "done" : (now >= toT(s) - HALF ? "active" : "upcoming"); };
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  // Countdown and days to go
  var raceT = data.raceStart ? new Date(data.raceStart).getTime() : 0;
  function tick() {
    var diff = Math.max(0, raceT - Date.now());
    var pad = function (v) { return String(v).padStart(2, "0"); };
    var vals = { days: Math.floor(diff / DAY), hours: pad(Math.floor(diff / 3600000) % 24), minutes: pad(Math.floor(diff / 60000) % 60), seconds: pad(Math.floor(diff / 1000) % 60) };
    $$("[data-cd]").forEach(function (el) { el.textContent = vals[el.getAttribute("data-cd")]; });
    $$("[data-days-left]").forEach(function (el) { el.textContent = vals.days; });
  }
  if (raceT) { tick(); setInterval(tick, 1000); }

  // Hero: waves and team mark drift with the cursor
  var hero = $("[data-hero]");
  if (hero && !reduce) {
    var mark = $("[data-mark]", hero), layers = $$("[data-depth]", hero), raf = 0;
    var move = function (mx, my) {
      if (mark) mark.style.transform = "translate(" + (mx * 28).toFixed(1) + "px," + (my * 12).toFixed(1) + "px)";
      layers.forEach(function (g) { g.style.transform = "translateX(" + (mx * parseFloat(g.getAttribute("data-depth"))).toFixed(1) + "px)"; });
    };
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect(), mx = ((e.clientX - r.left) / r.width - 0.5) * 2, my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (raf) return;
      raf = requestAnimationFrame(function () { raf = 0; move(mx, my); });
    });
    hero.addEventListener("mouseleave", function () { move(0, 0); });
  }

  // Cutaway: pinned while scrolling, parts drop in one at a time
  var track = $("[data-cutaway]");
  if (track) {
    var parts = $$(".part", track), steps = $$("[data-step]", track), n = steps.length || 4;
    var bar = $("[data-progress]", track), num = $("[data-step-num]", track), name = $("[data-step-name]", track);
    var stage = $(".cutaway-stage", track);
    var render = function (p) {
      var active = Math.min(n - 1, Math.max(0, Math.floor(p * n)));
      parts.forEach(function (g, i) {
        var t = Math.min(1, Math.max(0, (p * n - i) / 0.8));
        g.style.transform = "translateY(" + (-90 * (1 - t)).toFixed(1) + "px)";
        g.style.opacity = t.toFixed(2);
        g.classList.toggle("active", i === active);
      });
      steps.forEach(function (s, i) { s.classList.toggle("active", i === active); });
      if (bar) bar.style.width = (p * 100).toFixed(1) + "%";
      if (num) num.textContent = "0" + (active + 1);
      if (name) name.textContent = $(".t", steps[active]).textContent;
    };
    var measure = function () {
      var vh = window.innerHeight, pin = !reduce && vh >= 640 && window.innerWidth >= 900;
      track.classList.toggle("pinned", pin);
      if (!pin) { stage.style.top = ""; render(1); return; }
      var h = stage.offsetHeight, top = Math.max(0, Math.round((vh - h) / 2));
      stage.style.top = top + "px";
      var r = track.getBoundingClientRect(), travel = track.offsetHeight - h;
      render(Math.min(1, Math.max(0, (top - r.top) / travel)));
    };
    window.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    measure();
  }

  var now = Date.now();
  var phases = data.phases || [], milestones = data.milestones || [];
  var nextMs = milestones.filter(function (m) { return toT(m.date) + HALF >= now; });

  // Homepage "Road to race day" card
  var nowEl = $("[data-now]"), nextEl = $("[data-next]");
  if (nowEl) {
    var act = phases.filter(function (p) { return statusOf(p.start, p.end, now) === "active"; });
    nowEl.innerHTML = (act.length ? act : [{ name: "Race day", start: "2027-04-02", end: "2027-04-02" }]).map(function (p) {
      return '<div class="item"><span>' + esc(p.name) + '</span><span class="when">' + span(p.start, p.end) + "</span></div>";
    }).join("");
  }
  if (nextEl) {
    nextEl.innerHTML = nextMs.slice(0, 3).map(function (m) {
      return '<div class="item"><span>' + esc(m.label) + '</span><span class="when">' + fmt(m.date) + "</span></div>";
    }).join("");
  }

  // Roadmap page
  var gantt = $("[data-gantt]");
  if (gantt) {
    var t0 = toT(data.seasonStart || "2026-10-01");
    var last = milestones.length ? milestones[milestones.length - 1].date : "2027-04-02";
    var t1 = toT(last) + 14 * DAY;
    var frac = function (d) { return Math.min(1, Math.max(0, (toT(d) - t0) / (t1 - t0))); };
    var pct = function (v) { return (v * 100).toFixed(2) + "%"; };
    var labels = { done: "Done", active: "In progress", upcoming: "Upcoming" };
    var months = $("[data-months]");
    var d = new Date(t0); d.setDate(1);
    var mh = "";
    while (d.getTime() <= t1) {
      var iso = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-01";
      if (toT(iso) >= t0 - DAY) mh += '<span class="g-month" style="left:' + pct(frac(iso)) + '">' + d.toLocaleDateString("en-US", { month: "short" }).toUpperCase() + "</span>";
      d.setMonth(d.getMonth() + 1);
    }
    months.innerHTML = mh;
    $$("[data-phase]", gantt).forEach(function (row) {
      var p = phases[+row.getAttribute("data-phase")], st = statusOf(p.start, p.end, now);
      var l = frac(p.start), r = Math.max(frac(p.end), l + 0.004);
      var b = $("[data-bar]", row);
      b.className = "g-bar bar-" + st; b.style.left = pct(l); b.style.width = pct(r - l);
      var badge = $("[data-badge]", row); badge.className = "badge s-" + st; badge.textContent = labels[st];
      $("[data-when]", row).textContent = span(p.start, p.end);
    });
    var today = $("[data-today]");
    today.style.left = "calc(360px + (100% - 360px) * " + frac(new Date(now).toISOString().slice(0, 10)).toFixed(4) + ")";
    var nextKey = nextMs[0];
    $$("[data-ms]").forEach(function (el) {
      var m = milestones[+el.getAttribute("data-ms")], past = toT(m.date) + HALF < now;
      $(".d", el).textContent = fmt(m.date) + (past ? " · Done" : "");
      el.classList.toggle("next", !!nextKey && m === nextKey);
    });
    var raceDay = last, seasonPct = Math.round(Math.min(1, Math.max(0, (now - t0) / (toT(raceDay) - t0))) * 100);
    $("[data-season-bar]").style.width = seasonPct + "%";
    $("[data-season-text]").textContent = seasonPct + "% of the season · " +
      (nextKey ? "Next milestone: " + nextKey.label + " in " + Math.max(0, Math.ceil((toT(nextKey.date) - now) / DAY)) + " days" : "Race complete");
  }
})();
