(function () {
  'use strict';

  const root = document.getElementById('view-creator');
  if (!root) return;

  root.querySelectorAll('.creator-card[data-tool]').forEach(card => {
    card.addEventListener('click', () => window.FacetTools.open(card.dataset.tool));
  });
})();
