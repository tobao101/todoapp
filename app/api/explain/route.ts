import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `あなたは学習支援AIです。ユーザーが入力した用語を、チェックリスト形式で構造化して解説してください。

## 出力形式（必ずJSONのみ返す）
{
  "items": [
    { "id": "1", "text": "解説項目のテキスト" },
    ...
  ]
}

## ルール
- 項目数は6〜10個
- 各項目は「定義」「背景・なぜ必要か」「具体例」「メリット」「注意点」「関連概念」の観点を網羅
- 各項目は1〜2文で簡潔に。日本語で書く
- JSONのみを返す。説明文・Markdownブロックは一切不要
- idは "1" "2" ... の連番文字列`;

export async function POST(req: NextRequest) {
  const { word } = await req.json();
  if (!word || typeof word !== 'string') {
    return Response.json({ error: '単語を入力してください' }, { status: 400 });
  }

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    system: SYSTEM,
    messages: [{ role: 'user', content: `用語: ${word.trim()}` }],
  });

  const text = message.content[0].type === 'text' ? message.content[0].text : '';

  try {
    const cleaned = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    const parsed = JSON.parse(cleaned);
    return Response.json(parsed);
  } catch {
    return Response.json({ error: '解析に失敗しました。再試行してください。' }, { status: 500 });
  }
}
