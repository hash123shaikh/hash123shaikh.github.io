// The scan slider on the home page and the filters on Research and Publications.
(function () {
  var box = document.querySelector(".compare");
  if (box) {
    var range = box.querySelector("input"), touched = false;
    var put = function (v) {
      box.style.setProperty("--at", v + "%");
      range.setAttribute("aria-valuetext", Math.round(100 - v) + "% of the picture shows the segmentation");
    };
    range.addEventListener("input", function () { touched = true; put(+range.value); });
    range.addEventListener("pointerdown", function () { touched = true; });
    put(+range.value);
    // one sweep when the scan comes into view, so that people see it can move
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches && window.IntersectionObserver) {
      var start;
      var step = function (t) {
        if (touched) return;
        start = start || t;
        var p = Math.min((t - start) / 1600, 1), v = 100 - 70 * (1 - Math.pow(1 - p, 3));
        range.value = v; put(v);
        if (p < 1) requestAnimationFrame(step);
      };
      new IntersectionObserver(function (seen, watch) {
        if (seen[0].isIntersecting) { watch.disconnect(); requestAnimationFrame(step); }
      }, { threshold: .5 }).observe(box);
    }
  }

  var bar = document.querySelector(".filter");
  if (bar) {
    var items = [].slice.call(document.querySelectorAll("[data-kind]")), count = document.querySelector(".count");
    var groups = [].slice.call(document.querySelectorAll(".group"));
    var choose = function (kind) {
      var shown = 0;
      items.forEach(function (x) { x.hidden = kind !== "all" && x.dataset.kind !== kind; if (!x.hidden) shown++; });
      groups.forEach(function (g) { g.hidden = !g.querySelector("[data-kind]:not([hidden])"); });
      [].forEach.call(bar.children, function (b) { b.setAttribute("aria-pressed", String(b.value === kind)); });
      count.textContent = "Showing " + shown + " of " + items.length + " " + bar.dataset.name + ".";
    };
    bar.hidden = false; choose("all");
    bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) choose(b.value); });
    // a link to one item must always find it
    addEventListener("hashchange", function () { var t = document.getElementById(location.hash.slice(1)); if (t && t.closest("[hidden]")) { choose("all"); t.scrollIntoView(); } });
  }
})();
