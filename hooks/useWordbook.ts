'use client';

import { useState, useEffect, useCallback } from 'react';
import type { WordEntry, CheckItem } from '@/lib/types';

const STORAGE_KEY = 'checklearn_wordbook';

export function useWordbook() {
  const [entries, setEntries] = useState<WordEntry[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setEntries(JSON.parse(raw));
    } catch {
      // ignore
    }
  }, []);

  const persist = useCallback((next: WordEntry[]) => {
    setEntries(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const saveEntry = useCallback((word: string, items: CheckItem[]) => {
    const checkedItems = items.filter(i => i.checked);
    if (checkedItems.length === 0) return;

    setEntries(prev => {
      const existing = prev.findIndex(e => e.word.toLowerCase() === word.toLowerCase());
      const entry: WordEntry = {
        id: existing >= 0 ? prev[existing].id : crypto.randomUUID(),
        word,
        items: checkedItems,
        createdAt: existing >= 0 ? prev[existing].createdAt : new Date().toISOString(),
      };
      const next = existing >= 0
        ? prev.map((e, i) => (i === existing ? entry : e))
        : [entry, ...prev];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteEntry = useCallback((id: string) => {
    setEntries(prev => {
      const next = prev.filter(e => e.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const toggleItem = useCallback((entryId: string, itemId: string) => {
    setEntries(prev => {
      const next = prev.map(e =>
        e.id === entryId
          ? { ...e, items: e.items.map(i => i.id === itemId ? { ...i, checked: !i.checked } : i) }
          : e
      );
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  return { entries, saveEntry, deleteEntry, toggleItem };
}
