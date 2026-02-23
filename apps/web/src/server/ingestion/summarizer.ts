import { GoogleGenerativeAI } from '@google/generative-ai';

const VALID_TAGS = [
  'Bitcoin', 'Ethereum', 'Solana', 'DeFi', 'NFT', 'Regulation',
  'Macro', 'Exchange', 'Layer2', 'Altcoin', 'Hack', 'Fundraising',
  'Stablecoin', 'Mining', 'ETF',
] as const;

export interface SummaryResult {
  headline: string;
  summary: string;
  tags: string[];
}

export function buildPrompt(title: string, description: string): string {
  return `You are a content editor for a crypto news app targeting high-conviction crypto investors. Your writing is punchy, direct, and treats the reader as smart.

Given the article below, produce three things:

1. HEADLINE: A clickbait-style headline, max 12 words. It should create urgency or curiosity. Do not use quotation marks.

2. SUMMARY: A 60-word (strict maximum) summary that tells the reader everything they need to know. No fluff. Write in present tense. Lead with the most important fact.

3. TAGS: A JSON array of 1-4 tags from this list only:
${JSON.stringify(VALID_TAGS)}

Respond ONLY with valid JSON in this exact format:
{"headline": "...", "summary": "...", "tags": ["...", "..."]}

Article title: ${title}
Article excerpt: ${description}`;
}

export function parseSummaryResponse(text: string): SummaryResult | null {
  try {
    const cleaned = text.replace(/```json\n?|\n?```/g, '').trim();
    const parsed = JSON.parse(cleaned);

    if (!parsed.headline || !parsed.summary || !Array.isArray(parsed.tags)) {
      return null;
    }

    const validTags = parsed.tags.filter((t: string) =>
      (VALID_TAGS as readonly string[]).includes(t)
    );

    return {
      headline: parsed.headline,
      summary: parsed.summary,
      tags: validTags.length > 0 ? validTags : ['Altcoin'],
    };
  } catch {
    return null;
  }
}

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY ?? '');
  }
  return genAI;
}

export async function summarizeArticle(
  title: string,
  description: string,
): Promise<SummaryResult | null> {
  const model = getGenAI().getGenerativeModel({ model: 'gemini-2.0-flash' });
  const prompt = buildPrompt(title, description);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const text = result.response.text();
      const parsed = parseSummaryResponse(text);
      if (parsed) return parsed;
    } catch (error) {
      console.error(`[Gemini] Attempt ${attempt + 1} failed: ${error}`);
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
  }

  return null;
}
