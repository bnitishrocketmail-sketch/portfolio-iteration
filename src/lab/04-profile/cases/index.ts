import type { Case } from './types';
import magicScale from './magic-scale';
import { lenskartB } from './lenskart-b';
import { fintech } from './fintech';
import { launches } from './launches';
import { arTryOn } from './ar-try-on';
import { swiggyNav } from './swiggy-nav';
import { ridequest } from './ridequest';
import { yesmadam } from './yesmadam';

/* the case studies by project id (PROJECTS in data.ts); a project without one opens as "to come" */
export const CASES: Record<string, Case> = { [magicScale.id]: magicScale, [lenskartB.id]: lenskartB, [fintech.id]: fintech, [launches.id]: launches, [arTryOn.id]: arTryOn, [swiggyNav.id]: swiggyNav, [yesmadam.id]: yesmadam, [ridequest.id]: ridequest };
export type { Case, Block, Layer, Media, Rich, Section, Step } from './types';
