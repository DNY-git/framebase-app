import { useState } from 'react';
import { ChevronDown, ClipboardList, PieChart, Wallet, TrendingUp } from 'lucide-react';
import { LogoMark } from '../../shared/components/Logo';

const SITES = [
  {
    name: 'Lekki High-Rise',
    budget: 4200,
    tasks: 24,
    planned: [160, 300, 510, 560, 780, 1060, 1120, 1450, 1620, 1740, 2060, 2200],
    spent: [80, 220, 240, 520, 550, 740, 900, 930, 1390, 1420, 1750, 1800],
    progress: [
      ['Structural work', 98],
      ['Electrical installation', 72],
      ['Interior finishes', 32],
    ],
    activity: [
      ['Delivery recorded', '250 bags of cement', '12m ago · Segun A.'],
      ['Task completed', 'Level 6 slab inspection', '1h ago · Amara O.'],
      ['Equipment assigned', 'Tower crane to Block B', '3h ago · Tunde B.'],
    ],
  },
  {
    name: 'Abuja Plaza',
    budget: 2800,
    tasks: 16,
    planned: [110, 300, 400, 480, 690, 720, 900, 1200, 1270, 1300, 1720, 1860],
    spent: [40, 90, 320, 380, 450, 650, 840, 860, 1100, 1210, 1230, 1500],
    progress: [
      ['Concrete frame', 84],
      ['Window installation', 56],
      ['Plumbing', 42],
    ],
    activity: [
      ['Task completed', 'Stairwell formwork', '25m ago · Amara O.'],
      ['Document added', 'Updated floor plan', '2h ago · John A.'],
      ['Delivery recorded', '18 window frames', '4h ago · Fatima B.'],
    ],
  },
  {
    name: 'Marina Road',
    budget: 1600,
    tasks: 9,
    planned: [50, 270, 410, 500, 570, 640, 830, 1020, 1190, 1260, 1360, 1480],
    spent: [20, 150, 230, 390, 420, 580, 660, 790, 980, 990, 1120, 1300],
    progress: [
      ['Drainage', 100],
      ['Road surface', 92],
      ['Lane markings', 64],
    ],
    activity: [
      ['Equipment assigned', 'Roller to Section 4', '5m ago · Tunde B.'],
      ['Task completed', 'North drain inspection', '3h ago · Segun A.'],
      ['Delivery recorded', '20 tonnes of asphalt', '6h ago · Fatima B.'],
    ],
  },
] as const;

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const money = (thousands: number) =>
  thousands >= 1000 ? `$${thousands / 1000}M` : `$${thousands}${thousands ? 'k' : ''}`;

function SpendingChart({ site }: { site: (typeof SITES)[number] }) {
  const [month, setMonth] = useState(11);
  const ceiling = Math.ceil(Math.max(...site.planned, ...site.spent) / 400) * 400;
  const y = (value: number) => 100 - (value / ceiling) * 100;
  const step = 800 / (MONTHS.length - 1);
  // Keep the curve inside the two adjacent monthly amounts.
  const curve = (amounts: readonly number[]) =>
    amounts
      .map((amount, i) =>
        i === 0
          ? `M0 ${y(amount)}`
          : `C${(i - 0.55) * step} ${y(amounts[i - 1])} ${(i - 0.45) * step} ${y(amount)} ${i * step} ${y(amount)}`,
      )
      .join(' ');
  const actual = curve(site.spent);
  const description = `${MONTHS[month]} · ${money(site.spent[month])} spent of ${money(site.planned[month])} planned`;

  return (
    <figure className="spending-chart">
      <figcaption>
        <h3>Spending vs Budget</h3>
        <ul>
          <li>Budget</li>
          <li>Actual</li>
        </ul>
      </figcaption>
      <section className="cost-plot" aria-label="Monthly costs">
        <ol className="amount-scale" aria-hidden="true">
          {[4, 3, 2, 1, 0].map((tick) => (
            <li key={tick}>{money((tick * ceiling) / 4)}</li>
          ))}
        </ol>
        <svg viewBox="0 0 800 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="cost-wash" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="currentColor" stopOpacity=".2" />
              <stop offset="1" stopColor="currentColor" stopOpacity=".015" />
            </linearGradient>
          </defs>
          <path
            d={curve(site.planned)}
            stroke="var(--color-stone-400)"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <path fill="url(#cost-wash)" d={actual + ' L800 100 H0 Z'} />
          <path stroke="currentColor" strokeWidth="2.5" d={actual} />
        </svg>
        <i aria-hidden="true" style={{ left: `${(month / 11) * 100}%`, top: `${y(site.spent[month])}%` }} />
        <input
          type="range"
          min={0}
          max={11}
          value={month}
          aria-label="Inspect monthly spending"
          aria-valuetext={description}
          onChange={(event) => setMonth(event.currentTarget.valueAsNumber)}
          onPointerMove={(event) => {
            if (event.pointerType !== 'mouse') return;
            const bounds = event.currentTarget.getBoundingClientRect();
            setMonth(Math.round(Math.min(1, Math.max(0, (event.clientX - bounds.left) / bounds.width)) * 11));
          }}
        />
        <output aria-hidden="true">{description}</output>
        <ol className="month-scale" aria-hidden="true">
          {MONTHS.map((name, i) => (
            <li key={name} style={{ left: `${(i / 11) * 100}%` }}>
              {name}
            </li>
          ))}
        </ol>
      </section>
    </figure>
  );
}

export function ProjectPreview() {
  const [index, setIndex] = useState(0);
  const site = SITES[index];
  const total = site.spent[site.spent.length - 1];
  const kpis = [
    { label: 'Total Budget', value: money(site.budget), Icon: Wallet },
    { label: 'Total Spend', value: money(total), Icon: TrendingUp },
    { label: 'Remaining', value: money(site.budget - total), Icon: PieChart },
    { label: 'Active Tasks', value: site.tasks, Icon: ClipboardList },
  ];

  return (
    <article id="preview" aria-label="Interactive dashboard preview">
      <header>
        <h2>
          <LogoMark />
          Dashboard
        </h2>
        <label>
          <select
            aria-label="Preview project"
            value={index}
            onChange={(event) => setIndex(Number(event.target.value))}
          >
            {SITES.map((item, i) => (
              <option key={item.name} value={i}>
                {item.name}
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden="true" />
        </label>
      </header>
      <ul className="site-totals" aria-live="polite">
        {kpis.map(({ label, value, Icon }) => (
          <li key={label}>
            <p>
              <Icon size={15} aria-hidden="true" />
              {label}
            </p>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
      <SpendingChart key={site.name} site={site} />
      <footer>
        <section>
          <h3>Site progress</h3>
          {site.progress.map(([name, pct]) => (
            <label key={name}>
              {name}
              <small>{pct}%</small>
              <progress max="100" value={pct} />
            </label>
          ))}
        </section>
        <section>
          <h3>Recent activity</h3>
          <ul>
            {site.activity.map(([title, detail, meta]) => (
              <li key={title}>
                <b>{title}</b> · {detail}
                <small>{meta}</small>
              </li>
            ))}
          </ul>
        </section>
      </footer>
    </article>
  );
}
