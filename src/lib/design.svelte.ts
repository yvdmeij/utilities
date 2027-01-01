import paperCss from '../app.css?inline';
import softCss from '../soft.css?inline';

export type Design = 'soft' | 'paper';

export const DESIGNS: Design[] = ['soft', 'paper'];

const DESIGN_KEY = 'quietkit:design';
const STYLESHEETS: Record<Design, string> = {
  soft: softCss,
  paper: paperCss,
};

function readDesign(): Design {
  try {
    const stored = localStorage.getItem(DESIGN_KEY);
    if (stored === 'soft' || stored === 'paper') return stored;
  } catch {
    // Storage unavailable (private mode) — fall back to the default design.
  }
  // Also reached by browsers that stored 'glass', the former id of the soft design.
  return 'soft';
}

export const design = $state<{ current: Design }>({ current: readDesign() });

// Each design is a complete stylesheet; only the active one is in the document.
const styleEl = document.createElement('style');
styleEl.id = 'design-css';
document.head.appendChild(styleEl);

function apply(d: Design) {
  styleEl.textContent = STYLESHEETS[d];
  document.documentElement.dataset.design = d;
}

export function setDesign(d: Design): void {
  design.current = d;
  apply(d);
  try {
    localStorage.setItem(DESIGN_KEY, d);
  } catch {
    // Ignore storage failures — the choice just won't persist.
  }
}

apply(design.current);
