import { describe, it, expect } from 'vitest';
import { normalizeTitle, isTitleSimilar } from '../dedup';

describe('normalizeTitle', () => {
  it('lowercases and strips punctuation', () => {
    expect(normalizeTitle('Bitcoin Hits $100K!!!')).toBe('bitcoin hits 100k');
  });

  it('collapses whitespace', () => {
    expect(normalizeTitle('  Bitcoin   Hits  ')).toBe('bitcoin hits');
  });
});

describe('isTitleSimilar', () => {
  it('detects identical titles', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K', 'Bitcoin Hits $100K')).toBe(true);
  });

  it('detects near-duplicate titles with minor differences', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K: A Milestone', 'Bitcoin Hits $100K — A Milestone')).toBe(true);
  });

  it('rejects clearly different titles', () => {
    expect(isTitleSimilar('Bitcoin Hits $100K', 'Ethereum Upgrade Goes Live')).toBe(false);
  });
});
