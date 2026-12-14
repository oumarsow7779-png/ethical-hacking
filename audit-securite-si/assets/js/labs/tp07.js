/* TP 07 · Audit du portail patients (lab Docker) + grille ASVS */
LK.dockerLab({
  id: "tp07", titre: "TP 07 · Audit du portail patients",
  steps: [
    { t: "Démarrer le lab et cartographier le portail", duree: "15 min",
      html: "<p>Le portail est accessible dans votre navigateur sur <a href=\"http://localhost:8080\" target=\"_blank\" rel=\"noopener\">http://localhost:8080</a> et depuis la boîte à outils sur <code>http://10.20.40.30:5000</code>. Comptes de test fournis par la convention : <code>awa.ndiaye</code> / <code>Patient#2026</code> et <code>moussa.faye</code> / <code>Patient#2026b</code>. Le code source est dans <code>source/app.py</code> (ou <code>/audite/source</code>). Listez toutes les pages et leurs paramètres.</p>",
      cmds: [{ where: "votre ordinateur · dossier audit-labs", code: "./lab.sh demarrer 7\n./lab.sh shell 7" },
             { code: "curl -sI http://10.20.40.30:5000/\ngrep -n '@app.route' /audite/source/app.py" }],
      q: [{ id: "t7-server", label: "Logiciel serveur révélé par l'en-tête <code>Server</code>", ph: "nom", h: ["743e3419702857b53241648fe4838ff1fa7d7faa9489ef87619744e0c4616ab5", "c0cce6bba88c46aec0e236a25247a0eb73b1ef348e2cfcb85e5fbaccd03e991e", "ca95e5aaf4ca671c16e7d8f237e74cf7b633ba38f0bcd12ce23f99b765fe0a2b"] }] },
    { t: "Authentification", duree: "20 min",
      html: "<p>Testez les messages d'erreur avec un identifiant inexistant puis avec un identifiant valide et un mauvais mot de passe. Vérifiez s'il existe une limitation des tentatives (cinq essais faux sur <strong>votre</strong> compte de test suffisent). Lisez dans le code comment les mots de passe sont stockés.</p>",
      cmds: [{ code: "curl -s -d 'identifiant=inconnu&mot_de_passe=x' http://10.20.40.30:5000/connexion | grep -o \"class='err'>[^<]*\"\ncurl -s -d 'identifiant=awa.ndiaye&mot_de_passe=x' http://10.20.40.30:5000/connexion | grep -o \"class='err'>[^<]*\"\nfor i in 1 2 3 4 5; do curl -s -o /dev/null -w '%{http_code} ' -d 'identifiant=awa.ndiaye&mot_de_passe=faux' http://10.20.40.30:5000/connexion; done; echo\ngrep -n 'md5\\|hashlib' /audite/source/app.py" }],
      q: [{ id: "t7-enum", label: "Page qui permet de savoir si un identifiant existe", ph: "/chemin", h: ["2f96723003e96955bd83228ce2f72cd80a719fd70b910c0fa1fadd8c027b58e5", "b1bf3c393a3ee4d7d5d80c645220168ff8bb1991d2545de2620f90d732428cc8"] },
          { id: "t7-hash", label: "Algorithme de hachage des mots de passe", ph: "algorithme", h: ["157e95711091ee6cc4901c84ab24d6765a4969434dfa79704203813ef405bca8"] }] },
    { t: "Gestion des sessions", duree: "15 min",
      html: "<p>Connectez-vous et examinez le cookie de session : attributs, contenu (un cookie Flask est signé mais <strong>pas chiffré</strong>), clé de signature dans le code.</p>",
      cmds: [{ code: "curl -s -c /mission/cookies.txt -i -d 'identifiant=awa.ndiaye&mot_de_passe=Patient#2026' http://10.20.40.30:5000/connexion | grep -i set-cookie\ncut -f7 /mission/cookies.txt | tail -1 | cut -d. -f1 | base64 -d 2>/dev/null; echo\ngrep -n 'SECRET_KEY\\|SESSION_COOKIE' /audite/source/app.py" }],
      q: [{ id: "t7-cookie", label: "Attribut de sécurité absent du cookie qui protège du vol par JavaScript", ph: "attribut", h: ["96d68bac091caaea2616441c5ded5daa66fe5924f5192bc99b6a9ccc8dbfa5f4"] },
          { id: "t7-cle", label: "Clé de signature des sessions écrite en dur dans le code", ph: "clé", h: ["1c59dd56dbac51bcfd5b119a2947568050dbdf1c7d7698d0cc521dcbf1c352a7"] }] },
    { t: "Contrôle d'accès", duree: "15 min",
      html: "<p>Connecté en tant que <code>awa.ndiaye</code>, notez les numéros de vos résultats, puis modifiez le numéro dans l'URL <code>/dossier/&lt;n&gt;</code>. Comparez avec la requête SQL de la fonction <code>dossier()</code>.</p>",
      cmds: [{ code: "curl -s -b /mission/cookies.txt http://10.20.40.30:5000/mes-resultats | grep -o \"/dossier/[0-9]*\"\ncurl -s -b /mission/cookies.txt http://10.20.40.30:5000/dossier/1 | grep -o 'Patient :</strong> [^<]*'\ngrep -n -A4 'def dossier' /audite/source/app.py" }],
      q: [{ id: "t7-idor", label: "Nom du patient du dossier n° 1, lisible avec le compte d'Awa Ndiaye", ph: "Prénom Nom", h: ["a676f4961cebad383bd94fd54d240e3df0e9b5a6d140223e958002442d679940", "fbec62be0325d760d520ce6d371fa2ee5e73c73a3bea48a5b8df9210c0b35372"] }] },
    { t: "Injection et encodage de sortie", duree: "25 min",
      html: "<p>Dans la recherche de médecins, une apostrophe mal placée (<code>a'b</code>) provoque une erreur qui affiche la trace Python : c'est déjà un constat de configuration. Lisez la ligne fautive, puis démontrez l'injection <strong>en lecture seule</strong> en listant les tables de la base. Pour la messagerie, démontrez l'absence d'encodage avec une balise HTML inoffensive (<code>&lt;b&gt;test&lt;/b&gt;</code>).</p>",
      cmds: [{ code: "curl -s 'http://10.20.40.30:5000/medecins?q=a%27b' | grep -A2 -i 'error'\ngrep -n 'sql = ' /audite/source/app.py\ncurl -s \"http://10.20.40.30:5000/medecins?q=zz%27%20UNION%20SELECT%20name,type,1%20FROM%20sqlite_master--\" | grep -o '<td>[a-z_]*</td><td>table'\ncurl -s -b /mission/cookies.txt -d 'texte=<b>test</b>' http://10.20.40.30:5000/messages | grep -o '<b>test</b>'" }],
      q: [{ id: "t7-table", label: "Nom de la table qui contient les comptes et leurs empreintes de mot de passe", ph: "table", h: ["1e19d7c0f7ec5e2696a6dc5543cf37711b83118f406f66f737231f28d0ab1051"] }] },
    { t: "Configuration, grille ASVS et constats", duree: "20 min",
      html: "<p>Vérifiez les en-têtes de sécurité (CSP, X-Frame-Options, HSTS…), l'absence de journalisation des échecs de connexion, puis complétez la <strong>grille ASVS</strong> ci-dessous et rédigez 4 à 6 constats avec une recommandation vérifiable (correction de code et test qui le prouve).</p>",
      cmds: [{ code: "curl -sI http://10.20.40.30:5000/ | grep -iE 'content-security|x-frame|strict-transport|x-content-type'\ngrep -n 'logging\\|logger' /audite/source/app.py || echo 'Aucune journalisation applicative'" },
             { where: "votre ordinateur", code: "./lab.sh arreter 7" }] }
  ],
  footer: "\n---\nRendu à compléter dans tp/07-audit-applicatif/rendu/RENDU.md (joindre l'export de la grille ASVS)\n"
});

