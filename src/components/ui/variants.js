export const cx = (...classes) => classes.filter(Boolean).join(' ');

const levelChoice = 'rounded px-3 py-1 font-mono text-xs font-bold transition-all';

export const buttonVariants = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-500',
  filled: 'bg-indigo-600 text-white',
  secondary: 'bg-slate-900 text-slate-200 hover:bg-slate-800',
  raised: 'bg-slate-800 hover:bg-slate-700',
  neutral: 'bg-slate-800 text-slate-300 hover:text-white',
  ghost: 'text-slate-400 hover:text-white',
  muted: 'text-slate-400 hover:text-indigo-400',
  link: 'text-indigo-400 hover:underline',
  accentLink: 'text-emerald-400 hover:underline',
  info: 'bg-sky-600 text-white hover:bg-sky-500',
  danger: 'bg-rose-950 text-rose-300 hover:bg-rose-900',
  dangerMuted: 'bg-rose-950/60 text-rose-300 hover:bg-rose-900',
  dangerSolid: 'bg-rose-600 text-white hover:bg-rose-500',
  remove: 'text-slate-400 hover:text-rose-400',
  level: `${levelChoice} bg-slate-950 text-slate-400 hover:bg-slate-800 hover:text-slate-200`,
  levelSelected: `${levelChoice} bg-indigo-600 text-white shadow`,
  levelAccent: `${levelChoice} bg-emerald-600 text-white shadow`,
  navSelected: 'bg-indigo-600 font-bold text-white shadow-sm',
  nav: 'text-slate-300 hover:bg-slate-900/60 hover:text-indigo-400',
  menuSelected: 'dropdown-item bg-indigo-600 font-bold text-white',
  menu: 'dropdown-item text-slate-300 hover:bg-indigo-600 hover:text-white',
  mobileNavSelected: 'bg-indigo-950/60 font-semibold text-indigo-400',
  mobileNav: 'text-slate-300 hover:bg-slate-800 hover:text-white',
  tournamentPrimary: 'btn btn-primary',
  tournamentOutline: 'btn btn-outline',
  tournamentTab: 'btn-pill',
  unstyled: '',
};

export const buttonSizes = {
  compact: 'rounded-lg px-3 py-1.5',
  regular: 'rounded-lg px-3 py-2',
  large: 'rounded-lg px-4 py-2',
  icon: 'rounded-lg p-2',
};

export const cardVariants = {
  default: 'rounded-lg bg-slate-900',
  elevated: 'rounded-xl bg-slate-900 shadow-sm',
  outlined: 'rounded-lg border border-slate-800 bg-slate-900',
  detail: 'rounded-2xl border border-slate-800 bg-slate-900',
  inset: 'rounded-lg border border-slate-800 bg-slate-950',
  sunken: 'rounded-lg bg-slate-950',
  overlay: 'rounded-lg border border-slate-800 bg-slate-950/60',
  muted: 'rounded-xl border border-slate-800/60 bg-slate-950/40',
  subdued: 'rounded-lg bg-slate-950/80',
  translucent: 'rounded-lg bg-slate-950/60',
  raised: 'rounded-xl bg-slate-900/90 shadow-lg',
  info: 'rounded-md border border-sky-800/70 bg-[#102f4a]',
  legacy: 'card',
  unstyled: '',
};

export const textVariants = {
  h1: 'page-title',
  detailTitle: 'break-words text-xl font-extrabold text-slate-100 sm:text-3xl',
  h2: 'text-lg font-bold text-slate-100',
  h3: 'text-sm font-bold text-slate-200',
  h4: 'text-base font-bold text-slate-200',
  cardTitle: 'card-title',
  cardSubtitle: 'card-subtitle',
  sectionTitle: 'text-sm font-black text-slate-100',
  body: 'text-sm text-slate-300',
  muted: 'text-sm text-slate-400',
  caption: 'text-xs text-slate-400',
  micro: 'text-[10px] text-slate-500',
  label: 'text-[10px] uppercase tracking-wider',
  unstyled: '',
};

export const textElements = {
  h1: 'h1',
  detailTitle: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  cardTitle: 'h3',
  cardSubtitle: 'p',
  sectionTitle: 'h2',
  body: 'p',
  muted: 'p',
  caption: 'span',
  micro: 'span',
  label: 'span',
};

export const inputVariants = {
  default: 'rounded-lg bg-slate-950 text-slate-100 outline-none focus:ring-1 focus:ring-indigo-500',
  outlined: 'rounded-lg border border-slate-700 bg-slate-900 text-slate-200',
  range: 'w-full mt-2 accent-indigo-500 cursor-pointer',
  form: 'w-full rounded-lg bg-slate-950 px-3 py-2.5 text-xs text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/30',
  unstyled: '',
};

export const searchVariants = {
  default: 'w-full rounded-lg bg-slate-950 py-3 pl-10 pr-3 text-sm text-slate-100',
  compact: 'w-full rounded-lg bg-slate-950 py-2.5 pl-9 pr-3 text-xs text-slate-100 outline-none focus:ring-2 focus:ring-indigo-500/30',
  toolbar: 'w-full rounded-lg text-xs text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500',
  field: 'rounded-md border border-slate-700 bg-slate-900 text-slate-100',
  unstyled: '',
};

export const dropdownVariants = {
  default: 'rounded-lg bg-slate-950 text-slate-100 focus:ring-1 focus:ring-indigo-500',
  solid: 'rounded-lg bg-slate-950 text-slate-100',
  outlined: 'rounded-lg border border-slate-700 bg-slate-900 text-slate-200',
  compact: 'rounded-md border border-slate-700 bg-slate-900 text-slate-100',
  chart: 'rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400',
  table: 'rounded bg-slate-900 text-slate-200 text-[11px] px-1.5 py-1 focus:outline-none',
  unstyled: '',
};

export const badgeVariants = {
  category: 'inline-flex items-center rounded-md bg-indigo-950/60 px-2 py-0.5 font-mono text-xs font-bold text-indigo-300',
  rarity: 'rarity-badge inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider',
  success: 'bg-emerald-950/80 text-emerald-300',
  warning: 'bg-amber-950/80 text-amber-300',
  danger: 'bg-rose-950/80 text-rose-300',
  status: 'status-tag',
  stars: 'star-pill',
  unstyled: '',
};
