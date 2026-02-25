// Expanding Panels (scoped to .expanding-panels)
document.addEventListener('DOMContentLoaded', () => {
  const root = document.querySelector('.expanding-panels-section');
  if (!root) return;

  const panels = Array.from(root.querySelectorAll('.expanding-panels__panel'));
  if (!panels.length) return;
  const descriptionEl = root.querySelector('.expanding-panels__description');

  const setActive = (activePanel) => {
    panels.forEach((p) => p.classList.toggle('is-active', p === activePanel));

    if (descriptionEl) {
      const text = activePanel.dataset.description || '';
      descriptionEl.textContent = text;
    }
  };

  // Ensure one panel is active by default
  const initial = panels.find((p) => p.classList.contains('is-active')) || panels[0];
  setActive(initial);

  panels.forEach((panel) => {
    panel.addEventListener('click', () => setActive(panel));
    // keyboard accessibility
    panel.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setActive(panel);
      }
    });
    panel.setAttribute('tabindex', '0');
    panel.setAttribute('role', 'button');
  });
});

