/* ==========================================================================
   ALMA BRASA — main.js
   Utilitários globais (AlmaUI), header, menu mobile, âncoras, animações de
   entrada, configurações e camadas (drawer / modal / lightbox).
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.ALMA_CONFIG || {};
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

  /* ---------- Utilidades ---------- */
  var AlmaUI = {
    reducedMotion: reduced,
    fmtBRL: function (v) { return fmt.format(Number(v) || 0).replace(/\u00a0/g, ' '); },
    esc: function (s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    },
    waLink: function (text) {
      var n = String(CFG.WHATSAPP_NUMBER || '').replace(/\D/g, '');
      return 'https://wa.me/' + n + (text ? '?text=' + encodeURIComponent(text) : '');
    },
    phoneDigits: function (v) {
      var d = String(v || '').replace(/\D/g, '');
      if ((d.length === 12 || d.length === 13) && d.indexOf('55') === 0) d = d.slice(2);
      return d;
    },
    validPhone: function (v) { var d = AlmaUI.phoneDigits(v); return d.length === 10 || d.length === 11; },
    maskPhone: function (input) {
      input.addEventListener('input', function () {
        var d = input.value.replace(/\D/g, '').slice(0, 11), out = d;
        if (d.length > 10) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
        else if (d.length > 6) out = '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
        else if (d.length > 2) out = '(' + d.slice(0, 2) + ') ' + d.slice(2);
        else if (d.length > 0) out = '(' + d;
        input.value = out;
      });
    },
    toast: function (msg) {
      var box = document.getElementById('toasts');
      if (!box) {
        box = document.createElement('div');
        box.id = 'toasts'; box.className = 'toasts';
        box.setAttribute('role', 'status'); box.setAttribute('aria-live', 'polite');
        document.body.appendChild(box);
      }
      var t = document.createElement('div');
      t.className = 'toast';
      t.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span></span>';
      t.lastChild.textContent = msg;
      box.appendChild(t);
      while (box.children.length > 3) box.removeChild(box.firstChild);
      setTimeout(function () {
        t.classList.add('is-leaving');
        setTimeout(function () { t.remove(); }, 380);
      }, 2600);
    }
  };

  /* ---------- Camadas (drawer, modal, lightbox) ---------- */
  var stack = [];
  var FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

  AlmaUI.openLayer = function (el, opts) {
    if (!el || el.classList.contains('is-open')) return;
    var overlay = opts && opts.overlay;
    if (!overlay && el.id) overlay = document.querySelector('[data-overlay-for="#' + el.id + '"]');
    stack.push({ el: el, overlay: overlay, opener: document.activeElement });
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.classList.add('is-open');
    document.documentElement.classList.add('has-layer');
    setTimeout(function () {
      var f = el.querySelector('[data-autofocus]') || el.querySelector(FOCUSABLE) || el;
      f.focus({ preventScroll: true });
    }, 60);
    el.dispatchEvent(new CustomEvent('layer:open'));
  };

  AlmaUI.closeLayer = function (el) {
    var i = -1;
    stack.forEach(function (e, idx) { if (e.el === el) i = idx; });
    if (i < 0) return;
    var entry = stack.splice(i, 1)[0];
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (entry.overlay) entry.overlay.classList.remove('is-open');
    if (!stack.length) document.documentElement.classList.remove('has-layer');
    if (entry.opener && entry.opener.focus) entry.opener.focus({ preventScroll: true });
    el.dispatchEvent(new CustomEvent('layer:close'));
  };

  document.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1];
    if (e.key === 'Escape') { e.preventDefault(); AlmaUI.closeLayer(top.el); return; }
    if (e.key !== 'Tab') return;
    var f = Array.prototype.filter.call(top.el.querySelectorAll(FOCUSABLE), function (n) { return n.getClientRects().length; });
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === top.el)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  document.addEventListener('click', function (e) {
    var open = e.target.closest('[data-open-layer]');
    if (open) {
      e.preventDefault();
      AlmaUI.openLayer(document.querySelector(open.getAttribute('data-open-layer')));
      return;
    }
    var close = e.target.closest('[data-close-layer]');
    if (close) {
      var layer = close.closest('.modal, .drawer, .lightbox');
      if (layer) AlmaUI.closeLayer(layer);
      return;
    }
    var ov = e.target.closest('[data-overlay-for]');
    if (ov) AlmaUI.closeLayer(document.querySelector(ov.getAttribute('data-overlay-for')));
    // clique fora do painel do modal
    if (e.target.classList && e.target.classList.contains('modal')) AlmaUI.closeLayer(e.target);
  });

  window.AlmaUI = AlmaUI;

  /* ---------- Configurações centralizadas → DOM ---------- */
  function applyConfig() {
    var a = CFG.RESTAURANT_ADDRESS || {};
    var map = {
      name: CFG.RESTAURANT_NAME,
      address: a.street,
      neighborhood: a.neighborhood,
      city: a.city && a.state ? a.city + ' - ' + a.state : a.city,
      phone: CFG.PHONE_DISPLAY,
      'delivery-fee': AlmaUI.fmtBRL(CFG.DELIVERY_FEE),
      'min-order': AlmaUI.fmtBRL(CFG.MIN_ORDER_VALUE)
    };
    document.querySelectorAll('[data-cfg]').forEach(function (el) {
      var k = el.getAttribute('data-cfg');
      if (k === 'hours') {
        el.innerHTML = (CFG.RESTAURANT_HOURS || []).map(function (h) {
          return '<li>' + AlmaUI.esc(h.label) + ': ' + AlmaUI.esc(h.hours) + '</li>';
        }).join('');
      } else if (map[k]) { el.textContent = map[k]; }
    });
    document.querySelectorAll('[data-cfg-tel]').forEach(function (el) {
      el.href = 'tel:+55' + AlmaUI.phoneDigits(CFG.PHONE_DISPLAY);
    });
    document.querySelectorAll('[data-cfg-wa]').forEach(function (el) {
      el.href = AlmaUI.waLink(el.getAttribute('data-wa-text') || '');
    });
    var soc = CFG.SOCIAL_MEDIA_LINKS || {};
    document.querySelectorAll('[data-social]').forEach(function (el) {
      var url = soc[el.getAttribute('data-social')];
      if (url) el.href = url; else el.closest('li').hidden = true;
    });
    var year = document.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();

    // Google Maps (opcional)
    var mapBox = document.getElementById('mapBox');
    if (mapBox) {
      var link = document.getElementById('mapLink');
      if (link && CFG.MAPS_LINK) link.href = CFG.MAPS_LINK;
      if (CFG.MAPS_EMBED_URL) {
        var f = document.createElement('iframe');
        f.src = CFG.MAPS_EMBED_URL; f.title = 'Mapa com a localização do restaurante';
        f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
        mapBox.innerHTML = ''; mapBox.appendChild(f);
      }
    }
  }

  /* ---------- Header ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() { if (header) header.classList.toggle('is-scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('siteNav');
  function setNav(open) {
    if (!toggle || !nav) return;
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    nav.classList.toggle('is-open', open);
    if (header) header.classList.toggle('nav-open', open);
    document.documentElement.classList.toggle('has-layer', open || stack.length > 0);
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setNav(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setNav(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setNav(false); toggle.focus(); } });
    window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) { if (e.matches) setNav(false); });
  }

  /* ---------- Link ativo (seção atual) ---------- */
  function setActive(key) {
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var on = a.getAttribute('data-nav') === key;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  if (document.body.getAttribute('data-page') === 'cardapio') {
    setActive('cardapio');
  } else if ('IntersectionObserver' in window) {
    var secs = document.querySelectorAll('main [data-section]');
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.getAttribute('data-nav-key') || ''); });
    }, { rootMargin: '-40% 0px -55% 0px' });
    secs.forEach(function (s) { so.observe(s); });
  }

  /* ---------- Animações de entrada ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-visible'); ro.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- Brasas do hero ---------- */
  var embers = document.querySelector('[data-embers]');
  if (embers && !reduced) {
    var r = function (a, b) { return (Math.random() * (b - a) + a).toFixed(2); };
    for (var i = 0; i < 16; i++) {
      var s = document.createElement('span');
      s.style.cssText = '--x:' + r(35, 100) + '%;--s:' + r(2, 5) + 'px;--t:' + r(7, 13) + 's;--dl:-' + r(0, 12) + 's;--dx:' + r(-50, 50) + 'px';
      embers.appendChild(s);
    }
  }

  applyConfig();
})();