/* Grille ASVS 5.0 niveau 2 (sélection, exigences reformulées) */
(function () {
  "use strict";
  var $ = LK.$, $$ = LK.$$, esc = LK.esc, ID = "tp07-asvs";
  var G = [
    ["Encodage et assainissement", "Les requêtes SQL utilisent des requêtes paramétrées ou un ORM ; aucune donnée non fiable n'est concaténée."],
    ["Encodage et assainissement", "Les sorties HTML sont encodées selon le contexte ; aucun contenu utilisateur n'est rendu brut."],
    ["Validation et logique métier", "Les entrées sont validées côté serveur (type, longueur, format)."],
    ["Sécurité du front web", "Une politique CSP restrictive est définie."],
    ["Sécurité du front web", "Les en-têtes anti-cadrage et X-Content-Type-Options: nosniff sont présents."],
    ["Authentification", "Les mots de passe sont stockés avec une fonction de dérivation lente et salée (Argon2id, scrypt, bcrypt, PBKDF2)."],
    ["Authentification", "Les tentatives de connexion échouées sont limitées (verrouillage progressif, délai, CAPTCHA…)."],
    ["Authentification", "Les messages d'erreur ne permettent pas de savoir si un identifiant existe."],
    ["Authentification", "Un second facteur est proposé pour l'accès aux données de santé."],
    ["Gestion des sessions", "Le cookie de session porte les attributs Secure, HttpOnly et SameSite."],
    ["Gestion des sessions", "La clé de signature est secrète, robuste et hors du code source."],
    ["Gestion des sessions", "Les sessions expirent après une période d'inactivité ; la déconnexion invalide la session."],
    ["Autorisation", "Chaque accès à un objet (dossier) vérifie qu'il appartient à l'utilisateur ou que son rôle l'autorise."],
    ["Communications sécurisées", "L'application n'est servie qu'en HTTPS avec HSTS."],
    ["Configuration", "Le serveur de production n'est pas le serveur de développement ; les bannières de version sont masquées."],
    ["Configuration", "Les secrets (clés, mots de passe) sont gérés hors du code (variables d'environnement, coffre)."],
    ["Protection des données", "Les données de santé ne sont pas mises en cache et ne figurent pas dans les URL ni les journaux."],
    ["Journalisation et erreurs", "Les erreurs renvoient un message générique ; les traces techniques ne sont jamais affichées."],
    ["Journalisation et erreurs", "Les événements de sécurité (échecs de connexion, refus d'accès) sont journalisés avec horodatage."],
    ["Codage et architecture", "Les dépendances sont inventoriées et à jour (SCA)."]
  ];
  var ST = ["", "Conforme", "Non conforme", "Non testé", "N/A"];
  var box = $("#asvs"); if (!box) return;
  var st = LK.load(ID, {});
  box.innerHTML = '<div class="scroll-x"><table class="dtable"><thead><tr><th>#</th><th>Chapitre</th><th style="min-width:280px">Exigence (niveau 2)</th><th>Statut</th><th style="min-width:220px">Preuve / remarque</th></tr></thead><tbody>' +
    G.map(function (g, i) {
      var v = st[i] || {};
      return '<tr data-i="' + i + '"><td>' + (i + 1) + "</td><td>" + esc(g[0]) + "</td><td>" + esc(g[1]) + '</td><td><select data-f="s">' + ST.map(function (o) { return "<option" + (v.s === o ? " selected" : "") + ">" + o + "</option>"; }).join("") + '</select></td><td><textarea data-f="p">' + esc(v.p || "") + "</textarea></td></tr>";
    }).join("") + "</tbody></table></div><div class=\"kpis\" id=\"asvs-kpi\" style=\"margin-top:12px\"></div>";
  function kpi() {
    var c = { "Conforme": 0, "Non conforme": 0, "Non testé": 0, "N/A": 0 };
    Object.keys(st).forEach(function (k) { if (c[st[k].s] !== undefined) c[st[k].s]++; });
    $("#asvs-kpi").innerHTML = Object.keys(c).map(function (k) { return "<div><small>" + k + "</small><strong>" + c[k] + "</strong></div>"; }).join("");
  }
  $$("tr[data-i]", box).forEach(function (tr) {
    $$("[data-f]", tr).forEach(function (f) {
      f.addEventListener(f.tagName === "SELECT" ? "change" : "input", function () { st[tr.dataset.i] = st[tr.dataset.i] || {}; st[tr.dataset.i][f.dataset.f] = f.value; LK.save(ID, st); kpi(); });
    });
  });
  kpi();
  $("#asvs-md").addEventListener("click", function () {
    LK.download("tp07-grille-asvs.md", "# Grille OWASP ASVS 5.0 (niveau 2) · Portail patients\n\n" + LK.mdTable(["#", "Chapitre", "Exigence", "Statut", "Preuve"], G.map(function (g, i) { var v = st[i] || {}; return [i + 1, g[0], g[1], v.s || "", v.p || ""]; })));
  });
})();
