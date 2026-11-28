// Our Vision (vision.html): page-scoped motion, rebuilt 27 Nov 2026.
//
// Its own feel is "first light": the vision slides up out of a clean mask a
// word at a time, a single gold horizon draws beneath it, and gold light moves
// through the page as you read. No rings, no particles.
//
// Content is only ever hidden under html.vjs, which the inline <head> script
// withdraws after 3.5s if this file never loads. With prefers-reduced-motion,
// or ?static, everything shows at once and nothing moves.
(function () {
  "use strict";
  window.__vReady = true;
  var root = document.documentElement;
  var q = location.search.slice(1);
  var mm = function (s) { return !!(window.matchMedia && window.matchMedia(s).matches); };
  var still = /(^|&)static(=|&|$)/.test(q) || mm("(prefers-reduced-motion: reduce)");
  var hover = mm("(hover: hover) and (pointer: fine)");
  var each = function (l, f) { Array.prototype.forEach.call(l, f); };
  if (still) root.classList.add("v-still");

  // ---- Title: words rise out of a soft blur, one after another ------------
  each(document.querySelectorAll("[data-vsplit]"), function (h) {
    var i = 0;
    (function walk(node) {
      each(Array.prototype.slice.call(node.childNodes), function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var m = document.createElement("span"); m.className = "vm";
            var s = document.createElement("span");
            s.className = "vw"; s.textContent = part;
            s.style.setProperty("--d", (0.12 + i++ * 0.05).toFixed(2) + "s");
            m.appendChild(s); frag.appendChild(m);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) { walk(n); }
      });
    })(h);
    h.classList.add("v-split-ready");
  });

  // ---- Hero look: ?hero=a|b|c (default c) --------------------------------
  var heroEl = document.querySelector("[data-vhero]");
  var look = ((q.match(/(^|&)hero=([abc])/) || [])[2]) || "b";
  if (heroEl) heroEl.classList.add("v-hero--" + look);

  // ---- Stagger index for children of every revealed block -----------------
  each(document.querySelectorAll("[data-v]"), function (el, i) {
    el.style.setProperty("--i", i % 4);
  });

  // ---- Count-up figures ----------------------------------------------------
  function count(el) {
    var to = parseInt(el.getAttribute("data-vcount"), 10), pre = el.getAttribute("data-prefix") || "", suf = el.getAttribute("data-suffix") || "";
    var t0 = null, dur = 1700;
    (function frame(t) {
      if (t0 === null) t0 = t;
      var p = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + Math.round(to * e).toLocaleString("en-US") + (p === 1 ? suf : "");
      if (p < 1) requestAnimationFrame(frame); else el.classList.add("v-landed");
    })(performance.now());
  }

  if (still || !("IntersectionObserver" in window)) {
    each(document.querySelectorAll("[data-v],[data-vsplit],[data-vwords],[data-vroad]"), function (el) { el.classList.add("v-in"); });
    if (heroEl) heroEl.classList.add("v-hero-on");
    return;
  }

  // ---- In-view reveals ------------------------------------------------------
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("v-in");
      each(e.target.querySelectorAll("[data-vcount]"), count);
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
  each(document.querySelectorAll("[data-v],[data-vsplit],[data-vwords]"), function (el) { io.observe(el); });

  // Hero title runs on load, not on scroll
  requestAnimationFrame(function () {
    each(document.querySelectorAll("[data-vsplit]"), function (h) { h.classList.add("v-in"); });
    if (heroEl) heroEl.classList.add("v-hero-on");
  });

  // Pause the rings when the hero is off screen
  var live = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { e.target.classList.toggle("v-paused", !e.isIntersecting); });
  });
  each(document.querySelectorAll("[data-vlive]"), function (el) { live.observe(el); });

  // ---- Scroll: hero parallax, and the road line fills as you read ---------
  var hero = document.querySelector(".v-hero-inner");
  var road = document.querySelector("[data-vroad]");
  var fill = road && road.querySelector(".v-road-fill");
  var stops = road ? road.querySelectorAll("li") : [];
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY || 0, vh = window.innerHeight;
      if (hero && y < vh * 1.2) {
        hero.style.transform = "translate3d(0," + (y * 0.22).toFixed(1) + "px,0)";
        hero.style.opacity = Math.max(0, 1 - y / (vh * 0.9)).toFixed(3);
      }
      if (road && fill) {
        var r = road.getBoundingClientRect();
        var prog = Math.max(0, Math.min(1, (vh * 0.62 - r.top) / r.height));
        fill.style.transform = "scaleY(" + prog.toFixed(4) + ")";
        each(stops, function (li) {
          var lr = li.getBoundingClientRect();
          li.classList.toggle("v-lit", lr.top < vh * 0.62);
        });
      }
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (!hover) return;

  // ---- Pillars: tilt toward the cursor and carry a moving light -----------
  each(document.querySelectorAll("[data-vspot]"), function (card) {
    var raf = null;
    card.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        var r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        card.style.setProperty("--ry", ((px - 0.5) * 7).toFixed(2) + "deg");
        card.style.setProperty("--rx", ((0.5 - py) * 7).toFixed(2) + "deg");
        raf = null;
      });
    });
    card.addEventListener("pointerleave", function () {
      card.style.setProperty("--rx", "0deg"); card.style.setProperty("--ry", "0deg");
    });
  });

  // ---- Magnetic buttons ------------------------------------------------------
  each(document.querySelectorAll("[data-vmag]"), function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px)";
    });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });
})();
