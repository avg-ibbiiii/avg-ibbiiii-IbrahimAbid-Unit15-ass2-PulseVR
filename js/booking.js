/* =============================================================
   PULSE VR — booking.js
   Three-step booking form logic:
     - Pre-selects a game from a URL ?game= parameter
       (set when clicking "Book Now" on a game card)
     - Step 1: choose game, date, time slot — with validation
     - Step 2: personal details — with validation
     - Step 3: booking summary confirmation
     - Success screen with a random reference number
     - Reset to start a new booking
   ============================================================= */

'use strict';

/* ---------------------------------------------------------------
   STATE — tracks which step is active
   --------------------------------------------------------------- */
var currentStep = 1;


/* ---------------------------------------------------------------
   PRE-SELECT GAME FROM URL PARAMETER
   game cards link to: booking.html?game=Space+Raiders
   --------------------------------------------------------------- */
(function preSelectGame() {
  var params = new URLSearchParams(window.location.search);
  var gameName = params.get('game');
  if (!gameName) return;

  var sel = document.getElementById('b-game');
  if (!sel) return;

  for (var i = 0; i < sel.options.length; i++) {
    if (sel.options[i].text === gameName) {
      sel.selectedIndex = i;
      break;
    }
  }
}());


/* ---------------------------------------------------------------
   SET MINIMUM DATE — today, so past dates can't be picked
   --------------------------------------------------------------- */
(function setMinDate() {
  var dateInput = document.getElementById('b-date');
  if (dateInput) {
    dateInput.min = new Date().toISOString().split('T')[0];
  }
}());


/* ---------------------------------------------------------------
   STEP NAVIGATION
   Updates circles, labels, connector lines, and scrolls card
   into view.
   --------------------------------------------------------------- */
function goStep(n) {
  currentStep = n;

  // Hide all step panels and success screen
  ['bs1', 'bs2', 'bs3', 'bs-ok'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('is-active');
  });

  var target = document.getElementById('bs' + n);
  if (target) target.classList.add('is-active');

  // Update indicator circles and lines
  for (var i = 1; i <= 3; i++) {
    var circle = document.getElementById('sc' + i);
    var label  = document.getElementById('sl' + i);
    var line   = document.getElementById('sln' + i);

    if (circle) {
      circle.className = 'step-item__circle' +
        (i < n ? ' is-done' : i === n ? ' is-active' : '');
    }
    if (label) {
      label.className = 'step-item__label' +
        (i < n ? ' is-done' : i === n ? ' is-active' : '');
    }
    if (line) {
      line.className = 'step-line' + (i < n ? ' is-done' : '');
    }
  }

  // Update ARIA progressbar
  var indicator = document.getElementById('step-indicator');
  if (indicator && n <= 3) indicator.setAttribute('aria-valuenow', n);

  // Scroll the booking card into view
  var card = document.querySelector('.book-card');
  if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
}


/* ---------------------------------------------------------------
   FIELD VALIDATION HELPERS
   --------------------------------------------------------------- */
function showError(fieldId, errorId, message) {
  var field = document.getElementById(fieldId);
  var err   = document.getElementById(errorId);
  if (field) field.classList.add('is-error');
  if (err)   { err.textContent = '⚠ ' + message; err.classList.add('is-visible'); }
}

function clearError(fieldId, errorId) {
  var field = document.getElementById(fieldId);
  var err   = document.getElementById(errorId);
  if (field) field.classList.remove('is-error');
  if (err)   err.classList.remove('is-visible');
}


/* ---------------------------------------------------------------
   TIME SLOT SELECTION
   Only one slot active at a time.
   --------------------------------------------------------------- */
function pickTime(btn) {
  document.querySelectorAll('.slot-btn:not([disabled])').forEach(function (s) {
    s.classList.remove('is-selected');
    s.setAttribute('aria-pressed', 'false');
  });
  btn.classList.add('is-selected');
  btn.setAttribute('aria-pressed', 'true');
  clearError('slots-group', 'e-time');
}


/* ---------------------------------------------------------------
   STEP 1 — VALIDATE AND ADVANCE
   Required: game selected, date in future, time slot chosen.
   --------------------------------------------------------------- */
function s1next() {
  var ok = true;

  // Game
  var game = document.getElementById('b-game');
  if (!game || !game.value) {
    showError('b-game', 'e-game', 'Please select a game');
    ok = false;
  } else {
    clearError('b-game', 'e-game');
  }

  // Date — must be today or in the future
  var date  = document.getElementById('b-date');
  var today = new Date().toISOString().split('T')[0];
  if (!date || !date.value) {
    showError('b-date', 'e-date', 'Please select a date');
    ok = false;
  } else if (date.value < today) {
    showError('b-date', 'e-date', 'Please choose a future date');
    ok = false;
  } else {
    clearError('b-date', 'e-date');
  }

  // Time slot
  var selectedSlot = document.querySelector('.slot-btn.is-selected');
  if (!selectedSlot) {
    var eTime = document.getElementById('e-time');
    if (eTime) eTime.classList.add('is-visible');
    ok = false;
  } else {
    var eTime2 = document.getElementById('e-time');
    if (eTime2) eTime2.classList.remove('is-visible');
  }

  if (ok) goStep(2);
}


