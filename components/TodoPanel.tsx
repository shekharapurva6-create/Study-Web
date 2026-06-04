'use client';

import { useState } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { Plus, Trash2, CheckCircle2, Circle, ListTodo } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

export default function TodoPanel() {
  const [todos, setTodos] = useLocalStorage<TodoItem[]>('focustube_todos', []);
  const [inputText, setInputText] = useState('');

  const addTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newTodo: TodoItem = {
      id: Math.random().toString(36).substring(2, 9),
      text: inputText.trim(),
      completed: false
    };

    setTodos(prev => [...prev, newTodo]);
    setInputText('');
  };

  const toggleTodo = (id: string) => {
    setTodos(prev =>
      prev.map(todo => (todo.id === id ? { ...todo, completed: !todo.completed } : todo))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos(prev => prev.filter(todo => todo.id !== id));
  };

  const completedCount = todos.filter(t => t.completed).length;

  return (
    <div className="w-full p-6 rounded-2xl border border-white/5 bg-white/2 backdrop-blur-md flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-3">
        <div className="flex items-center gap-2 text-white">
          <ListTodo className="w-4.5 h-4.5 text-violet-400" />
          <h3 className="text-sm font-semibold uppercase tracking-wider">Study Tasks</h3>
        </div>
        {todos.length > 0 && (
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/15 text-violet-400">
            {completedCount}/{todos.length} Done
          </span>
        )}
      </div>

      {/* Input Form */}
      <form onSubmit={addTodo} className="flex gap-2">
        <input
          type="text"
          placeholder="Add a task for this session..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          className="flex-1 bg-zinc-900 border border-white/10 rounded-xl py-2 px-3.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500/50"
        />
        <button
          type="submit"
          className="p-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white flex items-center justify-center cursor-pointer transition-colors active:scale-95 shrink-0"
        >
          <Plus className="w-4 h-4" />
        </button>
      </form>

      {/* Todo List */}
      {todos.length === 0 ? (
        <div className="text-slate-500 text-center py-6 text-xs">
          No tasks added yet. Write down what you want to achieve!
        </div>
      ) : (
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {todos.map((todo) => (
              <motion.div
                key={todo.id}
                initial={{ opacity: 0, height: 0, y: -5 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: 5 }}
                className={`p-2.5 rounded-xl border flex items-center justify-between gap-3 group transition-all ${
                  todo.completed
                    ? 'bg-zinc-900/20 border-white/5 opacity-55'
                    : 'bg-zinc-900/40 border-white/5'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTodo(todo.id)}
                  className="text-slate-400 hover:text-violet-400 transition-colors cursor-pointer shrink-0"
                >
                  {todo.completed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 fill-emerald-500/10" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-500 hover:text-violet-400" />
                  )}
                </button>

                <span
                  className={`text-xs text-left flex-1 break-words line-clamp-2 leading-snug text-slate-200 ${
                    todo.completed && 'line-through text-slate-500'
                  }`}
                >
                  {todo.text}
                </span>

                <button
                  type="button"
                  onClick={() => deleteTodo(todo.id)}
                  className="text-slate-500 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-white/5 cursor-pointer shrink-0"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
