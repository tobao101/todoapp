'use client';

import { CheckItem as CheckItemType } from '@/lib/types';

interface Props {
  item: CheckItemType;
  onToggle: (id: string) => void;
}

export default function CheckItem({ item, onToggle }: Props) {
  return (
    <li
      className="flex items-start gap-3 py-3 border-b border-zinc-800/60 last:border-0 cursor-pointer group"
      onClick={() => onToggle(item.id)}
    >
      <span
        className={`mt-0.5 flex-shrink-0 w-[18px] h-[18px] rounded-[4px] border flex items-center justify-center transition-all duration-150 ${
          item.checked
            ? 'bg-violet-600 border-violet-600'
            : 'border-zinc-700 group-hover:border-zinc-500'
        }`}
      >
        {item.checked && (
          <svg className="w-2.5 h-2.5 text-white" viewBox="0 0 10 8" fill="none">
            <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        )}
      </span>
      <span className={`text-sm leading-relaxed select-none transition-colors duration-150 ${
        item.checked ? 'text-zinc-200' : 'text-zinc-500 group-hover:text-zinc-400'
      }`}>
        {item.text}
      </span>
    </li>
  );
}
