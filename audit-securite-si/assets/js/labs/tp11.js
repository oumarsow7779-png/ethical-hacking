/* TP 11 · Constats, cotation (risque et CVSS 3.1) et rapport d'audit */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp11";
  var MF = [["titre", "Titre du rapport", "Audit de sécurité du système d'information de la Clinique Kër Wér"], ["commanditaire", "Commanditaire", "Mme Awa Ba, directrice générale"], ["periode", "Période de l'audit", "Décembre 2026"], ["equipe", "Équipe d'audit", ""], ["perimetre", "Périmètre", ""], ["exclusions", "Exclusions et limites", "Système de facturation (hébergé par l'éditeur, sans accord)."], ["criteres", "Critères", "ISO/IEC 27001:2022 et 27002:2022, OWASP ASVS 5.0, CIS Benchmarks, loi n° 2008-12"], ["conclusion", "Conclusion générale (synthèse direction)", ""], ["feuille", "Feuille de route (3 à 5 priorités)", ""]];
  var DOM = ["Gouvernance", "Organisationnel", "Physique", "Réseau", "Systèmes", "Accès", "Applicatif", "Test d'intrusion", "Continuité et journalisation", "Conformité"];
  var TYP = ["Non-conformité majeure", "Non-conformité mineure", "Opportunité d'amélioration", "Point fort"];
  var FF = [["critere", "Critère"], ["constat", "Constat (chiffré)"], ["preuves", "Preuves (références, SHA-256)"], ["cause", "Cause"], ["risque", "Risque pour la clinique"], ["reco", "Recommandation vérifiable"]];
  var st = LK.load(ID, { m: {}, f: [] });
  function save() { LK.save(ID, st); }
  function lvl(f) { return (+f.g || 0) * (+f.v || 0); }
  function badge(f) { var v = lvl(f); if (!v) return '<span class="badge info">non coté</span>'; var l = LK.level(v); var t = v >= 9 ? "Élevé" : v >= 4 ? "Moyen" : "Faible"; return '<span class="badge ' + l.k + '">Risque ' + t + " (" + v + ")</span>"; }

  $$(".ltabs [data-lt]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".ltabs [data-lt]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".lpanel").forEach(function (p) { p.hidden = p.id !== "lt-" + b.dataset.lt; });
      if (b.dataset.lt === "map") map(); if (b.dataset.lt === "rap") report(); if (b.dataset.lt === "cvss") targets();
    });
  });

  $("#mission").innerHTML = "<h3>Mission</h3>" + MF.map(function (f) { return '<label class="fld"><span>' + f[1] + '</span><textarea data-m="' + f[0] + '" rows="2"></textarea></label>'; }).join("");
  $$("[data-m]").forEach(function (t) { var d = MF.filter(function (f) { return f[0] === t.dataset.m; })[0][2]; t.value = st.m[t.dataset.m] !== undefined ? st.m[t.dataset.m] : d; t.addEventListener("input", function () { st.m[t.dataset.m] = t.value; save(); }); });

  function sel(name, val, opts) { return '<select data-f="' + name + '">' + opts.map(function (o) { return "<option" + (String(o) === String(val) ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select>"; }
  function drawF() {
    $("#f-count").textContent = st.f.length + " constat(s)" + (st.f.length < 8 ? " · objectif : 8 au moins" : "");
    $("#findings").innerHTML = st.f.map(function (f, i) {
      return '<div class="pcard" data-i="' + i + '"><div class="row" style="justify-content:space-between;flex-wrap:wrap"><strong>C-' + ("0" + (i + 1)).slice(-2) + '</strong><span class="lv">' + badge(f) + (f.cvss ? ' <span class="badge info">CVSS ' + esc(f.cvss) + "</span>" : "") + '</span><button class="icon-x" data-del="' + i + '" aria-label="Supprimer">×</button></div>' +
        '<label class="fld"><span>Titre</span><input data-f="titre" value="' + esc(f.titre || "") + '"></label>' +
        '<div class="cols"><label class="fld"><span>Domaine</span>' + sel("dom", f.dom || "", [""].concat(DOM)) + '</label><label class="fld"><span>Type</span>' + sel("typ", f.typ || "", [""].concat(TYP)) + '</label><label class="fld"><span>Gravité</span>' + sel("g", f.g || "", ["", 1, 2, 3, 4]) + '</label><label class="fld"><span>Vraisemblance</span>' + sel("v", f.v || "", ["", 1, 2, 3, 4]) + '</label><label class="fld"><span>Priorité</span>' + sel("prio", f.prio || "", ["", "P1", "P2", "P3"]) + '</label><label class="fld"><span>Responsable proposé</span><input data-f="resp" value="' + esc(f.resp || "") + '"></label></div>' +
        FF.map(function (x) { return '<label class="fld"><span>' + x[1] + '</span><textarea data-f="' + x[0] + '" rows="2">' + esc(f[x[0]] || "") + "</textarea></label>"; }).join("") + "</div>";
    }).join("");
    $$("#findings [data-i]").forEach(function (card) {
      var f = st.f[card.dataset.i];
      $$("[data-f]", card).forEach(function (el) {
        el.addEventListener(el.tagName === "SELECT" ? "change" : "input", function () { f[el.dataset.f] = el.value; save(); $(".lv", card).innerHTML = badge(f) + (f.cvss ? ' <span class="badge info">CVSS ' + esc(f.cvss) + "</span>" : ""); });
      });
    });
    $$("#findings [data-del]").forEach(function (b) { b.addEventListener("click", function () { if (confirm("Supprimer ce constat ?")) { st.f.splice(+b.dataset.del, 1); save(); drawF(); } }); });
  }
  $("#add-f").addEventListener("click", function () { st.f.push({}); save(); drawF(); });
  $("#ex-f").addEventListener("click", function () {
    st.f.push({ titre: "Comptes actifs d'anciens salariés dans l'annuaire", dom: "Accès", typ: "Non-conformité majeure", g: 3, v: 3, prio: "P1", resp: "RSSI et RH",
      critere: "PSSI §4.2 ; ISO/IEC 27002:2022 mesures 5.18 et 6.5", constat: "3 des 7 salariés sortis en 2026 ont un compte actif, dont 1 membre du groupe admins-dpi.", preuves: "P-06-03 export LDAP, P-06-04 export RH (SHA-256 au registre)",
      cause: "Aucune notification des départs des RH vers la DSI ; pas de revue périodique des accès.", risque: "Consultation ou modification non autorisée de dossiers patients ; manquement à l'obligation de sécurité (loi 2008-12).",
      reco: "Désactiver les 3 comptes sous 48 h ; intégrer un volet informatique à la fiche de sortie RH ; revue trimestrielle des habilitations. Vérification : nouvelle extraction croisée sans écart." });
    st.f.push({ titre: "Injection SQL dans la recherche de médecins du portail", dom: "Applicatif", typ: "Non-conformité majeure", g: 4, v: 3, prio: "P1", resp: "Prestataire du portail", cvss: "8.6",
      critere: "OWASP ASVS 5.0, niveau 2, chapitre Encodage et assainissement", constat: "Le paramètre q de /medecins est concaténé dans la requête SQL ; la lecture de la table des comptes a été démontrée.", preuves: "P-07-05 requête et réponse ; app.py, fonction medecins()",
      cause: "Requête construite par concaténation, absence de revue de code sécurité.", risque: "Lecture des comptes et des données de santé de tous les patients.",
      reco: "Requête paramétrée ; test automatisé envoyant une apostrophe ; revue de code avant mise en production. Vérification : le test d'origine renvoie une liste vide sans erreur." });
    save(); drawF();
  });
  drawF();

  function map() {
    var h = '<div class="heat"><div class="ax">G \\ V</div>';
    for (var v = 1; v <= 4; v++) h += '<div class="ax">V' + v + "</div>";
    for (var g = 4; g >= 1; g--) { h += '<div class="ax">G' + g + "</div>"; for (var p = 1; p <= 4; p++) { var val = g * p; h += '<div class="cell z-' + LK.level(val).k + '" data-v="' + val + '">' + st.f.map(function (f, i) { return (+f.g === g && +f.v === p) ? '<span class="dot" title="' + esc(f.titre || "") + '">C' + (i + 1) + "</span>" : ""; }).join("") + "</div>"; } }
    $("#heat").innerHTML = h + "</div>";
    var hi = st.f.filter(function (f) { return lvl(f) >= 9; }).length, mid = st.f.filter(function (f) { var v = lvl(f); return v >= 4 && v < 9; }).length, lo = st.f.filter(function (f) { var v = lvl(f); return v > 0 && v < 4; }).length;
    $("#kpi").innerHTML = "<div><small>Constats</small><strong>" + st.f.length + '</strong></div><div><small>Risque élevé</small><strong style="color:var(--red)">' + hi + '</strong></div><div><small>Moyen</small><strong style="color:var(--orange)">' + mid + "</strong></div><div><small>Faible</small><strong>" + lo + "</strong></div>";
    var by = {}; st.f.forEach(function (f) { by[f.dom || "Non classé"] = (by[f.dom || "Non classé"] || 0) + 1; });
    $("#bydom").innerHTML = "<h3>Par domaine</h3><ul>" + Object.keys(by).map(function (k) { return "<li>" + esc(k) + " : " + by[k] + "</li>"; }).join("") + "</ul>";
  }

  /* CVSS 3.1 */
  var M = [["AV", "Vecteur d'attaque", [["N", "Réseau", .85], ["A", "Adjacent", .62], ["L", "Local", .55], ["P", "Physique", .2]]],
    ["AC", "Complexité", [["L", "Faible", .77], ["H", "Élevée", .44]]],
    ["PR", "Privilèges requis", [["N", "Aucun", .85], ["L", "Faibles", .62], ["H", "Élevés", .27]]],
    ["UI", "Interaction utilisateur", [["N", "Aucune", .85], ["R", "Requise", .62]]],
    ["S", "Portée", [["U", "Inchangée", 0], ["C", "Changée", 1]]],
    ["C", "Confidentialité", [["H", "Haute", .56], ["L", "Basse", .22], ["N", "Aucune", 0]]],
    ["I", "Intégrité", [["H", "Haute", .56], ["L", "Basse", .22], ["N", "Aucune", 0]]],
    ["A", "Disponibilité", [["H", "Haute", .56], ["L", "Basse", .22], ["N", "Aucune", 0]]]];
  var cv = { AV: "N", AC: "L", PR: "N", UI: "N", S: "U", C: "N", I: "N", A: "N" };
  function roundup(x) { var i = Math.round(x * 100000); return i % 10000 === 0 ? i / 100000 : (Math.floor(i / 10000) + 1) / 10; }
  function val(k) { var m = M.filter(function (x) { return x[0] === k; })[0]; return m[2].filter(function (o) { return o[0] === cv[k]; })[0][2]; }
  function score() {
    var ch = cv.S === "C", pr = val("PR");
    if (ch && cv.PR === "L") pr = .68; if (ch && cv.PR === "H") pr = .5;
    var iss = 1 - (1 - val("C")) * (1 - val("I")) * (1 - val("A"));
    var imp = ch ? 7.52 * (iss - .029) - 3.25 * Math.pow(iss - .02, 15) : 6.42 * iss;
    var ex = 8.22 * val("AV") * val("AC") * pr * val("UI");
    if (imp <= 0) return 0;
    return ch ? roundup(Math.min(1.08 * (imp + ex), 10)) : roundup(Math.min(imp + ex, 10));
  }
  function sev(s) { return s === 0 ? ["Aucune", "info"] : s < 4 ? ["Faible", "low"] : s < 7 ? ["Moyenne", "warn"] : s < 9 ? ["Élevée", "crit"] : ["Critique", "crit"]; }
  $("#cvss").innerHTML = M.map(function (m) { return '<div class="cvss-m"><small>' + m[1] + " (" + m[0] + ')</small><div class="seg2">' + m[2].map(function (o) { return '<button type="button" data-k="' + m[0] + '" data-o="' + o[0] + '">' + o[1] + "</button>"; }).join("") + "</div></div>"; }).join("");
  function drawCv() {
    $$("#cvss [data-k]").forEach(function (b) { b.setAttribute("aria-pressed", cv[b.dataset.k] === b.dataset.o); });
    var s = score(), sv = sev(s);
    $("#cv-score").textContent = s.toFixed(1); $("#cv-sev").textContent = sv[0]; $("#cv-sev").className = "badge " + sv[1];
    $("#cv-vec").textContent = "CVSS:3.1/" + M.map(function (m) { return m[0] + ":" + cv[m[0]]; }).join("/");
  }
  $$("#cvss [data-k]").forEach(function (b) { b.addEventListener("click", function () { cv[b.dataset.k] = b.dataset.o; drawCv(); }); });
  drawCv();
  function targets() { $("#cv-target").innerHTML = st.f.map(function (f, i) { return '<option value="' + i + '">C-' + ("0" + (i + 1)).slice(-2) + " " + esc(f.titre || "(sans titre)") + "</option>"; }).join("") || "<option>Aucun constat</option>"; }
  $("#cv-apply").addEventListener("click", function () {
    var i = +$("#cv-target").value; if (!st.f[i]) return;
    st.f[i].cvss = score().toFixed(1); st.f[i].vecteur = $("#cv-vec").textContent; save(); drawF(); LK.toast("Score appliqué au constat C-" + ("0" + (i + 1)).slice(-2));
  });

  /* Rapport */
  function sorted() { return st.f.map(function (f, i) { return { f: f, i: i }; }).sort(function (a, b) { return lvl(b.f) - lvl(a.f); }); }
  function report() {
    var m = function (k) { return esc(st.m[k] !== undefined ? st.m[k] : (MF.filter(function (f) { return f[0] === k; })[0][2])).replace(/\n/g, "<br>"); };
    var top = sorted().slice(0, 5);
    var html = '<p class="conf">CONFIDENTIEL · Diffusion restreinte</p><h1>' + m("titre") + "</h1><p>" + m("commanditaire") + " · " + m("periode") + "</p><p><strong>Équipe :</strong> " + m("equipe") + "</p>" +
      "<h2>1. Synthèse pour la direction</h2><p>" + m("conclusion") + "</p><h3>Risques majeurs</h3><ol>" + top.map(function (x) { return "<li>" + esc(x.f.titre || "") + " (" + (lvl(x.f) || "non coté") + ")</li>"; }).join("") + "</ol><h3>Feuille de route</h3><p>" + m("feuille") + "</p>" +
      "<h2>2. Rappel de la mission</h2><table><tr><th>Périmètre</th><td>" + m("perimetre") + "</td></tr><tr><th>Exclusions et limites</th><td>" + m("exclusions") + "</td></tr><tr><th>Critères</th><td>" + m("criteres") + "</td></tr></table>" +
      "<h2>3. Méthode et cotation</h2><p>Risque = gravité (1 à 4) × vraisemblance (1 à 4) : 9 à 16 élevé, 4 à 8 moyen, 1 à 3 faible. Les vulnérabilités techniques portent en complément un score CVSS v3.1 de base, qui ne fixe pas à lui seul la priorité.</p>" +
      "<h2>4. Tableau de synthèse</h2><table><tr><th>N°</th><th>Constat</th><th>Domaine</th><th>Risque</th><th>CVSS</th><th>Priorité</th></tr>" +
      sorted().map(function (x) { return "<tr><td>C-" + ("0" + (x.i + 1)).slice(-2) + "</td><td>" + esc(x.f.titre || "") + "</td><td>" + esc(x.f.dom || "") + "</td><td>" + (lvl(x.f) || "") + "</td><td>" + esc(x.f.cvss || "") + "</td><td>" + esc(x.f.prio || "") + "</td></tr>"; }).join("") + "</table>" +
      "<h2>5. Constats détaillés</h2>" + sorted().map(function (x) {
        var f = x.f; return '<div class="finding"><h3>C-' + ("0" + (x.i + 1)).slice(-2) + " · " + esc(f.titre || "") + "</h3><p><strong>" + esc(f.typ || "") + "</strong> · " + esc(f.dom || "") + " · risque " + (lvl(f) || "non coté") + (f.cvss ? " · CVSS " + esc(f.cvss) + " <small>" + esc(f.vecteur || "") + "</small>" : "") + " · priorité " + esc(f.prio || "") + "</p><table>" +
          FF.map(function (k) { return "<tr><th style=\"width:28%\">" + k[1] + "</th><td>" + esc(f[k[0]] || "").replace(/\n/g, "<br>") + "</td></tr>"; }).join("") + "<tr><th>Responsable proposé</th><td>" + esc(f.resp || "") + "</td></tr></table></div>";
      }).join("") +
      "<h2>6. Plan d'action recommandé</h2><table><tr><th>Priorité</th><th>Recommandation</th><th>Responsable</th></tr>" + ["P1", "P2", "P3"].map(function (p) { return st.f.filter(function (f) { return f.prio === p; }).map(function (f) { return "<tr><td>" + p + "</td><td>" + esc(f.reco || "") + "</td><td>" + esc(f.resp || "") + "</td></tr>"; }).join(""); }).join("") + "</table>" +
      "<p style=\"margin-top:30px;font-size:.85em;color:#555\">Document fictif produit dans le cadre du cours Audit de sécurité des SI, Master 1, Université Amadou Mahtar Mbow. Généré le " + esc(LK.today()) + ".</p>";
    $("#report").innerHTML = html;
  }
  $("#print").addEventListener("click", function () { report(); document.body.classList.add("print-report"); window.print(); setTimeout(function () { document.body.classList.remove("print-report"); }, 500); });
  $("#rap-md").addEventListener("click", function () {
    var g = function (k) { return st.m[k] !== undefined ? st.m[k] : (MF.filter(function (f) { return f[0] === k; })[0][2]); };
    var md = "# " + g("titre") + "\n\n**CONFIDENTIEL**  \n" + g("commanditaire") + " · " + g("periode") + "  \n**Équipe :** " + g("equipe") + "\n\n## 1. Synthèse pour la direction\n\n" + g("conclusion") + "\n\n### Feuille de route\n\n" + g("feuille") + "\n\n## 2. Rappel de la mission\n\n- **Périmètre :** " + g("perimetre") + "\n- **Exclusions :** " + g("exclusions") + "\n- **Critères :** " + g("criteres") + "\n\n## 3. Tableau de synthèse\n\n" +
      LK.mdTable(["N°", "Constat", "Domaine", "Risque", "CVSS", "Priorité"], sorted().map(function (x) { return ["C-" + ("0" + (x.i + 1)).slice(-2), x.f.titre || "", x.f.dom || "", lvl(x.f) || "", x.f.cvss || "", x.f.prio || ""]; })) + "\n## 4. Constats détaillés\n";
    sorted().forEach(function (x) { var f = x.f; md += "\n### C-" + ("0" + (x.i + 1)).slice(-2) + " · " + (f.titre || "") + "\n\n*" + (f.typ || "") + " · " + (f.dom || "") + " · risque " + (lvl(f) || "") + (f.cvss ? " · CVSS " + f.cvss + " " + (f.vecteur || "") : "") + " · " + (f.prio || "") + "*\n\n" + FF.map(function (k) { return "- **" + k[1] + " :** " + (f[k[0]] || ""); }).join("\n") + "\n- **Responsable proposé :** " + (f.resp || "") + "\n"; });
    LK.download("tp11-rapport-audit.md", md);
    LK.save("constats", st.f);
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp11-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Effacer la mission et tous les constats ?")) { localStorage.removeItem("aud-lab-" + ID); location.reload(); } });
  var _s = save; save = function () { _s(); LK.save("constats", st.f); };
})();
