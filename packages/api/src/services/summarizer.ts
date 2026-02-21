import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic();

export async function summarizeArticle(
  title: string,
  source: string
): Promise<{ headline: string; summary: string }> {
  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 256,
    messages: [
      {
        role: 'user',
        content: `You are a crypto news editor for a TikTok-style news app. Given this crypto news headline, generate:
1. A clickbait-style headline (max 10 words, attention-grabbing, uses power words)
2. A concise summary (exactly 60 words, informative, engaging)

Original headline: "${title}"
Source: ${source}

Respond in JSON format:
{"headline": "...", "summary": "..."}`,
      },
    ],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '';

  try {
    const parsed = JSON.parse(text);
    return {
      headline: parsed.headline ?? title,
      summary: parsed.summary ?? 'No summary available.',
    };
  } catch {
    return { headline: title, summary: 'No summary available.' };
  }
}
