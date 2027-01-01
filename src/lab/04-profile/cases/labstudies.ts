import type { Case } from './types';

/* The two Lab studies in the Lab handoff's style (p517): each page is the handoff's (labstudy/LabStudy04.tsx, key `lab`);
   only the head's words are here — the title, the one line and the tags, as the handoff's studies.js has them.
   On test: Case04 takes these only with the test flag; without it 'swiggy-nav' is the earlier study (cases/swiggy-nav.ts)
   and the Motion design system's card opens its own pages (/motion). */
const of = (lab: NonNullable<Case['lab']>, id: string, title: string, sub: string, chips: string[]): Case => ({ lab, id, title, sub, chips, facts: [], sections: [] });
export const LAB_CASES: Record<string, Case> = {
  'swiggy-nav': of('nav', 'swiggy-nav', 'Multi-store bottom nav', 'A tap at the top changes the navigation at the bottom.', ['Interaction', 'Navigation', 'Motion system']),
  'motion-system': of('motion', 'motion-system', 'Motion design system', 'How a single motion decision carries across screens.', ['Motion tokens', 'Interaction', 'System']),
};
