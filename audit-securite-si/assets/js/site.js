/* Audit de sécurité des SI : interactions communes (thème, recherche, progression, quiz) */
(function () {
  "use strict";
  var AUD = window.AUD || { root: "./" };
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem("aud-" + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("aud-" + k, JSON.stringify(v)); } catch (e) {} }
  };
  window.AUDstore = store;

  function toast(msg) {
    var t = $("#toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove("on"); }, 2200);
  }
  window.AUDtoast = toast;

  /* Thème */
  var tbtn = $("#theme-toggle");
  if (tbtn) tbtn.addEventListener("click", function () {
    var root = document.documentElement;
    var dark = root.dataset.theme === "dark" || (root.dataset.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
    root.dataset.theme = dark ? "light" : "dark";
    store.set("theme", root.dataset.theme);
  });

  /* Barre de lecture */
  var bar = $(".read-progress span");
  if (bar) {
    var onScroll = function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (h > 0 ? Math.min(100, scrollY / h * 100) : 0) + "%";
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* Copier */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var code = b.closest(".term").querySelector("code").innerText;
      (navigator.clipboard ? navigator.clipboard.writeText(code) : Promise.reject()).then(function () {
        b.textContent = "Copié"; setTimeout(function () { b.textContent = "Copier"; }, 1500);
      }, function () { toast("Sélectionnez le texte puis copiez-le"); });
    });
  });

  /* Progression : séances terminées */
  var done = store.get("done", []);
  function refreshDone() {
    $$("[data-done]").forEach(function (b) {
      var on = done.indexOf(+b.dataset.done) > -1;
      b.setAttribute("aria-pressed", on);
      var l = b.querySelector("[data-label]"); if (l) l.textContent = on ? "Séance terminée" : "Marquer comme terminée";
    });
    $$("[data-card]").forEach(function (c) { c.classList.toggle("done", done.indexOf(+c.dataset.card) > -1); });
    $$("[data-done-count]").forEach(function (e) { e.textContent = done.length; });
    var v = $(".ring .v"); if (v) v.style.strokeDasharray = (done.length / 12 * 100) + " 100";
    var cta = $("[data-cta]");
    if (cta && done.length) {
      for (var i = 1; i <= 12; i++) if (done.indexOf(i) < 0) break;
      if (i <= 12) { var a = $$("[data-card]")[i - 1]; if (a) { cta.href = a.href; cta.querySelector("span").textContent = "Reprendre à la séance " + (i < 10 ? "0" + i : i); } }
    }
  }
  $$("[data-done]").forEach(function (b) {
    b.addEventListener("click", function () {
      var n = +b.dataset.done, i = done.indexOf(n);
      if (i > -1) done.splice(i, 1); else { done.push(n); toast("Séance " + n + " terminée"); }
      store.set("done", done); refreshDone();
    });
  });
  refreshDone();

  /* Onglets de la page séance */
  var tabs = $$(".seg [role=tab]");
  function show(id, push) {
    tabs.forEach(function (t) { t.setAttribute("aria-selected", t.dataset.tab === id); });
    $$(".panel").forEach(function (p) { p.hidden = p.id !== id; });
    if (push) history.replaceState(null, "", "#" + id);
  }
  if (tabs.length) {
    tabs.forEach(function (t) { t.addEventListener("click", function () { show(t.dataset.tab, true); scrollTo({ top: $(".seg-wrap").offsetTop - 10 }); }); });
    $$("[data-go]").forEach(function (b) { b.addEventListener("click", function () { show(b.dataset.go, true); scrollTo({ top: $(".seg-wrap").offsetTop - 10 }); }); });
    var h = location.hash.slice(1);
    if (h && $("#" + h + ".panel")) show(h);
    else if (h && document.getElementById(h)) { var p = document.getElementById(h).closest(".panel"); if (p) show(p.id); }
  }

  /* Sommaire actif */
  var tocLinks = $$(".toc a");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) tocLinks.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    tocLinks.forEach(function (a) { var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) io.observe(t); });
  }

  /* Quiz */
  $$(".quiz").forEach(function (quiz) {
    var key = "quiz-" + quiz.dataset.seance;
    var saved = store.get(key, {});
    var qs = $$(".q", quiz);
    function score() {
      var ok = 0, n = 0;
      qs.forEach(function (q) { var s = saved[q.dataset.i]; if (s !== undefined) { n++; if (s === +q.dataset.a) ok++; } });
      var box = $("#score-" + quiz.dataset.seance);
      if (box) box.querySelector("strong").textContent = ok + " / " + qs.length;
      if (box) box.querySelector("span").textContent = n < qs.length ? (qs.length - n) + " question(s) sans réponse" : (ok === qs.length ? "Parfait : toutes les réponses sont justes." : "Relisez les explications des réponses fausses.");
    }
    function answer(q, i, silent) {
      var a = +q.dataset.a;
      $$(".opt", q).forEach(function (o, j) {
        o.disabled = true;
        if (j === a) o.classList.add("ok");
        if (j === i && i !== a) o.classList.add("ko");
      });
      var ex = $(".expl", q); if (ex) ex.hidden = false;
      saved[q.dataset.i] = i; store.set(key, saved);
      if (!silent) score();
    }
    qs.forEach(function (q) {
      $$(".opt", q).forEach(function (o, j) { o.addEventListener("click", function () { answer(q, j); }); });
      if (saved[q.dataset.i] !== undefined) answer(q, saved[q.dataset.i], true);
    });
    var r = $("[data-reset='" + quiz.dataset.seance + "']");
    if (r) r.addEventListener("click", function () {
      saved = {}; store.set(key, saved);
      qs.forEach(function (q) { $$(".opt", q).forEach(function (o) { o.disabled = false; o.classList.remove("ok", "ko"); }); var ex = $(".expl", q); if (ex) ex.hidden = true; });
      score();
    });
    score();
  });

  /* Recherche */
  var sDlg = $("#search"), sIn = $("#search-input"), sRes = $("#search-results"), idx = null;
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function openSearch() {
    if (!sDlg) return; sDlg.hidden = false; sIn.value = ""; sRes.innerHTML = ""; setTimeout(function () { sIn.focus(); }, 30);
    if (!idx) fetch(AUD.root + "search.json").then(function (r) { return r.json(); }).then(function (j) { idx = j; }).catch(function () { idx = []; });
  }
  function closeSearch() { if (sDlg) sDlg.hidden = true; }
  $$("[data-open-search]").forEach(function (b) { b.addEventListener("click", openSearch); });
  $$("[data-close-search]").forEach(function (b) { b.addEventListener("click", closeSearch); });
  if (sDlg) sDlg.addEventListener("click", function (e) { if (e.target === sDlg) closeSearch(); });
  addEventListener("keydown", function (e) {
    if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { e.preventDefault(); openSearch(); }
    if (e.key === "Escape") closeSearch();
  });
  if (sIn) sIn.addEventListener("input", function () {
    var q = norm(sIn.value.trim()); sRes.innerHTML = "";
    if (q.length < 2 || !idx) return;
    var words = q.split(/\s+/);
    var hits = idx.map(function (d) {
      var t = norm(d.t), b = norm(d.b), s = 0;
      words.forEach(function (w) { if (t.indexOf(w) > -1) s += 5; var k = b.indexOf(w); if (k > -1) s += 1; });
      return { d: d, s: s };
    }).filter(function (h) { return h.s >= words.length; }).sort(function (a, b) { return b.s - a.s; }).slice(0, 12);
    if (!hits.length) { sRes.innerHTML = "<li class='search-hint'>Aucun résultat.</li>"; return; }
    hits.forEach(function (h) {
      var li = document.createElement("li"), a = document.createElement("a");
      a.href = AUD.root + h.d.u; a.innerHTML = "<strong></strong><small></small>";
      a.querySelector("strong").textContent = h.d.t; a.querySelector("small").textContent = h.d.s;
      a.addEventListener("click", closeSearch);
      li.appendChild(a); sRes.appendChild(li);
    });
  });
})();