/* ---------------------------------------------------------------
   STEP 2 — VALIDATE AND POPULATE CONFIRM SUMMARY
   Required: first name, last name, valid email.
   --------------------------------------------------------------- */
function s2next() {
  var ok = true;

  var fn = document.getElementById('b-fn');
  var ln = document.getElementById('b-ln');
  var em = document.getElementById('b-em');

  if (!fn || fn.value.trim().length < 2) {
    showError('b-fn', 'e-fn', 'Enter your first name');
    ok = false;
  } else { clearError('b-fn', 'e-fn'); }

  if (!ln || ln.value.trim().length < 2) {
    showError('b-ln', 'e-ln', 'Enter your last name');
    ok = false;
  } else { clearError('b-ln', 'e-ln'); }

  var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!em || !emailRegex.test(em.value)) {
    showError('b-em', 'e-em', 'Enter a valid email address');
    ok = false;
  } else { clearError('b-em', 'e-em'); }

  if (!ok) return;

  // Build confirm summary
  var gameVal = document.getElementById('b-game').value;
  var plVal   = document.getElementById('b-pl').value;
  var dateVal = document.getElementById('b-date').value;
  var durVal  = document.getElementById('b-dur').value;
  var slot    = document.querySelector('.slot-btn.is-selected');
  var timeVal = slot ? slot.textContent.trim() : '—';

  // Reformat date from YYYY-MM-DD to DD/MM/YYYY
  var dp  = dateVal.split('-');
  var niceDate = dp[2] + '/' + dp[1] + '/' + dp[0];

  // Price calculation: group rate (£14/person) for 4+ players, solo (£18) otherwise
  var players = parseInt(plVal, 10);
  var ppp     = players >= 4 ? 14 : 18;
  var total   = players === 1 ? 18 : players * ppp;

  function setText(id, val) {
    var el = document.getElementById(id);
    if (el) el.textContent = val;
  }

  setText('c-game',  gameVal);
  setText('c-pl',    plVal + (plVal === '1' ? ' player' : ' players'));
  setText('c-date',  niceDate);
  setText('c-time',  timeVal);
  setText('c-dur',   durVal);
  setText('c-name',  fn.value.trim() + ' ' + ln.value.trim());
  setText('c-email', em.value.trim());
  setText('c-price', '£' + total + ' total');

  goStep(3);
}


/* ---------------------------------------------------------------
   CONFIRM BOOKING — show success screen
   In a real deployment this would POST to a server.
   For now it generates a reference number and shows confirmation.
   --------------------------------------------------------------- */
function confirmBook() {
  var game  = document.getElementById('b-game').value;
  var pl    = document.getElementById('b-pl').value;
  var fn    = document.getElementById('b-fn').value.trim();
  var ln    = document.getElementById('b-ln').value.trim();
  var em    = document.getElementById('b-em').value.trim();
  var dv    = document.getElementById('b-date').value;
  var slot  = document.querySelector('.slot-btn.is-selected');
  var time  = slot ? slot.textContent.trim() : '';
  var dp    = dv.split('-');
  var niceDate = dp[2] + '/' + dp[1] + '/' + dp[0];

  // Random 6-digit reference number
  var ref = 'PVR-' + (Math.floor(Math.random() * 900000) + 100000);

  var sumEl = document.getElementById('ok-summary');
  if (sumEl) {
    sumEl.innerHTML =
      '<strong style="color:#fff">Booking Ref: ' + ref + '</strong><br>' +
      'Game: ' + game + '<br>' +
      'Name: ' + fn + ' ' + ln + '<br>' +
      'Date: ' + niceDate + ' at ' + time + '<br>' +
      'Players: ' + pl + '<br><br>' +
      'Confirmation sent to: ' + em;
  }

  // Hide step indicator — not needed on the success screen
  var ind = document.getElementById('step-indicator');
  if (ind) ind.style.display = 'none';

  ['bs1', 'bs2', 'bs3'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.classList.remove('is-active');
  });
  var okScreen = document.getElementById('bs-ok');
  if (okScreen) okScreen.classList.add('is-active');
}


/* ---------------------------------------------------------------
   RESET BOOKING — clears the form for a fresh start
   --------------------------------------------------------------- */
function resetBook() {
  // Reset all field values
  var fields = ['b-game', 'b-pl', 'b-date', 'b-dur', 'b-fn', 'b-ln', 'b-em', 'b-ph', 'b-sp'];
  fields.forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    if (el.tagName === 'SELECT') {
      el.selectedIndex = (id === 'b-pl') ? 1 : 0;
    } else {
      el.value = '';
    }
  });

  // Clear slot selection
  document.querySelectorAll('.slot-btn.is-selected').forEach(function (s) {
    s.classList.remove('is-selected');
    s.setAttribute('aria-pressed', 'false');
  });

  // Clear error states
  document.querySelectorAll('.form-input.is-error, .form-select.is-error').forEach(function (f) {
    f.classList.remove('is-error');
  });
  document.querySelectorAll('.form-error.is-visible').forEach(function (e) {
    e.classList.remove('is-visible');
  });

  // Restore step indicator
  var ind = document.getElementById('step-indicator');
  if (ind) ind.style.display = '';

  goStep(1);
}
