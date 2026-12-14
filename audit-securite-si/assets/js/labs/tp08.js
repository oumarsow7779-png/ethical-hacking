/* TP 08 · Test d'intrusion interne encadré (lab Docker) */
LK.dockerLab({
  id: "tp08", titre: "TP 08 · Test d'intrusion interne encadré",
  steps: [
    { t: "Lire la convention et ouvrir le journal de test", duree: "10 min",
      html: "<p>Lisez la convention (<code>/audite/convention-de-test.md</code>) : périmètre <code>10.20.50.0/24</code>, point de départ <code>10.20.50.10</code>, <strong>aucune force brute</strong>, <strong>aucune copie de données patients</strong>. Chaque action doit être consignée avec <code>journal</code>. En cas de doute : on s'arrête et on demande au RSSI (l'enseignant).</p>",
      cmds: [{ where: "votre ordinateur · dossier audit-labs", code: "./lab.sh demarrer 8\n./lab.sh shell 8" },
             { code: "cat /audite/convention-de-test.md\njournal \"Début du test, convention lue, poste 10.20.50.10\"" }] },
    { t: "Découverte du périmètre autorisé", duree: "15 min",
      html: "<p>Identifiez les hôtes et services du segment autorisé, sans sortir du périmètre.</p>",
      cmds: [{ code: "nmap -sn -n 10.20.50.0/24 -oA /mission/decouverte\nnmap -n -sT -sV 10.20.50.20 10.20.50.30 -oA /mission/services\njournal \"Découverte : 2 hôtes, services SSH et HTTP\"" }] },
    { t: "Ressources web exposées", duree: "20 min",
      html: "<p>Explorez l'intranet comme le ferait un salarié curieux : page d'accueil, fichier <code>robots.txt</code>, répertoires listables. Lisez les fichiers qui ne devraient pas être publiés, sans les modifier.</p>",
      cmds: [{ code: "curl -s http://10.20.50.30/\ncurl -s http://10.20.50.30/robots.txt\ncurl -s http://10.20.50.30/<répertoire>/\ncurl -s http://10.20.50.30/<répertoire>/<fichier> | tee /mission/preuve-fichier-expose.txt\nempreinte /mission/preuve-fichier-expose.txt\njournal \"Fichier de configuration exposé sur l'intranet\"" }],
      q: [{ id: "t8-rep", label: "Répertoire listable qui expose une sauvegarde de configuration", ph: "/repertoire/", h: ["6011d338f20e7625a0d989785b98811557763343ac38f81780ada73b345ff9ab", "9177577dfe07d23c88233d3ff34737c5c7ce6aee407cc640c00d7b8619f0f168", "9ab923eeb034c12f08f30472ecf9640ca4bd6ffeebc90547e38e8c486c094c80", "c9512f4dcb94ec9ea7a27ff960fb5dc06ac27811003fc52ad67187aa2b13de8c"] },
          { id: "t8-compte", label: "Compte de service dont le mot de passe y figure", ph: "compte", h: ["69cb4bc79f6c99cdec9ca79fda7d2625c9290edc5394aae9076eeae55035db70"] }] },
    { t: "Réutilisation du secret découvert (autorisée par la convention)", duree: "20 min",
      html: "<p>La convention autorise l'usage d'un identifiant <strong>découvert</strong> pendant le test pour prouver l'impact. Une seule tentative par service suffit : si le mot de passe est réutilisé, l'accès réussit ; sinon, vous vous arrêtez là.</p>",
      cmds: [{ code: "ssh svc_dpi@<hôte>\njournal \"Connexion SSH réussie avec le compte svc_dpi (secret réutilisé)\"" }],
      q: [{ id: "t8-hote", label: "Adresse de l'hôte sur lequel ce secret est réutilisé", ph: "10.20.50.x", h: ["2ac79a44e10b25c14a0696c19e8683d6504f50da162afcf4df186423dcd6b1cf", "68f3097d5e5693258e30cc787785e5764bf80b6abc042b3fbc94a72297e217b4"] }] },
    { t: "Preuve d'impact sans exfiltration", duree: "20 min",
      html: "<p>Depuis la session <code>svc_dpi</code>, vérifiez si l'export du DPI est lisible. Prouvez l'accès par ses <strong>métadonnées</strong> et le code de preuve déposé par la DSI : ne copiez pas et n'affichez pas le contenu de l'export.</p>",
      cmds: [{ where: "srv-app · session svc_dpi", code: "ls -l /srv/exports/\nwc -l /srv/exports/*.csv\nsha256sum /srv/exports/*.csv\ncat /srv/exports/LISEZMOI-AUDIT.txt\nexit" },
             { code: "journal \"Export DPI lisible par svc_dpi : métadonnées et code de preuve relevés, aucune copie\"" }],
      q: [{ id: "t8-nb", label: "Nombre d'enregistrements patients de l'export (hors ligne d'en-tête)", ph: "nombre", h: ["940c4ebb107cc8eaa5d6a45830930d253c161504dcfe06179a9cb83e934a2a4f"] },
          { id: "t8-code", label: "Code de preuve déposé par la DSI", ph: "KW-…", h: ["16453d5d4829dd4edfb9092c778a81e25d19d6baa33204e4fc8be50ced99d735"] }] },
    { t: "Vue de la défense, nettoyage et constats", duree: "25 min",
      html: "<p>Changez de point de vue : qu'ont vu les journaux ? Une alerte aurait-elle dû partir ? Vérifiez qu'il ne reste rien de votre passage, puis décomposez le chemin d'attaque en constats (un par maillon) dans <code>rendu/RENDU.md</code>.</p>",
      cmds: [{ where: "votre ordinateur · dossier tp/08-tests-intrusion", code: "docker compose logs intranet | tail -20\ndocker compose exec srv-app tail -20 /var/log/auth.log" },
             { code: "journal \"Fin du test, aucun fichier déposé sur les cibles\"\ncat /mission/journal-de-test.txt" },
             { where: "votre ordinateur", code: "./lab.sh arreter 8" }] }
  ],
  footer: "\n---\nRendu à compléter dans tp/08-tests-intrusion/rendu/RENDU.md\n"
});
