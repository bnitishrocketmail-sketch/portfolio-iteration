/* the handoff's module (studies.js, generated): what Assign04 uses of it */
export type AssignKey = 's' | 'y' | 'd' | 'c';
export type AssignProject = { slug: string; title: string; company: string; short?: string; year: string; summary: string; tags: string[]; focus: string; initial: string; sections: string[]; gallery: [string, string][] };
export const projects: Record<AssignKey, AssignProject>;
export const stories: Record<AssignKey, () => string>;
export function hero(k: AssignKey, tile?: boolean): string;
export function facts(p: AssignProject): string;
export function shot(id: string, caption?: string, extra?: string): string;
export function img(id: string, cl?: string, alt?: string, eager?: boolean): string;
export const icon: (k: string) => string;
