import type { Case } from './types';
import magicScale from './magic-scale';
import { lenskartB } from './lenskart-b';
import { fintech } from './fintech';
import { launches } from './launches';
import { arTryOn } from './ar-try-on';
import { swiggyNav } from './swiggy-nav';
import { ridequest } from './ridequest';
import { mealBox } from './meal-box';
import { vela } from './vela';
import { ASSIGN_CASES } from './assignments';

/* the case studies by project id (PROJECTS in data.ts); a project without one opens as "to come" */
export const CASES: Record<string, Case> = { [magicScale.id]: magicScale, [lenskartB.id]: lenskartB, [fintech.id]: fintech, [launches.id]: launches, [arTryOn.id]: arTryOn, [swiggyNav.id]: swiggyNav, ...Object.fromEntries(ASSIGN_CASES.map(c => [c.id, c])), [ridequest.id]: ridequest, [mealBox.id]: mealBox, [vela.id]: vela /* on test: their cards are in LAB_TEST04 (p523, p525) */ };
export type { Case, Block, Layer, Media, Rich, Section, Step } from './types';
