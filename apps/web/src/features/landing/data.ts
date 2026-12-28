export type LandingRoleKey = 'owner' | 'pm' | 'engineer' | 'fleet' | 'procurement' | 'crew';

export interface LandingRole {
  /** data-role value on the tab button */
  key: LandingRoleKey;
  /** DOM id of the tab button (also referenced by aria-labelledby) */
  tabId: string;
  /** Display name on the directory row */
  rowName: string;
  /** Optional "(you)" suffix on the directory row */
  you?: boolean;
  email: string;
  /** Initials for the example team member */
  initials: string;
  /** Role label shown in the row CTA (owner row shows a pill instead) */
  rowRole: string;
  /** Panel heading */
  name: string;
  /** Panel category eyebrow */
  cat: string;
  /** Panel description */
  desc: string;
  /** Panel core permissions (4) */
  perms: string[];
  /** Panel access pill */
  pill: string;
  /** Tailwind class for the category text color */
  catText: string;
  /** Tailwind class for the pill dot color */
  dot: string;
}

export const ROLES: Record<LandingRoleKey, LandingRole> = {
  owner: {
    key: 'owner',
    tabId: 'tab-owner',
    rowName: 'John Ademola',
    you: true,
    email: 'john@buildco.ng',
    initials: 'JA',
    rowRole: 'Owner',
    name: 'Owner',
    cat: 'Executive',
    desc: 'Oversee projects across sites and decide who can work in your organization.',
    perms: ['Portfolio overview', 'Team invitations', 'Project budgets', 'Workspace settings'],
    pill: 'Workspace',
    catText: 'text-terracotta-600',
    dot: 'bg-terracotta-500',
  },
  pm: {
    key: 'pm',
    tabId: 'tab-pm',
    rowName: 'Darry Fraser',
    email: 'darry@buildco.ng',
    initials: 'DF',
    rowRole: 'Project Manager',
    name: 'Project Manager',
    cat: 'Management',
    desc: 'Break the schedule into tasks and follow the work through to completion.',
    perms: ['Project planning', 'Task assignments', 'Project files', 'Progress reports'],
    pill: 'Projects',
    catText: 'text-emerald-600',
    dot: 'bg-emerald-500',
  },
  engineer: {
    key: 'engineer',
    tabId: 'tab-engineer',
    rowName: 'Tunde Bakare',
    email: 'tunde@buildco.ng',
    initials: 'TB',
    rowRole: 'Site Engineer',
    name: 'Site Engineer',
    cat: 'Jobsite',
    desc: 'Keep the office up to date as work moves forward on site.',
    perms: ['Task updates', 'Material usage', 'Site documents', 'Project progress'],
    pill: 'Site operations',
    catText: 'text-blue-600',
    dot: 'bg-blue-500',
  },
  fleet: {
    key: 'fleet',
    tabId: 'tab-fleet',
    rowName: 'Amara Okafor',
    email: 'amara@buildco.ng',
    initials: 'AO',
    rowRole: 'Fleet Manager',
    name: 'Fleet Manager',
    cat: 'Equipment',
    desc: 'Keep track of where each machine is and when it will be available.',
    perms: ['Equipment list', 'Site assignments', 'Machine status', 'Equipment history'],
    pill: 'Equipment',
    catText: 'text-amber-600',
    dot: 'bg-amber-500',
  },
  procurement: {
    key: 'procurement',
    tabId: 'tab-procurement',
    rowName: 'Fatima Bello',
    email: 'fatima@buildco.ng',
    initials: 'FB',
    rowRole: 'Procurement',
    name: 'Procurement',
    cat: 'Logistics',
    desc: 'Track incoming deliveries, material costs, and stock on hand.',
    perms: ['Delivery records', 'Stock levels', 'Material costs', 'Transaction history'],
    pill: 'Inventory',
    catText: 'text-indigo-600',
    dot: 'bg-indigo-500',
  },
  crew: {
    key: 'crew',
    tabId: 'tab-crew',
    rowName: 'Musa Sani',
    email: 'musa@buildco.ng',
    initials: 'MS',
    rowRole: 'Crew',
    name: 'Site Crew',
    cat: 'Jobsite',
    desc: 'See the work assigned to you and keep the team updated.',
    perms: ['Task details', 'Due dates', 'Task status', 'Project assignments'],
    pill: 'Assigned work',
    catText: 'text-stone-500',
    dot: 'bg-stone-400',
  },
};

export const ROLE_ORDER: LandingRoleKey[] = ['owner', 'pm', 'engineer', 'fleet', 'procurement', 'crew'];

export const FAQS = [
  {
    question: 'Can I manage several sites at once?',
    answer:
      'Yes. The dashboard shows budgets, spending, and active projects across your workspace. Open a project to see its tasks, files, and team.',
  },
  {
    question: 'How do I bring my crew into FrameBase?',
    answer:
      'As an owner or admin, open Team and invite a colleague by email. Choose their role, then assign them to the projects they work on.',
  },
  {
    question: 'Can I use FrameBase on a phone?',
    answer:
      'Yes. Open FrameBase in your mobile browser to check assignments and update work on site. You’ll need an internet connection to load and save changes.',
  },
  {
    question: 'How can I tell when materials are running low?',
    answer:
      'Use Inventory to check stock levels and review deliveries and usage. The dashboard also shows how many materials are running low.',
  },
  {
    question: 'What do I need to start my first project?',
    answer:
      'Create an account and open Projects to add a site. Set the project dates and budget, invite your team, and assign the first tasks.',
  },
];

export const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      ['Dashboard', '#preview'],
      ['Overview', '#features'],
      ['How it works', '#stages'],
    ],
  },
  {
    title: 'On site',
    links: [
      ['Team roles', '#roles'],
      ['Materials', '#workflow'],
      ['Equipment', '#equipment'],
    ],
  },
  {
    title: 'Account',
    links: [
      ['Sign up', '/register'],
      ['Log in', '/login'],
      ['FAQ', '#faq'],
    ],
  },
] as const;

export const MARQUEE_ITEMS = [
  { text: 'Project Planning', variant: 'roman' },
  { text: 'Site Progress', variant: 'out-it' },
  { text: 'Equipment Tracking', variant: 'roman' },
  { text: 'Team Access', variant: 'out-it' },
  { text: 'Cost Control', variant: 'terra' },
  { text: 'Material Deliveries', variant: 'out-it' },
  { text: 'Project Files', variant: 'roman' },
];
