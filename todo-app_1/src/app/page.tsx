"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";

type Task = {
  id: string;
  text: string;
  done: boolean;
  createdAt: number;
};

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "done">("all");
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("tasks");
    if (saved) setTasks(JSON.parse(saved));
  }, []);

  useEffect(() => {
    if (mounted) localStorage.setItem("tasks", JSON.stringify(tasks));
  }, [tasks, mounted]);

  const addTask = () => {
    const text = input.trim();
    if (!text) return;
    setTasks((prev) => [
      { id: crypto.randomUUID(), text, done: false, createdAt: Date.now() },
      ...prev,
    ]);
    setInput("");
    inputRef.current?.focus();
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const filtered = tasks.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  const doneCount = tasks.filter((t) => t.done).length;
  const progress = tasks.length === 0 ? 0 : (doneCount / tasks.length) * 100;

  return (
    <main className={styles.main}>
      {/* Progress bar */}
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <h1 className={styles.title}>タスク</h1>
          {tasks.length > 0 && (
            <p className={styles.subtitle}>
              {doneCount} / {tasks.length} 完了
            </p>
          )}
        </header>

        {/* Input */}
        <div className={styles.inputWrapper}>
          <input
            ref={inputRef}
            type="text"
            className={styles.input}
            placeholder="新しいタスクを追加..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTask()}
            maxLength={100}
          />
          <button
            className={styles.addBtn}
            onClick={addTask}
            disabled={!input.trim()}
            aria-label="タスクを追加"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M8 1v14M1 8h14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>
        </div>

        {/* Filter tabs */}
        {tasks.length > 0 && (
          <div className={styles.filters}>
            {(["all", "active", "done"] as const).map((f) => (
              <button
                key={f}
                className={`${styles.filterBtn} ${filter === f ? styles.filterActive : ""}`}
                onClick={() => setFilter(f)}
              >
                {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
              </button>
            ))}
          </div>
        )}

        {/* Task list */}
        <ul className={styles.list}>
          {filtered.length === 0 && (
            <li className={styles.empty}>
              {tasks.length === 0
                ? "タスクを追加してみましょう"
                : "該当するタスクがありません"}
            </li>
          )}
          {filtered.map((task) => (
            <li key={task.id} className={`${styles.task} ${task.done ? styles.taskDone : ""}`}>
              <button
                className={`${styles.checkbox} ${task.done ? styles.checkboxDone : ""}`}
                onClick={() => toggleTask(task.id)}
                aria-label={task.done ? "未完了に戻す" : "完了にする"}
              >
                {task.done && (
                  <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                    <path d="M1 4l3 3 5-6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                )}
              </button>
              <span className={styles.taskText}>{task.text}</span>
              <button
                className={styles.deleteBtn}
                onClick={() => deleteTask(task.id)}
                aria-label="削除"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M1 1l10 10M11 1L1 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Clear done */}
        {doneCount > 0 && (
          <button
            className={styles.clearBtn}
            onClick={() => setTasks((prev) => prev.filter((t) => !t.done))}
          >
            完了済みを削除 ({doneCount})
          </button>
        )}
      </div>
    </main>
  );
}
