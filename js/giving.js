// The Impact of Giving (the-impact-of-giving.html), 30 Nov 2026.
// Donation pickup scheduler + housing-lead form. Both post to Impact's existing
// FormSubmit inbox (the same endpoint the rest of the site uses). The team gets a
// table-formatted email; the donor gets an automatic confirmation.
// Edit CONFIG to change pickup dates, time windows, service area or give links.
(function () {
  "use strict";
  var EVE = ["5:00 – 6:00 PM", "6:00 – 7:00 PM", "7:00 – 8:00 PM", "8:00 – 9:00 PM"];
  var CONFIG = {
    endpoint: "https://formsubmit.co/ajax/f52ca603e6c8d6445c964b76509a766d",
    firstPickup: "2026-12-02",          // first date donors can request
    lastPickup: "2026-12-24",           // Tia 21 Dec: pickups through end of day Christmas Eve
    blackout: [],                       // e.g. ["2026-12-13"]
    windows: {                          // by weekday, 0 = Sunday
      // 21 Dec: every evening, hour by hour, 5–9 PM; weekend daytime kept
      0: ["10:00 AM – 12:00 PM", "1:00 – 4:00 PM"].concat(EVE),
      1: EVE, 2: EVE, 3: EVE, 4: EVE, 5: EVE,
      6: ["10:00 AM – 12:00 PM", "1:00 – 4:00 PM"].concat(EVE)
    },
    zipMin: 91901, zipMax: 92199,       // San Diego County
    give: {                             // Square links for this campaign (set before launch)
      once: "https://square.link/u/Ftif9Omm",
      monthly: "https://square.link/u/8kHiXiuW",
      biweekly: "https://square.link/u/DiMBoG7e"
    }
  };

  var MEMBERS = [
    { id: "nana", label: "Nana", sub: "the grandmother", sizes: { "Laptop or computer": "Any", "Shirt or top": "XL", "Pants": "XL", "Shoes": "8", "Jacket or hoodie": "XL", "Pajamas": "XL", "Socks & underwear": "XL" },
      wish: ["Laptop or computer", "Shirt or top", "Pants", "Shoes", "Jacket or hoodie", "Socks & underwear"] },
    { id: "g15", label: "Lilly", sub: "girl, 15", sizes: { "Shirt or top": "Small", "Pants": "12", "Shoes": "8.5", "Jacket or hoodie": "Small", "Pajamas": "Small", "Socks & underwear": "Small", "Bras": "36B" }, wish: ["Shirt or top", "Pants", "Shoes", "Bras", "Jacket or hoodie", "Pajamas", "Socks & underwear"] },
    { id: "b14", label: "Angel", sub: "boy, 14", sizes: { "Shirt or top": "Large", "Pants": "36/38", "Shoes": "7", "Jacket or hoodie": "Large", "Pajamas": "Large", "Socks & underwear": "Large" } },
    { id: "g13", label: "Carmen", sub: "girl, 13", sizes: { "Shirt or top": "Large", "Pants": "13/14", "Shoes": "9.5", "Jacket or hoodie": "Large", "Pajamas": "Large", "Socks & underwear": "Large" } },
    { id: "g11", label: "Sarita", sub: "girl, 11", sizes: { "Shirt or top": "Large", "Pants": "14 (baggy fit)", "Shoes": "8.5", "Jacket or hoodie": "Large", "Pajamas": "Large", "Socks & underwear": "Large" } },
    { id: "by", label: "Damian", sub: "boy, 11", sizes: { "Shirt or top": "Kids' M", "Pants": "14/16", "Shoes": "Kids' 6", "Jacket or hoodie": "Kids' M", "Pajamas": "Kids' M", "Socks & underwear": "Kids' M" } }
  ];
  var GIFTS = {"g15": ["LEGO sets", "A phone", "Press-on nails", "Squishy dumplings", "Nintendo Switch with games", "A tablet", "Portable charger", "USB-C charging cable", "Wired headphones", "Squishmallows", "A bike", "Cashmere Haze body mist (Victoria's Secret)", "Valentino perfume (pink, in a clear block bottle)", "Lip gloss set", "Eyeshadow palette", "Makeup bag with brushes", "Skincare set", "Hair tools (straightener or curling wand)", "Jewelry", "Backpack", "Gift cards (Target, Sephora, Ulta)"], "b14": ["LEGO sets", "Squishy dumplings", "Nintendo Switch and games", "A tablet", "Electric scooter or bike", "PS5", "Cologne", "Squishmallows", "Portable charger", "Wired headphones", "Sneakers", "Basketball or football", "Hoodie from a favorite brand", "Video games", "Backpack", "Gift cards (Target, Nike, Foot Locker, GameStop)"], "g13": ["Hair tools (blow dryer, straightener)", "Nintendo Switch", "Press-on nails", "Squishy dumplings", "LEGO sets", "PS5 with games", "A tablet", "Fujifilm Instax Mini 12 instant camera", "Electric dirt bike", "Wired headphones", "Squishmallows", "Coloring books", "Colored pencils and markers", "Perfume (Bath & Body Works or Victoria's Secret)", "A phone", "Portable charger", "Lip gloss set", "Eyeshadow palette", "Nail polish kit", "Hair accessories", "Backpack", "Gift cards (Target, Claire's, Ulta)"], "g11": ["Anything astronomy or NASA (she wants to be an astronomer)", "Squishy dumplings", "Nintendo Switch with games", "LEGO sets", "A tablet", "Bracelet-making kit", "Bejeweled kit", "Wired headphones", "Squishmallows", "A bike", "Portable charger", "Lip gloss set", "Kids' makeup kit", "Nail polish kit", "Art supplies", "Hair accessories", "Backpack", "Gift cards (Target, Claire's)"], "by": ["Nintendo Switch and games", "Squishy dumplings", "A tablet", "Wired headphones", "Squishmallows", "A bike", "Cologne", "Anything soccer or Spider-Man", "Portable charger", "Soccer ball and cleats", "Spider-Man toys and LEGO sets", "Nerf blaster", "Video games", "Sneakers", "Backpack", "Gift cards (Target, GameStop)"]};
  var KIDWISH = ["Shirt or top", "Pants", "Shoes", "Jacket or hoodie", "Pajamas", "Socks & underwear"];
  var WL = { "Laptop or computer": "A laptop", "Shirt or top": "Shirts or tops", "Pants": "Pants", "Shoes": "Shoes", "Jacket or hoodie": "A warm hoodie or jacket", "Pajamas": "Pajamas", "Socks & underwear": "Socks & underwear", "Bras": "Bras" };
  var TYPES = ["Christmas gift", "Laptop or computer", "Shirt or top", "Pants", "Shoes", "Jacket or hoodie", "Pajamas", "Socks & underwear", "Bras", "Other necessity"];
  var byId = {}; MEMBERS.forEach(function (m) { byId[m.id] = m; });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var D = function (iso) { var p = iso.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); };
  var fmt = function (iso, opt) { return D(iso).toLocaleDateString("en-US", opt || { weekday: "long", month: "long", day: "numeric" }); };

  // ---------- Give links ----------
  $$("[data-give]").forEach(function (a) {
    var url = CONFIG.give[a.getAttribute("data-give")];
    if (url) { a.href = url; }
    else { a.href = "mailto:info@we-impact.com?subject=" + encodeURIComponent(a.getAttribute("data-give") !== "once" ? "Sponsor - The Impact of Giving" : "Christmas gift - The Impact of Giving"); a.removeAttribute("target"); }
  });

  // FAQ date range
  $$('[data-g="range"]').forEach(function (el) { el.textContent = fmt(CONFIG.firstPickup, { month: "long", day: "numeric" }) + " to " + fmt(CONFIG.lastPickup, { month: "long", day: "numeric" }); });

  var form = $("#gSched"); if (!form) return;
  var state = { members: [], items: [] };
  var DRAFT = "iog_pickup_draft_v1";

  // ---------- Step 1: chips + items ----------
  var chips = $("#gChips"), itemsBox = $("#gItems");
  MEMBERS.forEach(function (m) {
    var b = document.createElement("button"); b.type = "button"; b.className = "g-chip"; b.setAttribute("aria-pressed", "false"); b.dataset.m = m.id;
    b.textContent = m.id === "nana" ? "Nana (the grandmother)" : m.label + ", " + m.sub;
    b.addEventListener("click", function () { toggleMember(m.id); });
    chips.appendChild(b);
  });
  function toggleMember(id, forceOn) {
    var i = state.members.indexOf(id);
    if (i < 0) { state.members.push(id); }
    else if (!forceOn) { state.members.splice(i, 1); state.items = state.items.filter(function (it) { return it.member !== id; }); }
    syncChips(); renderItems(); save();
  }
  function syncChips() {
    $$(".g-chip", chips).forEach(function (c) { c.setAttribute("aria-pressed", state.members.indexOf(c.dataset.m) > -1 ? "true" : "false"); });
    $$(".g-card[data-member]").forEach(function (c) { c.classList.toggle("claimed", state.members.indexOf(c.dataset.member) > -1); });
  }
  function addItem(member) {
    var m = member || state.members[state.members.length - 1] || "";
    var t0 = m === "nana" && !state.items.some(function (x) { return x.type === "Laptop or computer"; }) ? "Shirt or top" : "Shirt or top";
    state.items.push({ member: m, type: t0, size: m && byId[m] ? (byId[m].sizes[t0] || "") : "", qty: 1, desc: "", notes: "" });
  }
  var wishBox = document.getElementById("gWish");
  function renderWish() {
    if (!wishBox) return;
    wishBox.innerHTML = state.members.map(function (id) {
      var m = byId[id]; if (!m) return "";
      var list = (m.wish || KIDWISH).map(function (t) {
        var have = state.items.some(function (it) { return it.member === id && it.type === t; });
        return '<button type="button" class="g-wi' + (have ? " on" : "") + '" data-wm="' + id + '" data-wt="' + esc(t) + '"><span>' + (have ? "&#10003;" : "+") + "</span>" + esc(WL[t] || t) + (m.sizes[t] && m.sizes[t] !== "Any" ? " <i>" + esc(m.sizes[t]) + "</i>" : "") + "</button>";
      }).join("");
      var gl = (GIFTS[id] || []).map(function (g) {
        var have = state.items.some(function (it) { return it.member === id && it.type === "Christmas gift" && it.desc === g; });
        return '<button type="button" class="g-wi g-gift' + (have ? " on" : "") + '" data-wm="' + id + '" data-wt="Christmas gift" data-wg="' + esc(g) + '"><span>' + (have ? "&#10003;" : "+") + "</span>" + esc(g) + "</button>";
      }).join("");
      return '<div class="g-wp"><div class="g-wp-h">' + esc(m.id === "nana" ? "Nana's wish list" : m.label + "'s wish list") + "<small>Tap what you bought</small></div>" + (gl ? '<div class="g-wp-s">Christmas wishes</div><div class="g-wp-l">' + gl + '</div><div class="g-wp-s">Clothes &amp; shoes</div>' : "") + "<div class=\"g-wp-l\">" + list + "</div>" + "" + "</div>";
    }).join("");
  }
  if (wishBox) wishBox.addEventListener("click", function (e) {
    var b = e.target.closest(".g-wi"); if (!b) return;
    var id = b.dataset.wm, t = b.dataset.wt, g = b.dataset.wg || "", idx = -1;
    state.items.forEach(function (it, i) { if (it.member === id && it.type === t && (!g || it.desc === g)) idx = i; });
    if (idx > -1) state.items.splice(idx, 1);
    else state.items.push({ member: id, type: t, size: g ? "N/A" : (byId[id].sizes[t] || ""), qty: 1, desc: g, notes: "" });
    renderItems(); save();
    if (idx < 0) { var rows = itemsBox.querySelectorAll(".g-item"); var last = rows[rows.length - 1]; if (last) { var d = last.querySelector('[data-k="desc"]'); if (d) d.focus({ preventScroll: true }); } }
  });
  function renderItems() {
    renderWish();
    itemsBox.innerHTML = "";
    var ab = document.getElementById("gAdd"); if (ab) ab.textContent = state.items.length ? "+ Add another item" : "+ Add an item";
    state.items.forEach(function (it, i) {
      var opts = '<option value="">Choose</option>' + MEMBERS.map(function (m) { return '<option value="' + m.id + '"' + (it.member === m.id ? " selected" : "") + ">" + esc(m.id === "nana" ? "Nana (the grandmother)" : m.label + ", " + m.sub) + "</option>"; }).join("");
      var topts = TYPES.map(function (t) { return "<option" + (it.type === t ? " selected" : "") + ">" + t + "</option>"; }).join("");
      var d = document.createElement("div"); d.className = "g-item"; d.dataset.i = i;
      d.innerHTML = '<div class="g-item-h"><span>Item ' + (i + 1) + "</span>" + (state.items.length > 1 ? '<button type="button" class="g-rm">Remove</button>' : "") + "</div>" +
        '<div class="g-row g-row4">' +
        '<div class="g-f"><label>For</label><select data-k="member" required>' + opts + "</select></div>" +
        '<div class="g-f"><label>Item</label><select data-k="type">' + topts + "</select></div>" +
        '<div class="g-f"><label>Size</label><input data-k="size" value="' + esc(it.size) + '" required></div>' +
        '<div class="g-f"><label>Qty</label><input data-k="qty" type="number" min="1" max="50" value="' + esc(it.qty) + '" required></div></div>' +
        '<div class="g-row"><div class="g-f"><label>Description</label><input data-k="desc" value="' + esc(it.desc) + '" placeholder="Describe it, e.g. navy hoodie" required></div>' +
        '<div class="g-f"><label>Notes <span>(optional)</span></label><input data-k="notes" value="' + esc(it.notes) + '"></div></div>' +
        "";
      itemsBox.appendChild(d);
    });
  }
  itemsBox.addEventListener("input", onItem); itemsBox.addEventListener("change", onItem);
  function onItem(e) {
    var row = e.target.closest(".g-item"), k = e.target.dataset.k; if (!row || !k) return;
    var it = state.items[+row.dataset.i]; it[k] = e.target.value; e.target.classList.remove("bad");
    if ((k === "member" || k === "type") && byId[it.member]) {
      var s = byId[it.member].sizes[it.type]; if (s) { it.size = s; $('[data-k="size"]', row).value = s; }
      if (k === "member" && state.members.indexOf(it.member) < 0) { state.members.push(it.member); syncChips(); }
      if (k === "member") renderItems();
    }
    save();
  }
  itemsBox.addEventListener("click", function (e) {
    if (!e.target.classList.contains("g-rm")) return;
    var i = +e.target.closest(".g-item").dataset.i; state.items.splice(i, 1);
    state.members = state.members.filter(function (m) { return state.items.some(function (it) { return it.member === m; }); });
    syncChips(); renderItems(); save();
  });
  $("#gAdd").addEventListener("click", function () { addItem(); renderItems(); save(); var last = itemsBox.lastElementChild; if (last) last.querySelector("select,input").focus(); });

  // Wish-list cards pre-select a family member
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      toggleMember(b.dataset.pick, true); go(1);
      $("#schedule").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // ---------- Step 2: date + windows + zip ----------
  var dIn = $("#gDate"), wIn = $("#gWin"), zIn = $("#gZip");
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var tm = new Date(today.getTime() + 86400000);
  var iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var minISO = iso(today) > CONFIG.firstPickup ? iso(today) : CONFIG.firstPickup;
  var startH = function (x) { var m = x.match(/^(\d+):(\d+)\s*(AM|PM)?/), h = +m[1]; var ap = m[3] || "PM"; if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0; return h + (+m[2]) / 60; };
  var open = function (v) { var w = CONFIG.windows[D(v).getDay()] || []; if (v !== iso(today)) return w; var n = new Date(), now = n.getHours() + n.getMinutes() / 60; return w.filter(function (x) { return startH(x) > now; }); };
  dIn.min = minISO; dIn.max = CONFIG.lastPickup;
  $("#gDateHelp").textContent = "Pickups run " + fmt(minISO, { month: "short", day: "numeric" }) + " to " + fmt(CONFIG.lastPickup, { month: "short", day: "numeric" }) + ".";
  function dateOk(v) { return v && v >= minISO && v <= CONFIG.lastPickup && CONFIG.blackout.indexOf(v) < 0 && open(v).length; }
  function fillWindows() {
    var v = dIn.value, keep = wIn.value;
    wIn.innerHTML = "";
    if (!dateOk(v)) { wIn.innerHTML = '<option value="">' + (v ? "No pickups that day" : "Choose a date first") + "</option>"; return; }
    var w = open(v);
    wIn.innerHTML = '<option value="">Choose a window</option>' + w.map(function (x) { return "<option" + (x === keep ? " selected" : "") + ">" + x + "</option>"; }).join("");
  }
  dIn.addEventListener("change", function () { dIn.classList.toggle("bad", !!dIn.value && !dateOk(dIn.value)); $("#gDateHelp").classList.toggle("bad", !!dIn.value && !dateOk(dIn.value)); if (dIn.value && dateOk(dIn.value)) $("#gDateHelp").textContent = fmt(dIn.value) + "."; else if (dIn.value) $("#gDateHelp").textContent = "Please choose a date between " + fmt(minISO, { month: "short", day: "numeric" }) + " and " + fmt(CONFIG.lastPickup, { month: "short", day: "numeric" }) + ". Need a later date? Call (619) 541-2454 or email info@we-impact.com and we'll work with you."; fillWindows(); save(); });
  zIn.addEventListener("input", function () { zIn.value = zIn.value.replace(/\D/g, "").slice(0, 5); var h = $("#gZipHelp"); if (zIn.value.length === 5) { var ok = zipOk(zIn.value); h.textContent = ok ? "" : "We pick up in San Diego County. Email us if you're nearby."; h.classList.toggle("bad", !ok); } else h.textContent = ""; });
  function zipOk(z) { var n = +z; return /^\d{5}$/.test(z) && n >= CONFIG.zipMin && n <= CONFIG.zipMax; }

  // ---------- Steps ----------
  var cur = 1;
  function go(n) {
    cur = n;
    $$(".g-pane", form).forEach(function (p) { p.classList.toggle("on", +p.dataset.step === n); });
    $$(".g-steps li", form).forEach(function (li, i) { li.classList.toggle("on", i + 1 === n); li.classList.toggle("ok", i + 1 < n); });
    if (n === 4) review();
  }
  function req(el, ok) { el.classList.toggle("bad", !ok); return ok; }
  function valid(n) {
    var good = true, first = null;
    var chk = function (el, ok) { if (!req(el, ok)) { good = false; first = first || el; } };
    if (n === 1) {
      if (!state.items.length) { var eb = document.getElementById("gErr1"); if (eb) eb.textContent = state.members.length ? "Tap at least one item on the wish list." : "Choose who you shopped for, then tap what you bought."; return false; } else { var eb2 = document.getElementById("gErr1"); if (eb2) eb2.textContent = ""; }
      $$(".g-item", itemsBox).forEach(function (row) {
        chk($('[data-k="member"]', row), !!$('[data-k="member"]', row).value);
        chk($('[data-k="size"]', row), !!$('[data-k="size"]', row).value.trim());
        chk($('[data-k="qty"]', row), +$('[data-k="qty"]', row).value >= 1);
        chk($('[data-k="desc"]', row), !!$('[data-k="desc"]', row).value.trim());
      });
    }
    if (n === 2) {
      chk(dIn, dateOk(dIn.value)); chk(wIn, !!wIn.value);
      chk($("#gAddr"), !!$("#gAddr").value.trim()); chk($("#gCity"), !!$("#gCity").value.trim()); chk(zIn, zipOk(zIn.value));
    }
    if (n === 3) {
      chk($("#gFirst"), !!$("#gFirst").value.trim()); chk($("#gLast"), !!$("#gLast").value.trim());
      chk($("#gEmail"), /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test($("#gEmail").value.trim()));
      chk($("#gPhone"), $("#gPhone").value.replace(/\D/g, "").length >= 10);
    }
    if (first) first.focus();
    return good;
  }
  $$("[data-next]", form).forEach(function (b) { b.addEventListener("click", function () { if (valid(cur)) { go(cur + 1); form.scrollIntoView({ behavior: "smooth", block: "start" }); } }); });
  $$("[data-prev]", form).forEach(function (b) { b.addEventListener("click", function () { go(cur - 1); }); });
  form.addEventListener("input", function (e) { if (e.target.classList) e.target.classList.remove("bad"); });

  function v(id) { return $(id).value.trim(); }
  function review() {
    var who = {}; state.items.forEach(function (it) { (who[it.member] = who[it.member] || []).push(it); });
    var html = '<section><button type="button" data-goto="1">Edit</button><h4>Your donation</h4>' + Object.keys(who).map(function (m) {
      return "<p><b>" + esc(byId[m] ? (m === "nana" ? "Nana (the grandmother)" : byId[m].label + ", " + byId[m].sub) : m) + "</b></p><ul>" + who[m].map(function (it) { return "<li>" + esc(it.qty) + " × " + esc(it.type) + ", size " + esc(it.size) + " · " + esc(it.desc) + (it.notes ? " <i>(" + esc(it.notes) + ")</i>" : "") + "</li>"; }).join("") + "</ul>";
    }).join("") + "</section>";
    html += '<section><button type="button" data-goto="2">Edit</button><h4>Requested pickup</h4><p>' + esc(fmt(dIn.value)) + " · " + esc(wIn.value) + "</p><p>" + esc(v("#gAddr")) + (v("#gApt") ? ", " + esc(v("#gApt")) : "") + ", " + esc(v("#gCity")) + " " + esc(v("#gZip")) + "</p>" + (v("#gInst") ? "<p><i>" + esc(v("#gInst")) + "</i></p>" : "") + "</section>";
    html += '<section><button type="button" data-goto="3">Edit</button><h4>Your details</h4><p>' + esc(v("#gFirst")) + " " + esc(v("#gLast")) + " · " + esc(v("#gEmail")) + " · " + esc(v("#gPhone")) + "</p></section>";
    $("#gReview").innerHTML = html;
  }
  $("#gReview").addEventListener("click", function (e) { var g = e.target.getAttribute("data-goto"); if (g) go(+g); });

  // ---------- Submit ----------
  var sent = false;
  form.addEventListener("submit", function (e) {
    e.preventDefault(); if (sent) return;
    var err = $("#gErr"); err.textContent = "";
    if (!$("#gAgree").checked) { err.textContent = "Please tick the box to confirm you understand the pickup time is a request."; return; }
    var ref = "IOG-" + Date.now().toString(36).toUpperCase().slice(-5);
    var who = {}; state.items.forEach(function (it) { var k = byId[it.member] ? (it.member === "nana" ? "Nana (the grandmother)" : byId[it.member].label + " (" + byId[it.member].sub + ")") : it.member; (who[k] = who[k] || []).push(it.qty + " × " + it.type + ", size " + it.size + " — " + it.desc + (it.notes ? " (" + it.notes + ")" : "")); });
    var name = v("#gFirst") + " " + v("#gLast");
    var payload = {
      _subject: "Donation pickup request · " + fmt(dIn.value, { weekday: "short", month: "short", day: "numeric" }) + " " + wIn.value + " · " + name + " · " + ref,
      _template: "table", _captcha: "false",
      _autoresponse: "Thank you for helping us make Christmas special for this family. Your generosity means more than you know.\n\nWe have received your donation details and preferred pickup arrangements: " + fmt(dIn.value) + ", " + wIn.value + ". A member of our team will be in touch to confirm your pickup. Your reference is " + ref + ".\n\nGive with love. Give what you can.\nImpact · we-impact.com · (619) 541-2454",
      Reference: ref, Campaign: "The Impact of Giving · Christmas 2026", Status: "Pending confirmation",
      "Donor name": name, email: v("#gEmail"), "Donor phone": v("#gPhone"),
      "Family members": Object.keys(who).join("; "),
      "Items": Object.keys(who).map(function (k) { return k + ": " + who[k].join(" | "); }).join("\n"),
      "Item count": state.items.reduce(function (s, it) { return s + (+it.qty || 0); }, 0),
      "Requested date": fmt(dIn.value), "Requested window": wIn.value,
      "Pickup address": v("#gAddr") + (v("#gApt") ? ", " + v("#gApt") : "") + ", " + v("#gCity") + ", CA " + v("#gZip"),
      "Pickup instructions": v("#gInst") || "—",
      "Submitted": new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" })
    };
    var btn = $("#gSubmit"); btn.disabled = true; btn.textContent = "Scheduling…";
    fetch(CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, t: t }; }); })
      .then(function (res) {
        var j = null; try { j = JSON.parse(res.t); } catch (_) {}
        if (!res.ok || (j && "success" in j && String(j.success) !== "true")) throw new Error((j && j.message) || "rejected");
        sent = true; clearDraft();
        $$(".g-pane", form).forEach(function (p) { p.classList.remove("on"); });
        $(".g-steps", form).style.display = "none";
        $("#gRef").textContent = ref; $("#gDone").hidden = false;
        $("#gIcs").href = ics(ref);
        form.scrollIntoView({ behavior: "smooth", block: "start" });
      })
      .catch(function () {
        btn.disabled = false; btn.textContent = "Schedule My Donation Pickup";
        err.innerHTML = 'Something went wrong sending your request. Please try again, or email <a href="mailto:info@we-impact.com" style="color:#E6D3A3">info@we-impact.com</a> or call (619) 541-2454.';
      });
  });
  function ics(ref) {
    var w = wIn.value.replace(/\s/g, "").split("–"), d = dIn.value.replace(/-/g, "");
    var to24 = function (s, pmHint) { var m = s.match(/(\d+):(\d+)(AM|PM)?/); var h = +m[1], ap = m[3] || pmHint; if (ap === "PM" && h < 12) h += 12; if (ap === "AM" && h === 12) h = 0; return ("0" + h).slice(-2) + m[2] + "00"; };
    var endAp = (w[1].match(/AM|PM/) || ["PM"])[0];
    var s = to24(w[0], endAp), e = to24(w[1], endAp);
    var body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Impact//The Impact of Giving//EN", "BEGIN:VEVENT", "UID:" + ref + "@we-impact.com", "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART;TZID=America/Los_Angeles:" + d + "T" + s, "DTEND;TZID=America/Los_Angeles:" + d + "T" + e,
      "SUMMARY:Impact donation pickup (requested, to be confirmed)", "DESCRIPTION:Reference " + ref + ". Impact's team will confirm this time with you.", "STATUS:TENTATIVE", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    return "data:text/calendar;charset=utf-8," + encodeURIComponent(body);
  }

  // ---------- Draft (this browser only) ----------
  var FIELDS = ["#gDate", "#gWin", "#gAddr", "#gApt", "#gCity", "#gZip", "#gInst", "#gFirst", "#gLast", "#gEmail", "#gPhone"];
  function save() { try { var o = { s: state, f: {} }; FIELDS.forEach(function (id) { o.f[id] = $(id).value; }); localStorage.setItem(DRAFT, JSON.stringify(o)); } catch (_) {} }
  function clearDraft() { try { localStorage.removeItem(DRAFT); } catch (_) {} }
  form.addEventListener("change", save);
  try {
    var o = JSON.parse(localStorage.getItem(DRAFT) || "null");
    if (o && o.s) { state = o.s; FIELDS.forEach(function (id) { if (o.f[id] != null) $(id).value = o.f[id]; }); fillWindows(); if (o.f["#gWin"]) wIn.value = o.f["#gWin"]; }
  } catch (_) {}
  syncChips(); renderItems();

  // ---------- Housing lead ----------
  var hf = $("#gHouse");
  if (hf) hf.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true, first = null;
    [["#hType", function (x) { return !!x; }], ["#hName", function (x) { return !!x; }], ["#hEmail", function (x) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x); }], ["#hMsg", function (x) { return !!x; }]].forEach(function (p) {
      var el = $(p[0]), g = p[1](el.value.trim()); el.classList.toggle("bad", !g); if (!g) { ok = false; first = first || el; }
    });
    if (!ok) { first.focus(); return; }
    var b = $("#hSubmit"); b.disabled = true; b.textContent = "Sending…"; $("#hErr").textContent = "";
    fetch(CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({
      _subject: "The Impact of Giving · " + v("#hType") + " · " + v("#hName"), _template: "table", _captcha: "false",
      _autoresponse: "Thank you for reaching out about the family. Your message is with Impact's team, and we will be in touch.\n\nImpact · we-impact.com · (619) 541-2454",
      Campaign: "The Impact of Giving · Christmas 2026", Type: v("#hType"), Name: v("#hName"), Organization: v("#hOrg") || "—", email: v("#hEmail"), Phone: v("#hPhone") || "—", Details: v("#hMsg"),
      Submitted: new Date().toLocaleString("en-US", { timeZone: "America/Los_Angeles" }) }) })
      .then(function (r) { return r.text().then(function (t) { return { ok: r.ok, t: t }; }); })
      .then(function (res) { var j = null; try { j = JSON.parse(res.t); } catch (_) {} if (!res.ok || (j && "success" in j && String(j.success) !== "true")) throw 0; $$(".g-f,#hSubmit", hf).forEach(function (x) { x.style.display = "none"; }); $("#hDone").hidden = false; })
      .catch(function () { b.disabled = false; b.textContent = "Send to our team"; $("#hErr").innerHTML = 'Something went wrong. Please email <a href="mailto:info@we-impact.com">info@we-impact.com</a>.'; });
  });
})();

