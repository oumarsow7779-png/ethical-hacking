/* TP 12 · Plan d'action, suivi des recommandations et soutenance */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp12";
  var STS = ["À faire", "En cours", "Réalisé", "Vérifié"];
  var GR = [["Synthèse direction claire, priorisée, compréhensible", 4], ["Qualité des constats (critère, preuve, cause, risque)", 5], ["Pertinence de la cotation et des recommandations", 4], ["Plan d'action réaliste et indicateurs de suivi", 3], ["Réponses aux objections, posture, respect du temps", 4]];
  var st = LK.load(ID, { a: [], date: "", g: {}, comm: "" });
  function save() { LK.save(ID, st); }
  $$(".ltabs [data-lt]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".ltabs [data-lt]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".lpanel").forEach(function (p) { p.hidden = p.id !== "lt-" + b.dataset.lt; });
      if (b.dataset.lt === "suivi") kanban();
    });
  });
  var AF = ["ref", "action", "prio", "resp", "ech", "ind"];
  function plan() {
    $("#a-count").textContent = st.a.length + " action(s)";
    $("#plan tbody").innerHTML = st.a.map(function (a, i) {
      return '<tr data-i="' + i + '">' + AF.map(function (f) {
        if (f === "prio") return '<td><select data-f="prio">' + ["", "P1", "P2", "P3"].map(function (o) { return "<option" + (a.prio === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></td>";
        if (f === "ech") return '<td><input type="date" data-f="ech" value="' + esc(a.ech || "") + '"></td>';
        if (f === "action" || f === "ind") return '<td><textarea data-f="' + f + '">' + esc(a[f] || "") + "</textarea></td>";
        return '<td><input data-f="' + f + '" value="' + esc(a[f] || "") + '"></td>';
      }).join("") + '<td><button class="icon-x" data-del="' + i + '">×</button></td></tr>';
    }).join("");
    $$("#plan tbody tr").forEach(function (tr) { $$("[data-f]", tr).forEach(function (f) { f.addEventListener(f.tagName === "SELECT" ? "change" : "input", function () { st.a[tr.dataset.i][f.dataset.f] = f.value; save(); }); }); });
    $$("#plan [data-del]").forEach(function (b) { b.addEventListener("click", function () { st.a.splice(+b.dataset.del, 1); save(); plan(); }); });
  }
  $("#add-a").addEventListener("click", function () { st.a.push({ s: "À faire" }); save(); plan(); });
  $("#imp-c").addEventListener("click", function () {
    var c = LK.load("constats", []);
    if (!c.length) { LK.toast("Aucun constat trouvé : ouvrez d'abord le TP 11 sur cet appareil"); return; }
    var mois = { P1: 1, P2: 3, P3: 9 };
    c.forEach(function (f, i) {
      var d = new Date(); d.setMonth(d.getMonth() + (mois[f.prio] || 6));
      st.a.push({ ref: "C-" + ("0" + (i + 1)).slice(-2), action: f.reco || f.titre || "", prio: f.prio || "", resp: f.resp || "", ech: d.toISOString().slice(0, 10), ind: "", s: "À faire" });
    });
    save(); plan(); LK.toast(c.length + " action(s) importée(s)");
  });
  plan();

  var ds = $("#date-suivi"); ds.value = st.date || ""; ds.addEventListener("change", function () { st.date = ds.value; save(); kanban(); });
  function late(a) { var ref = st.date || LK.today(); return a.ech && a.ech < ref && a.s !== "Réalisé" && a.s !== "Vérifié"; }
  function kanban() {
    $("#kanban").innerHTML = STS.map(function (s) {
      var items = st.a.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return (x.a.s || "À faire") === s; });
      return '<div class="kcol"><h3>' + s + "<span>" + items.length + "</span></h3>" + items.map(function (x) {
        return '<div class="kcard' + (late(x.a) ? " late" : "") + '"><strong>' + esc(x.a.ref || "") + " " + (x.a.prio ? '<span class="badge ' + (x.a.prio === "P1" ? "crit" : x.a.prio === "P2" ? "warn" : "info") + '">' + esc(x.a.prio) + "</span>" : "") + "</strong>" + esc((x.a.action || "").slice(0, 140)) +
          '<div class="meta"><small>' + esc(x.a.resp || "") + " · " + esc(x.a.ech || "") + (late(x.a) ? ' · <span style="color:var(--red)">en retard</span>' : "") + '</small><select data-i="' + x.i + '">' + STS.map(function (o) { return "<option" + ((x.a.s || "À faire") === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>" +
          (s === "Vérifié" || s === "Réalisé" ? '<input class="inp" data-p="' + x.i + '" placeholder="Preuve de réalisation / vérification" value="' + esc(x.a.preuve || "") + '" style="margin-top:6px;min-height:32px;font-size:.8rem">' : "") + "</div>";
      }).join("") + "</div>";
    }).join("");
    $$("#kanban select").forEach(function (s) { s.addEventListener("change", function () { st.a[s.dataset.i].s = s.value; save(); kanban(); }); });
    $$("#kanban [data-p]").forEach(function (p) { p.addEventListener("input", function () { st.a[p.dataset.p].preuve = p.value; save(); }); });
    var n = st.a.length || 1, re = st.a.filter(function (a) { return a.s === "Réalisé" || a.s === "Vérifié"; }).length, ve = st.a.filter(function (a) { return a.s === "Vérifié"; }).length, p1 = st.a.filter(function (a) { return a.prio === "P1" && late(a); }).length;
    $("#kpi").innerHTML = "<div><small>Taux déclaré réalisé</small><strong>" + Math.round(re / n * 100) + " %</strong></div><div><small>Taux vérifié</small><strong>" + Math.round(ve / n * 100) + ' %</strong></div><div><small>P1 en retard</small><strong style="color:' + (p1 ? "var(--red)" : "inherit") + '">' + p1 + "</strong></div><div><small>Actions</small><strong>" + st.a.length + "</strong></div>";
  }

  $("#grille").innerHTML = GR.map(function (g, i) {
    return '<div class="mat-q"><div><strong>' + esc(g[0]) + '</strong></div><div class="lvl">' + Array.apply(null, { length: g[1] + 1 }).map(function (_, v) { return '<button type="button" data-g="' + i + '" data-v="' + v + '">' + v + "</button>"; }).join("") + "</div></div>";
  }).join("");
  function tot() {
    $$("[data-g]").forEach(function (b) { b.setAttribute("aria-pressed", String(st.g[b.dataset.g]) === b.dataset.v); });
    $("#total").textContent = Object.keys(st.g).reduce(function (s, k) { return s + (+st.g[k] || 0); }, 0);
  }
  $$("[data-g]").forEach(function (b) { b.addEventListener("click", function () { st.g[b.dataset.g] = +b.dataset.v; save(); tot(); }); });
  tot();
  var comm = $("#comm"); comm.value = st.comm || ""; comm.addEventListener("input", function () { st.comm = comm.value; save(); });

  var t = null, left = 720;
  function show() { var m = Math.floor(Math.abs(left) / 60), s = Math.abs(left) % 60; $("#chrono").textContent = (left < 0 ? "-" : "") + m + ":" + ("0" + s).slice(-2); $("#chrono").style.color = left < 0 ? "var(--red)" : left < 60 ? "var(--orange)" : ""; }
  function run() { clearInterval(t); t = setInterval(function () { left--; show(); }, 1000); }
  $("#c-go").addEventListener("click", function () { if (t) { clearInterval(t); t = null; $("#c-go").textContent = "Reprendre"; } else { run(); $("#c-go").textContent = "Pause"; } });
  $("#c-q").addEventListener("click", function () { left = 480; show(); run(); $("#c-go").textContent = "Pause"; });
  $("#c-raz").addEventListener("click", function () { clearInterval(t); t = null; left = 720; show(); $("#c-go").textContent = "Démarrer"; });
  show();

  $("#exp-md").addEventListener("click", function () {
    var md = "# TP 12 · Plan d'action, suivi et soutenance\n\n**Date :** " + LK.today() + "\n\n## Plan d'action\n\n" + LK.mdTable(["Réf.", "Action", "Priorité", "Responsable", "Échéance", "Indicateur", "Statut", "Preuve"], st.a.map(function (a) { return [a.ref, a.action, a.prio, a.resp, a.ech, a.ind, a.s, a.preuve]; }));
    md += "\n## Évaluation de la soutenance\n\n" + LK.mdTable(["Critère", "Note", "Barème"], GR.map(function (g, i) { return [g[0], st.g[i] === undefined ? "" : st.g[i], g[1]]; })) + "\n**Total :** " + $("#total").textContent + " / 20\n\n" + (st.comm || "") + "\n";
    LK.download("tp12-suivi-soutenance.md", md);
  });
  $("#exp-csv").addEventListener("click", function () {
    var q = function (v) { return '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"'; };
    LK.download("plan-action.csv", "﻿" + ["ref;action;priorite;responsable;echeance;indicateur;statut;preuve"].concat(st.a.map(function (a) { return [a.ref, a.action, a.prio, a.resp, a.ech, a.ind, a.s, a.preuve].map(q).join(";"); })).join("\n"), "text/csv");
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp12-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Effacer le plan d'action et l'évaluation ?")) { localStorage.removeItem("aud-lab-" + ID); location.reload(); } });
})();
