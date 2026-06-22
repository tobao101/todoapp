import Anthropic from '@anthropic-ai/sdk';
import { NextRequest } from 'next/server';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const SYSTEM = `あなたは学習支援AIです。与えられた単語と解説項目から、理解度確認クイズを生成してください。

## 出力形式（必ずJSONのみ返す）
{
  "questions": [
    {
      "question": "問題文",
      "options": ["選択肢A", "選択肢B", "選択肢C", "選択肢D"],
      "answer": 0,
      "explanation": "正解の解説（1〜2文）"
    }
  ]
}

## ルール
- 問題数は3問
- 4択形式
- answerは正解のインデックス（0〜3）
- 日本語で書く
- JSONのみを返す`;

export async function POST(req: NextRequest) {
  const { word, items } = await req.json();
  if (!word || !items?.length) {
    return Response.json({ error: 'データが不足しています' }, { status: 400 });
  }

  const content = items.map((it: { text: string }) => `- ${it.text}`).join('\n');

  const message = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1500,
    system: SYSTEM,
    messages: [{
      role: 'user',
      content: `単語: ${word}\n\n解説項目:\n${content}`,
    }],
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
