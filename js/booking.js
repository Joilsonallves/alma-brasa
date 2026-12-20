/* ==========================================================================
   ALMA BRASA — booking.js
   Formulário de reservas: validação, horários demonstrativos, resumo e
   mensagem estruturada para o WhatsApp.
   A reserva NUNCA é confirmada automaticamente: depende do restaurante.
   ========================================================================== */
(function () {
  'use strict';

  var CFG = window.ALMA_CONFIG || {};
  var R = CFG.RESERVATION || {};
  var SLOTS = R.slots || [];
  var MAX_GUESTS = R.maxGuests || 12;
  var MAX_DAYS = R.maxDaysAhead || 120;
  var LEAD = R.minLeadMinutes == null ? 60 : R.minLeadMinutes;
  var CLOSED = CFG.CLOSED_WEEKDAYS || [];
  var STATUS = 'Solicitação de reserva enviada. Aguarde a confirmação do restaurante.';

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return (d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3]) ? d : null;
  }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function longDate(d) { return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }); }
  function shortDate(d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }

  /* Horários disponíveis (demonstrativos) para uma data */
  function slotsFor(dateStr, now) {
    var d = parseISO(dateStr);
    if (!d || CLOSED.indexOf(d.getDay()) >= 0) return [];
    var isToday = iso(d) === iso(now);
    return SLOTS.map(function (t) {
      var hm = t.split(':'), when = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +hm[0], +hm[1]);
      return { time: t, disabled: isToday && (when - now) < LEAD * 60000 };
    });
  }

  function validate(data, now) {
    var e = {};
    var words = String(data.name || '').trim().split(/\s+/).filter(Boolean);
    if (words.length < 2 || words.some(function (w) { return w.length < 2; })) e.name = 'Informe seu nome completo.';
    if (!window.AlmaUI.validPhone(data.phone)) e.phone = 'Informe um telefone válido com DDD. Ex.: (71) 90000-0000.';
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email.trim())) e.email = 'Informe um e-mail válido ou deixe em branco.';

    var d = parseISO(data.date), today = startOfDay(now);
    if (!data.date) e.date = 'Escolha a data da reserva.';
    else if (!d) e.date = 'Data inválida.';
    else if (d < today) e.date = 'Não é possível reservar em datas passadas.';
    else if ((d - today) / 86400000 > MAX_DAYS) e.date = 'Reservas abertas para até ' + MAX_DAYS + ' dias à frente.';
    else if (CLOSED.indexOf(d.getDay()) >= 0) e.date = 'O restaurante não abre nesse dia da semana. Escolha outra data.';

    var g = parseInt(data.guests, 10);
    if (!g || g < 1 || g > MAX_GUESTS) e.guests = 'Selecione de 1 a ' + MAX_GUESTS + ' pessoas.';

    if (!data.time) e.time = 'Escolha um horário.';
    else if (d && !e.date) {
      var slot = slotsFor(data.date, now).filter(function (s) { return s.time === data.time; })[0];
      if (!slot) e.time = 'Horário indisponível para essa data.';
      else if (slot.disabled) e.time = 'Esse horário já passou ou está muito próximo. Escolha outro.';
    }
    return { ok: Object.keys(e).length === 0, errors: e };
  }

  function buildMessage(data) {
    var d = parseISO(data.date);
    var L = [];
    L.push('*SOLICITAÇÃO DE RESERVA — ' + (CFG.RESTAURANT_NAME || 'ALMA BRASA') + '*');
    L.push('');
    L.push('*Nome:* ' + data.name.trim());
    L.push('*Telefone:* ' + data.phone.trim());
    if (data.email && data.email.trim()) L.push('*E-mail:* ' + data.email.trim());
    L.push('*Data:* ' + shortDate(d) + ' (' + d.toLocaleDateString('pt-BR', { weekday: 'long' }) + ')');
    L.push('*Horário:* ' + data.time);
    L.push('*Pessoas:* ' + data.guests);
    if (data.occasion) L.push('*Ocasião:* ' + data.occasion);
    if (data.notes && data.notes.trim()) L.push('*Observações:* ' + data.notes.trim());
    L.push('');
    L.push('Aguardo a confirmação da reserva. Obrigado!');
    return L.join('\n');
  }

  window.AlmaBooking = { validate: validate, buildMessage: buildMessage, slotsFor: slotsFor, _iso: iso };

  /* ---------- Interface ---------- */
  function init() {
    var form = document.getElementById('bookingForm');
    if (!form) return;
    var UI = window.AlmaUI;
    var F = form.elements;
    var timesList = document.getElementById('timesList');
    var timeHint = document.getElementById('bk-time-hint');
    var modal = document.getElementById('bookingModal');
    var banner = document.getElementById('bookingBanner');
    var current = null;

    // Opções
    var opts = '<option value="">Selecione</option>';
    for (var i = 1; i <= MAX_GUESTS; i++) opts += '<option value="' + i + '">' + i + (i === 1 ? ' pessoa' : ' pessoas') + '</option>';
    F['guests'].innerHTML = opts;

    var now = new Date(), min = startOfDay(now), max = new Date(min); max.setDate(max.getDate() + MAX_DAYS);
    F['date'].min = iso(min); F['date'].max = iso(max);
    UI.maskPhone(F['phone']);

    function field(name) { var el = document.getElementById('bk-' + name); return el; }
    function setErr(name, msg) {
      var input = name === 'time' ? document.getElementById('bk-times') : field(name);
      var err = document.getElementById('bk-' + name + '-err');
      if (!input || !err) return;
      err.textContent = msg || '';
      var wrap = name === 'time' ? input : input.closest('.field');
      wrap.classList.toggle('is-invalid', !!msg);
      wrap.classList.toggle('is-valid', !msg && !!(name !== 'time' && input.value));
      if (name !== 'time') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    function read() {
      return {
        name: F['name'].value, phone: F['phone'].value, email: F['email'].value,
        date: F['date'].value, time: (form.querySelector('input[name="time"]:checked') || {}).value || '',
        guests: F['guests'].value, occasion: F['occasion'].value, notes: F['notes'].value
      };
    }

    function renderTimes() {
      var date = F['date'].value, prev = (form.querySelector('input[name="time"]:checked') || {}).value;
      var d = parseISO(date);
      if (!d) { timesList.innerHTML = ''; timeHint.textContent = 'Escolha uma data para ver os horários demonstrativos.'; return; }
      var slots = slotsFor(date, new Date());
      if (!slots.length) { timesList.innerHTML = ''; timeHint.textContent = 'O restaurante não abre nesse dia. Escolha outra data.'; return; }
      var any = slots.some(function (s) { return !s.disabled; });
      timeHint.textContent = any ? 'Horários demonstrativos, sujeitos a confirmação do restaurante.' : 'Não há mais horários para hoje. Escolha outra data.';
      timesList.innerHTML = slots.map(function (s) {
        return '<label class="time-chip"><input type="radio" name="time" value="' + s.time + '"' + (s.disabled ? ' disabled' : '') + (prev === s.time && !s.disabled ? ' checked' : '') + '><span>' + s.time + '</span></label>';
      }).join('');
    }

    F['date'].addEventListener('change', function () {
      renderTimes();
      var v = validate(read(), new Date());
      setErr('date', v.errors.date); setErr('time', '');
    });
    ['name', 'phone', 'email', 'guests'].forEach(function (n) {
      field(n).addEventListener('blur', function () { var v = validate(read(), new Date()); if (field(n).value || n === 'name') setErr(n, v.errors[n]); });
      field(n).addEventListener('input', function () { if (field(n).closest('.field').classList.contains('is-invalid')) { var v = validate(read(), new Date()); setErr(n, v.errors[n]); } });
    });
    timesList.addEventListener('change', function () { setErr('time', ''); });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var data = read(), v = validate(data, new Date());
      ['name', 'phone', 'email', 'date', 'guests', 'time'].forEach(function (n) { setErr(n, v.errors[n]); });
      if (!v.ok) {
        var firstKey = ['name', 'phone', 'email', 'date', 'guests', 'time'].filter(function (n) { return v.errors[n]; })[0];
        var target = firstKey === 'time' ? timesList.querySelector('input:not(:disabled)') || F['date'] : field(firstKey);
        if (target) target.focus();
        return;
      }
      current = data;
      var d = parseISO(data.date);
      var rows = [['Nome', data.name.trim()], ['Telefone', data.phone.trim()], ['E-mail', data.email.trim() || '—'], ['Data', longDate(d)], ['Horário', data.time], ['Pessoas', data.guests], ['Ocasião', data.occasion || '—'], ['Observações', data.notes.trim() || '—']];
      document.getElementById('bookingSummary').innerHTML = rows.map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + UI.esc(r[1]) + '</dd></div>'; }).join('');
      document.getElementById('bookingStatus').hidden = true;
      UI.openLayer(modal);
    });

    document.getElementById('bookingSend').addEventListener('click', function () {
      if (!current) return;
      var url = UI.waLink(buildMessage(current));
      window.open(url, '_blank', 'noopener');
      var st = document.getElementById('bookingStatus');
      st.hidden = false;
      st.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>' + STATUS + ' Se o WhatsApp não abriu, <a href="' + UI.esc(url) + '" target="_blank" rel="noopener noreferrer"><u>toque aqui</u></a>.</span>';
      banner.hidden = false;
      banner.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg><span>' + STATUS + '</span>';
    });
    modal.addEventListener('layer:close', function () { if (!banner.hidden) banner.scrollIntoView({ block: 'nearest' }); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
