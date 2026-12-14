/* TP 10 · Autodiagnostic de conformité (loi 2008-12 et RGPD) */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp10";
  var RG = [
    ["etab", "La clinique a un établissement (filiale, bureau) dans l'Union européenne"],
    ["cible", "Elle propose des services à des personnes situées dans l'Union (ex. téléconsultation pour la diaspora)"],
    ["suivi", "Elle suit le comportement en ligne de personnes situées dans l'Union"],
    ["soustr", "Elle traite des données pour le compte d'un responsable établi dans l'Union"]
  ];
  var TR = ["Dossier patient informatisé (DPI)", "Portail patients et téléconsultation", "Vidéosurveillance", "Gestion du personnel (RH)"];
  var OB = [
    ["Formalités préalables auprès de la CDP (déclaration ou autorisation)", "Loi 2008-12"],
    ["Finalité déterminée et base légale identifiée", "Loi 2008-12 / RGPD art. 6 et 9"],
    ["Information des personnes", "Loi 2008-12 / RGPD art. 13"],
    ["Minimisation et proportionnalité", "Loi 2008-12 / RGPD art. 5"],
    ["Durée de conservation définie et appliquée", "Loi 2008-12 / RGPD art. 5"],
    ["Sécurité et confidentialité (mesures appropriées, accès limités)", "Loi 2008-12 / RGPD art. 32"],
    ["Sous-traitants encadrés par contrat", "Loi 2008-12 / RGPD art. 28"],
    ["Transferts hors du Sénégal encadrés", "Loi 2008-12 / RGPD chap. V"],
    ["Exercice des droits (accès, rectification, opposition)", "Loi 2008-12 / RGPD art. 15 à 21"],
    ["Registre des traitements et gestion des violations", "RGPD art. 30 et 33, bonnes pratiques"]
  ];
  var VAL = ["", "Conforme", "Partiel", "Non conforme", "À vérifier", "Non applicable"];
  var st = LK.load(ID, { team: "", rgpd: {}, ev: {}, constats: "", cur: 0 });
  function save() { LK.save(ID, st); }
  var team = $("#team"); team.value = st.team || ""; team.addEventListener("input", function () { st.team = team.value; save(); });

  $("#rgpd").innerHTML = RG.map(function (r) { return '<label class="row" style="gap:10px;margin:6px 0"><input type="checkbox" data-rg="' + r[0] + '" style="width:20px;height:20px"> ' + esc(r[1]) + "</label>"; }).join("");
  function rgpd() {
    var any = RG.some(function (r) { return st.rgpd[r[0]]; });
    $("#rgpd-res").innerHTML = any ? '<span class="badge warn">Le RGPD s\'applique</span> aux traitements concernés (article 3), en plus de la loi 2008-12. Précisez lesquels dans vos constats.' : '<span class="badge ok">RGPD a priori non applicable</span> : seule la loi 2008-12 s\'applique (vérifiez le cas de la téléconsultation).';
  }
  $$("[data-rg]").forEach(function (c) { c.checked = !!st.rgpd[c.dataset.rg]; c.addEventListener("change", function () { st.rgpd[c.dataset.rg] = c.checked; save(); rgpd(); }); });
  rgpd();

  $("#tr-tabs").innerHTML = TR.map(function (t, i) { return '<button role="tab" data-t="' + i + '">' + esc(t) + "</button>"; }).join("");
  function body() {
    $$("#tr-tabs [data-t]").forEach(function (b) { b.setAttribute("aria-selected", +b.dataset.t === st.cur); });
    var t = st.cur;
    $("#tr-body").innerHTML = '<div class="scroll-x"><table class="dtable"><thead><tr><th style="min-width:240px">Obligation</th><th>Fondement</th><th>Évaluation</th><th style="min-width:240px">Preuve / fait du cas</th></tr></thead><tbody>' +
      OB.map(function (o, j) {
        var e = (st.ev[t + "-" + j]) || {};
        return '<tr data-k="' + t + "-" + j + '"><td>' + esc(o[0]) + "</td><td><small>" + esc(o[1]) + '</small></td><td><select data-f="v">' + VAL.map(function (v) { return "<option" + (e.v === v ? " selected" : "") + ">" + v + "</option>"; }).join("") + '</select></td><td><textarea data-f="p">' + esc(e.p || "") + "</textarea></td></tr>";
      }).join("") + "</tbody></table></div>";
    $$("#tr-body tr[data-k]").forEach(function (tr) {
      $$("[data-f]", tr).forEach(function (f) {
        f.addEventListener(f.tagName === "SELECT" ? "change" : "input", function () { var k = tr.dataset.k; st.ev[k] = st.ev[k] || {}; st.ev[k][f.dataset.f] = f.value; save(); synth(); });
      });
    });
  }
  $$("#tr-tabs [data-t]").forEach(function (b) { b.addEventListener("click", function () { st.cur = +b.dataset.t; save(); body(); }); });
  body();

  function synth() {
    var c = { "Conforme": 0, "Partiel": 0, "Non conforme": 0, "À vérifier": 0 }, nc = [];
    TR.forEach(function (t, i) { OB.forEach(function (o, j) { var e = st.ev[i + "-" + j]; if (e && c[e.v] !== undefined) { c[e.v]++; if (e.v === "Non conforme") nc.push([t, o[0]]); } }); });
    $("#kpi").innerHTML = Object.keys(c).map(function (k) { return "<div><small>" + k + "</small><strong>" + c[k] + "</strong></div>"; }).join("");
    $("#ecarts").innerHTML = nc.length ? "<h3>Non-conformités</h3><ul>" + nc.map(function (x) { return "<li><strong>" + esc(x[0]) + "</strong> : " + esc(x[1]) + "</li>"; }).join("") + "</ul>" : '<p class="muted">Aucune non-conformité saisie pour l\'instant.</p>';
  }
  synth();
  var cs = $("#constats"); cs.value = st.constats || ""; cs.addEventListener("input", function () { st.constats = cs.value; save(); });

  $("#exp-md").addEventListener("click", function () {
    var md = "# TP 10 · Autodiagnostic de conformité de la Clinique Kër Wér\n\n**Binôme :** " + (st.team || "") + "  \n**Date :** " + LK.today() + "\n\n## Applicabilité du RGPD\n\n" +
      RG.map(function (r) { return "- [" + (st.rgpd[r[0]] ? "x" : " ") + "] " + r[1]; }).join("\n") + "\n";
    TR.forEach(function (t, i) {
      md += "\n## " + t + "\n\n" + LK.mdTable(["Obligation", "Fondement", "Évaluation", "Preuve"], OB.map(function (o, j) { var e = st.ev[i + "-" + j] || {}; return [o[0], o[1], e.v || "", e.p || ""]; }));
    });
    md += "\n## Constats\n\n" + (st.constats || "") + "\n";
    LK.download("tp10-conformite.md", md);
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp10-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Effacer l'autodiagnostic ?")) { localStorage.removeItem("aud-lab-" + ID); location.reload(); } });
})();
