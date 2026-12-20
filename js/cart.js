/* ==========================================================================
   ALMA BRASA — cart.js
   Carrinho (LocalStorage), drawer de 3 etapas e geração da mensagem de
   pedido para o WhatsApp. NÃO há pagamento: o pedido é só enviado ao restaurante.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.ALMA_CONFIG || {};
  var KEY = 'alma_brasa_cart_v1';
  var MAX_QTY = 20;
  var items = [];

  /* ---------- Cálculos e mensagem (funções puras, testáveis) ---------- */
  function money(v) { return window.AlmaUI.fmtBRL(v); }

  function computeTotals(list, mode, products) {
    var subtotal = 0, count = 0;
    list.forEach(function (it) {
      var p = products.byId(it.id);
      if (!p) return;
      subtotal += Math.round(p.price * 100) * it.qty;
      count += it.qty;
    });
    subtotal = subtotal / 100;
    var fee = (mode === 'entrega' && subtotal > 0) ? Number(CFG.DELIVERY_FEE) || 0 : 0;
    return { count: count, subtotal: subtotal, fee: fee, total: Math.round((subtotal + fee) * 100) / 100 };
  }

  function buildOrderMessage(list, customer, products) {
    var t = computeTotals(list, customer.mode, products);
    var L = [];
    L.push('*NOVO PEDIDO — ' + (CFG.RESTAURANT_NAME || 'ALMA BRASA') + '*');
    L.push('');
    L.push('*Cliente:* ' + customer.name);
    L.push('*Telefone:* ' + customer.phone);
    L.push('*Tipo:* ' + (customer.mode === 'entrega' ? 'Entrega' : 'Retirada no local'));
    if (customer.mode === 'entrega') {
      L.push('*Endereço:* ' + customer.address);
      if (customer.complement) L.push('*Complemento:* ' + customer.complement);
      if (customer.reference) L.push('*Referência:* ' + customer.reference);
    }
    L.push('');
    L.push('*ITENS DO PEDIDO*');
    list.forEach(function (it) {
      var p = products.byId(it.id); if (!p) return;
      L.push('• ' + it.qty + 'x ' + p.name + ' — ' + money(p.price * it.qty));
      if (it.note) L.push('   _Obs.: ' + it.note + '_');
    });
    L.push('');
    L.push('*Subtotal:* ' + money(t.subtotal));
    if (customer.mode === 'entrega') L.push('*Taxa de entrega:* ' + money(t.fee));
    L.push('*TOTAL:* ' + money(t.total));
    if (customer.notes) { L.push(''); L.push('*Observações gerais:* ' + customer.notes); }
    L.push('');
    L.push('Aguardo a confirmação do pedido' + (customer.mode === 'entrega' ? ', da taxa de entrega e do prazo.' : ' e do horário de retirada.'));
    return L.join('\n');
  }

  /* ---------- Persistência ---------- */
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      if (!Array.isArray(raw)) return [];
      return raw.filter(function (it) { return it && window.ALMA_MENU.byId(it.id) && it.qty > 0; })
        .map(function (it) { return { id: it.id, qty: Math.min(MAX_QTY, Math.floor(it.qty)), note: String(it.note || '').slice(0, 120) }; });
    } catch (e) { return []; }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) { /* armazenamento indisponível */ } }

  function find(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }
  function emit(type) { document.dispatchEvent(new CustomEvent('alma:cart-change', { detail: { type: type } })); }

  var API = {
    items: function () { return items.slice(); },
    get: function (id) { return find(id); },
    add: function (id, qty, feedback) {
      var p = window.ALMA_MENU.byId(id);
      if (!p || !p.available) return;
      var it = find(id);
      if (it) it.qty = Math.min(MAX_QTY, it.qty + (qty || 1)); else items.push({ id: id, qty: qty || 1, note: '' });
      save(); emit('add');
      if (feedback) { window.AlmaUI.toast(p.name + ' adicionado ao pedido'); bump(); }
    },
    change: function (id, delta) {
      var it = find(id); if (!it) return;
      it.qty += delta;
      if (it.qty <= 0) items = items.filter(function (x) { return x.id !== id; });
      it.qty = Math.min(MAX_QTY, it.qty);
      save(); emit('qty');
    },
    remove: function (id) { items = items.filter(function (x) { return x.id !== id; }); save(); emit('remove'); },
    setNote: function (id, note) { var it = find(id); if (it) { it.note = String(note).slice(0, 120); save(); emit('note'); } },
    clear: function () { items = []; save(); emit('clear'); },
    totals: function (mode) { return computeTotals(items, mode, window.ALMA_MENU); },
    buildOrderMessage: function (customer) { return buildOrderMessage(items, customer, window.ALMA_MENU); },
    _compute: computeTotals, _build: buildOrderMessage
  };
  window.AlmaCart = API;

  /* ---------- Interface ---------- */
  var UI = window.AlmaUI, els = {}, view = 'cart', customer = { mode: 'entrega' };

  function bump() {
    document.querySelectorAll('.cart-btn').forEach(function (b) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); });
  }

  function updateBadges() {
    var t = API.totals('retirada');
    document.querySelectorAll('[data-cart-count]').forEach(function (b) { b.textContent = t.count; });
    document.querySelectorAll('.cart-btn').forEach(function (b) { b.classList.toggle('has-items', t.count > 0); b.setAttribute('aria-label', 'Abrir meu pedido (' + t.count + (t.count === 1 ? ' item)' : ' itens)')); });
    var bar = document.getElementById('cartBar');
    if (bar) {
      bar.hidden = false; // controlado por classe
      bar.classList.toggle('is-visible', t.count > 0);
      var txt = bar.querySelector('[data-cart-count-text]'); if (txt) txt.textContent = t.count + (t.count === 1 ? ' item' : ' itens');
      var sub = bar.querySelector('[data-cart-subtotal]'); if (sub) sub.textContent = money(t.subtotal);
    }
    document.body.setAttribute('data-cart-has-items', String(t.count > 0));
  }

  function qtyHTML(it, name) {
    return '<div class="qty qty--sm" role="group" aria-label="Quantidade de ' + UI.esc(name) + '">' +
      '<button type="button" data-dec aria-label="Diminuir quantidade"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button>' +
      '<output>' + it.qty + '</output>' +
      '<button type="button" data-inc aria-label="Aumentar quantidade"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button></div>';
  }

  function renderList() {
    var empty = items.length === 0;
    els.empty.hidden = !empty;
    els.list.hidden = empty;
    els.list.innerHTML = items.map(function (it) {
      var p = window.ALMA_MENU.byId(it.id);
      return '<li class="ci" data-id="' + it.id + '">' +
        '<img class="ci__img" src="assets/images/' + p.image + '" alt="" width="72" height="72" loading="lazy">' +
        '<div class="ci__main"><h3 class="ci__name">' + UI.esc(p.name) + '</h3><p class="ci__unit">' + money(p.price) + ' cada</p>' +
        '<div class="ci__controls">' + qtyHTML(it, p.name) + '</div></div>' +
        '<div class="ci__side"><span class="ci__line">' + money(p.price * it.qty) + '</span>' +
        '<button type="button" class="icon-btn ci__remove" data-remove aria-label="Remover ' + UI.esc(p.name) + ' do pedido"><svg class="icon" aria-hidden="true"><use href="#i-trash"/></svg></button></div>' +
        (p.available ? '' : '<p class="ci__warn">Este item está indisponível hoje. Remova-o para continuar.</p>') +
        '<label class="ci__note"><span class="sr-only">Observação para ' + UI.esc(p.name) + '</span>' +
        '<input type="text" data-note maxlength="120" placeholder="Observação (ex.: ao ponto, sem cebola)" value="' + UI.esc(it.note) + '"></label></li>';
    }).join('');

    var t = API.totals('retirada'), min = Number(CFG.MIN_ORDER_VALUE) || 0;
    if (!empty && t.subtotal < min) {
      els.minNotice.hidden = false;
      els.minNotice.textContent = 'Faltam ' + money(min - t.subtotal) + ' para o pedido mínimo de entrega (' + money(min) + ', valor demonstrativo). Retirada no local não tem mínimo.';
    } else { els.minNotice.hidden = true; }
  }

  function totalsHTML(mode, showFee) {
    var t = API.totals(mode);
    var h = '<div><dt>Subtotal</dt><dd>' + money(t.subtotal) + '</dd></div>';
    if (showFee) {
      h += '<div><dt>Taxa de entrega <small>(demonstrativa)</small></dt><dd>' + (mode === 'entrega' ? money(t.fee) : 'Retirada — sem taxa') + '</dd></div>' +
        '<div class="is-total"><dt>Total</dt><dd>' + money(t.total) + '</dd></div>';
    } else {
      h += '<div><dt>Taxa de entrega</dt><dd>Calculada na próxima etapa</dd></div>';
    }
    return h;
  }

  function actionsHTML() {
    var hasUnavail = items.some(function (it) { var p = window.ALMA_MENU.byId(it.id); return !p.available; });
    if (view === 'cart') {
      return items.length
        ? '<button type="button" class="btn btn--primary" data-go="checkout"' + (hasUnavail ? ' disabled' : '') + '>Continuar<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>' +
          '<div class="btn-row"><a class="btn btn--ghost-dark btn--sm" href="cardapio.html">Adicionar itens</a><button type="button" class="btn btn--ghost-dark btn--sm" data-clear>Esvaziar</button></div>'
        : '';
    }
    if (view === 'checkout') {
      return '<button type="button" class="btn btn--primary" data-go="review">Revisar pedido<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button>' +
        '<button type="button" class="btn btn--ghost-dark btn--sm" data-go="cart"><svg class="icon" aria-hidden="true"><use href="#i-back"/></svg>Voltar aos itens</button>';
    }
    return '<button type="button" class="btn btn--primary" data-send><svg class="icon" aria-hidden="true"><use href="#i-whatsapp"/></svg>Enviar pedido pelo WhatsApp</button>' +
      '<button type="button" class="btn btn--ghost-dark btn--sm" data-go="checkout"><svg class="icon" aria-hidden="true"><use href="#i-back"/></svg>Editar dados</button>';
  }

  function renderFooter() {
    els.totals.hidden = items.length === 0;
    els.totals.innerHTML = view === 'cart' ? totalsHTML('retirada', false) : totalsHTML(customer.mode, true);
    els.actions.innerHTML = actionsHTML();
  }

  function setView(v) {
    view = v;
    els.drawer.querySelectorAll('[data-view]').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== v; });
    var order = ['cart', 'checkout', 'review'], idx = order.indexOf(v);
    els.drawer.querySelectorAll('.steps li').forEach(function (li) {
      var i = order.indexOf(li.getAttribute('data-step'));
      li.classList.toggle('is-current', i === idx); li.classList.toggle('is-done', i < idx);
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (v === 'review') renderReview();
    renderFooter();
    els.body.scrollTop = 0;
  }

  /* Validação do checkout */
  function readForm() {
    var f = els.form.elements;
    return {
      name: f['name'].value.trim(), phone: f['phone'].value.trim(),
      mode: f['mode'].value || 'entrega',
      address: f['address'].value.trim(), complement: f['complement'].value.trim(),
      reference: f['reference'].value.trim(), notes: f['notes'].value.trim()
    };
  }
  function setErr(id, msg) {
    var err = document.getElementById(id + '-err'), input = document.getElementById(id);
    if (err) err.textContent = msg || '';
    if (input) { input.setAttribute('aria-invalid', msg ? 'true' : 'false'); input.closest('.field').classList.toggle('is-invalid', !!msg); }
  }
  function validateCheckout(c) {
    var first = null, ok = true;
    function fail(id, msg) { setErr(id, msg); ok = false; if (!first) first = id; }
    setErr('ck-name'); setErr('ck-phone'); setErr('ck-address');
    if (c.name.replace(/\s+/g, ' ').length < 3) fail('ck-name', 'Informe seu nome.');
    if (!UI.validPhone(c.phone)) fail('ck-phone', 'Informe um telefone válido com DDD. Ex.: (71) 90000-0000.');
    if (c.mode === 'entrega' && c.address.length < 8) fail('ck-address', 'Informe o endereço completo para entrega.');
    var t = API.totals(c.mode), min = Number(CFG.MIN_ORDER_VALUE) || 0;
    els.notice.hidden = true;
    if (ok && c.mode === 'entrega' && t.subtotal < min) {
      els.notice.hidden = false;
      els.notice.textContent = 'O pedido mínimo para entrega é ' + money(min) + ' (valor demonstrativo). Adicione mais itens ou escolha retirada.';
      ok = false;
    }
    if (first) document.getElementById(first).focus();
    return ok;
  }

  function renderReview() {
    var c = customer, t = API.totals(c.mode);
    var h = '<div class="review-block"><h3>Itens</h3><ul class="review-items">' + items.map(function (it) {
      var p = window.ALMA_MENU.byId(it.id);
      return '<li><span>' + it.qty + 'x ' + UI.esc(p.name) + (it.note ? '<small>Obs.: ' + UI.esc(it.note) + '</small>' : '') + '</span><b>' + money(p.price * it.qty) + '</b></li>';
    }).join('') + '</ul></div>';
    h += '<div class="review-block"><h3>Cliente</h3><p>' + UI.esc(c.name) + ' · ' + UI.esc(c.phone) + '</p></div>';
    h += '<div class="review-block"><h3>' + (c.mode === 'entrega' ? 'Entrega' : 'Retirada no local') + '</h3>';
    if (c.mode === 'entrega') {
      h += '<p>' + UI.esc(c.address) + (c.complement ? ', ' + UI.esc(c.complement) : '') + '</p>' + (c.reference ? '<p>Ref.: ' + UI.esc(c.reference) + '</p>' : '');
    } else { h += '<p>Você retira o pedido no restaurante (endereço demonstrativo).</p>'; }
    h += '</div>';
    if (c.notes) h += '<div class="review-block"><h3>Observações gerais</h3><p>' + UI.esc(c.notes) + '</p></div>';
    els.reviewBody.innerHTML = h;
    els.status.hidden = true;
    void t;
  }

  function send() {
    var msg = API.buildOrderMessage(customer);
    var url = UI.waLink(msg);
    window.open(url, '_blank', 'noopener');
    els.status.hidden = false;
    els.status.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>Pedido preparado no WhatsApp. Envie a mensagem por lá e aguarde a confirmação do restaurante. Se o WhatsApp não abriu, <a href="' + UI.esc(url) + '" target="_blank" rel="noopener noreferrer"><u>toque aqui</u></a>.</span>';
  }

  function refreshAll(type) {
    updateBadges();
    if (!els.drawer) return;
    if (type !== 'note') { renderList(); renderFooter(); }
    if (!items.length && view !== 'cart') setView('cart');
  }

  function init() {
    items = load();
    els.drawer = document.getElementById('cartDrawer');
    updateBadges();
    if (!els.drawer) return;
    els.empty = document.getElementById('cartEmpty'); els.list = document.getElementById('cartList');
    els.minNotice = document.getElementById('cartMinNotice'); els.form = document.getElementById('checkoutForm');
    els.notice = document.getElementById('checkoutNotice'); els.totals = document.getElementById('cartTotals');
    els.actions = document.getElementById('drawerActions'); els.body = document.getElementById('drawerBody');
    els.reviewBody = document.getElementById('reviewBody'); els.status = document.getElementById('orderStatus');

    UI.maskPhone(document.getElementById('ck-phone'));
    var addr = document.getElementById('addressFields');
    function syncMode() { customer.mode = els.form.elements['mode'].value; addr.hidden = customer.mode !== 'entrega'; }
    els.form.addEventListener('change', function (e) { if (e.target.name === 'mode') { syncMode(); renderFooter(); } });
    els.form.addEventListener('submit', function (e) { e.preventDefault(); els.actions.querySelector('[data-go="review"]').click(); });
    syncMode();

    document.addEventListener('click', function (e) {
      if (e.target.closest('[data-cart-open]')) { e.preventDefault(); setView('cart'); renderList(); renderFooter(); UI.openLayer(els.drawer); return; }
      if (!els.drawer.contains(e.target)) return;
      var row = e.target.closest('.ci'), id = row && row.getAttribute('data-id'), t;
      if (e.target.closest('[data-inc]') && id) API.change(id, 1);
      else if (e.target.closest('[data-dec]') && id) API.change(id, -1);
      else if (e.target.closest('[data-remove]') && id) API.remove(id);
      else if (e.target.closest('[data-clear]')) { if (confirm('Esvaziar todo o pedido?')) API.clear(); }
      else if ((t = e.target.closest('[data-go]'))) {
        var go = t.getAttribute('data-go');
        if (go === 'review') { var c = readForm(); if (!validateCheckout(c)) return; customer = c; }
        setView(go);
        if (go === 'checkout') els.form.elements['name'].focus();
      }
      else if (e.target.closest('[data-send]')) send();
    });
    els.list.addEventListener('input', function (e) {
      if (!e.target.matches('[data-note]')) return;
      API.setNote(e.target.closest('.ci').getAttribute('data-id'), e.target.value);
    });
    document.addEventListener('alma:cart-change', function (e) { refreshAll(e.detail && e.detail.type); });
    window.addEventListener('storage', function (e) { if (e.key === KEY) { items = load(); refreshAll(); } });
    els.drawer.addEventListener('layer:close', function () { setView('cart'); });

    renderList(); renderFooter(); setView('cart');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
