import { describe, it, expect } from 'vitest';
import { buildPrompt, parseSummaryResponse } from '../summarizer';

describe('buildPrompt', () => {
  it('includes title and description', () => {
    const prompt = buildPrompt('Bitcoin Hits $100K', 'Bitcoin surged to new highs...');
    expect(prompt).toContain('Bitcoin Hits $100K');
    expect(prompt).toContain('Bitcoin surged to new highs...');
  });

  it('includes valid tags list', () => {
    const prompt = buildPrompt('Test', 'Test desc');
    expect(prompt).toContain('Bitcoin');
    expect(prompt).toContain('Ethereum');
    expect(prompt).toContain('DeFi');
  });
});

describe('parseSummaryResponse', () => {
  it('parses valid JSON response', () => {
    const input = '{"headline": "BTC Breaks Records", "summary": "Bitcoin hit 100k today.", "tags": ["Bitcoin"]}';
    const result = parseSummaryResponse(input);
    expect(result).toEqual({
      headline: 'BTC Breaks Records',
      summary: 'Bitcoin hit 100k today.',
      tags: ['Bitcoin'],
    });
  });

  it('handles JSON wrapped in markdown code blocks', () => {
    const input = '```json\n{"headline": "Test", "summary": "Test summary.", "tags": ["DeFi"]}\n```';
    const result = parseSummaryResponse(input);
    expect(result).toEqual({
      headline: 'Test',
      summary: 'Test summary.',
      tags: ['DeFi'],
    });
  });

  it('returns null for invalid JSON', () => {
    const result = parseSummaryResponse('not json at all');
    expect(result).toBeNull();
  });

  it('returns null when required fields are missing', () => {
    const result = parseSummaryResponse('{"headline": "Test"}');
    expect(result).toBeNull();
  });

  it('filters out invalid tags and defaults to Altcoin', () => {
    const input = '{"headline": "Test", "summary": "Test summary.", "tags": ["InvalidTag"]}';
    const result = parseSummaryResponse(input);
    expect(result).toEqual({
      headline: 'Test',
      summary: 'Test summary.',
      tags: ['Altcoin'],
    });
  });

  it('keeps only valid tags from mixed input', () => {
    const input = '{"headline": "Test", "summary": "Test.", "tags": ["Bitcoin", "FakeTag", "DeFi"]}';
    const result = parseSummaryResponse(input);
    expect(result?.tags).toEqual(['Bitcoin', 'DeFi']);
  });
});
