import { gsap } from '../motion.js';
import { formatNumber } from '../i18n/index.js';
import { prefersReducedMotion } from '../utils/device.js';

/**
 * Counts up while assets settle, then lifts away like a curtain.
 * Resolves when the stage is clear so the hero intro can begin.
 */
export function runPreloader(readyPromise) {
  const el = document.getElementById('preloader');
  const num = document.getElementById('preload-num');
  const bar = document.getElementById('preload-bar');

  if (prefersReducedMotion) {
    return readyPromise.then(() => el.remove());
  }

  gsap.set(el, { clipPath: 'inset(0 0 0% 0)' }); // explicit start for the exit wipe

  const state = { p: 0 };
  const paint = () => {
    num.textContent = formatNumber(Math.round(state.p));
    bar.style.transform = `scaleX(${state.p / 100})`;
  };

  // Climb to 90 on our own pace; the last 10% waits for real readiness.
  const climb = gsap.to(state, { p: 90, duration: 1.5, ease: 'power2.out', onUpdate: paint });

  return Promise.all([readyPromise, climb.then(() => {})]).then(
    () =>
      new Promise((resolve) => {
        gsap
          .timeline({ onComplete: () => { el.remove(); resolve(); } })
          .to(state, { p: 100, duration: 0.35, ease: 'power1.in', onUpdate: paint })
          .to(el.querySelector('.preloader__inner'), { opacity: 0, y: -28, duration: 0.45, ease: 'power2.in' }, '+=0.15')
          .to(el, { clipPath: 'inset(0 0 100% 0)', duration: 0.85, ease: 'power4.inOut' }, '-=0.2');
      })
  );
}
