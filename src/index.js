import { SeededRNG } from './prng/seededRNG.js';
import { setRng } from './prng/rngInstance.js';
import { parseSeedFromURL, generateFreshSeed, prefersReducedMotion } from './constants/seed.js';
import { LudicStrataEngine } from './engine/ludicStrataEngine.js';
import { Renderer } from './ui/renderer.js';
import { exampleWordPlugin } from './plugins/exampleWordPlugin.js';

const FADE_DURATION_REDUCED = 100;
const FADE_DURATION_NORMAL = 1600;

export const BOOT_SEED = parseSeedFromURL() ?? generateFreshSeed();
export const rng = new SeededRNG(BOOT_SEED);
setRng(rng);
export const engine = new LudicStrataEngine({ plugins: [exampleWordPlugin] });

let renderer;

const initSeedPreview = document.getElementById('init-seed-preview');
const beginBtn = document.getElementById('begin-btn');
const overlay = document.getElementById('init-overlay');
const world = document.getElementById('world');

if (initSeedPreview) {
  const fromURL = parseSeedFromURL() !== null;
  initSeedPreview.textContent = `seed ${rng.seed}${fromURL ? ' (from URL)' : ''}`;
}

if (beginBtn && overlay && world) {
  beginBtn.addEventListener('click', () => {
    overlay.classList.add('fading');
    world.style.display = 'flex';

    setTimeout(() => {
      overlay.style.display = 'none';
      renderer = new Renderer(engine);
      renderer.input.focus();
      renderer.renderInitialPrompt();
    }, prefersReducedMotion ? FADE_DURATION_REDUCED : FADE_DURATION_NORMAL);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !overlay.classList.contains('fading')) {
      beginBtn.click();
    }
  }, { once: true });
}
