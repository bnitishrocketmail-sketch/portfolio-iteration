import type { Case } from './types';

/* The four qualifying assignments (p491): each page is the handoff's (assign/Assign04.tsx, key `assign`); only the head's
   words are here — the title, the one line and the tags, as the handoff's studies.js has them — so the rest of the
   handoff loads with the page, not with the site. */
const of = (assign: NonNullable<Case['assign']>, id: string, title: string, sub: string, chips: string[]): Case => ({ assign, id, title, sub, chips, facts: [], sections: [] });
export const ASSIGN_CASES: Case[] = [
  of('s', 'spinny-test-drive', 'Test drive & car booking', 'A timeline for the test drive, the reservation and the loan check.', ['Design challenge', 'UI/UX', 'Interaction design']),
  of('y', 'yesmadam-babysitter', 'Babysitter at home', 'Helping parents choose a sitter and book someone familiar next time.', ['Design challenge', 'User research', 'UI/UX']),
  of('d', 'oneapp-home-services', 'OneApp in Germany & Greece', 'Exploring a home services partnership with Urban Company.', ['Design challenge', 'Product design', 'Localisation']),
  of('c', 'cardgenius', 'CardGenius', 'Matching credit cards to the way people spend each month.', ['Design challenge', 'UI/UX', 'Interaction design']),
];
