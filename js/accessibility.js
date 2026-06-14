/* =============================================================
   PULSE VR — accessibility.js
   Live controls on the accessibility page:
     - Text size adjustment (A+ / A− / Reset)
     - Reduce motion toggle (also respects prefers-reduced-motion)
   ============================================================= */

'use strict';

/* ---------------------------------------------------------------
   TEXT SIZE ADJUSTMENT
   Changes the root font-size so all rem-based elements scale.
   Clamped between 12px and 24px to prevent unusable extremes.
   --------------------------------------------------------------- */
var currentFontSize = 16;

function adjText(direction) {
  if (direction === 0) {
    currentFontSize = 16;
  } else {
    currentFontSize = Math.min(24, Math.max(12, currentFontSize + direction * 2));
  }
  document.documentElement.style.fontSize = currentFontSize + 'px';
}


/* ---------------------------------------------------------------
   REDUCE MOTION TOGGLE
   Injects a <style> tag that overrides all animation and
   transition durations to near-zero. Removed when re-enabled.
   Also checks prefers-reduced-motion on page load.
   --------------------------------------------------------------- */
var motionDisabled = false;

function toggleMotion() {
  motionDisabled = !motionDisabled;
  var btn = document.getElementById('motion-btn');

  if (motionDisabled) {
    var style = document.createElement('style');
    style.id = 'reduce-motion-override';
    style.textContent = [
      '*,',
      '*::before,',
      '*::after {',
      '  animation-duration: 0.001ms !important;',
      '  transition-duration: 0.001ms !important;',
      '}'
    ].join('\n');
    document.head.appendChild(style);
    if (btn) {
      btn.textContent = 'Enable Animations';
      btn.setAttribute('aria-pressed', 'true');
    }
  } else {
    var existing = document.getElementById('reduce-motion-override');
    if (existing) existing.remove();
    if (btn) {
      btn.textContent = 'Disable Animations';
      btn.setAttribute('aria-pressed', 'false');
    }
  }
}

// Respect the operating system's reduce-motion preference on load
(function checkSystemMotion() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    toggleMotion();
  }
}());
