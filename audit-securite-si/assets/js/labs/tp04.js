/* TP 04 · Questionnaire de maturité ISO/IEC 27002:2022 (thèmes 5, 6 et 7) */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp04";
  var D = [
    ["Gouvernance", [["5.1", "Politiques de sécurité de l'information", "Une PSSI approuvée, diffusée et révisée existe-t-elle ?"], ["5.2", "Fonctions et responsabilités", "Les rôles de sécurité sont-ils attribués par écrit ?"], ["5.3", "Séparation des tâches", "Les tâches incompatibles sont-elles séparées ?"], ["5.4", "Responsabilités de la direction", "La direction exige-t-elle et suit-elle l'application de la PSSI ?"], ["5.7", "Renseignement sur les menaces", "Les menaces pertinentes sont-elles suivies ?"], ["5.35", "Revue indépendante", "La sécurité est-elle revue de façon indépendante à intervalles planifiés ?"]]],
    ["Actifs et accès", [["5.9", "Inventaire des actifs", "Un inventaire à jour avec propriétaires existe-t-il ?"], ["5.10", "Utilisation correcte des actifs", "Des règles d'utilisation sont-elles définies et connues ?"], ["5.12", "Classification", "Les informations sont-elles classées selon leur sensibilité ?"], ["5.15", "Contrôle d'accès", "Une politique de contrôle d'accès est-elle appliquée ?"], ["5.16", "Gestion des identités", "Chaque identité est-elle unique et gérée sur son cycle de vie ?"], ["5.17", "Informations d'authentification", "Les mots de passe et facteurs d'authentification sont-ils correctement gérés ?"], ["5.18", "Droits d'accès", "Les droits sont-ils attribués sur demande validée et revus ?"]]],
    ["Fournisseurs et cloud", [["5.19", "Relations avec les fournisseurs", "Les risques liés aux fournisseurs sont-ils gérés ?"], ["5.20", "Sécurité dans les accords fournisseurs", "Les contrats contiennent-ils des exigences de sécurité ?"], ["5.23", "Services en nuage", "L'usage du cloud est-il encadré (acquisition, usage, sortie) ?"]]],
    ["Incidents et continuité", [["5.24", "Préparation de la gestion des incidents", "Un processus de gestion des incidents est-il défini ?"], ["5.26", "Réponse aux incidents", "Les incidents sont-ils traités selon une procédure ?"], ["5.27", "Enseignements des incidents", "Les incidents donnent-ils lieu à un retour d'expérience ?"], ["5.29", "Sécurité durant une perturbation", "La sécurité est-elle maintenue en cas de crise ?"], ["5.30", "Préparation des TIC à la continuité", "La continuité des TIC est-elle planifiée et testée ?"]]],
    ["Conformité", [["5.31", "Exigences légales et contractuelles", "Les obligations applicables sont-elles identifiées et suivies ?"], ["5.34", "Vie privée et données personnelles", "La protection des données personnelles est-elle organisée (loi 2008-12) ?"]]],
    ["Humain", [["6.1", "Sélection des candidats", "Des vérifications proportionnées sont-elles faites à l'embauche ?"], ["6.3", "Sensibilisation et formation", "Le personnel est-il sensibilisé régulièrement ?"], ["6.5", "Fin ou changement de poste", "Les accès et matériels sont-ils retirés au départ ?"], ["6.6", "Accords de confidentialité", "Des engagements de confidentialité sont-ils signés, y compris par les prestataires ?"], ["6.7", "Travail à distance", "Le télétravail est-il encadré ?"], ["6.8", "Signalement des événements", "Le personnel sait-il comment signaler un événement de sécurité ?"]]],
    ["Physique", [["7.1", "Périmètres de sécurité", "Les zones sensibles sont-elles délimitées ?"], ["7.2", "Contrôles physiques des accès", "L'accès aux zones est-il contrôlé et tracé ?"], ["7.3", "Sécurisation des bureaux et salles", "Les salles sensibles sont-elles protégées et dédiées ?"], ["7.4", "Surveillance physique", "La surveillance (vidéo) est-elle maîtrisée et conforme ?"], ["7.5", "Menaces physiques et environnementales", "La salle est-elle protégée contre incendie, chaleur, eau ?"], ["7.7", "Bureau propre et écran vide", "Documents et sessions sont-ils protégés ?"], ["7.9", "Actifs hors des locaux", "Les portables sont-ils protégés hors site (chiffrement) ?"], ["7.11", "Services généraux", "Énergie et climatisation sont-elles fiables et testées ?"], ["7.14", "Mise au rebut sécurisée", "Les supports sont-ils effacés avant réforme ?"]]]
  ];
  var st = LK.load(ID, { team: "", n: {}, j: {} });
  function save() { LK.save(ID, st); }
  var team = $("#team"); team.value = st.team || ""; team.addEventListener("input", function () { st.team = team.value; save(); });

  $("#quest").innerHTML = D.map(function (d) {
    return '<div class="pcard"><h3>' + d[0] + "</h3>" + d[1].map(function (m) {
      return '<div class="mat-q" data-r="' + m[0] + '"><div><span class="ref">' + m[0] + "</span> <strong>" + esc(m[1]) + "</strong><p>" + esc(m[2]) + '</p></div><div class="lvl" role="group" aria-label="Niveau ' + m[0] + '">' +
        [0, 1, 2, 3, 4, 5].map(function (v) { return '<button type="button" data-v="' + v + '" aria-pressed="false">' + v + "</button>"; }).join("") + '<button type="button" class="na" data-v="na" aria-pressed="false" style="width:auto;padding:0 8px">N/A</button></div>' +
        '<div class="just"><input class="inp" data-j="' + m[0] + '" placeholder="Justification : preuve ou fait du cas"></div></div>';
    }).join("") + "</div>";
  }).join("");

  $$(".mat-q").forEach(function (q) {
    var r = q.dataset.r;
    function paint() { $$("[data-v]", q).forEach(function (b) { b.setAttribute("aria-pressed", String(st.n[r]) === b.dataset.v); }); }
    $$("[data-v]", q).forEach(function (b) { b.addEventListener("click", function () { st.n[r] = b.dataset.v === "na" ? "na" : +b.dataset.v; save(); paint(); draw(); }); });
    var j = $("[data-j]", q); j.value = st.j[r] || ""; j.addEventListener("input", function () { st.j[r] = j.value; save(); });
    paint();
  });

  function avg(d) { var v = d[1].map(function (m) { return st.n[m[0]]; }).filter(function (x) { return typeof x === "number"; }); return v.length ? v.reduce(function (a, b) { return a + b; }, 0) / v.length : null; }
  function draw() {
    var cx = 210, cy = 190, R = 140, n = D.length, pts = [], grid = "", labels = "";
    for (var l = 1; l <= 5; l++) {
      var ring = D.map(function (d, i) { var a = -Math.PI / 2 + i * 2 * Math.PI / n; return (cx + Math.cos(a) * R * l / 5).toFixed(1) + "," + (cy + Math.sin(a) * R * l / 5).toFixed(1); }).join(" ");
      grid += '<polygon points="' + ring + '" fill="none" stroke="currentColor" stroke-opacity=".15"/>';
    }
    D.forEach(function (d, i) {
      var a = -Math.PI / 2 + i * 2 * Math.PI / n, v = avg(d) || 0;
      grid += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * R) + '" y2="' + (cy + Math.sin(a) * R) + '" stroke="currentColor" stroke-opacity=".15"/>';
      pts.push((cx + Math.cos(a) * R * v / 5).toFixed(1) + "," + (cy + Math.sin(a) * R * v / 5).toFixed(1));
      var lx = cx + Math.cos(a) * (R + 26), ly = cy + Math.sin(a) * (R + 18);
      labels += '<text x="' + lx.toFixed(0) + '" y="' + ly.toFixed(0) + '" text-anchor="middle">' + esc(d[0]) + " " + (avg(d) === null ? "–" : avg(d).toFixed(1)) + "</text>";
    });
    $("#radar").innerHTML = '<svg viewBox="0 0 420 380" role="img" aria-label="Radar de maturité par domaine" style="color:var(--text)">' + grid +
      '<polygon points="' + pts.join(" ") + '" fill="rgba(62,155,118,.28)" stroke="#0B5D3F" stroke-width="2"/>' + labels + "</svg>";
    var all = []; D.forEach(function (d) { d[1].forEach(function (m) { all.push(m); }); });
    var noted = all.filter(function (m) { return st.n[m[0]] !== undefined; });
    var num = noted.filter(function (m) { return typeof st.n[m[0]] === "number"; });
    var g = num.length ? num.reduce(function (a, m) { return a + st.n[m[0]]; }, 0) / num.length : 0;
    var sansJ = noted.filter(function (m) { return !String(st.j[m[0]] || "").trim(); }).length;
    $("#kpi").innerHTML = "<div><small>Mesures notées</small><strong>" + noted.length + " / " + all.length + "</strong></div><div><small>Maturité moyenne</small><strong>" + g.toFixed(1) + " / 5</strong></div><div><small>Sans justification</small><strong style=\"color:" + (sansJ ? "var(--orange)" : "inherit") + "\">" + sansJ + "</strong></div>";
    var weak = num.slice().sort(function (a, b) { return st.n[a[0]] - st.n[b[0]]; }).slice(0, 8);
    $("#weak").innerHTML = weak.length ? "<ol>" + weak.map(function (m) { return "<li><strong>" + m[0] + "</strong> " + esc(m[1]) + ' <span class="badge ' + (st.n[m[0]] <= 1 ? "crit" : st.n[m[0]] <= 2 ? "warn" : "ok") + '">' + st.n[m[0]] + "</span></li>"; }).join("") + "</ol>" : "Notez des mesures pour voir apparaître les priorités.";
  }
  draw();

  $("#exp-md").addEventListener("click", function () {
    var md = "# TP 04 · Maturité ISO/IEC 27002:2022 de la Clinique Kër Wér\n\n**Binôme :** " + (st.team || "") + "  \n**Date :** " + LK.today() + "\n\n## Synthèse par domaine\n\n" +
      LK.mdTable(["Domaine", "Maturité moyenne"], D.map(function (d) { var a = avg(d); return [d[0], a === null ? "non évalué" : a.toFixed(1) + " / 5"]; }));
    D.forEach(function (d) {
      md += "\n## " + d[0] + "\n\n" + LK.mdTable(["Mesure", "Intitulé", "Niveau", "Justification"], d[1].map(function (m) { var v = st.n[m[0]]; return [m[0], m[1], v === undefined ? "" : v === "na" ? "N/A" : v, st.j[m[0]] || ""]; }));
    });
    LK.download("tp04-maturite-iso27002.md", md);
  });
  $("#exp-json").addEventListener("click", function () { LK.download("tp04-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
  $("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; save(); location.reload(); }); });
  $("#raz").addEventListener("click", function () { if (confirm("Effacer toutes vos notes ?")) { localStorage.removeItem("aud-lab-" + ID); location.reload(); } });
})();
