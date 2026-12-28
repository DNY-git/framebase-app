import { useLayoutEffect, useRef } from 'react';
import { DraftingCompass, ReceiptText, Unlink } from 'lucide-react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const tools = [
  {
    name: 'Site chat groups',
    issue: 'Lost change orders',
    icon: (
      <svg className="bg-emerald-500 text-white rounded-full" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
      </svg>
    ),
  },
  {
    name: 'Budget spreadsheet',
    issue: 'Broken formulas',
    icon: (
      <svg className="bg-green-700 text-white rounded-lg" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M23 1.5q.41 0 .7.3.3.29.3.7v19q0 .41-.3.7-.29.3-.7.3H7q-.41 0-.7-.3-.3-.29-.3-.7V18H1q-.41 0-.7-.3-.3-.29-.3-.7V7q0-.41.3-.7Q.58 6 1 6h5V2.5q0-.41.3-.7.29-.3.7-.3zM6 13.28l1.42 2.66h2.14l-2.38-3.87 2.34-3.8H7.46l-1.3 2.4-.05.08-.04.09-.64-1.28-.66-1.29H2.59l2.27 3.82-2.48 3.85h2.16zM14.25 21v-3H7.5v3zm0-4.5v-3.75H12v3.75zm0-5.25V7.5H12v3.75zm0-5.25V3H7.5v3zm8.25 15v-3h-6.75v3zm0-4.5v-3.75h-6.75v3.75zm0-5.25V7.5h-6.75v3.75zm0-5.25V3h-6.75v3Z" />
      </svg>
    ),
  },
  {
    name: 'Paper receipts',
    issue: 'Delayed billing entries',
    icon: <ReceiptText className="bg-amber-100 text-amber-800 rounded-lg" aria-hidden="true" />,
  },
  {
    name: 'Printed plans',
    issue: 'Rework on floor 3',
    icon: <DraftingCompass className="bg-blue-100 text-blue-700 rounded-lg" aria-hidden="true" />,
  },
];

const route = 'M0 0 V12 C0 52 100 24 100 64 V76';
// Zero-length round strokes keep both sockets circular when the gap stretches.
const sockets = 'M0 0h0 M100 76h0';

function ToolConnections() {
  const diagram = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const figure = diagram.current;
    if (!figure) return;
    const media = gsap.matchMedia();
    media.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.to(figure.querySelectorAll('.tool-signal'), {
        attr: { 'stroke-dashoffset': -1 },
        duration: 1.2,
        stagger: 0.16,
        ease: 'power1.inOut',
        scrollTrigger: { trigger: figure, start: 'top 75%', once: true },
      });
    });
    return () => media.revert();
  }, []);

  return (
    <figure className="tool-connections lg:col-span-6" ref={diagram}>
      <figcaption>
        <Unlink size={18} aria-hidden="true" />
        Fragmented data flow
      </figcaption>
      {tools.map(({ name, issue, icon }) => (
        <article key={name}>
          <header>
            {icon}
            <p>
              {name}
              <small>{issue}</small>
            </p>
          </header>
          <svg className="tool-link" viewBox="0 0 100 76" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <path className="tool-trace" d={route} strokeWidth="1.7" />
            <path
              className="tool-signal"
              d={route}
              pathLength="1"
              strokeWidth="2.75"
              strokeDasharray="0.22 1.25"
              strokeDashoffset="0.22"
            />
            <path d={sockets} stroke="currentColor" strokeWidth="9" />
            <path d={sockets} stroke="var(--color-white)" strokeWidth="5" />
          </svg>
        </article>
      ))}
    </figure>
  );
}

/** Problem statement (reference: ProblemStatementSection, id="features"). */
export function ProblemSection() {
  return (
    <section data-purpose="problem-section" id="features" className="py-24 border-stone-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Top Editorial Split Heading */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-16 border-stone-200">
          <div className="lg:col-span-7">
            <h2 className="serif-display text-4xl sm:text-5xl md:text-6xl text-stone-900 font-normal leading-[1.08]">
              Everything your construction
              <br />
              team needs, <em>connected.</em>
            </h2>
            <p className="mt-6 text-stone-600 text-lg max-w-lg leading-relaxed">
              Keep the schedule, the budget, and the latest drawings together for every site.
            </p>
          </div>
          <div className="hidden lg:block lg:col-span-5 border-stone-200 pl-8 h-full">
            <div className="text-xs font-mono uppercase tracking-widest text-stone-400 mb-2">
              From site to office
            </div>
            <p className="text-sm text-stone-500 leading-relaxed">
              When a delivery arrives, record the quantity and cost once. The site crew can check stock while the project manager sees the impact on spending.
            </p>
          </div>
        </div>
        {/* Scattered Tools Narrative Section */}
        <div className="mt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <ToolConnections />
          {/* Right: Problem Description */}
          <div className="lg:col-span-6 lg:pl-6 text-left">
            <h3 className="serif-display text-3xl sm:text-4xl md:text-5xl text-stone-900 leading-tight">
              Construction shouldn't
              <br />
              feel this scattered.
            </h3>
            <p className="mt-6 text-stone-600 leading-relaxed text-base">
              A revised plan in a chat, a receipt in a truck, a budget on a laptop. By the time the office catches up,
              the crew may already be working from yesterday’s drawing.
            </p>
            <div className="mt-8 space-y-4 font-mono text-xs text-stone-700">
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-red-100 text-terracotta-600 flex items-center justify-center text-[10px]">
                  ✕
                </span>
                <span>Subcontractor disputes caused by conflicting chat versions</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-red-100 text-terracotta-600 flex items-center justify-center text-[10px]">
                  ✕
                </span>
                <span>Equipment idle on site while billing daily rental fees</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-5 h-5 rounded-full bg-red-100 text-terracotta-600 flex items-center justify-center text-[10px]">
                  ✕
                </span>
                <span>Material shortages reported days after procurement cutoff</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
