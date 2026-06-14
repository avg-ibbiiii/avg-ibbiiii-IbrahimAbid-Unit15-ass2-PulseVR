/* =============================================================
   PULSE VR — contact.js
   Contact form validation and success state toggle.
   ============================================================= */

'use strict';

function submitContact() {
  var ok = true;

  function chk(fieldId, errorId, test) {
    var field = document.getElementById(fieldId);
    var err   = document.getElementById(errorId);
    if (!field || !err) return;
    if (!test(field.value)) {
      field.classList.add('is-error');
      err.classList.add('is-visible');
      ok = false;
    } else {
      field.classList.remove('is-error');
      err.classList.remove('is-visible');
    }
  }

  chk('cf-name',    'ef-name',    function (v) { return v.trim().length >= 2; });
  chk('cf-email',   'ef-email',   function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); });
  chk('cf-subject', 'ef-subject', function (v) { return v !== ''; });
  chk('cf-message', 'ef-message', function (v) { return v.trim().length >= 10; });

  if (ok) {
    var formEl    = document.getElementById('cf-form');
    var successEl = document.getElementById('cf-success');
    if (formEl)    formEl.style.display    = 'none';
    if (successEl) successEl.style.display = 'block';
  }
}
