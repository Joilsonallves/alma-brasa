/* ==========================================================================
   ALMA BRASA — gallery.js
   Filtro por categoria e lightbox acessível (teclado, setas, swipe, Esc).
   ========================================================================== */
(function () {
  'use strict';

  function init() {
    var grid = document.getElementById('galleryGrid');
    var box = document.getElementById('lightbox');
    if (!grid || !box) return;

    var UI = window.AlmaUI;
    var all = Array.prototype.slice.call(grid.querySelectorAll('.gallery__item'));
    var img = document.getElementById('lightboxImg');
    var cap = document.getElementById('lightboxCaption');
    var cnt = document.getElementById('lightboxCount');
    var chips = document.querySelectorAll('#galleryFilters .chip');
    var index = 0;

    function visible() { return all.filter(function (b) { return !b.hidden; }); }

    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) { var on = c === chip; c.classList.toggle('is-active', on); c.setAttribute('aria-pressed', String(on)); });
        all.forEach(function (b) { b.hidden = !(f === 'todas' || b.getAttribute('data-cat').split(' ').indexOf(f) >= 0); });
        grid.classList.toggle('is-filtered', f !== 'todas');
      });
    });

    function show(i) {
      var list = visible();
      if (!list.length) return;
      index = (i + list.length) % list.length;
      var b = list[index], thumb = b.querySelector('img');
      img.src = b.getAttribute('data-full');
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = b.getAttribute('data-caption') || '';
      cnt.textContent = (index + 1) + ' / ' + list.length;
    }

    grid.addEventListener('click', function (e) {
      var b = e.target.closest('.gallery__item'); if (!b) return;
      show(visible().indexOf(b));
      UI.openLayer(box);
    });
    box.querySelector('[data-lb-prev]').addEventListener('click', function () { show(index - 1); });
    box.querySelector('[data-lb-next]').addEventListener('click', function () { show(index + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) UI.closeLayer(box); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('is-open')) return;
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });

    var x0 = null;
    box.addEventListener('touchstart', function (e) { x0 = e.changedTouches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (x0 == null) return;
      var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
