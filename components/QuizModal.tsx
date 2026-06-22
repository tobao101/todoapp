'use client';

import { useState } from 'react';
import type { QuizQuestion } from '@/lib/types';

interface Props {
  questions: QuizQuestion[];
  onClose: () => void;
}

export default function QuizModal({ questions, onClose }: Props) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const q = questions[current];

  function choose(idx: number) {
    if (selected !== null) return;
    setSelected(idx);
    if (idx === q.answer) setScore(s => s + 1);
  }

  function next() {
    if (current + 1 >= questions.length) {
      setDone(true);
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <span className="text-xs text-zinc-500 font-mono">クイズ</span>
          <button onClick={onClose} className="text-zinc-600 hover:text-zinc-400 transition-colors">
            <svg className="w-4 h-4" viewBox="0 0 16 16" fill="none">
              <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {done ? (
          <div className="p-8 text-center">
            <p className="text-4xl font-light text-zinc-100 mb-2">{score} / {questions.length}</p>
            <p className="text-sm text-zinc-500 mb-8">
              {score === questions.length ? '全問正解！完璧です' : score >= questions.length / 2 ? 'よくできました' : 'もう一度チャレンジしてみましょう'}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => { setCurrent(0); setSelected(null); setScore(0); setDone(false); }}
                className="px-5 py-2.5 text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded-lg transition-colors"
              >
                もう一度
              </button>
              <button
                onClick={onClose}
                className="px-5 py-2.5 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors"
              >
                閉じる
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6">
            <div className="flex items-center gap-2 mb-6">
              <div className="flex gap-1">
                {questions.map((_, i) => (
                  <div key={i} className={`h-1 w-8 rounded-full transition-colors ${i <= current ? 'bg-violet-600' : 'bg-zinc-800'}`} />
                ))}
              </div>
              <span className="text-xs text-zinc-600 ml-auto font-mono">{current + 1} / {questions.length}</span>
            </div>

            <p className="text-sm text-zinc-100 leading-relaxed mb-6">{q.question}</p>

            <div className="space-y-2 mb-6">
              {q.options.map((opt, i) => {
                let cls = 'border-zinc-800 text-zinc-400 hover:border-zinc-600 hover:text-zinc-300 cursor-pointer';
                if (selected !== null) {
                  if (i === q.answer) cls = 'border-emerald-500/60 bg-emerald-500/10 text-emerald-300 cursor-default';
                  else if (i === selected) cls = 'border-red-500/60 bg-red-500/10 text-red-300 cursor-default';
                  else cls = 'border-zinc-800 text-zinc-600 cursor-default';
                }
                return (
                  <button
                    key={i}
                    onClick={() => choose(i)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-sm leading-relaxed transition-all duration-150 ${cls}`}
                  >
                    <span className="font-mono text-xs mr-2 opacity-50">{String.fromCharCode(65 + i)}.</span>
                    {opt}
                  </button>
                );
              })}
            </div>

            {selected !== null && (
              <div className="rounded-xl bg-zinc-800/60 border border-zinc-700/50 px-4 py-3 mb-5">
                <p className="text-xs text-zinc-500 mb-1">解説</p>
                <p className="text-sm text-zinc-300 leading-relaxed">{q.explanation}</p>
              </div>
            )}

            {selected !== null && (
              <button
                onClick={next}
                className="w-full py-2.5 text-sm bg-violet-600 hover:bg-violet-500 text-white rounded-xl transition-colors"
              >
                {current + 1 >= questions.length ? '結果を見る' : '次の問題'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
