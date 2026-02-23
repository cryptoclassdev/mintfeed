import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockParseURL } = vi.hoisted(() => {
  const mockParseURL = vi.fn();
  return { mockParseURL };
});

vi.mock('rss-parser', () => {
  return {
    default: vi.fn().mockImplementation(() => ({
      parseURL: mockParseURL,
    })),
  };
});

import { parseRssFeed } from '../parser';

describe('parseRssFeed', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('parses RSS items into RawArticle format', async () => {
    mockParseURL.mockResolvedValueOnce({
      items: [
        {
          title: 'Bitcoin Hits $100K',
          link: 'https://example.com/btc-100k',
          contentSnippet: 'Bitcoin surged to an all-time high...',
          isoDate: '2026-02-23T10:00:00Z',
          enclosure: { url: 'https://example.com/image.jpg' },
        },
        {
          title: 'Ethereum Upgrade Live',
          link: 'https://example.com/eth-upgrade',
          contentSnippet: 'Ethereum completed its latest upgrade...',
          isoDate: '2026-02-23T09:00:00Z',
        },
      ],
    });

    const result = await parseRssFeed({
      name: 'TestPub',
      url: 'https://example.com/feed',
      fallbackImage: 'https://example.com/logo.png',
    });

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({
      originalTitle: 'Bitcoin Hits $100K',
      originalUrl: 'https://example.com/btc-100k',
      description: 'Bitcoin surged to an all-time high...',
      publishedAt: new Date('2026-02-23T10:00:00Z'),
      imageUrl: 'https://example.com/image.jpg',
      source: 'TestPub',
    });
    expect(result[1].imageUrl).toBeNull();
  });

  it('returns empty array on fetch failure', async () => {
    mockParseURL.mockRejectedValueOnce(new Error('Network error'));

    const result = await parseRssFeed({
      name: 'TestPub',
      url: 'https://broken.com/feed',
      fallbackImage: 'https://example.com/logo.png',
    });

    expect(result).toEqual([]);
  });
});
