import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'タスク管理 — シンプルToDoアプリ',
  description: 'タスクの追加・完了・削除・備考管理ができるシンプルなToDoアプリ。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${inter.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-[#080809] text-zinc-100 antialiased font-[var(--font-inter)]">
        {children}
      </body>
    </html>
  );
}
