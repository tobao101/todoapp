import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Link from 'next/link';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'Checklearn — 調べるだけで、覚えられる。',
  description: '単語を入力するだけ。AIが構造化して解説し、チェックした内容が自動で記憶になる学習アプリ。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#080809] text-zinc-100 antialiased font-[var(--font-inter)]">
        <nav className="fixed top-0 inset-x-0 z-50 h-14 flex items-center justify-between px-6 border-b border-zinc-900 bg-[rgba(8,8,9,0.85)] backdrop-blur-xl">
          <Link href="/" className="text-sm font-semibold tracking-tight">
            Check<span className="text-violet-400">learn</span>
          </Link>
          <div className="flex items-center gap-1">
            <Link
              href="/"
              className="px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 rounded-lg transition-colors"
            >
              ホーム
            </Link>
            <Link
              href="/wordbook"
              className="px-3 py-1.5 text-xs text-zinc-500 hover:text-zinc-300 rounded-lg transition-colors"
            >
              単語帳
            </Link>
          </div>
        </nav>
        <main className="flex-1 pt-14">{children}</main>
      </body>
    </html>
  );
}
