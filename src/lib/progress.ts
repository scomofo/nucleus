import { useEffect, useState } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type ProgressState = {
  read: string[];
  quizBest: Record<string, number>;
  markRead: (id: string) => void;
  setQuiz: (id: string, score: number) => void;
  reset: () => void;
};

export const useProgress = create<ProgressState>()(
  persist(
    (set, get) => ({
      read: [],
      quizBest: {},
      markRead: (id) => {
        if (get().read.includes(id)) return;
        set({ read: [...get().read, id] });
      },
      setQuiz: (id, score) => {
        const prev = get().quizBest[id] ?? 0;
        const next = Math.max(prev, score);
        set({ quizBest: { ...get().quizBest, [id]: next } });
        if (next >= 75) get().markRead(id);
      },
      reset: () => set({ read: [], quizBest: {} }),
    }),
    { name: "nucleus-progress", skipHydration: true },
  ),
);

export function useProgressHydrated() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    void useProgress.persist.rehydrate();
    setOk(true);
  }, []);
  return ok;
}

export function moduleComplete(id: string, read: string[], quizBest: Record<string, number>) {
  return read.includes(id) || (quizBest[id] ?? 0) >= 75;
}
