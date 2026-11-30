/* Custom home hero: entrance animation, parallax, tabs, counters, demo search. */
(function () {
  var hero = document.getElementById("xh");
  if (!hero) return;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Split title words so each one slides up in turn.
  var lines = hero.querySelectorAll(".xh-title .xh-line");
  var n = 0;
  lines.forEach(function (line) {
    var nodes = Array.prototype.slice.call(line.childNodes);
    line.textContent = "";
    nodes.forEach(function (node) {
      var isEm = node.nodeType === 1;
      var text = node.textContent;
      text.split(/(\s+)/).forEach(function (part) {
        if (!part) return;
        if (/^\s+$/.test(part)) { line.appendChild(document.createTextNode(" ")); return; }
        var w = document.createElement(isEm ? "em" : "span");
        w.className = "xh-w";
        w.textContent = part;
        w.style.transitionDelay = (0.35 + n++ * 0.06) + "s";
        line.appendChild(w);
      });
    });
  });

  function ready() { requestAnimationFrame(function () { hero.classList.add("is-ready"); }); }
  var img = hero.querySelector(".xh-bg img");
  if (img && !img.complete) { img.addEventListener("load", ready, { once: true }); setTimeout(ready, 1200); } else { ready(); }

  // Parallax on scroll and a little on pointer move.
  var bg = hero.querySelector(".xh-bg");
  var word = hero.querySelector(".xh-word");
  var copy = hero.querySelector(".xh-copy");
  var mx = 0, my = 0, sy = 0, ticking = false;
  function paint() {
    ticking = false;
    var h = hero.offsetHeight || 1;
    var p = Math.min(sy / h, 1);
    if (bg) bg.style.transform = "translate3d(" + (mx * -12) + "px," + (sy * 0.35 + my * -8) + "px,0)";
    if (word) word.style.translate = (mx * 20) + "px " + (sy * -0.15) + "px";
    if (copy) { copy.style.transform = "translate3d(0," + (sy * 0.12) + "px,0)"; copy.style.opacity = String(1 - p * 1.1); }
  }
  function req() { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }
  if (!reduce) {
    window.addEventListener("scroll", function () { sy = window.scrollY; req(); }, { passive: true });
    hero.addEventListener("pointermove", function (e) {
      var r = hero.getBoundingClientRect();
      mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5; req();
    });
  }

  // Count-up stats.
  function countUp(el) {
    var end = parseFloat(el.getAttribute("data-count"));
    var dec = (el.getAttribute("data-count").split(".")[1] || "").length;
    var suf = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = end.toFixed(dec) + suf; return; }
    var t0 = null, dur = 1800;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 4);
      el.textContent = (end * e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ",") + suf;
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  setTimeout(function () { hero.querySelectorAll("[data-count]").forEach(countUp); }, 900);

  // Tabs.
  var card = hero.querySelector(".xh-card");
  hero.querySelectorAll(".xh-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      var name = tab.getAttribute("data-tab");
      card.setAttribute("data-tab", name);
      hero.querySelectorAll(".xh-tab").forEach(function (t) { t.setAttribute("aria-selected", String(t === tab)); });
      hero.querySelectorAll(".xh-panel").forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== name; });
    });
  });

  // Swap origin and destination.
  var swap = hero.querySelector(".xh-swap");
  if (swap) swap.addEventListener("click", function () {
    var a = hero.querySelector("#xh-origin"), b = hero.querySelector("#xh-dest"), t = a.value;
    a.value = b.value; b.value = t;
  });

  // Default sailing date: one week from today.
  var date = hero.querySelector("#xh-date");
  if (date && !date.value) {
    var d = new Date(Date.now() + 7 * 864e5);
    date.value = d.toISOString().slice(0, 10);
  }

  // Demo results. Replace with a real tracking / schedules API later.
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function fmt(d) { return d.toLocaleDateString(undefined, { day: "2-digit", month: "short" }); }
  function busy(form, on) { var b = form.querySelector(".xh-submit"); b.classList.toggle("is-loading", on); b.disabled = on; }
  hero.querySelectorAll(".xh-form").forEach(function (form) {
    // Not a <form>: the site's global form handler would otherwise email these fields.
    form.addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); run(); } });
    form.querySelector(".xh-submit").addEventListener("click", run);
    function run() {
      if (form.querySelector(".xh-submit").disabled) return;
      var out = form.querySelector(".xh-result"), inner = out.querySelector(".xh-result-inner");
      busy(form, true);
      setTimeout(function () {
        busy(form, false);
        var html = "";
        if (form.getAttribute("data-kind") === "track") {
          var id = esc((form.querySelector("input").value || "ALTU 482193 6").toUpperCase());
          var steps = [["Departed origin port", "Completed"], ["In transit, Indian Ocean", "Live"], ["Arrival at destination", "ETA 6 days"]];
          steps.forEach(function (s, i) {
            html += '<div class="xh-sail" style="animation-delay:' + i * 0.08 + 's"><span>' + (i + 1) + '</span><div><b>' + s[0] + "</b><small>" + id + '</small></div><span class="xh-tag">' + s[1] + "</span></div>";
          });
        } else {
          var o = esc(form.querySelector("#xh-origin").value || "Origin"), de = esc(form.querySelector("#xh-dest").value || "Destination");
          var base = new Date(form.querySelector("#xh-date").value || Date.now());
          [[0, 18, "Direct"], [3, 21, "1 stop"], [6, 17, "Direct"]].forEach(function (s, i) {
            var dep = new Date(base.getTime() + s[0] * 864e5), arr = new Date(dep.getTime() + s[1] * 864e5);
            html += '<div class="xh-sail" style="animation-delay:' + i * 0.08 + 's"><span>' + fmt(dep) + '</span><div><b>' + o.split(",")[0] + " to " + de.split(",")[0] + "</b><small>" + s[1] + " days · arrives " + fmt(arr) + '</small></div><span class="xh-tag">' + s[2] + "</span></div>";
          });
        }
        inner.innerHTML = html + '<p class="xh-note">Sample results. Contact us for a confirmed booking.</p>';
        out.classList.add("is-open");
      }, 900);
    }
  });
})();
