// Founding Members Night (founding-night.html): page-scoped motion, 30 Nov 2026.
// Its feel is "the countdown": a spotlight that follows you, the title rising
// out of a mask, a live clock to January 21, and a gold line that draws the
// evening as you scroll. Content is only hidden under html.njs, which the
// <head> script withdraws after 3.5s if this file never loads. ?static or
// prefers-reduced-motion shows everything at once.
(function () {
  "use strict";
  window.__nReady = true;
  var root = document.documentElement, q = location.search;
  var mm = function (s) { return !!(window.matchMedia && window.matchMedia(s).matches); };
  var still = /[?&]static/.test(q) || mm("(prefers-reduced-motion: reduce)");
  var hover = mm("(hover: hover) and (pointer: fine)");
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  if (still) root.classList.add("n-still");

  // Title words rise out of a mask
  each(document.querySelectorAll("[data-nsplit]"), function (h) {
    var i = 0;
    (function walk(node) {
      each(Array.prototype.slice.call(node.childNodes), function (n) {
        if (n.nodeType === 3) {
          var f = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { f.appendChild(document.createTextNode(p)); return; }
            var m = document.createElement("span"); m.className = "nm";
            var w = document.createElement("span"); w.className = "nw"; w.textContent = p;
            w.style.setProperty("--d", (0.15 + i++ * 0.12).toFixed(2) + "s");
            m.appendChild(w); f.appendChild(m);
          });
          n.parentNode.replaceChild(f, n);
        } else if (n.nodeType === 1) walk(n);
      });
    })(h);
    requestAnimationFrame(function () { setTimeout(function () { h.classList.add("n-in"); }, 60); });
  });

  // Stagger + reveal
  var groups = {};
  each(document.querySelectorAll("[data-n]"), function (el) {
    var k = el.parentNode; groups[k] = groups[k] || 0;
    var idx = Array.prototype.indexOf.call(k.children, el);
    el.style.setProperty("--i", Math.min(idx, 6));
  });
  each(document.querySelectorAll(".nstrip img"), function (el, i) { el.style.setProperty("--r", ["-1.5deg", "1deg", "-.8deg", "1.4deg"][i % 4]); });
  var show = function (el) { el.classList.add("n-in"); };
  if (still || !("IntersectionObserver" in window)) {
    each(document.querySelectorAll("[data-n]"), show);
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    each(document.querySelectorAll("[data-n]"), function (el) { io.observe(el); });
  }

  // Live countdown to the night
  each(document.querySelectorAll("[data-ncount]"), function (box) {
    var t = new Date(box.getAttribute("data-ncount")).getTime(), last = {};
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    (function tick() {
      var d = Math.max(0, t - Date.now()), s = Math.floor(d / 1000);
      var v = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
      Object.keys(v).forEach(function (u) {
        var el = box.querySelector('[data-u="' + u + '"]'); if (!el) return;
        var txt = u === "d" ? String(v[u]) : pad(v[u]);
        if (last[u] !== txt) { el.textContent = txt; if (!still && last[u] !== undefined) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); } last[u] = txt; }
      });
      if (d > 0) setTimeout(tick, 1000 - (Date.now() % 1000));
    })();
  });

  // Hero: spotlight follows the cursor, photo drifts on scroll
  var hero = document.querySelector("[data-nhero]"), bg = hero && hero.querySelector(".nh-bg");
  if (hero && hover && !still) {
    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      hero.style.setProperty("--my", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
  }

  // Magnetic buttons
  if (hover && !still) each(document.querySelectorAll("[data-nmag]"), function (b) {
    b.addEventListener("mousemove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
    });
    b.addEventListener("mouseleave", function () { b.style.transform = ""; });
  });

  // Cards tilt toward the cursor with a gold glare
  if (hover && !still) each(document.querySelectorAll("[data-ntilt]"), function (c) {
    c.addEventListener("mousemove", function (e) {
      var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      c.style.transform = "perspective(900px) rotateX(" + ((0.5 - y) * 7).toFixed(2) + "deg) rotateY(" + ((x - 0.5) * 9).toFixed(2) + "deg) translateY(-4px)";
      c.style.setProperty("--gx", (x * 100).toFixed(0) + "%"); c.style.setProperty("--gy", (y * 100).toFixed(0) + "%");
    });
    c.addEventListener("mouseleave", function () { c.style.transform = ""; });
  });

  // Scroll: hero drift, timeline line, sticky join bar
  var line = document.querySelector("[data-nline]"), bar = document.querySelector(".nbar"), ticking = false;
  var rows = line ? line.querySelectorAll("li") : [];
  function onScroll() {
    ticking = false;
    var vh = window.innerHeight, y = window.scrollY;
    if (bg && !still) { var hr = hero.getBoundingClientRect(); if (hr.bottom > 0) bg.style.transform = "translate3d(0," + (y * 0.25).toFixed(1) + "px,0) scale(1.06)"; }
    if (line) {
      var r = line.getBoundingClientRect(), p = Math.min(Math.max((vh * 0.72 - r.top) / r.height, 0), 1);
      line.style.setProperty("--fill", still ? 1 : p.toFixed(3));
      each(rows, function (li) { li.classList.toggle("lit", still || li.getBoundingClientRect().top < vh * 0.72); });
    }
    if (bar && hero) {
      var past = hero.getBoundingClientRect().bottom < 80;
      var nearEnd = (window.innerHeight + y) > document.documentElement.scrollHeight - 520;
      bar.classList.toggle("on", past && !nearEnd);
      bar.setAttribute("aria-hidden", bar.classList.contains("on") ? "false" : "true");
      var a = bar.querySelector("a"); if (a) a.tabIndex = bar.classList.contains("on") ? 0 : -1;
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll); onScroll();
})();
