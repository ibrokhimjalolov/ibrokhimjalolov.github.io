// Page motion, bundled to assets/motion.js by `npm run build`.
//
// Choreography (one authored moment, everything else is scroll-linked meaning):
//   Element          Role        Starts  Duration  Motion
//   Name, line 1     Lead          0ms    900ms    rise 55% + clip reveal
//   Name, line 2     Lead         90ms    900ms    rise 55% + clip reveal (same beat)
//   Lede             Support     240ms    700ms    rise 16px + fade
//   Facts + status   Support     340ms    600ms    rise 8px + fade, together
//   3D graph         Decoration    0ms   1400ms    fade only
//   Nav, caption     Static
// The graph's first search starts as the headline settles (see scene.js).
// Not animated: command palette, shell output and chips (high-frequency UI),
// section headings (no scattered fade-ups).
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const root = document.documentElement;
const jobs = gsap.utils.toArray('.job');
const fill = document.getElementById('rail-fill');
const timeline = document.getElementById('timeline');
const hero = document.querySelector('.hero');
const canvas = document.getElementById('hero-canvas');

const mm = gsap.matchMedia();

mm.add(
  { motion: '(prefers-reduced-motion: no-preference)', reduce: '(prefers-reduced-motion: reduce)' },
  ({ conditions }) => {
    if (conditions.reduce) {
      root.classList.add('motion-done');
      jobs.forEach((j) => j.classList.add('lit'));
      return;
    }

    // ---- entrance ----
    const lead = gsap.utils.toArray('[data-enter="lead"]');
    const support = document.querySelector('[data-enter="support"]');
    const support2 = gsap.utils.toArray('[data-enter="support2"]');
    gsap.set([...lead, support, ...support2], { opacity: 1 });
    root.classList.add('motion-done');

    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.from(canvas, { opacity: 0, duration: 1.4, ease: 'power2.out' }, 0)
      .from(lead, {
        yPercent: 55,
        opacity: 0,
        clipPath: 'inset(0% 0% 100% 0%)',
        duration: 0.9,
        stagger: 0.09,
        clearProps: 'clipPath',
      }, 0)
      .from(support, { y: 16, opacity: 0, duration: 0.7 }, 0.24)
      .from(support2, { y: 8, opacity: 0, duration: 0.6 }, 0.34);

    // ---- hero → 3D camera: pull back and turn as the hero scrolls away ----
    ScrollTrigger.create({
      trigger: hero,
      start: 'top top',
      end: 'bottom top',
      onUpdate: (self) => window.ibScene?.setScroll(self.progress),
    });

    // ---- career rail draws with reading progress; each node lights when reached ----
    gsap.fromTo(fill, { scaleY: 0 }, {
      scaleY: 1,
      ease: 'none',
      scrollTrigger: { trigger: timeline, start: 'top 65%', end: 'bottom 65%', scrub: 0.6 },
    });
    jobs.forEach((job) => {
      ScrollTrigger.create({
        trigger: job,
        start: 'top 65%',
        onEnter: () => job.classList.add('lit'),
        onLeaveBack: () => job.classList.remove('lit'),
      });
    });

    return () => jobs.forEach((j) => j.classList.remove('lit'));
  },
);

// LeetCode and fonts change heights after load; re-measure once both settle.
window.addEventListener('load', () => ScrollTrigger.refresh());
document.fonts?.ready.then(() => ScrollTrigger.refresh());
