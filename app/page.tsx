'use client';

import { useState, useRef, useCallback } from 'react';
import type { CheckItem as CheckItemType } from '@/lib/types';
import CheckItem from '@/components/CheckItem';
import Toast from '@/components/Toast';
import { useWordbook } from '@/hooks/useWordbook';

const EXAMPLE_WORDS = ['dependency injection', 'SOLID原則', 'バーンレート', 'マイクロサービス', '冪等性', 'OKR'];

export default function Home() {
  const [input, setInput] = useState('');
  const [word, setWord] = useState('');
  const [items, setItems] = useState<CheckItemType[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [toastKey, setToastKey] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { saveEntry } = useWordbook();

  const checkedCount = items.filter(i => i.checked).length;

  const explain = useCallback(async (w?: string) => {
    const target = (w ?? input).trim();
    if (!target) return;
    setLoading(true);
    setError('');
    setItems([]);
    setWord(target);

    try {
      const res = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word: target }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setItems(data.items.map((it: { id: string; text: string }) => ({ ...it, checked: false })));
    } catch (e) {
      setError(e instanceof Error ? e.message : '取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [input]);

  function toggle(id: string) {
    setItems(prev => prev.map(i => i.id === id ? { ...i, checked: !i.checked } : i));
  }

  function save() {
    if (checkedCount === 0) return;
    saveEntry(word, items);
    setToastKey(k => k + 1);
  }

  function reset() {
    setItems([]);
    setWord('');
    setInput('');
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col">
      {/* Hero / Input */}
      <section className="flex flex-col items-center justify-center px-4 py-20 text-center">
        {!word && (
          <>
            <p className="text-[10px] tracking-widest text-zinc-600 uppercase mb-6 font-mono">AI-powered learning</p>
            <h1 className="text-4xl sm:text-5xl font-medium tracking-tight text-zinc-100 mb-4 leading-tight">
              調べるだけで、<br className="sm:hidden" />
              <span className="text-violet-400">覚えられる。</span>
            </h1>
            <p className="text-sm text-zinc-500 max-w-sm mb-10 leading-relaxed">
              単語を入力するだけ。AIが構造化して解説し、<br />
              チェックした内容が自動で記憶になる。
            </p>
          </>
        )}

        <div className="w-full max-w-xl">
          <form onSubmit={e => { e.preventDefault(); explain(); }} className="flex gap-2">
            <input
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="単語を入力..."
              className="flex-1 bg-zinc-900 border border-zinc-800 focus:border-violet-600/60 outline-none rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 transition-colors font-mono"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="px-5 py-3 bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-colors whitespace-nowrap"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"/>
                  </svg>
                  生成中
                </span>
              ) : '解説する'}
            </button>
          </form>

          {!word && (
            <div className="flex flex-wrap gap-2 justify-center mt-5">
              {EXAMPLE_WORDS.map(w => (
                <button
                  key={w}
                  onClick={() => { setInput(w); explain(w); }}
                  className="px-3 py-1.5 text-xs font-mono text-zinc-500 border border-zinc-800 rounded-lg hover:border-zinc-600 hover:text-zinc-300 transition-all"
                >
                  {w}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Error */}
      {error && (
        <div className="max-w-xl mx-auto w-full px-4 -mt-8 mb-8">
          <div className="bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-sm text-red-400">{error}</div>
        </div>
      )}

      {/* Skeleton */}
      {loading && (
        <div className="max-w-xl mx-auto w-full px-4 -mt-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-3">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-[18px] h-[18px] rounded bg-zinc-800 animate-pulse flex-shrink-0" />
                <div className="h-3 rounded bg-zinc-800 animate-pulse" style={{ width: `${55 + (i % 3) * 15}%`, animationDelay: `${i * 80}ms` }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Result */}
      {items.length > 0 && (
        <div className="max-w-xl mx-auto w-full px-4 -mt-8 pb-20 animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div>
                <p className="text-[10px] text-zinc-600 font-mono mb-0.5 uppercase tracking-wider">解説</p>
                <p className="text-sm font-medium text-zinc-100">{word}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-zinc-600">{checkedCount} / {items.length}</span>
                {checkedCount > 0 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {checkedCount}項目
                  </span>
                )}
              </div>
            </div>

            <ul className="px-5">
              {items.map((item, i) => (
                <div key={item.id} className="animate-slide-up" style={{ animationDelay: `${i * 45}ms` }}>
                  <CheckItem item={item} onToggle={toggle} />
                </div>
              ))}
            </ul>

            <div className="flex items-center justify-between px-5 py-4 border-t border-zinc-800">
              <button onClick={reset} className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors">
                ← 別の単語を調べる
              </button>
              <button
                onClick={save}
                disabled={checkedCount === 0}
                className="flex items-center gap-1.5 px-4 py-2 text-xs bg-violet-600 hover:bg-violet-500 disabled:opacity-30 disabled:cursor-not-allowed text-white rounded-lg transition-colors font-medium"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 16 16" fill="none">
                  <path d="M8 2v8M5 7l3 3 3-3M3 13h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                単語帳に保存
              </button>
            </div>
          </div>

          <div className="mt-3 h-1 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-violet-600 rounded-full transition-all duration-500"
              style={{ width: `${items.length ? (checkedCount / items.length) * 100 : 0}%` }}
            />
          </div>
          <p className="text-center text-[10px] text-zinc-700 mt-1.5 font-mono">
            理解度 {items.length ? Math.round((checkedCount / items.length) * 100) : 0}%
          </p>
        </div>
      )}

      <Toast key={toastKey} message="単語帳に保存しました" show={toastKey > 0} />
    </div>
  );
}
