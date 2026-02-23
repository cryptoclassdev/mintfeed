import { describe, it, expect, vi, beforeEach } from 'vitest';
import { extractOgImage, resolveImage } from '../images';

const mockFetch = vi.fn();
global.fetch = mockFetch;

beforeEach(() => {
  mockFetch.mockReset();
});

describe('extractOgImage', () => {
  it('extracts og:image from HTML', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(
        '<html><head><meta property="og:image" content="https://example.com/og.jpg" /></head><body></body></html>'
      ),
    });

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBe('https://example.com/og.jpg');
  });

  it('returns null when no og:image found', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve('<html><head><title>Test</title></head><body></body></html>'),
    });

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBeNull();
  });

  it('returns null on fetch failure', async () => {
    mockFetch.mockRejectedValueOnce(new Error('timeout'));

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBeNull();
  });

  it('returns null on non-ok response', async () => {
    mockFetch.mockResolvedValueOnce({ ok: false });

    const result = await extractOgImage('https://example.com/article');
    expect(result).toBeNull();
  });
});

describe('resolveImage', () => {
  const feedConfig = {
    name: 'TestPub',
    url: 'https://example.com/feed',
    fallbackImage: 'https://example.com/logo.png',
  };

  it('returns RSS image when available', async () => {
    const result = await resolveImage('https://example.com/rss-image.jpg', 'https://example.com/article', feedConfig);
    expect(result).toBe('https://example.com/rss-image.jpg');
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('falls back to OG image when no RSS image', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      text: () => Promise.resolve(
        '<html><head><meta property="og:image" content="https://example.com/og.jpg" /></head></html>'
      ),
    });

    const result = await resolveImage(null, 'https://example.com/article', feedConfig);
    expect(result).toBe('https://example.com/og.jpg');
  });

  it('falls back to publication logo when OG fails', async () => {
    mockFetch.mockRejectedValueOnce(new Error('timeout'));

    const result = await resolveImage(null, 'https://example.com/article', feedConfig);
    expect(result).toBe('https://example.com/logo.png');
  });
});
