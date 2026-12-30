import { useEffect } from "react";
import { create } from "zustand";
import { isModuleId, MODULES } from "./curriculum.ts";

export const PASS_SCORE = 75;
const KEY = "nucleus-progress";

interface Progress {
  read: string[];
  quizBest: Record<string, number>;
}

interface ProgressStore extends Progress {
  temporary: boolean;
  markRead: (id: string) => void;
  setQuiz: (id: string, score: number) => void;
  reset: () => void;
}

const empty: Progress = { read: [], quizBest: {} };

function validScore(value: unknown): value is number {
  return typeof value === "number" && value >= 0 && value <= 100;
}

// Keep the original Zustand snapshot format. Only known lesson IDs can count.
export function decodeProgress(raw: string | null): Progress {
  if (!raw) return empty;
  try {
    const saved = JSON.parse(raw);
    if (saved?.version !== 0 || !saved.state) return empty;
    const { read, quizBest } = saved.state;
    const result: Progress = { read: [], quizBest: {} };
    for (const { id } of MODULES) {
      if (Array.isArray(read) && read.includes(id)) result.read.push(id);
      if (validScore(quizBest?.[id])) result.quizBest[id] = quizBest[id];
    }
    return result;
  } catch {
    return empty;
  }
}

export const useProgress = create<ProgressStore>((set, get) => {
  function save(data: Progress) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ state: data, version: 0 }));
      set({ ...data, temporary: false });
    } catch {
      set({ ...data, temporary: true });
    }
  }

  return {
    ...empty,
    temporary: false,
    markRead(id) {
      const { read, quizBest } = get();
      if (isModuleId(id) && !read.includes(id)) save({ read: [...read, id], quizBest });
    },
    setQuiz(id, score) {
      if (!isModuleId(id) || !validScore(score)) return;
      const { read, quizBest } = get();
      if (score > (quizBest[id] ?? -1)) save({ read, quizBest: { ...quizBest, [id]: score } });
    },
    reset: () => save(empty),
  };
});

// Wait for hydration before reading device-specific data. Keep other tabs in sync.
export function useProgressSync() {
  useEffect(() => {
    function sync() {
      try {
        useProgress.setState(decodeProgress(localStorage.getItem(KEY)));
      } catch {
        useProgress.setState({ temporary: true });
      }
    }
    function onStorage(event: StorageEvent) {
      if (event.key === KEY || event.key === null) sync();
    }
    sync();
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
}

export function moduleComplete(id: string, read: string[], quizBest: Record<string, number>) {
  return read.includes(id) || (quizBest[id] ?? 0) >= PASS_SCORE;
}

export function useCourse() {
  const { read, quizBest } = useProgress();
  const finished = MODULES.filter((lesson) => moduleComplete(lesson.id, read, quizBest));
  const next = MODULES.find((lesson) => !finished.includes(lesson));
  return {
    finished,
    next,
    quizBest,
    started: finished.length > 0 || Object.keys(quizBest).length > 0,
  };
}
