import { useLayoutEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { drawSketch, SketchBackdrop } from './SketchBackdrop';

gsap.registerPlugin(ScrollTrigger);

export function ConstructionScene() {
  const scene = useRef<HTMLElement>(null);
  const trolley = useRef<SVGGElement>(null);
  const ropes = useRef<SVGPathElement>(null);
  const load = useRef<SVGGElement>(null);

  useLayoutEffect(() => {
    const site = scene.current;
    const cart = trolley.current;
    const lines = ropes.current;
    const hook = load.current;
    if (!site || !cart || !lines || !hook) return;

    // The initial lift and the scroll can overlap. Both drive the same cable length.
    const motion = gsap.matchMedia();
    motion.add('(prefers-reduced-motion: no-preference)', () => {
      const travel = { pickup: 0, hoist: 0 };
      const position = () => {
        const { pickup, hoist } = travel;
        const x = 375 + (1 - pickup) * 36 - hoist * 135;
        // Follow the underside of the illustrated jib in construction-sketch.webp.
        const y = 301 - (x - 150) / 100;
        const cable = 197 - pickup * 71 - hoist * 75;
        // The beam trails the trolley as it starts, then swings through as it slows.
        const sway = 5 * Math.sin(2 * Math.PI * pickup);
        cart.setAttribute('transform', `translate(${x} ${y})`);
        lines.setAttribute('d', `M-5 4L${sway - 5} ${cable}M5 4L${sway + 5} ${cable}`);
        hook.setAttribute('transform', `translate(${sway} ${cable})`);
      };
      position();
      let active = true;
      const backdrop = site.querySelector('image');
      if (window.scrollY === 0 && backdrop) {
        const intro = drawSketch(site);
        intro.from(cart, { opacity: 0, duration: .14 }, 1.09)
          .from(lines, { attr: { 'stroke-dashoffset': .52 }, duration: .26, ease: 'none' }, 1.17)
          .from(hook, { opacity: 0, duration: .14 }, 1.41)
          .to(travel, { pickup: 1, duration: 1.45, ease: 'power2.inOut', onUpdate: position }, 1.5);
        // Both sides use the same image. Wait for the ink to be ready on a cold load.
        const play = () => {
          if (active) intro.play();
        };
        const image = new Image();
        image.src = backdrop.href.baseVal;
        void image.decode().then(play, play);
      } else {
        travel.pickup = 1;
        position();
      }
      gsap.to(travel, {
        hoist: 1,
        ease: 'sine.inOut',
        onUpdate: position,
        scrollTrigger: {
          trigger: site,
          start: 0,
          end: 'center 12%',
          scrub: 0.55,
        },
      });
      return () => {
        active = false;
        site.querySelectorAll('.site-sketch image').forEach((picture) => picture.removeAttribute('mask'));
        travel.pickup = 1;
        travel.hoist = 0;
        position();
      };
    });

    return () => motion.revert();
  }, []);

  return (
    <figure className="construction-scene" ref={scene} aria-hidden="true">
      <SketchBackdrop />
      <svg
        className="crane-hoist"
        viewBox="0 0 2042 770"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2.25"
      >
        <g ref={trolley} transform="translate(375 298.75)">
          <path ref={ropes} d="M-5 4V126M5 4V126" pathLength="1" strokeDasharray=".52 1" strokeDashoffset="0" />
          <path d="M-15-6Q-2-4 16-6L15 6 10 10-11 11-16 6Z" fill="var(--color-amber-400)" />
          <path d="M-17 5Q-2 4 17 6M-10 0l3-4m11 4 4-4m-2 6 6-6" />
          <g ref={load} transform="translate(0 126)">
            <path d="M-10 0 10-1 7 16-7 15Z" fill="var(--color-amber-400)" />
            <path d="M-8 11 -1 0M1 15 9 3M0 15V19C0 22-5 22-5 26A5 5 0 0 0 5 26" strokeWidth="3.5" />
            <path d="M-51 83Q-25 58 0 30L51 92M-44 82 0 32Q33 67 59 91" />
            <g transform="translate(0 92) skewY(5)">
              <path d="M-89-9-79-16Q8-14 89-16L88 5 79 12-89 11Z" fill="white" />
              <path d="M-91-10Q-5-8 79-10L91-17M79-10 80 12M-90 8Q-11 7 81 8M-88-6 77-7" />
              <path
                strokeWidth="1.65"
                d="M-89 6l11-11-7 10 14-10-5 8 9-8m1 6 7-6M-38 1l8-6-6 9 12-9m3 7 8-7m19 6 6-7-1 5 7-5M28 1l8-6-5 8 10-9m20 10 10-9-5 9 12-10M82-6l5-5-3 9 3 4-5 4"
              />
              <path d="M-54-9-53 12-47 11-48-10-39-16H-45ZM48-10 50 13 56 12 54-9 65-15 59-16Z" fill="var(--color-amber-400)" />
            </g>
          </g>
        </g>
      </svg>
    </figure>
  );
}
