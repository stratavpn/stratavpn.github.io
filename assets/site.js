/* Strata VPN — site v6. One small script for every page; the page works without it. */
(function () {
  "use strict";
  var d = document, root = d.documentElement;
  var motion = matchMedia("(prefers-reduced-motion: no-preference)");

  /* old links /install/#iphone go to the device page */
  var old = { "#iphone": "iphone", "#ios": "iphone", "#android": "android", "#windows": "windows", "#mac": "mac", "#macos": "mac", "#linux": "linux", "#tv": "tv" };
  if (location.pathname === "/install/" && old[location.hash]) location.replace("/install/" + old[location.hash] + "/");

  /* header: solid after the first screen, steps away on the way down */
  var bar = d.getElementById("bar"), last = 0, q = false, dock = d.querySelector(".dock"), hero = d.querySelector(".hero, .top"), end = d.querySelector(".end");
  function onScroll() {
    var y = scrollY;
    if (bar) {
      bar.classList.toggle("solid", y > 40);
      if (Math.abs(y - last) > 6) { bar.classList.toggle("away", y > last && y > 400); last = y; }
    }
    if (dock) {
      var past = hero ? hero.getBoundingClientRect().bottom < 0 : y > 600;
      var atEnd = end ? end.getBoundingClientRect().top < innerHeight : false;
      dock.classList.toggle("show", past && !atEnd);
      dock.inert = !(past && !atEnd);
    }
  }
  addEventListener("scroll", function () { if (!q) { q = true; requestAnimationFrame(function () { q = false; onScroll(); }); } }, { passive: true });
  if (dock) dock.inert = true;

  /* phone menu: a disclosure button (APG) */
  var t = bar && bar.querySelector(".menu-t"), nav = d.getElementById("mnav");
  if (t && nav) {
    t.hidden = false;
    var set = function (open) { bar.classList.toggle("open", open); t.setAttribute("aria-expanded", open ? "true" : "false"); t.textContent = open ? "Закрыть" : "Меню"; };
    t.addEventListener("click", function () { set(!bar.classList.contains("open")); });
    nav.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && bar.classList.contains("open")) { set(false); t.focus(); } });
    d.addEventListener("click", function (e) { if (bar.classList.contains("open") && !bar.contains(e.target)) set(false); });
    matchMedia("(min-width: 64em)").addEventListener("change", function (m) { if (m.matches) set(false); });
  }

  /* Moscow time in the footer; hidden until it is known (no "--:--" without JS) */
  var clocks = d.querySelectorAll("[data-clock]");
  function tick() {
    try {
      var s = new Intl.DateTimeFormat("ru-RU", { timeZone: "America/New_York", hour: "2-digit", minute: "2-digit" }).format(new Date());
      clocks.forEach(function (c) { c.textContent = s; });
    } catch (e) {}
  }
  if (clocks.length) { tick(); setInterval(tick, 20000); }

  /* menu links roll on hover in; the link keeps its readable name */
  d.querySelectorAll("[data-roll]").forEach(function (a) {
    var text = a.textContent.trim(), box = d.createElement("span");
    box.className = "roll"; box.setAttribute("aria-hidden", "true");
    for (var k = 0; k < 2; k++) {
      var line = d.createElement("span"); line.className = "rl";
      for (var i = 0; i < text.length; i++) { var ch = d.createElement("i"); ch.textContent = text[i]; line.appendChild(ch); }
      box.appendChild(line);
    }
    a.setAttribute("aria-label", text); a.textContent = ""; a.appendChild(box);
    /* letters split into boxes lose the font's kerning (owner, 25.11: uneven gaps); put each pair's kerning back as a margin */
    (d.fonts && d.fonts.ready ? d.fonts.ready : Promise.resolve()).then(function () {
      var cs = getComputedStyle(a), cx = d.createElement("canvas").getContext("2d"), fs = parseFloat(cs.fontSize);
      cx.font = cs.fontStyle + " " + cs.fontWeight + " " + fs + "px " + cs.fontFamily;
      box.querySelectorAll(".rl").forEach(function (l) { for (var i = 1; i < l.children.length; i++) {
        var p = l.children[i - 1].textContent, c = l.children[i].textContent, kk = cx.measureText(p + c).width - cx.measureText(p).width - cx.measureText(c).width;
        if (Math.abs(kk) > .05) l.children[i].style.marginLeft = (kk / fs).toFixed(3) + "em"; } });
    });
    function play() { if (!motion.matches) return; box.classList.remove("go"); void box.offsetWidth; box.classList.add("go"); }
    a.addEventListener("mouseenter", play); a.addEventListener("focus", play);
  });

  /* hero enters once on load */
  var enter = d.querySelectorAll("[data-enter]");
  if (enter.length) requestAnimationFrame(function () { requestAnimationFrame(function () { enter.forEach(function (e) { e.classList.add("in"); }); }); });

  /* three rules: one pinned screen, the rule changes with the scroll inside its own section */
  var rules = d.querySelector(".rules");
  if (rules) {
    var items = rules.querySelectorAll(".rule"), bars = rules.querySelectorAll(".rules-prog a"), pinned = matchMedia("(min-width: 900px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)");
    var cur = -1, rq = false;
    function show(i) {
      if (i === cur) return; cur = i;
      items.forEach(function (r, k) { r.classList.toggle("on", k === i); r.setAttribute("aria-hidden", pinned.matches && k !== i ? "true" : "false"); });
      bars.forEach(function (b, k) { b.setAttribute("aria-current", k === i ? "step" : "false"); });
    }
    function upd() {
      if (!pinned.matches) { items.forEach(function (r) { r.classList.add("on"); r.removeAttribute("aria-hidden"); }); cur = -1; return; }
      var r = rules.getBoundingClientRect(), span = r.height - innerHeight, p = Math.min(1, Math.max(0, -r.top / (span || 1)));
      var n = items.length, i = Math.min(n - 1, Math.floor(p * n));
      bars.forEach(function (b, k) { b.querySelector("i").style.setProperty("--f", Math.min(1, Math.max(0, p * n - k)).toFixed(3)); });
      show(i);
    }
    addEventListener("scroll", function () { if (!rq) { rq = true; requestAnimationFrame(function () { rq = false; upd(); }); } }, { passive: true });
    pinned.addEventListener("change", upd); upd();
    bars.forEach(function (b, k) {
      b.addEventListener("click", function (e) {
        if (!pinned.matches) return; e.preventDefault();
        var r = rules.getBoundingClientRect(), span = r.height - innerHeight;
        scrollTo({ top: scrollY + r.top + span * (k + .5) / items.length, behavior: motion.matches ? "smooth" : "auto" });
      });
    });
  }

})();
/* in-page links glide; keyboard focus moves at once (smooth scroll on focus hid the focused link for a moment) */
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var id = a.getAttribute("href").slice(1), t = id ? document.getElementById(id) : document.documentElement; if (!t) return;
  e.preventDefault(); t.scrollIntoView({ behavior: "smooth" }); if (id) history.pushState(null, "", "#" + id);
  if (id && !t.matches("a,button,input,select,textarea,summary,[tabindex]")) t.setAttribute("tabindex", "-1");
  if (id) t.focus({ preventScroll: true });
});
