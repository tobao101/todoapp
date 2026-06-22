'use client';

import { useState, useRef, useEffect } from 'react';

type Task = {
  id: string;
  title: string;
  note: string;
  completed: boolean;
  createdAt: Date;
};

type Filter = 'all' | 'active' | 'completed';

export default function TodoPage() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const saved = localStorage.getItem('todo-tasks');
      if (!saved) return [];
      return JSON.parse(saved).map((t: Task & { createdAt: string }) => ({
        ...t,
        createdAt: new Date(t.createdAt),
      }));
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState('');
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = () => {
    const title = input.trim();
    if (!title) return;
    const newTask: Task = {
      id: crypto.randomUUID(),
      title,
      note: note.trim(),
      completed: false,
      createdAt: new Date(),
    };
    setTasks(prev => [newTask, ...prev]);
    setInput('');
    setNote('');
    setShowNoteInput(false);
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const saveNote = (id: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === id ? { ...t, note: noteInput } : t))
    );
    setEditingNoteId(null);
  };

  const startEditNote = (task: Task) => {
    setEditingNoteId(task.id);
    setNoteInput(task.note);
    setExpandedId(task.id);
  };

  const filtered = tasks.filter(t => {
    if (filter === 'active') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const activeCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="min-h-screen" style={{ background: '#080809' }}>
      <div className="max-w-2xl mx-auto px-4 py-12">

        {/* Header */}
        <div className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 mb-4">
            <span style={{
              background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
              borderRadius: '12px',
              padding: '10px 14px',
              fontSize: '22px',
            }}>✓</span>
          </div>
          <h1 className="text-4xl font-bold mb-2" style={{
            background: 'linear-gradient(135deg, #e8e8e6 30%, #a78bfa)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            タスク管理
          </h1>
          <p style={{ color: '#6b7280', fontSize: '14px' }}>
            今日もひとつずつ、着実に。
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-8">
          {[
            { label: '全タスク', value: tasks.length, color: '#7c3aed' },
            { label: '未完了', value: activeCount, color: '#f59e0b' },
            { label: '完了', value: completedCount, color: '#10b981' },
          ].map(stat => (
            <div key={stat.label} style={{
              background: '#0f0f11',
              border: '1px solid #1e1e22',
              borderRadius: '14px',
              padding: '16px',
              textAlign: 'center',
            }}>
              <div style={{ fontSize: '28px', fontWeight: 700, color: stat.color }}>{stat.value}</div>
              <div style={{ fontSize: '12px', color: '#6b7280', marginTop: '2px' }}>{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Add Task */}
        <div style={{
          background: '#0f0f11',
          border: '1px solid #1e1e22',
          borderRadius: '20px',
          padding: '20px',
          marginBottom: '24px',
        }}>
          <div style={{ display: 'flex', gap: '10px', marginBottom: showNoteInput ? '12px' : '0' }}>
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && addTask()}
              placeholder="新しいタスクを入力..."
              style={{
                flex: 1,
                background: '#131316',
                border: '1px solid #2a2a32',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#e8e8e6',
                fontSize: '15px',
                outline: 'none',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = '#7c3aed')}
              onBlur={e => (e.target.style.borderColor = '#2a2a32')}
            />
            <button
              onClick={() => setShowNoteInput(v => !v)}
              title="備考を追加"
              style={{
                background: showNoteInput ? 'rgba(124,58,237,0.2)' : '#131316',
                border: `1px solid ${showNoteInput ? '#7c3aed' : '#2a2a32'}`,
                borderRadius: '12px',
                padding: '12px 14px',
                color: showNoteInput ? '#a78bfa' : '#6b7280',
                cursor: 'pointer',
                fontSize: '18px',
                transition: 'all 0.2s',
              }}
            >
              📝
            </button>
            <button
              onClick={addTask}
              style={{
                background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                border: 'none',
                borderRadius: '12px',
                padding: '12px 20px',
                color: '#fff',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '14px',
                transition: 'opacity 0.2s',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => (e.currentTarget.style.opacity = '0.85')}
              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
            >
              追加
            </button>
          </div>

          {showNoteInput && (
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="備考・メモを入力（任意）"
              rows={2}
              style={{
                width: '100%',
                background: '#131316',
                border: '1px solid #2a2a32',
                borderRadius: '12px',
                padding: '12px 16px',
                color: '#e8e8e6',
                fontSize: '14px',
                outline: 'none',
                resize: 'none',
                boxSizing: 'border-box',
                transition: 'border-color 0.2s',
              }}
              onFocus={e => (e.target.style.borderColor = '#7c3aed')}
              onBlur={e => (e.target.style.borderColor = '#2a2a32')}
            />
          )}
        </div>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          gap: '4px',
          background: '#0f0f11',
          border: '1px solid #1e1e22',
          borderRadius: '14px',
          padding: '4px',
          marginBottom: '16px',
        }}>
          {([
            { key: 'all', label: 'すべて' },
            { key: 'active', label: '未完了' },
            { key: 'completed', label: '完了済み' },
          ] as { key: Filter; label: string }[]).map(tab => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              style={{
                flex: 1,
                padding: '8px',
                border: 'none',
                borderRadius: '10px',
                background: filter === tab.key ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : 'transparent',
                color: filter === tab.key ? '#fff' : '#6b7280',
                fontWeight: filter === tab.key ? 600 : 400,
                fontSize: '13px',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Task List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {filtered.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '48px 0',
              color: '#6b7280',
            }}>
              <div style={{ fontSize: '40px', marginBottom: '12px' }}>
                {filter === 'completed' ? '🎉' : '✨'}
              </div>
              <div style={{ fontSize: '15px' }}>
                {filter === 'completed' ? '完了タスクはまだありません' :
                 filter === 'active' ? 'すべてのタスクが完了しています！' :
                 'タスクを追加してみましょう'}
              </div>
            </div>
          )}

          {filtered.map(task => (
            <div
              key={task.id}
              style={{
                background: '#0f0f11',
                border: `1px solid ${task.completed ? '#1a2e1a' : '#1e1e22'}`,
                borderRadius: '16px',
                overflow: 'hidden',
                transition: 'all 0.2s',
                opacity: task.completed ? 0.75 : 1,
              }}
            >
              <div style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Checkbox */}
                <button
                  onClick={() => toggleTask(task.id)}
                  style={{
                    width: '24px',
                    height: '24px',
                    borderRadius: '8px',
                    border: `2px solid ${task.completed ? '#10b981' : '#2a2a32'}`,
                    background: task.completed ? '#10b981' : 'transparent',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    transition: 'all 0.2s',
                    color: '#fff',
                    fontSize: '13px',
                    fontWeight: 700,
                  }}
                >
                  {task.completed && '✓'}
                </button>

                {/* Title */}
                <span style={{
                  flex: 1,
                  fontSize: '15px',
                  color: task.completed ? '#6b7280' : '#e8e8e6',
                  textDecoration: task.completed ? 'line-through' : 'none',
                  transition: 'all 0.2s',
                }}>
                  {task.title}
                </span>

                {/* Note indicator */}
                {task.note && (
                  <span style={{ fontSize: '14px', color: '#6b7280' }} title="備考あり">📝</span>
                )}

                {/* Expand button */}
                <button
                  onClick={() => setExpandedId(expandedId === task.id ? null : task.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#6b7280',
                    cursor: 'pointer',
                    fontSize: '16px',
                    padding: '4px',
                    transition: 'transform 0.2s',
                    transform: expandedId === task.id ? 'rotate(180deg)' : 'rotate(0deg)',
                  }}
                  title="詳細を表示"
                >
                  ▾
                </button>

                {/* Delete */}
                <button
                  onClick={() => deleteTask(task.id)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#6b7280',
                    cursor: 'pointer',
                    fontSize: '16px',
                    padding: '4px',
                    transition: 'color 0.2s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.color = '#ef4444')}
                  onMouseLeave={e => (e.currentTarget.style.color = '#6b7280')}
                  title="削除"
                >
                  ✕
                </button>
              </div>

              {/* Expanded: note section */}
              {expandedId === task.id && (
                <div style={{
                  borderTop: '1px solid #1e1e22',
                  padding: '14px 16px',
                  background: '#0c0c0f',
                }}>
                  <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                    備考
                  </div>

                  {editingNoteId === task.id ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      <textarea
                        value={noteInput}
                        onChange={e => setNoteInput(e.target.value)}
                        placeholder="備考を入力..."
                        rows={3}
                        autoFocus
                        style={{
                          width: '100%',
                          background: '#131316',
                          border: '1px solid #7c3aed',
                          borderRadius: '10px',
                          padding: '10px 12px',
                          color: '#e8e8e6',
                          fontSize: '14px',
                          outline: 'none',
                          resize: 'none',
                          boxSizing: 'border-box',
                        }}
                      />
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button
                          onClick={() => setEditingNoteId(null)}
                          style={{
                            background: 'transparent',
                            border: '1px solid #2a2a32',
                            borderRadius: '8px',
                            padding: '6px 14px',
                            color: '#6b7280',
                            cursor: 'pointer',
                            fontSize: '13px',
                          }}
                        >
                          キャンセル
                        </button>
                        <button
                          onClick={() => saveNote(task.id)}
                          style={{
                            background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px 16px',
                            color: '#fff',
                            cursor: 'pointer',
                            fontSize: '13px',
                            fontWeight: 600,
                          }}
                        >
                          保存
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => startEditNote(task)}
                      style={{
                        minHeight: '40px',
                        color: task.note ? '#c4c4cf' : '#3a3a44',
                        fontSize: '14px',
                        lineHeight: '1.6',
                        cursor: 'pointer',
                        borderRadius: '10px',
                        padding: '8px 10px',
                        border: '1px solid transparent',
                        transition: 'border-color 0.2s, background 0.2s',
                        whiteSpace: 'pre-wrap',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = '#2a2a32';
                        e.currentTarget.style.background = '#131316';
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'transparent';
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      {task.note || 'クリックして備考を追加...'}
                    </div>
                  )}

                  <div style={{ marginTop: '10px', fontSize: '11px', color: '#3a3a44' }}>
                    作成: {task.createdAt.toLocaleDateString('ja-JP', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer: clear completed */}
        {completedCount > 0 && (
          <div style={{ textAlign: 'center', marginTop: '24px' }}>
            <button
              onClick={() => setTasks(prev => prev.filter(t => !t.completed))}
              style={{
                background: 'transparent',
                border: '1px solid #2a2a32',
                borderRadius: '10px',
                padding: '8px 20px',
                color: '#6b7280',
                cursor: 'pointer',
                fontSize: '13px',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = '#ef4444';
                e.currentTarget.style.color = '#ef4444';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = '#2a2a32';
                e.currentTarget.style.color = '#6b7280';
              }}
            >
              完了済みを一括削除 ({completedCount}件)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
