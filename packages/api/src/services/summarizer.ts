import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');

export async function summarizeArticle(
  title: string,
  source: string
): Promise<{ headline: string; summary: string }> {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

  const result = await model.generateContent(
    `You are a crypto news editor for a TikTok-style news app. Given this crypto news headline, generate:
1. A clickbait-style headline (max 10 words, attention-grabbing, uses power words)
2. A concise summary (exactly 60 words, informative, engaging)

Original headline: "${title}"
Source: ${source}

Respond ONLY in JSON format, no markdown:
{"headline": "...", "summary": "..."}`
  );

  const text = result.response.text();

  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return {
      headline: parsed.headline ?? title,
      summary: parsed.summary ?? 'No summary available.',
    };
  } catch {
    return { headline: title, summary: 'No summary available.' };
  }
}
