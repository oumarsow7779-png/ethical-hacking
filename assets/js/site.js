/* Ethical Hacking · interactions tactiles
   Progression, onglets avec balayage, recherche, copie, thème, mode hors ligne. */
(function () {
  'use strict';
  var EH = window.EH || { base: '' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem('eh-' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('eh-' + k, JSON.stringify(v)); } catch (e) {} }
  };
  var vibrate = function (ms) { if (navigator.vibrate) { try { navigator.vibrate(ms || 10); } catch (e) {} } };

  /* ---------- Toast ---------- */
  var toastEl = $('#toast'), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg; toastEl.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }

  /* ---------- Thème ---------- */
  var root = document.documentElement;
  var themeBtn = $('#theme-toggle');
  function isDark() {
    var t = root.dataset.theme;
    return t === 'dark' || (t === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  }
  if (themeBtn) themeBtn.addEventListener('click', function () {
    var next = isDark() ? 'light' : 'dark';
    root.dataset.theme = next; try { localStorage.setItem('eh-theme', next); } catch (e) {}
    toast(next === 'dark' ? 'Thème sombre' : 'Thème clair');
  });

  /* ---------- Barre de lecture ---------- */
  var bar = $('.read-progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.setProperty('--p', h > 0 ? Math.min(1, scrollY / h) : 0);
      ticking = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* ---------- Progression des modules ---------- */
  var done = store.get('done', []);
  function setDone(code, val) {
    done = done.filter(function (c) { return c !== code; });
    if (val) done.push(code);
    store.set('done', done); paintDone();
  }
  function paintDone() {
    $$('[data-done]').forEach(function (b) {
      var on = done.indexOf(b.dataset.done) > -1;
      b.classList.toggle('is-done', on);
      b.setAttribute('aria-pressed', on);
      var l = $('[data-label]', b); if (l) l.textContent = on ? 'Module terminé' : 'Marquer comme terminé';
    });
    var last = store.get('last', null);
    $$('.mcard').forEach(function (c) {
      c.classList.toggle('is-done', done.indexOf(c.dataset.code) > -1);
      c.classList.toggle('is-current', !!last && last.code === c.dataset.code && done.indexOf(c.dataset.code) < 0);
    });
    var cnt = $('[data-done-count]'); if (cnt) cnt.textContent = done.length;
    var ring = $('.ring-val'); if (ring) { ring.style.setProperty('--pct', Math.round(done.length / 20 * 100)); ring.style.opacity = done.length ? 1 : 0; }
  }
  $$('[data-done]').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = done.indexOf(b.dataset.done) < 0;
      setDone(b.dataset.done, on); vibrate(on ? [12, 40, 12] : 8);
      toast(on ? 'Bravo, module ' + b.dataset.done + ' terminé' : 'Module marqué comme non terminé');
    });
  });

  /* Bouton « Reprendre » sur l'accueil */
  var cta = $('#cta-start'), last = store.get('last', null);
  if (cta && last && last.url) {
    cta.href = last.url;
    var lbl = $('[data-cta-label]', cta); if (lbl) lbl.textContent = 'Reprendre le module ' + last.code;
  }

  /* ---------- Filtres par bloc ---------- */
  $$('.chips').forEach(function (group) {
    var grid = group.nextElementSibling;
    var saved = store.get('filter', 'all');
    function apply(f) {
      $$('.chip', group).forEach(function (c) { c.setAttribute('aria-pressed', c.dataset.filter === f); });
      $$('.mcard', grid).forEach(function (m) { m.classList.toggle('is-hidden', f !== 'all' && m.dataset.bloc !== f); });
      store.set('filter', f);
    }
    group.addEventListener('click', function (e) {
      var c = e.target.closest('.chip'); if (!c) return;
      apply(c.dataset.filter); vibrate(6);
      c.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    });
    apply(saved);
  });

  /* ---------- Page module : onglets et balayage ---------- */
  var hero = $('.mod-hero');
  if (hero) {
    store.set('last', { code: hero.dataset.module, url: location.pathname, title: hero.dataset.title });
    var tabs = $$('.seg [role="tab"]');
    var order = tabs.map(function (t) { return t.dataset.tab; });
    var thumb = $('.seg-thumb');
    var current = 0;
    var seg = $('#seg');

    function show(name, opts) {
      opts = opts || {};
      var i = order.indexOf(name); if (i < 0) i = 0;
      var dir = i > current ? 'from-right' : i < current ? 'from-left' : '';
      current = i;
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
      order.forEach(function (n, k) {
        var p = document.getElementById(n);
        p.hidden = k !== i;
        p.classList.remove('from-right', 'from-left');
        if (k === i && dir) { void p.offsetWidth; p.classList.add(dir); }
      });
      if (thumb) thumb.style.setProperty('--i', i);
      if (!opts.silent) {
        history.replaceState(null, '', '#' + name);
        var pTop = $('#panels').getBoundingClientRect().top + scrollY;
        var stick = (parseFloat(getComputedStyle(seg).top) || 0) + seg.offsetHeight;
        var top = pTop - stick;
        if (scrollY > top) scrollTo({ top: top, behavior: 'smooth' });
      }
      onScroll();
    }
    tabs.forEach(function (t) {
      t.addEventListener('click', function () { show(t.dataset.tab); vibrate(6); });
      t.addEventListener('keydown', function (e) {
        var k = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!k) return;
        var n = (current + k + order.length) % order.length;
        show(order[n]); tabs[n].focus();
      });
    });
    $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.go); }); });
    var h = location.hash.slice(1);
    show(order.indexOf(h) > -1 ? h : 'cours', { silent: true });
    addEventListener('hashchange', function () { var x = location.hash.slice(1); if (order.indexOf(x) > -1) show(x, { silent: true }); });

    /* Balayage horizontal pour changer de partie */
    var panels = $('#panels'), sx = 0, sy = 0, st = 0, track = false;
    panels.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) { track = false; return; }
      var t = e.target;
      // Ne pas détourner les zones qui défilent horizontalement
      track = !t.closest('.steps-scroller, pre, .tbl, .table-cards, .chips, input, textarea, button, a');
      sx = e.touches[0].clientX; sy = e.touches[0].clientY; st = Date.now();
    }, { passive: true });
    panels.addEventListener('touchend', function (e) {
      if (!track) return; track = false;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - st < 700) {
        var n = current + (dx < 0 ? 1 : -1);
        if (n >= 0 && n < order.length) { show(order[n]); vibrate(8); }
      }
    }, { passive: true });

    /* Indice de balayage, affiché tant qu'il n'a pas servi */
    if (!store.get('swiped', false) && matchMedia('(pointer: coarse)').matches) {
      var hint = document.createElement('p');
      hint.className = 'swipe-hint';
      hint.innerHTML = 'Balayez pour passer d’une partie à l’autre <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14m-5-5 5 5-5 5"/></svg>';
      seg.querySelector('.wrap').appendChild(hint);
      var hideHint = function () { store.set('swiped', true); hint.remove(); };
      tabs.forEach(function (t) { t.addEventListener('click', hideHint, { once: true }); });
      setTimeout(hideHint, 6000);
    }

    /* Points du carrousel des étapes */
    var sc = $('.steps-scroller'), dots = $$('.dots i');
    if (sc && dots.length) {
      var paint = function () {
        var cards = $$('.step', sc), best = 0, bd = 1e9, left = sc.getBoundingClientRect().left;
        cards.forEach(function (c, k) { var d = Math.abs(c.getBoundingClientRect().left - left - 20); if (d < bd) { bd = d; best = k; } });
        if (sc.scrollLeft + sc.clientWidth >= sc.scrollWidth - 4) best = cards.length - 1;
        dots.forEach(function (d, k) { d.classList.toggle('on', k === best); });
      };
      sc.addEventListener('scroll', function () { requestAnimationFrame(paint); }, { passive: true }); paint();
    }

    /* TP à cocher */
    $$('.checklist[data-store]').forEach(function (list) {
      var key = list.dataset.store, vals = store.get(key, []);
      $$('input', list).forEach(function (i) {
        i.checked = vals.indexOf(i.value) > -1;
        i.addEventListener('change', function () {
          vals = $$('input:checked', list).map(function (x) { return x.value; });
          store.set(key, vals); vibrate(8);
          if (vals.length === $$('input', list).length) toast('TP terminé : pensez à rendre votre livrable');
        });
      });
    });

    /* Quiz d'auto-évaluation */
    $$('.quiz[data-store]').forEach(function (quiz) {
      var key = quiz.dataset.store, vals = store.get(key, {});
      $$('.q', quiz).forEach(function (q) {
        var paintQ = function () {
          var v = vals[q.dataset.q] || '';
          q.dataset.state = v;
          $$('button', q).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.val === v); });
        };
        $$('button', q).forEach(function (b) {
          b.addEventListener('click', function () {
            vals[q.dataset.q] = vals[q.dataset.q] === b.dataset.val ? '' : b.dataset.val;
            store.set(key, vals); paintQ(); vibrate(8);
            var all = $$('.q', quiz), ok = all.filter(function (x) { return vals[x.dataset.q] === 'ok'; }).length;
            if (ok === all.length) toast('Quiz maîtrisé : ' + ok + ' / ' + all.length);
          });
        });
        paintQ();
      });
    });
  }

  /* ---------- Code : commentaires colorés et copie ---------- */
  $$('.term pre code').forEach(function (c) {
    var html = c.innerHTML.split('\n').map(function (line) {
      if (/^\s*#/.test(line)) return '<span class="c">' + line + '</span>';
      return line.replace(/^(\s*)\$ /, '$1<span class="p">$ </span>');
    }).join('\n');
    c.innerHTML = html;
  });
  $$('.prose pre').forEach(function (pre) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'copy'; b.textContent = 'Copier'; b.setAttribute('data-copy', '');
    pre.appendChild(b);
  });
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-copy]'); if (!b) return;
    var pre = b.closest('pre') || b.closest('.term').querySelector('pre');
    var code = pre.querySelector('code') || pre;
    var text = code.innerText.split('\n').filter(function (l) { return !/^\s*#/.test(l); })
      .map(function (l) { return l.replace(/^\s*\$ /, ''); }).join('\n').trim();
    var ok = function () { b.textContent = 'Copié'; b.classList.add('ok'); vibrate(10); setTimeout(function () { b.textContent = 'Copier'; b.classList.remove('ok'); }, 1600); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () {});
    else { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); ok(); } catch (x) {} t.remove(); }
  });

  /* Tableaux Markdown : défilement horizontal */
  $$('.prose table').forEach(function (t) {
    var w = document.createElement('div'); w.className = 'tbl'; t.parentNode.insertBefore(w, t); w.appendChild(t);
  });

  /* ---------- Filtre des labs ---------- */
  var lf = $('#lab-filter');
  if (lf) lf.addEventListener('input', function () {
    var q = norm(lf.value);
    $$('#lab-list li').forEach(function (li) { li.hidden = q && norm(li.dataset.text).indexOf(q) < 0; });
  });

  /* ---------- Recherche ---------- */
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var sBox = $('#search'), sIn = $('#search-input'), sRes = $('#search-results'), sHint = $('#search-hint'), idx = null, sel = -1;
  function openSearch() {
    sBox.hidden = false; document.body.classList.add('no-scroll');
    setTimeout(function () { sIn.focus(); }, 30);
    if (!idx) fetch(EH.searchUrl).then(function (r) { return r.json(); }).then(function (d) {
      var ta = document.createElement('textarea');
      idx = d.map(function (x) { ta.innerHTML = x.b; x.b = ta.value.replace(/\s+/g, ' '); x.n = norm(x.t + ' ' + x.b); x.nt = norm(x.t); return x; }); run();
    }).catch(function () { sHint.textContent = 'Recherche indisponible hors ligne pour le moment.'; });
  }
  function closeSearch() { sBox.hidden = true; document.body.classList.remove('no-scroll'); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function snippet(b, words) {
    var nb = norm(b), pos = -1;
    for (var i = 0; i < words.length && pos < 0; i++) pos = nb.indexOf(words[i]);
    if (pos < 0) return esc(b.slice(0, 110)) + '…';
    var s = Math.max(0, pos - 40), part = b.slice(s, s + 130), out = esc(part);
    words.forEach(function (w) {
      if (w.length < 2) return;
      var re = new RegExp('(' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      // surligne sur le texte non accentué en conservant l'original
      var np = norm(part), m, marks = [];
      while ((m = re.exec(np))) marks.push([m.index, m.index + m[0].length]);
      if (marks.length) {
        var r = '', last = 0;
        marks.forEach(function (k) { r += esc(part.slice(last, k[0])) + '<mark>' + esc(part.slice(k[0], k[1])) + '</mark>'; last = k[1]; });
        out = r + esc(part.slice(last));
      }
    });
    return (s > 0 ? '…' : '') + out + '…';
  }
  function run() {
    if (!idx) return;
    var q = norm(sIn.value.trim()); sel = -1;
    if (!q) { sRes.innerHTML = ''; sHint.hidden = false; return; }
    var words = q.split(/\s+/).filter(Boolean);
    var res = idx.map(function (x) {
      var sc = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (x.n.indexOf(w) < 0) return null;
        if (x.nt.indexOf(w) > -1) sc += 10;
        sc += Math.min(5, x.n.split(w).length - 1);
      }
      return { x: x, s: sc };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 12);
    sHint.hidden = res.length > 0;
    if (!res.length) { sHint.hidden = false; sHint.textContent = 'Aucun résultat pour « ' + sIn.value + ' ».'; }
    sRes.innerHTML = res.map(function (r) {
      return '<li><a href="' + r.x.u + '"><small>' + esc(r.x.k) + '</small><strong>' + esc(r.x.t) + '</strong><span>' + snippet(r.x.b, words) + '</span></a></li>';
    }).join('');
  }
  if (sBox) {
    $$('[data-open-search]').forEach(function (b) { b.addEventListener('click', openSearch); });
    $$('[data-close-search]').forEach(function (b) { b.addEventListener('click', closeSearch); });
    sBox.addEventListener('click', function (e) { if (e.target === sBox) closeSearch(); });
    sIn.addEventListener('input', run);
    sIn.addEventListener('keydown', function (e) {
      var links = $$('a', sRes);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault(); sel = Math.max(0, Math.min(links.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1)));
        links.forEach(function (l, k) { l.classList.toggle('sel', k === sel); });
      } else if (e.key === 'Enter' && links.length) { location.href = links[Math.max(sel, 0)].href; }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !sBox.hidden) closeSearch();
      if ((e.key === '/' || (e.key === 'k' && (e.metaKey || e.ctrlKey))) && sBox.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    });
  }

  paintDone();

  /* ---------- Mode hors ligne (application installable) ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    addEventListener('load', function () { navigator.serviceWorker.register(EH.sw, { scope: EH.base + '/' }).catch(function () {}); });
  }
})();
