/* TP 03 · Plan d'audit et registre des preuves */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp03";
  var LMF = [
    ["commanditaire", "Commanditaire", "Directrice générale de la Clinique Kër Wér"],
    ["objectifs", "Objectifs de l'audit", ""],
    ["perimetre", "Périmètre (sites, systèmes, adresses, période)", ""],
    ["exclusions", "Exclusions", ""],
    ["criteres", "Critères (référentiels et versions, documents internes)", ""],
    ["methodes", "Méthodes et techniques autorisées / interdites", ""],
    ["equipe", "Équipe d'audit et rôles", ""],
    ["calendrier", "Calendrier et livrables", ""],
    ["confidentialite", "Confidentialité et traitement des données collectées", ""],
    ["contacts", "Contacts d'urgence et procédure d'arrêt", ""]
  ];
  var DEF = {
    team: "", lm: {},
    plan: [
      { j: "J1", h: "09:00", a: "Réunion d'ouverture", au: "Direction, RSSI", ar: "Toute l'équipe", c: "Lettre de mission", t: "Réunion" },
      { j: "J1", h: "10:00", a: "Entretien gouvernance et PSSI", au: "Directrice, RSSI", ar: "Responsable d'audit", c: "ISO/IEC 27001:2022 cl. 5", t: "Entretien, revue documentaire" }
    ],
    preuves: [], coc: []
  };
  var st = LK.load(ID, null) || JSON.parse(JSON.stringify(DEF));
  function save() { LK.save(ID, st); LK.save("registre-preuves", st.preuves); }

  $$(".ltabs [data-lt]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$(".ltabs [data-lt]").forEach(function (x) { x.setAttribute("aria-selected", x === b); });
      $$(".lpanel").forEach(function (p) { p.hidden = p.id !== "lt-" + b.dataset.lt; });
    });
  });
  var team = $("#team"); team.value = st.team || ""; team.addEventListener("input", function () { st.team = team.value; save(); });

  /* Lettre de mission */
  $("#lm").innerHTML = "<h3>Lettre de mission</h3>" + LMF.map(function (f) {
    return '<label class="fld"><span>' + f[1] + '</span><textarea data-lm="' + f[0] + '" rows="2" placeholder="' + esc(f[2]) + '"></textarea></label>';
  }).join("");
  $$("[data-lm]").forEach(function (t) { t.value = st.lm[t.dataset.lm] || ""; t.addEventListener("input", function () { st.lm[t.dataset.lm] = t.value; save(); }); });

  /* Plan */
  var PF = ["j", "h", "a", "au", "ar", "c", "t"];
  function drawPlan() {
    $("#plan tbody").innerHTML = st.plan.map(function (r, i) {
      return '<tr data-i="' + i + '">' + PF.map(function (f) {
        if (f === "j") return '<td><select data-f="j">' + ["J1", "J2", "J3"].map(function (o) { return "<option" + (r.j === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></td>";
        if (f === "h") return '<td><input type="time" data-f="h" value="' + esc(r.h) + '"></td>';
        return '<td><textarea data-f="' + f + '">' + esc(r[f] || "") + "</textarea></td>";
      }).join("") + '<td><button class="icon-x" data-del="' + i + '">×</button></td></tr>';
    }).join("");
    $$("#plan tbody tr").forEach(function (tr) {
      $$("[data-f]", tr).forEach(function (f) { f.addEventListener(f.tagName === "SELECT" ? "change" : "input", function () { st.plan[tr.dataset.i][f.dataset.f] = f.value; save(); }); });
    });
    $$("#plan [data-del]").forEach(function (b) { b.addEventListener("click", function () { st.plan.splice(+b.dataset.del, 1); save(); drawPlan(); }); });
    var n = st.plan.length, sansC = st.plan.filter(function (r) { return !String(r.c || "").trim(); }).length;
    $("#plan-count").textContent = n + " activité(s)" + (sansC ? " · " + sansC + " sans critère" : "") + (n < 10 ? " · objectif : 10 au moins" : "");
  }
  $("#add-act").addEventListener("click", function () { var last = st.plan[st.plan.length - 1] || {}; st.plan.push({ j: last.j || "J1", h: "", a: "", au: "", ar: "", c: "", t: "" }); save(); drawPlan(); });
  drawPlan();

  /* Registre des preuves */
  function nextRef() { return "P-" + ("0" + (st.preuves.length + 1)).slice(-2); }
  function addFiles(files) {
    Array.prototype.forEach.call(files, function (f) {
      f.arrayBuffer().then(LK.sha256).then(function (h) {
        st.preuves.push({ ref: nextRef(), nom: f.name, taille: f.size, desc: "", par: st.team || "", src: "", date: LK.now(), crit: "", sha: h });
        save(); drawReg(); LK.toast("Preuve " + f.name + " enregistrée");
      }).catch(function (e) { LK.toast(e.message); });
    });
  }
  function dropZone(el, input, cb) {
    el.addEventListener("click", function () { input.click(); });
    el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); input.click(); } });
    input.addEventListener("change", function () { cb(input.files); input.value = ""; });
    el.addEventListener("dragover", function (e) { e.preventDefault(); el.classList.add("over"); });
    el.addEventListener("dragleave", function () { el.classList.remove("over"); });
    el.addEventListener("drop", function (e) { e.preventDefault(); el.classList.remove("over"); cb(e.dataTransfer.files); });
  }
  dropZone($("#drop"), $("#files"), addFiles);
  var RF = ["desc", "par", "src", "date", "crit"];
  function drawReg() {
    $("#reg tbody").innerHTML = st.preuves.map(function (p, i) {
      return '<tr data-i="' + i + '"><td><strong>' + esc(p.ref) + '</strong></td><td>' + esc(p.nom) + '<br><small class="muted">' + (p.taille / 1024).toFixed(1) + ' Ko</small></td>' +
        RF.map(function (f) { return '<td><textarea data-f="' + f + '">' + esc(p[f] || "") + "</textarea></td>"; }).join("") +
        '<td><span class="hash">' + esc(p.sha) + '</span></td><td><button class="icon-x" data-del="' + i + '">×</button></td></tr>';
    }).join("") || '<tr><td colspan="9" class="muted">Aucune preuve pour l\'instant.</td></tr>';
    $$("#reg tbody tr[data-i]").forEach(function (tr) { $$("[data-f]", tr).forEach(function (f) { f.addEventListener("input", function () { st.preuves[tr.dataset.i][f.dataset.f] = f.value; save(); }); }); });
    $$("#reg [data-del]").forEach(function (b) { b.addEventListener("click", function () { if (confirm("Retirer cette preuve du registre ?")) { st.preuves.splice(+b.dataset.del, 1); save(); drawReg(); } }); });
  }
  drawReg();

  var CF = ["ref", "dt", "de", "a", "motif"];
  function drawCoc() {
    $("#coc tbody").innerHTML = st.coc.map(function (c, i) {
      return '<tr data-i="' + i + '">' + CF.map(function (f) { return '<td><input data-f="' + f + '" value="' + esc(c[f] || "") + '"></td>'; }).join("") + '<td><button class="icon-x" data-del="' + i + '">×</button></td></tr>';
    }).join("");
    $$("#coc tbody tr").forEach(function (tr) { $$("[data-f]", tr).forEach(function (f) { f.addEventListener("input", function () { st.coc[tr.dataset.i][f.dataset.f] = f.value; save(); }); }); });
    $$("#coc [data-del]").forEach(function (b) { b.addEventListener("click", function () { st.coc.splice(+b.dataset.del, 1); save(); drawCoc(); }); });
  }
  $("#add-coc").addEventListener("click", function () { st.coc.push({ ref: (st.preuves[0] || {}).ref || "P-01", dt: LK.now(), de: "", a: "", motif: "" }); save(); drawCoc(); });
  drawCoc();

  /* Vérification */
  dropZone($("#drop2"), $("#file2"), function (files) {
    var f = files[0]; if (!f) return;
    f.arrayBuffer().then(LK.sha256).then(function (h) {
      var m = st.preuves.filter(function (p) { return p.sha === h; })[0];
      var byName = st.preuves.filter(function (p) { return p.nom === f.name; })[0];
      var html = '<p class="hash">SHA-256 : ' + h + "</p>";
      if (m) html += '<p><span class="badge ok">Intègre</span> Identique à la preuve <strong>' + esc(m.ref) + "</strong> (" + esc(m.nom) + ").</p>";
      else if (byName) html += '<p><span class="badge crit">Modifiée</span> Un fichier du même nom figure au registre (' + esc(byName.ref) + ") mais son empreinte est différente : la preuve a été altérée.</p>";
      else html += '<p><span class="badge info">Inconnue</span> Aucune preuve du registre n\'a cette empreinte.</p>';
      $("#ver-res").innerHTML = html;
    });
  });
  var txt = $("#txt");
  txt.addEventListener("input", function () { LK.sha256(txt.value).then(function (h) { $("#txt-h").textContent = "SHA-256 : " + h; }); });

  /* Exports */
  $("#exp-md").addEventListener("click", function () {
    var md = "# TP 03 · Lettre de mission, plan d'audit et registre des preuves\n\n**Binôme :** " + (st.team || "") + "  \n**Date :** " + LK.today() + "\n\n## Lettre de mission\n\n";
    LMF.forEach(function (f) { md += "**" + f[1] + " :** " + (st.lm[f[0]] || "") + "\n\n"; });
    md += "## Plan d'audit\n\n" + LK.mdTable(["Jour", "Heure", "Activité", "Audités", "Auditeur", "Critère", "Technique"], st.plan.map(function (r) { return PF.map(function (f) { return r[f] || ""; }); }));
    md += "\n## Registre des preuves\n\n" + LK.mdTable(["Réf.", "Fichier", "Description", "Collecté par", "Source", "Date", "Critère", "SHA-256"], st.preuves.map(function (p) { return [p.ref, p.nom, p.desc, p.par, p.src, p.date, p.crit, p.sha]; }));
    md += "\n## Chaîne de conservation\n\n" + LK.mdTable(["Réf.", "Date et heure", "Remis par", "Reçu par", "Motif"], st.coc.map(function (c) { return CF.map(function (f) { return c[f] || ""; }); }));
    LK.download("tp03-mission-preuves.md", md);
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp03-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Effacer toutes vos saisies de ce TP ?")) { st = JSON.parse(JSON.stringify(DEF)); save(); location.reload(); } });
})();
