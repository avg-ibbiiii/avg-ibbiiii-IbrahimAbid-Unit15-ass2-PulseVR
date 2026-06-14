/* =============================================================
   PULSE VR — pricing.js
   Toggles between the Session Prices and Membership panels.
   ============================================================= */

'use strict';

function showPricing(view) {
  // Hide all panels
  document.querySelectorAll('.pricing-panel').forEach(function (p) {
    p.classList.remove('is-active');
  });
  // Show the selected panel
  var target = document.getElementById('ps-' + view);
  if (target) target.classList.add('is-active');

  // Update toggle button states
  var sessBtn = document.getElementById('t-sess');
  var membBtn = document.getElementById('t-memb');
  if (!sessBtn || !membBtn) return;

  if (view === 'sess') {
    sessBtn.classList.add('is-active');    sessBtn.setAttribute('aria-pressed', 'true');
    membBtn.classList.remove('is-active'); membBtn.setAttribute('aria-pressed', 'false');
  } else {
    membBtn.classList.add('is-active');    membBtn.setAttribute('aria-pressed', 'true');
    sessBtn.classList.remove('is-active'); sessBtn.setAttribute('aria-pressed', 'false');
  }
}
