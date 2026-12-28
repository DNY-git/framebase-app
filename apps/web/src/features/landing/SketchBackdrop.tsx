import { useId } from 'react';
import { gsap } from 'gsap';
import sketch from '../../assets/landing/construction-sketch.webp';

// Trace the original drawing in its 2042 × 770 coordinates. A wide pen reveals
// the hatching between the narrow outlines of each floor, rail and truss.
type Stroke = readonly [start: number, duration: number, width: number, path: string];

const crane: Stroke[] = [
  [0, .41, 32, 'M-15 616L43 595 395 705 397 749 32 723 36 590'],
  [.06, .42, 67, 'M0 751L20 622 43 693 90 634 115 729 167 666 190 735 252 679 277 749 344 707 387 745'],
  [.14, .39, 67, 'M-15 569L38 554 393 686'],
  [.26, .27, 45, 'M30 592V469L34 570 188 627V545L191 626 292 666V595L298 659 347 683V647L387 689V671'],
  [.32, .45, 64, 'M102 589L100 325'],
  [.55, .32, 45, 'M66 377L140 377 82 350 146 302 15 316 24 282 146 291 144 324 65 321'],
  [.66, .33, 42, 'M87 273L93 129 115 267 96 166'],
  [.79, .41, 30, 'M3 271L95 165 380 270 94 162 263 272'],
  [.82, .39, 46, 'M-18 285L449 281'],
  [1.13, .65, 115, 'M408 727L755 714 1030 719'],
];

const tower: Stroke[] = [
  [0, .38, 41, 'M2060 612L1936 557 1572 706 1573 766'],
  [.06, .52, 92, 'M2045 722L1973 617 1931 731 1927 602 1844 725 1801 632 1744 739 1684 653 1630 753 1588 708'],
  [.17, .39, 79, 'M1573 671L1936 497 2063 549'],
  [.23, .86, 42, 'M1935 740L1928 118'],
  [.27, .41, 33, 'M1573 629L1931 394 2050 461'],
  [.36, .43, 96, 'M1585 603L1730 549 1856 476 1935 444 2029 497'],
  [.35, .6, 49, 'M1572 667L1594 315 1641 249 1656 732'],
  [.5, .4, 56, 'M1591 531L1679 455 1927 333 2060 393'],
  [.61, .49, 50, 'M1584 464L1929 219 2056 286'],
  [.74, .41, 88, 'M1597 486L1703 422 1816 348 1937 268 2029 340'],
  [.8, .4, 70, 'M1703 727L1693 257'],
  [.88, .46, 64, 'M1592 403L1929 135 2060 214'],
  [.96, .45, 67, 'M1788 268L1794 55 1798 252 1925 100 2027 147'],
  [1.02, .38, 66, 'M1587 341L1925 43 2059 115'],
  [1.18, .44, 68, 'M1623 345L1698 317 1776 224 1878 155 1904 22 2018 21 2042 212'],
  [1.18, .61, 114, 'M1571 723L1332 718 1011 730'],
];

export function SketchBackdrop() {
  const id = useId();
  return (
    <>
      {[crane, tower].map((strokes, side) => {
        const x = side * 1021;
        const mask = `${id}-ink-${side}`;
        return (
          <svg
            key={mask}
            className="site-sketch"
            viewBox={`${x} 0 1021 770`}
            preserveAspectRatio={side ? 'xMaxYMid slice' : 'xMinYMid slice'}
          >
            <defs>
              <mask id={mask} maskUnits="userSpaceOnUse" x={x} y="0" width="1021" height="770">
                <g fill="none" stroke="white" strokeLinecap="round" strokeLinejoin="round">
                  {strokes.map(([start, duration, width, path]) => (
                    <path
                      key={path}
                      d={path}
                      strokeWidth={width}
                      pathLength="1"
                      strokeDasharray="1 2"
                      data-start={start}
                      data-duration={duration}
                    />
                  ))}
                </g>
                <rect width="1021" height="770" x={x} fill="white" opacity="0" />
              </mask>
            </defs>
            <image href={sketch} width="2042" height="770" />
          </svg>
        );
      })}
    </>
  );
}

export function drawSketch(scene: HTMLElement) {
  const timeline = gsap.timeline({ paused: true });
  for (const side of scene.querySelectorAll('.site-sketch')) {
    const ink = side.querySelector('mask');
    const picture = side.querySelector('image');
    if (!ink || !picture) continue;
    picture.setAttribute('mask', `url(#${ink.id})`);
    ink.querySelectorAll('path').forEach((path) => {
      timeline.fromTo(path, { attr: { 'stroke-dashoffset': 1.01 } }, {
        attr: { 'stroke-dashoffset': 0 },
        duration: Number(path.dataset.duration),
        ease: 'none',
      }, Number(path.dataset.start));
    });
    // Pick up any remaining flecks of ink, then retire the mask while scrolling.
    timeline.to(ink.querySelector('rect'), { attr: { opacity: 1 }, duration: .25 }, 1.62);
    timeline.call(() => picture.removeAttribute('mask'), [], 1.89);
  }
  return timeline;
}