// ---------- Winter: gentle snowfall (1 Dec 2026) ----------
(function () {
  "use strict";
  var still = /[?&]static/.test(location.search) || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  // Snow
  if (!still) {
    var cv = document.createElement("canvas"); cv.className = "g-snow"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), flakes = [];
    var N = function () { return Math.round(Math.min(170, (W * H) / 11000)); };
    function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px"; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); while (flakes.length < N()) flakes.push(mk(true)); flakes.length = N(); }
    function mk(any) { var r = Math.random() * 2.6 + 1; return { x: Math.random() * W, y: any ? Math.random() * H : -10, r: r, s: 0.3 + r * 0.32, w: Math.random() * Math.PI * 2, a: 0.35 + Math.random() * 0.5 }; }
    size(); addEventListener("resize", size);
    var t0 = performance.now(), on = true;
    document.addEventListener("visibilitychange", function () { on = !document.hidden; if (on) { t0 = performance.now(); requestAnimationFrame(step); } });
    function step(t) {
      if (!on) return;
      var dt = Math.min(50, t - t0) / 16.7; t0 = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flakes.length; i++) {
        var f = flakes[i]; f.w += 0.012 * dt; f.y += f.s * dt; f.x += Math.sin(f.w) * 0.35 * dt;
        if (f.y > H + 10) { flakes[i] = mk(false); continue; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fillStyle = "rgba(255,255,255," + f.a + ")"; ctx.shadowColor = "rgba(20,55,38,.25)"; ctx.shadowBlur = 2; ctx.fill();
      }
      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
})();
