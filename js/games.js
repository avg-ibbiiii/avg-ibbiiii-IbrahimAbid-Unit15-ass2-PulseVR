/* =============================================================
   PULSE VR — games.js
   Game library filter logic.
   Reads genre and age-rating dropdowns and shows/hides cards
   using the .is-hidden class. Updates the live count label.
   ============================================================= */

'use strict';

(function initGameFilter() {
  var genreSelect = document.getElementById('filter-genre');
  var ageSelect   = document.getElementById('filter-age');
  var cards       = document.querySelectorAll('.lib-grid .game-card');
  var countEl     = document.getElementById('filter-count');
  var countEl2    = document.getElementById('lib-count');
  var emptyEl     = document.getElementById('filter-empty');

  if (!genreSelect || !ageSelect) return;

  function filterGames() {
    var genre = genreSelect.value;
    var age   = ageSelect.value;
    var visible = 0;

    cards.forEach(function (card) {
      var genreOk = genre === 'all' || card.dataset.genre === genre;

      // Age filter logic:
      // 'all'       → show everything
      // 'all-ages'  → only all-ages cards
      // '12plus'    → all-ages and 12+ cards
      // '16plus'    → all cards (no restriction)
      var ageOk = true;
      if      (age === 'all-ages') { ageOk = card.dataset.age === 'all-ages'; }
      else if (age === '12plus')   { ageOk = card.dataset.age === 'all-ages' || card.dataset.age === '12+'; }
      // '16plus' or 'all' → show everything, ageOk stays true

      if (genreOk && ageOk) {
        card.classList.remove('is-hidden');
        visible++;
      } else {
        card.classList.add('is-hidden');
      }
    });

    var total = cards.length;
    var text  = 'Showing ' + visible + ' of ' + total + ' experiences';

    if (countEl)  countEl.textContent  = text;
    if (countEl2) countEl2.textContent = text;

    if (emptyEl) {
      emptyEl.classList.toggle('is-visible', visible === 0);
    }
  }

  genreSelect.addEventListener('change', filterGames);
  ageSelect.addEventListener('change', filterGames);

  // Run once on load so count is correct
  filterGames();
}());
