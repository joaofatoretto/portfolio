import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CASES } from '.';
import { CASES as PT_CASES } from '../pt/cases';
import { caseTags } from './types';

const pub = (src: string) => join(process.cwd(), 'public', src);

describe('case studies content', () => {
  it('has unique slugs', () => {
    const slugs = CASES.map(c => c.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('leads with the newest case, Tempo, in both languages', () => {
    expect(CASES[0].slug).toBe('tempo-landing-page');
    expect(PT_CASES.map(c => c.slug)).toEqual(CASES.map(c => c.slug));
  });

  it.each(CASES.map(c => [c.slug, c] as const))('%s: every image exists in public/', (_, c) => {
    const images = [c.card.src, c.cover.src, ...c.body.flatMap(b => (b.type === 'img' ? [b.src] : []))];
    for (const src of images) expect(existsSync(pub(src)), src).toBe(true);
  });

  it.each(CASES.filter(c => !c.locked).map(c => [c.slug, c] as const))('%s: has the 20-second summary and alt text', (_, c) => {
    expect(c.problem.length).toBeGreaterThan(20);
    expect(c.outcome.length).toBeGreaterThan(20);
    for (const b of c.body) if (b.type === 'img') expect(b.alt.trim()).not.toBe('');
  });

  it('shows chips in one order: industry, model, then platforms', () => {
    expect(CASES.map(caseTags)).toEqual([
      ['AI SaaS', 'B2B + B2C', 'Landing page · desktop'],
      ['Roofing', 'B2B', 'Web · desktop'],
      ['Clinical trials', 'B2B', 'Web · desktop'],
      ['E-commerce', 'B2C', 'Native app', 'Web admin'],
      ['Fintech', 'B2B2C', 'Native app', 'Web · mobile + desktop'],
      ['Weddings', 'B2C', 'Web · mobile + desktop'],
      ['Mental health', 'B2C', 'Web · mobile + desktop'],
    ]);
  });

  it('keeps a password-protected case out of this public repo: only encrypted files, in both languages', () => {
    const lockedCases = [...CASES, ...PT_CASES].filter(c => c.locked);
    expect(lockedCases.map(c => c.locked!.src)).toEqual(['/cases/ssrp-dashboards/en.lock', '/cases/ssrp-dashboards/pt.lock']);
    for (const c of lockedCases) {
      expect([c.problem, c.outcome, c.body]).toEqual(['', '', []]);
      expect(c.cover).toEqual(c.card);
      const payload = readFileSync(pub(c.locked!.src)).toString('latin1');
      for (const plain of ['At-Risk', 'SSRP', '"body"', 'Figma Make']) expect(payload).not.toContain(plain);
    }
  });

  it('only embeds Figma prototypes', () => {
    for (const c of CASES) for (const b of c.body) if (b.type === 'embed') expect(b.src).toMatch(/^https:\/\/embed\.figma\.com\//);
  });

  it('ships the CV', () => {
    for (const f of ['joao-fatoretto-cv', 'joao-fatoretto-cv-design-engineer'])
      expect(existsSync(pub(`/cv/${f}.pdf`)), f).toBe(true);
  });
});
