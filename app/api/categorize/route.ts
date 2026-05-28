import Anthropic from '@anthropic-ai/sdk';
import { NextRequest, NextResponse } from 'next/server';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const CATEGORIES = ['Food', 'Transportation', 'Entertainment', 'Shopping', 'Bills', 'Other'] as const;

const SYSTEM_PROMPT = `You are a personal finance assistant that categorizes expense descriptions into exactly one of these categories: Food, Transportation, Entertainment, Shopping, Bills, Other.

Rules:
- Food: restaurants, groceries, coffee, delivery, snacks
- Transportation: gas, uber, lyft, taxi, bus, train, parking, tolls, car maintenance
- Entertainment: movies, concerts, games, subscriptions (Netflix, Spotify), bars, hobbies
- Shopping: clothing, electronics, amazon, retail, home goods
- Bills: rent, utilities, insurance, phone, internet, gym membership, recurring services
- Other: anything that doesn't clearly fit above

Respond with ONLY the category name — no explanation, no punctuation, nothing else.`;

export async function POST(req: NextRequest) {
  const { description } = await req.json();

  if (!description || typeof description !== 'string' || description.trim().length < 2) {
    return NextResponse.json({ error: 'Description too short' }, { status: 400 });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 20,
    system: [
      {
        type: 'text',
        text: SYSTEM_PROMPT,
        cache_control: { type: 'ephemeral' },
      },
    ],
    messages: [{ role: 'user', content: description.trim() }],
  });

  const raw = response.content[0]?.type === 'text' ? response.content[0].text.trim() : '';
  const category = CATEGORIES.find(c => c.toLowerCase() === raw.toLowerCase()) ?? 'Other';

  return NextResponse.json({ category });
}
