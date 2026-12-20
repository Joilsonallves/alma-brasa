/* ==========================================================================
   ALMA BRASA — menu.js
   Dados do cardápio (FICTÍCIOS / DEMONSTRATIVOS) e interface do cardápio.
   Preços, pratos e disponibilidade são ilustrativos.
   As fotos são ilustrativas e podem ser trocadas em "image" de cada item.
   ========================================================================== */
(function () {
  'use strict';

  var IMG = 'assets/images/';
  var CATEGORIES = [
    { id: 'entradas', name: 'Entradas', desc: 'Começos perfeitos para uma grande experiência.' },
    { id: 'cortes', name: 'Cortes especiais', desc: 'Carnes nobres, preparadas na brasa.' },
    { id: 'acompanhamentos', name: 'Acompanhamentos', desc: 'O complemento ideal para o seu prato.' },
    { id: 'sobremesas', name: 'Sobremesas', desc: 'Finalize sua refeição com doçura.' },
    { id: 'bebidas', name: 'Bebidas', desc: 'Para acompanhar cada momento.' }
  ];

  // id único · nome · categoria · descrição · preço (R$) · foto · disponível (demonstrativo)
  var PRODUCTS = [
    // Entradas
    { id: 'ent-01', name: 'Bruschetta da casa', category: 'entradas', description: 'Pão artesanal tostado com tomate fresco, manjericão e azeite extravirgem.', price: 42.9, image: 'v-bruschetta.webp', w: 248, h: 266, available: true },
    { id: 'ent-02', name: 'Linguiça artesanal', category: 'entradas', description: 'Linguiça de preparo próprio, grelhada na brasa, com vinagrete e pão de alho.', price: 46.9, image: 'v-brasa-a.webp', w: 340, h: 248, available: true },
    { id: 'ent-03', name: 'Croquete de costela', category: 'entradas', description: 'Costela bovina desfiada em massa crocante, servida com molho da casa.', price: 52.9, image: 'v-corte-b.webp', w: 234, h: 266, available: true },
    { id: 'ent-04', name: 'Dadinhos de tapioca', category: 'entradas', description: 'Cubos dourados de tapioca e queijo coalho, com geleia de pimenta.', price: 39.9, image: 'cat-entradas.webp', w: 442, h: 266, available: true },
    // Cortes especiais
    { id: 'cor-01', name: 'Picanha premium', category: 'cortes', description: 'Picanha grelhada na brasa, suculenta e no ponto, finalizada com flor de sal.', price: 119.9, image: 'cat-cortes.webp', w: 442, h: 266, available: true },
    { id: 'cor-02', name: 'Ancho', category: 'cortes', description: 'Corte macio com marmoreio equilibrado, selado na brasa e servido fatiado.', price: 109.9, image: 'v-corte-a.webp', w: 248, h: 242, available: true },
    { id: 'cor-03', name: 'Chorizo', category: 'cortes', description: 'Corte argentino clássico, crosta dourada e interior rosado.', price: 99.9, image: 'v-espec-a.webp', w: 720, h: 420, available: true },
    { id: 'cor-04', name: 'Costela bovina', category: 'cortes', description: 'Costela assada lentamente e finalizada na brasa, desmanchando no garfo.', price: 89.9, image: 'v-espec-b.webp', w: 584, h: 464, available: true },
    { id: 'cor-05', name: 'Tomahawk', category: 'cortes', description: 'Corte com osso longo, impressionante na mesa. Ideal para compartilhar (2 a 3 pessoas).', price: 289.9, image: 'v-tomahawk.webp', w: 1044, h: 580, available: true },
    { id: 'cor-06', name: 'T-bone', category: 'cortes', description: 'Dois cortes em um: contrafilé e filé mignon separados pelo osso em T.', price: 139.9, image: 'especialidade.webp', w: 1184, h: 500, available: false },
    // Acompanhamentos
    { id: 'aco-01', name: 'Batata rústica', category: 'acompanhamentos', description: 'Batatas com casca, assadas com alecrim e alho até dourar.', price: 24.9, image: 'v-tomate.webp', w: 274, h: 234, available: true },
    { id: 'aco-02', name: 'Purê de batatas', category: 'acompanhamentos', description: 'Purê cremoso com manteiga e toque de ervas frescas.', price: 26.9, image: 'cat-acompanhamentos.webp', w: 442, h: 266, available: true },
    { id: 'aco-03', name: 'Farofa artesanal', category: 'acompanhamentos', description: 'Farinha torrada na manteiga com bacon, cebola e ervas.', price: 24.9, image: 'v-pure.webp', w: 370, h: 252, available: true },
    { id: 'aco-04', name: 'Arroz cremoso', category: 'acompanhamentos', description: 'Arroz cremoso com queijo e cebola crocante.', price: 28.9, image: 'v-pure.webp', w: 370, h: 252, available: true },
    { id: 'aco-05', name: 'Legumes grelhados', category: 'acompanhamentos', description: 'Seleção de legumes da estação grelhados na brasa com azeite.', price: 29.9, image: 'v-tomate.webp', w: 274, h: 234, available: true },
    { id: 'aco-06', name: 'Salada da casa', category: 'acompanhamentos', description: 'Folhas frescas, tomate, cebola roxa e molho cítrico da casa.', price: 27.9, image: 'v-bruschetta.webp', w: 248, h: 266, available: true },
    // Sobremesas
    { id: 'sob-01', name: 'Petit gâteau', category: 'sobremesas', description: 'Bolinho de chocolate com interior cremoso, servido quente.', price: 34.9, image: 'cat-sobremesas.webp', w: 444, h: 266, available: true },
    { id: 'sob-02', name: 'Pudim artesanal', category: 'sobremesas', description: 'Pudim de leite condensado com calda de caramelo.', price: 29.9, image: 'v-sobremesa.webp', w: 350, h: 266, available: true },
    { id: 'sob-03', name: 'Brownie com sorvete', category: 'sobremesas', description: 'Brownie úmido de chocolate com sorvete de creme.', price: 32.9, image: 'v-sobremesa.webp', w: 350, h: 266, available: true },
    { id: 'sob-04', name: 'Cheesecake', category: 'sobremesas', description: 'Cheesecake cremoso com calda de frutas vermelhas.', price: 31.9, image: 'cat-sobremesas.webp', w: 444, h: 266, available: false },
    // Bebidas
    { id: 'beb-01', name: 'Água', category: 'bebidas', description: 'Água mineral 500 ml, com ou sem gás.', price: 6, image: 'v-bebida-a.webp', w: 340, h: 248, available: true },
    { id: 'beb-02', name: 'Refrigerantes', category: 'bebidas', description: 'Lata 350 ml. Consulte os sabores disponíveis.', price: 8, image: 'v-bebida-a.webp', w: 340, h: 248, available: true },
    { id: 'beb-03', name: 'Sucos', category: 'bebidas', description: 'Sucos de frutas da estação, copo de 400 ml.', price: 14.9, image: 'gal-bebida.webp', w: 480, h: 248, available: true },
    { id: 'beb-04', name: 'Drinks', category: 'bebidas', description: 'Drinks autorais da casa, com laranja e especiarias.', price: 32.9, image: 'gal-bebida.webp', w: 480, h: 248, available: true },
    { id: 'beb-05', name: 'Bebidas sem álcool', category: 'bebidas', description: 'Coquetéis sem álcool com frutas cítricas e gelo.', price: 18.9, image: 'v-bebida-a.webp', w: 340, h: 248, available: true }
  ];

  var catName = {};
  CATEGORIES.forEach(function (c) { catName[c.id] = c.name; });

  function norm(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function byId(id) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i]; return null; }
  function minPrice(cat) {
    return Math.min.apply(null, PRODUCTS.filter(function (p) { return p.category === cat; }).map(function (p) { return p.price; }));
  }

  window.ALMA_MENU = { CATEGORIES: CATEGORIES, PRODUCTS: PRODUCTS, byId: byId, minPrice: minPrice, categoryName: function (id) { return catName[id]; } };

  var started = false;
  // Os scripts "defer" rodam antes de DOMContentLoaded, então cart.js já existe quando init() executa.
  if (document.readyState === 'complete') init(); else document.addEventListener('DOMContentLoaded', init);

  function init() {
    if (started) return; started = true;
    var UI = window.AlmaUI;

    // Preço inicial das categorias (home)
    document.querySelectorAll('[data-min-price]').forEach(function (el) {
      el.textContent = UI.fmtBRL(minPrice(el.getAttribute('data-min-price')));
    });

    var results = document.getElementById('menuResults');
    if (!results) return;

    var state = { cat: 'todos', q: '', avail: false, price: 'all', sort: 'default' };
    var tabs = document.getElementById('menuTabs');
    var count = document.getElementById('menuCount');
    var search = document.getElementById('menuSearch');

    // Abas
    var tabItems = [{ id: 'todos', name: 'Todos' }].concat(CATEGORIES);
    tabs.innerHTML = tabItems.map(function (c) {
      var n = c.id === 'todos' ? PRODUCTS.length : PRODUCTS.filter(function (p) { return p.category === c.id; }).length;
      return '<li><button type="button" class="menu-tab" data-cat="' + c.id + '" aria-pressed="false">' + UI.esc(c.name) + ' <small>' + n + '</small></button></li>';
    }).join('');

    function pass(p) {
      if (state.cat !== 'todos' && p.category !== state.cat) return false;
      if (state.avail && !p.available) return false;
      if (state.q && norm(p.name + ' ' + p.description).indexOf(norm(state.q)) < 0) return false;
      if (state.price === 'low' && p.price > 40) return false;
      if (state.price === 'mid' && (p.price <= 40 || p.price > 100)) return false;
      if (state.price === 'high' && p.price <= 100) return false;
      return true;
    }

    function actionHTML(p) {
      if (!p.available) return '<span class="dish__off">Indisponível hoje</span>';
      var item = window.AlmaCart && window.AlmaCart.get(p.id);
      if (item) {
        return '<div class="qty qty--sm" role="group" aria-label="Quantidade de ' + UI.esc(p.name) + '">' +
          '<button type="button" data-dec="' + p.id + '" aria-label="Diminuir quantidade"><svg class="icon" aria-hidden="true"><use href="#i-minus"/></svg></button>' +
          '<output aria-live="polite">' + item.qty + '</output>' +
          '<button type="button" data-inc="' + p.id + '" aria-label="Aumentar quantidade"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg></button></div>';
      }
      return '<button type="button" class="btn btn--primary btn--sm" data-add="' + p.id + '" aria-label="Adicionar ' + UI.esc(p.name) + ' ao pedido"><svg class="icon" aria-hidden="true"><use href="#i-plus"/></svg>Adicionar ao pedido</button>';
    }

    function card(p) {
      return '<article class="dish' + (p.available ? '' : ' is-unavailable') + '" data-id="' + p.id + '">' +
        '<div class="dish__media"><img src="' + IMG + p.image + '" width="' + p.w + '" height="' + p.h + '" loading="lazy" alt="Foto ilustrativa: ' + UI.esc(p.name) + '">' +
        '<span class="dish__badge' + (p.available ? '' : ' dish__badge--off') + '">' + (p.available ? 'Disponível' : 'Indisponível') + '</span></div>' +
        '<div class="dish__body"><p class="dish__cat">' + UI.esc(catName[p.category]) + '</p>' +
        '<h3 class="dish__name">' + UI.esc(p.name) + '</h3>' +
        '<p class="dish__desc">' + UI.esc(p.description) + '</p>' +
        '<div class="dish__foot"><span class="dish__price">' + UI.fmtBRL(p.price) + '</span><div data-action>' + actionHTML(p) + '</div></div></div></article>';
    }

    function render() {
      var list = PRODUCTS.filter(pass);
      if (state.sort === 'asc') list.sort(function (a, b) { return a.price - b.price; });
      if (state.sort === 'desc') list.sort(function (a, b) { return b.price - a.price; });
      if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'pt-BR'); });

      tabs.querySelectorAll('.menu-tab').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cat') === state.cat)); });
      count.textContent = list.length + (list.length === 1 ? ' item encontrado' : ' itens encontrados') + ' · valores de demonstração';

      if (!list.length) {
        results.innerHTML = '<div class="menu-empty"><h2>Nenhum item encontrado</h2><p>Tente outro termo de busca ou limpe os filtros.</p><button type="button" class="btn btn--ghost-dark" data-reset>Limpar filtros</button></div>';
        return;
      }
      var html = '';
      if (state.sort !== 'default') {
        html = '<section class="menu-group"><div class="menu-grid">' + list.map(card).join('') + '</div></section>';
      } else {
        CATEGORIES.forEach(function (c) {
          var items = list.filter(function (p) { return p.category === c.id; });
          if (!items.length) return;
          html += '<section class="menu-group" id="grp-' + c.id + '" aria-labelledby="h-' + c.id + '"><div class="menu-group__head"><h2 id="h-' + c.id + '">' + UI.esc(c.name) + '</h2><p>' + UI.esc(c.desc) + '</p></div><div class="menu-grid">' + items.map(card).join('') + '</div></section>';
        });
      }
      results.innerHTML = html;
    }

    function refreshActions() {
      results.querySelectorAll('.dish').forEach(function (el) {
        var p = byId(el.getAttribute('data-id'));
        var slot = el.querySelector('[data-action]');
        if (p && slot) slot.innerHTML = actionHTML(p);
      });
    }

    function setCatFromHash() {
      var h = decodeURIComponent(location.hash.replace('#', ''));
      if (h && (h === 'todos' || catName[h])) { state.cat = h; render(); window.scrollTo({ top: document.querySelector('.menu').offsetTop - 60, behavior: UI.reducedMotion ? 'auto' : 'smooth' }); }
    }

    // Eventos
    var ft = document.getElementById('filtersToggle'), fl = document.getElementById('menuFilters');
    if (ft && fl) ft.addEventListener('click', function () {
      var open = !fl.classList.contains('is-open');
      fl.classList.toggle('is-open', open); ft.setAttribute('aria-expanded', String(open));
      if (open) search.focus();
    });
    tabs.addEventListener('click', function (e) {
      var b = e.target.closest('.menu-tab'); if (!b) return;
      state.cat = b.getAttribute('data-cat'); render();
      if (history.replaceState) history.replaceState(null, '', state.cat === 'todos' ? location.pathname : '#' + state.cat);
    });
    search.addEventListener('input', function () { state.q = search.value.trim(); render(); });
    document.getElementById('menuPrice').addEventListener('change', function (e) { state.price = e.target.value; render(); });
    document.getElementById('menuSort').addEventListener('change', function (e) { state.sort = e.target.value; render(); });
    document.getElementById('menuAvail').addEventListener('change', function (e) { state.avail = e.target.checked; render(); });
    results.addEventListener('click', function (e) {
      var t;
      if ((t = e.target.closest('[data-add]'))) window.AlmaCart.add(t.getAttribute('data-add'), 1, true);
      else if ((t = e.target.closest('[data-inc]'))) window.AlmaCart.change(t.getAttribute('data-inc'), 1);
      else if ((t = e.target.closest('[data-dec]'))) window.AlmaCart.change(t.getAttribute('data-dec'), -1);
      else if (e.target.closest('[data-reset]')) {
        state = { cat: 'todos', q: '', avail: false, price: 'all', sort: 'default' };
        search.value = ''; document.getElementById('menuPrice').value = 'all'; document.getElementById('menuSort').value = 'default'; document.getElementById('menuAvail').checked = false;
        render();
      }
    });
    document.addEventListener('alma:cart-change', refreshActions);
    window.addEventListener('hashchange', setCatFromHash);

    render();
    if (location.hash) setTimeout(setCatFromHash, 50);
  }
})();
