/* TP 02 · Atelier d'analyse de risques (EBIOS RM simplifié) */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp02";
  var DEF = {
    team: "",
    vm: ["Prise en charge des urgences 24 h/24", "Dossier patient informatisé (confidentialité et exactitude)", "Paiement des fournisseurs et des salaires", "Réputation et confiance des patients", "Conformité (loi 2008-12, autorisations sanitaires)"],
    bs: ["Serveur du DPI et sa base", "Portail patients en ligne", "Annuaire des comptes", "Messagerie", "Postes et portables du personnel", "Salle serveurs (énergie, climatisation)", "Sauvegardes cloud", "Processus comptable de paiement"],
    sr: ["Escroc (fraude au faux virement, au président)", "Groupe de rançongiciel (gain financier)", "Salarié ou ancien salarié malveillant", "Curieux interne (consultation de dossiers de proches)", "Événement naturel ou technique (coupure électrique, chaleur)"],
    risks: [
      { s: "Un escroc obtient un virement en se faisant passer pour un fournisseur (changement de RIB par courriel)", v: "Paiement des fournisseurs / processus comptable", g: 0, p: 0 },
      { s: "Un rançongiciel chiffre le serveur du DPI et les sauvegardes accessibles avec le même compte", v: "Urgences 24 h/24 / serveur DPI, sauvegardes", g: 0, p: 0 },
      { s: "Vol ou perte d'un portable non chiffré contenant des données patients", v: "Dossier patient / postes", g: 0, p: 0 },
      { s: "Un ancien salarié dont le compte est resté actif consulte ou modifie des dossiers", v: "Dossier patient / annuaire", g: 0, p: 0 },
      { s: "Un attaquant exploite une faille du portail patients et extrait des dossiers", v: "Réputation, conformité / portail", g: 0, p: 0 },
      { s: "Un membre du personnel consulte par curiosité le dossier d'un proche ou d'une personnalité", v: "Dossier patient / DPI", g: 0, p: 0 },
      { s: "Une coupure électrique prolongée arrête la salle serveurs (onduleur défaillant, groupe manuel)", v: "Urgences 24 h/24 / salle serveurs", g: 0, p: 0 },
      { s: "Hameçonnage ciblé dérobant les identifiants de messagerie de la direction", v: "Réputation, paiement / messagerie", g: 0, p: 0 },
      { s: "Panne de climatisation et surchauffe des équipements", v: "Urgences / salle serveurs", g: 0, p: 0 },
      { s: "Le prestataire du portail perd ou divulgue les données qu'il héberge", v: "Conformité / portail", g: 0, p: 0 }
    ],
    gov: ""
  };
  var st = LK.load(ID, null) || JSON.parse(JSON.stringify(DEF));
  function save() { LK.save(ID, st); }

  /* Onglets */
  $$(".ltabs [data-lt]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".ltabs [data-lt]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".lpanel").forEach(function (p) { p.hidden = p.id !== "lt-" + b.dataset.lt; });
      if (b.dataset.lt === "map") drawMap();
    });
  });

  /* Listes du contexte */
  function list(k) {
    var box = $("#" + k);
    box.innerHTML = st[k].map(function (v, i) { return '<div class="row" style="margin:6px 0"><input class="inp" data-k="' + k + '" data-i="' + i + '" value="' + esc(v) + '"><button class="icon-x" data-delk="' + k + '" data-i="' + i + '" aria-label="Supprimer">×</button></div>'; }).join("");
    $$("input", box).forEach(function (inp) { inp.addEventListener("input", function () { st[k][inp.dataset.i] = inp.value; save(); }); });
    $$("[data-delk]", box).forEach(function (b) { b.addEventListener("click", function () { st[k].splice(+b.dataset.i, 1); save(); list(k); }); });
  }
  ["vm", "bs", "sr"].forEach(list);
  $$("[data-add]").forEach(function (b) { b.addEventListener("click", function () { st[b.dataset.add].push(""); save(); list(b.dataset.add); }); });

  /* Registre */
  var OPT = ["", "Réduire", "Éviter", "Transférer", "Accepter"];
  function lvl(r) { return (+r.g || 0) * (+r.p || 0); }
  function badge(r) { var v = lvl(r); if (!v) return '<span class="badge info">à coter</span>'; var l = LK.level(v); return '<span class="badge ' + l.k + '">' + v + " · " + l.t + "</span>"; }
  function sel(name, val, opts) { return '<select data-f="' + name + '">' + opts.map(function (o) { return '<option' + (String(o) === String(val) ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select>"; }
  function drawReg() {
    var tb = $("#reg tbody");
    tb.innerHTML = st.risks.map(function (r, i) {
      return '<tr data-i="' + i + '"><td><strong>R' + (i + 1) + '</strong></td><td><textarea data-f="s">' + esc(r.s) + '</textarea></td><td><textarea data-f="v">' + esc(r.v) + '</textarea></td><td>' + sel("g", r.g || "", ["", 1, 2, 3, 4]) + '</td><td>' + sel("p", r.p || "", ["", 1, 2, 3, 4]) + '</td><td class="lv">' + badge(r) + '</td><td>' + sel("t", r.t || "", OPT) + '</td><td><textarea data-f="m">' + esc(r.m || "") + '</textarea></td><td><input data-f="o" value="' + esc(r.o || "") + '"></td><td><input type="date" data-f="d" value="' + esc(r.d || "") + '"></td><td><button class="icon-x" data-del="' + i + '" aria-label="Supprimer">×</button></td></tr>';
    }).join("");
    $$("tr", tb).forEach(function (tr) {
      var r = st.risks[tr.dataset.i];
      $$("[data-f]", tr).forEach(function (f) {
        f.addEventListener(f.tagName === "SELECT" ? "change" : "input", function () { r[f.dataset.f] = f.value; save(); $(".lv", tr).innerHTML = badge(r); });
      });
    });
    $$("[data-del]", tb).forEach(function (b) { b.addEventListener("click", function () { st.risks.splice(+b.dataset.del, 1); save(); drawReg(); }); });
  }
  $("#add-risk").addEventListener("click", function () { st.risks.push({ s: "", v: "", g: 0, p: 0 }); save(); drawReg(); });
  drawReg();

  /* Matrice */
  function drawMap() {
    var h = '<div class="heat"><div class="ax">G \\ V</div>';
    for (var v = 1; v <= 4; v++) h += '<div class="ax">V' + v + "</div>";
    for (var g = 4; g >= 1; g--) {
      h += '<div class="ax">G' + g + "</div>";
      for (var p = 1; p <= 4; p++) {
        var val = g * p, z = LK.level(val).k;
        var dots = st.risks.map(function (r, i) { return (+r.g === g && +r.p === p) ? '<span class="dot" title="' + esc(r.s) + '">R' + (i + 1) + "</span>" : ""; }).join("");
        h += '<div class="cell z-' + z + '" data-v="' + val + '">' + dots + "</div>";
      }
    }
    $("#heat").innerHTML = h + "</div>";
    var rated = st.risks.filter(lvl), crit = rated.filter(function (r) { return lvl(r) >= 9; }), warn = rated.filter(function (r) { var v = lvl(r); return v >= 4 && v < 9; });
    var untreated = rated.filter(function (r) { return lvl(r) >= 4 && (!r.t || !r.m); });
    $("#kpi").innerHTML = '<div><small>Cotés</small><strong>' + rated.length + " / " + st.risks.length + '</strong></div><div><small>Inacceptables</small><strong style="color:var(--red)">' + crit.length + '</strong></div><div><small>À traiter</small><strong style="color:var(--orange)">' + warn.length + '</strong></div><div><small>Sans traitement</small><strong>' + untreated.length + "</strong></div>";
    var top = st.risks.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return lvl(x.r); }).sort(function (a, b) { return lvl(b.r) - lvl(a.r); }).slice(0, 5);
    $("#top").innerHTML = "<h3>Les 5 risques les plus élevés</h3><ol>" + top.map(function (x) { return "<li><strong>R" + (x.i + 1) + "</strong> " + esc(x.r.s) + " " + badge(x.r) + "</li>"; }).join("") + "</ol>" + (untreated.length ? '<div class="note"><div>' + untreated.length + " risque(s) à traiter n'ont pas encore de traitement ou de mesure : c'est précisément ce qu'un auditeur relèverait.</div></div>" : "");
  }

  /* Constats et équipe */
  var gov = $("#gov"); gov.value = st.gov || ""; gov.addEventListener("input", function () { st.gov = gov.value; save(); });
  var team = $("#team"); team.value = st.team || ""; team.addEventListener("input", function () { st.team = team.value; save(); });

  /* Exports */
  $("#exp-md").addEventListener("click", function () {
    var md = "# TP 02 · Analyse de risques de la Clinique Kër Wér\n\n**Binôme :** " + (st.team || "") + "  \n**Date :** " + LK.today() + "\n\n";
    md += "## Valeurs métier\n\n" + st.vm.filter(Boolean).map(function (x) { return "- " + x; }).join("\n") + "\n\n";
    md += "## Biens supports\n\n" + st.bs.filter(Boolean).map(function (x) { return "- " + x; }).join("\n") + "\n\n";
    md += "## Sources de risque\n\n" + st.sr.filter(Boolean).map(function (x) { return "- " + x; }).join("\n") + "\n\n";
    md += "## Registre des risques\n\n" + LK.mdTable(["#", "Scénario", "Valeur / bien support", "G", "V", "Niveau", "Traitement", "Mesure", "Responsable", "Échéance"],
      st.risks.map(function (r, i) { var v = lvl(r); return ["R" + (i + 1), r.s, r.v, r.g || "", r.p || "", v ? v + " (" + LK.level(v).t + ")" : "", r.t || "", r.m || "", r.o || "", r.d || ""]; }));
    md += "\n## Constats de gouvernance\n\n" + (st.gov || "") + "\n";
    LK.download("tp02-analyse-risques.md", md);
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp02-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Revenir à l'état initial du TP ? Vos saisies seront effacées de cet appareil.")) { st = JSON.parse(JSON.stringify(DEF)); save(); location.reload(); } });
})();
