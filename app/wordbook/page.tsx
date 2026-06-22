'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useWordbook } from '@/hooks/useWordbook';
import QuizModal from '@/components/QuizModal';
import type { QuizQuestion } from '@/lib/types';

export default function WordbookPage() {
  const { entries, deleteEntry } = useWordbook();
  const [quizLoading, setQuizLoading] = useState<string | null>(null);
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);

  async function startQuiz(entryId: string) {
    const entry = entries.find(e => e.id === entryId);
    if (!entry) return;
    setQuizLoading(entryId);

    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: entry.word, items: entry.items }),
      });
      const data = await res.json();
      if (data.questions) setQuiz(data.questions);
    } finally {
      setQuizLoading(null);
    }
  }

  if (entries.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-3.5rem)] text-center px-4">
        <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-5">
          <svg className="w-5 h-5 text-zinc-600" viewBox="0 0 20 20" fill="none">
            <path d="M4 4h12M4 8h12M4 12h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        </div>
        <p className="text-sm font-medium text-zinc-300 mb-1.5">単語帳はまだ空です</p>
        <p className="text-xs text-zinc-600 mb-6">単語を調べてチェックした項目が保存されます</p>
        <Link href="/" className="px-4 py-2 text-xs bg-violet-600 hover:bg-violet-500 text-white rounded-lg transition-colors">
          単語を調べる →
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-lg font-medium text-zinc-100">単語帳</h1>
          <p className="text-xs text-zinc-600 font-mono mt-0.5">{entries.length} 件保存済み</p>
        </div>
        <Link href="/" className="px-3 py-1.5 text-xs text-zinc-500 border border-zinc-800 rounded-lg hover:border-zinc-600 hover:text-zinc-300 transition-all">
          + 追加する
        </Link>
      </div>

      <div className="space-y-3">
        {entries.map(entry => (
          <div key={entry.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            {/* Entry header */}
            <div
              className="flex items-center justify-between px-5 py-4 cursor-pointer group"
              onClick={() => setExpanded(expanded === entry.id ? null : entry.id)}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-sm font-medium text-zinc-100 truncate">{entry.word}</span>
                <span className="text-[10px] font-mono text-zinc-600 flex-shrink-0">{entry.items.length}項目</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={e => { e.stopPropagation(); startQuiz(entry.id); }}
                  disabled={quizLoading === entry.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg transition-colors disabled:opacity-50"
                >
                  {quizLoading === entry.id ? (
                    <svg className="w-3 h-3 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                    </svg>
                  ) : (
                    <svg className="w-3 h-3" viewBox="0 0 16 16" fill="none">
                      <path d="M8 2a6 6 0 100 12A6 6 0 008 2zM8 6v4M8 11h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                  )}
                  クイズ
                </button>
                <button
                  onClick={e => { e.stopPropagation(); deleteEntry(entry.id); }}
                  className="p-1.5 text-zinc-700 hover:text-red-400 transition-colors rounded-lg hover:bg-red-500/10"
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                    <path d="M3 4h10M6 4V3h4v1M5 4v8a1 1 0 001 1h4a1 1 0 001-1V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                  </svg>
                </button>
                <svg
                  className={`w-3.5 h-3.5 text-zinc-600 transition-transform duration-200 ${expanded === entry.id ? 'rotate-180' : ''}`}
                  viewBox="0 0 16 16" fill="none"
                >
                  <path d="M4 6l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
            </div>

            {/* Items (collapsible) */}
            {expanded === entry.id && (
              <div className="px-5 pb-4 border-t border-zinc-800 pt-3 animate-fade-in">
                <ul className="space-y-0">
                  {entry.items.map(item => (
                    <li key={item.id} className="flex items-start gap-3 py-2.5 border-b border-zinc-800/60 last:border-0">
                      <span className="mt-0.5 flex-shrink-0 w-[16px] h-[16px] rounded-[3px] bg-violet-600/20 border border-violet-600/40 flex items-center justify-center">
                        <svg className="w-2 h-2 text-violet-400" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </span>
                      <span className="text-xs text-zinc-400 leading-relaxed">{item.text}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[10px] text-zinc-700 font-mono mt-3">
                  {new Date(entry.createdAt).toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric' })} 保存
                </p>
              </div>
            )}
          </div>
        ))}
      </div>

      {quiz && <QuizModal questions={quiz} onClose={() => setQuiz(null)} />}
    </div>
  );
}
