/**
 * Web mirror of mobile/src/theme/tokens.ts (accents, feature colours, status colours)
 * and mobile/src/shared/components/ui/Bits.tsx (accentFor, subjectAccent).
 * Copied to institute/libs/theme.js by design-system/sync.sh.
 * Keep the two in step – see design-system/README.md.
 *
 * Class strings are written out in full so Tailwind can see them.
 */

/** Tailwind classes per accent – same roles as mobile `accents[name]`. */
export const ACCENT = {
  orange: { main: 'text-brand', bg: 'bg-brand', soft: 'bg-brand-soft', tint: 'border-brand-tint', text: 'text-brand-text', hex: '#E8702A' },
  sun: { main: 'text-sun', bg: 'bg-sun', soft: 'bg-sun-soft', tint: 'border-sun-tint', text: 'text-sun-text', hex: '#C98A0B' },
  sky: { main: 'text-sky', bg: 'bg-sky', soft: 'bg-sky-soft', tint: 'border-sky-tint', text: 'text-sky-text', hex: '#2F6FDB' },
  grape: { main: 'text-grape', bg: 'bg-grape', soft: 'bg-grape-soft', tint: 'border-grape-tint', text: 'text-grape-text', hex: '#5B4BB7' },
  mint: { main: 'text-mint', bg: 'bg-mint', soft: 'bg-mint-soft', tint: 'border-mint-tint', text: 'text-mint-text', hex: '#0E8A68' },
  berry: { main: 'text-berry', bg: 'bg-berry', soft: 'bg-berry-soft', tint: 'border-berry-tint', text: 'text-berry-text', hex: '#C13A62' },
};

/** Every feature keeps the same colour everywhere (mobile `feature`). */
export const FEATURE = {
  attendance: 'berry',
  notice: 'orange',
  timetable: 'mint',
  chat: 'sky',
  leave: 'grape',
  homework: 'sun',
  exam: 'sky',
  performance: 'sky',
  profile: 'grape',
  support: 'sky',
  fees: 'mint',
  notifications: 'orange',
  dashboard: 'orange',
  // institute portal sections
  students: 'sky',
  staff: 'grape',
  parents: 'berry',
  classes: 'mint',
  assignments: 'sun',
  import: 'sun',
};

/** Feature for a dashboard route, e.g. /dashboard/leave/add → leave. */
export const featureForPath = (pathname = '') => {
  const seg = pathname.split('/').filter(Boolean)[1] || 'dashboard';
  const key = { myprofile: 'profile', notices: 'notice', leaves: 'leave', payments: 'fees' }[seg] || seg;
  return FEATURE[key] || 'orange';
};

/** Status → accent (mobile `statusAccent`). */
export const statusAccent = (status) => {
  switch (String(status || '').toUpperCase()) {
    case 'APPROVED': case 'PRESENT': case 'SUBMITTED': case 'COMPLETED': case 'PASS': case 'ACTIVE': case 'PAID': case 'GRADED':
      return 'mint';
    case 'REJECTED': case 'ABSENT': case 'FAILED': case 'FAIL': case 'OVERDUE': case 'UNPAID':
      return 'berry';
    case 'LATE': case 'PENDING': case 'DRAFT': case 'PARTIAL':
      return 'sun';
    default:
      return 'sky';
  }
};

const AVATAR_CYCLE = ['orange', 'sky', 'grape', 'mint', 'berry', 'sun'];
/** Stable accent for a name (mobile `accentFor`, djb2 hash). */
export const accentFor = (seed) => {
  let h = 5381;
  for (const ch of String(seed || '?').toLowerCase()) h = (((h << 5) + h) + ch.charCodeAt(0)) >>> 0;
  return AVATAR_CYCLE[h % AVATAR_CYCLE.length];
};

const SUBJECT_RULES = [
  [/math|algebra|geometry|arith|account/i, 'sky'],
  [/english|literature|grammar/i, 'berry'],
  [/scien|physic|chem|bio|evs|environment/i, 'mint'],
  [/hindi|marathi|sanskrit|gujarati|urdu|tamil|bengali/i, 'orange'],
  [/social|history|geograph|civic|politic|econom/i, 'grape'],
  [/comput|\bit\b|coding|robot/i, 'sun'],
  [/\bart\b|draw|paint|music|dance|craft/i, 'berry'],
];
/** Familiar subjects always get the same colour (mobile `subjectAccent`). */
export const subjectAccent = (name) => {
  for (const [re, accent] of SUBJECT_RULES) if (re.test(name || '')) return accent;
  return accentFor(name);
};
