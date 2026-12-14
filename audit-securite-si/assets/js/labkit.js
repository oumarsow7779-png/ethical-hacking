/* Boîte à outils commune des TP : stockage local, export, empreintes, vérification des réponses */
(function () {
  "use strict";
  var LK = {};
  LK.$ = function (s, c) { return (c || document).querySelector(s); };
  LK.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  LK.esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  LK.load = function (k, d) { try { var v = localStorage.getItem("aud-lab-" + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } };
  LK.save = function (k, v) { try { localStorage.setItem("aud-lab-" + k, JSON.stringify(v)); } catch (e) {} };
  LK.toast = function (m) { if (window.AUDtoast) window.AUDtoast(m); };
  LK.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };
  LK.today = function () { var d = new Date(); return d.toISOString().slice(0, 10); };
  LK.now = function () { var d = new Date(); return d.toLocaleString("fr-FR", { timeZone: "Africa/Dakar" }); };

  LK.download = function (name, text, mime) {
    var blob = new Blob([text], { type: (mime || "text/markdown") + ";charset=utf-8" });
    var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    LK.toast("Fichier " + name + " téléchargé");
  };
  LK.copy = function (text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { LK.toast("Copié dans le presse-papiers"); });
  };
  LK.importJSON = function (cb) {
    var i = document.createElement("input"); i.type = "file"; i.accept = ".json,application/json";
    i.onchange = function () { var f = i.files[0]; if (!f) return; f.text().then(function (t) { try { cb(JSON.parse(t)); LK.toast("Import réussi"); } catch (e) { LK.toast("Fichier JSON invalide"); } }); };
    i.click();
  };

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); }
  LK.sha256 = function (data) {
    if (!(window.crypto && crypto.subtle)) return Promise.reject(new Error("WebCrypto indisponible (ouvrez la page en https)"));
    var buf = typeof data === "string" ? new TextEncoder().encode(data) : data;
    return crypto.subtle.digest("SHA-256", buf).then(hex);
  };
  LK.norm = function (s) {
    return String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ").replace(/^["'`]+|["'`.]+$/g, "");
  };
  /* Les réponses attendues ne figurent pas en clair : on compare des empreintes SHA-256 de "kw|réponse normalisée". */
  LK.check = function (answer, hashes) {
    return LK.sha256("kw|" + LK.norm(answer)).then(function (h) { return hashes.indexOf(h) > -1; });
  };

  LK.mdTable = function (head, rows) {
    var cell = function (c) { return String(c == null ? "" : c).replace(/\|/g, "\\|").replace(/\n/g, " "); };
    return "| " + head.map(cell).join(" | ") + " |\n|" + head.map(function () { return "---"; }).join("|") + "|\n" +
      rows.map(function (r) { return "| " + r.map(cell).join(" | ") + " |"; }).join("\n") + "\n";
  };

  LK.level = function (v) {
    if (v >= 9) return { k: "crit", t: "Inacceptable" };
    if (v >= 4) return { k: "warn", t: "À traiter" };
    return { k: "ok", t: "Acceptable" };
  };

  /* ---------- Moteur des TP Docker ---------- */
  LK.dockerLab = function (cfg) {
    var root = LK.$("#lab"), st = LK.load(cfg.id, { team: "", steps: {}, notes: {}, answers: {}, ok: {} });
    function persist() { LK.save(cfg.id, st); progress(); }
    function progress() {
      var n = cfg.steps.length, d = cfg.steps.filter(function (s, i) { return st.steps[i]; }).length;
      var q = 0, qo = 0; cfg.steps.forEach(function (s) { (s.q || []).forEach(function (x) { q++; if (st.ok[x.id]) qo++; }); });
      LK.$("#prog-steps").textContent = d + " / " + n;
      LK.$("#prog-q").textContent = qo + " / " + q;
      LK.$("#prog-bar").style.width = (n ? d / n * 100 : 0) + "%";
    }
    var html = '<div class="lab-head card-like"><label class="fld"><span>Binôme (noms)</span><input id="team" placeholder="Prénom Nom, Prénom Nom"></label>' +
      '<div class="lab-prog"><div><small>Étapes</small><strong id="prog-steps"></strong></div><div><small>Questions validées</small><strong id="prog-q"></strong></div><div class="pbar"><i id="prog-bar"></i></div></div></div>';
    html += '<ol class="steps-v">';
    cfg.steps.forEach(function (s, i) {
      html += '<li class="stepc" data-i="' + i + '"><div class="stepc-h"><label class="tick"><input type="checkbox" data-step="' + i + '"><span></span></label><div><small>Étape ' + (i + 1) + (s.duree ? " · " + s.duree : "") + '</small><h3>' + s.t + '</h3></div></div><div class="stepc-b">' + s.html;
      (s.cmds || []).forEach(function (c) {
        html += '<div class="term"><div class="term-bar"><i></i><i></i><i></i><span>' + LK.esc(c.where || "boîte à outils") + '</span><button type="button" class="copy" data-copy>Copier</button></div><pre><code>' + LK.esc(c.code) + '</code></pre></div>';
      });
      (s.q || []).forEach(function (q) {
        html += '<div class="qcheck" data-q="' + q.id + '"><label class="fld"><span>' + q.label + '</span><div class="row"><input data-ans="' + q.id + '" placeholder="' + LK.esc(q.ph || "Votre réponse") + '" autocomplete="off"><button type="button" class="btn small em" data-verif="' + q.id + '">Vérifier</button></div></label><p class="qres" aria-live="polite"></p></div>';
      });
      html += '<label class="fld"><span>Notes et preuves de l\'étape (références P-xx, observations)</span><textarea data-note="' + i + '" rows="3" placeholder="Ce que vous avez observé, la commande, la référence de la preuve…"></textarea></label></div></li>';
    });
    html += '</ol>';
    html += '<div class="actions-bar"><button type="button" class="btn em" id="exp-md">Exporter le rendu (Markdown)</button><button type="button" class="btn line" id="exp-json">Sauvegarder (JSON)</button><button type="button" class="btn line" id="imp-json">Restaurer</button><button type="button" class="btn line" id="raz">Tout effacer</button></div>';
    root.innerHTML = html;

    var team = LK.$("#team"); team.value = st.team || "";
    team.addEventListener("input", function () { st.team = team.value; persist(); });
    LK.$$("[data-step]", root).forEach(function (c) {
      c.checked = !!st.steps[c.dataset.step];
      c.closest(".stepc").classList.toggle("done", c.checked);
      c.addEventListener("change", function () { st.steps[c.dataset.step] = c.checked; c.closest(".stepc").classList.toggle("done", c.checked); persist(); });
    });
    LK.$$("[data-note]", root).forEach(function (t) {
      t.value = st.notes[t.dataset.note] || "";
      t.addEventListener("input", function () { st.notes[t.dataset.note] = t.value; persist(); });
    });
    var qmap = {}; cfg.steps.forEach(function (s) { (s.q || []).forEach(function (q) { qmap[q.id] = q; }); });
    function showRes(id, ok) {
      var box = LK.$('[data-q="' + id + '"]', root), r = LK.$(".qres", box);
      box.classList.toggle("ok", ok === true); box.classList.toggle("ko", ok === false);
      r.textContent = ok === true ? "Réponse validée." : ok === false ? (qmap[id].hint ? "Pas encore. Indice : " + qmap[id].hint : "Pas encore : vérifiez votre preuve.") : "";
    }
    LK.$$("[data-ans]", root).forEach(function (inp) {
      var id = inp.dataset.ans; inp.value = st.answers[id] || "";
      if (st.ok[id]) showRes(id, true);
      inp.addEventListener("input", function () { st.answers[id] = inp.value; persist(); });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); LK.$('[data-verif="' + id + '"]', root).click(); } });
    });
    LK.$$("[data-verif]", root).forEach(function (b) {
      b.addEventListener("click", function () {
        var id = b.dataset.verif, v = st.answers[id] || "";
        if (!v.trim()) return;
        LK.check(v, qmap[id].h).then(function (ok) { st.ok[id] = ok; persist(); showRes(id, ok); if (ok) LK.toast("Bonne réponse"); });
      });
    });
    LK.$("#exp-md").addEventListener("click", function () {
      var md = "# " + cfg.titre + "\n\n**Binôme :** " + (st.team || "") + "\n\n**Date :** " + LK.today() + "\n\n";
      cfg.steps.forEach(function (s, i) {
        md += "## Étape " + (i + 1) + " · " + s.t.replace(/<[^>]+>/g, "") + (st.steps[i] ? " ✅" : "") + "\n\n";
        (s.q || []).forEach(function (q) { md += "- " + q.label.replace(/<[^>]+>/g, "") + " : " + (st.answers[q.id] || "") + (st.ok[q.id] ? " (validée)" : "") + "\n"; });
        md += "\n" + (st.notes[i] || "_(pas de note)_") + "\n\n";
      });
      md += cfg.footer || "";
      LK.download(cfg.id + "-rendu.md", md);
    });
    LK.$("#exp-json").addEventListener("click", function () { LK.download(cfg.id + "-sauvegarde.json", JSON.stringify(st, null, 1), "application/json"); });
    LK.$("#imp-json").addEventListener("click", function () { LK.importJSON(function (j) { st = j; LK.save(cfg.id, st); location.reload(); }); });
    LK.$("#raz").addEventListener("click", function () { if (confirm("Effacer toutes vos saisies de ce TP sur cet appareil ?")) { localStorage.removeItem("aud-lab-" + cfg.id); location.reload(); } });
    progress();
  };

  window.LK = LK;
})();
