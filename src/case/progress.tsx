"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const EXHIBITS = [
  { id: "A", title: "Identity", subtitle: "Who is this person, really?", target: "#exhibit-a" },
  { id: "B", title: "Employment records", subtitle: "Four employers, cross-checked", target: "#exhibit-b" },
  { id: "C", title: "Physical evidence", subtitle: "Projects you can inspect", target: "#exhibit-c" },
  { id: "D", title: "Forensics", subtitle: "What the code says", target: "#exhibit-d" },
  { id: "E", title: "Witness statements", subtitle: "What others say", target: "#exhibit-e" },
  { id: "F", title: "Language test", subtitle: "Five languages, one interview", target: "#exhibit-f" },
  { id: "G", title: "Final interview", subtitle: "Contact the subject", target: "#exhibit-g" },
] as const;

export type ExhibitId = (typeof EXHIBITS)[number]["id"];
export type Achievement = { id: string; title: string; description: string };

type Progress = {
  records: string[];
  exhibits: ExhibitId[];
  achievements: string[];
};

type CaseApi = Progress & {
  hydrated: boolean;
  toasts: Achievement[];
  verifyRecord: (id: string) => void;
  verifyExhibit: (id: ExhibitId) => void;
  unlock: (achievement: Achievement) => void;
  dismissToast: () => void;
  reset: () => void;
};

const STORAGE_KEY = "jm-case-file-v1";
const EMPTY: Progress = { records: [], exhibits: [], achievements: [] };
const EXHIBIT_IDS = new Set<string>(EXHIBITS.map((exhibit) => exhibit.id));

const CaseContext = createContext<CaseApi | null>(null);

const stringsFrom = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];

const withItem = <T extends string>(list: T[], item: T) =>
  list.includes(item) ? list : [...list, item];

export function CaseProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(EMPTY);
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<Achievement[]>([]);
  const unlocked = useRef(new Set<string>());

  // Saved progress is restored after mount, so the server and the first client render match.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data = JSON.parse(raw) as Record<string, unknown>;
        const saved: Progress = {
          records: stringsFrom(data.records),
          exhibits: stringsFrom(data.exhibits).filter((id): id is ExhibitId => EXHIBIT_IDS.has(id)),
          achievements: stringsFrom(data.achievements),
        };
        unlocked.current = new Set(saved.achievements);
        setProgress(saved);
      }
    } catch {
      // Storage blocked or unreadable: the investigation still works, it just won't be remembered.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Private browsing or storage disabled: nothing to do.
    }
  }, [progress, hydrated]);

  const verifyRecord = useCallback(
    (id: string) => setProgress((p) => ({ ...p, records: withItem(p.records, id) })),
    []
  );

  const verifyExhibit = useCallback(
    (id: ExhibitId) => setProgress((p) => ({ ...p, exhibits: withItem(p.exhibits, id) })),
    []
  );

  const unlock = useCallback((achievement: Achievement) => {
    if (unlocked.current.has(achievement.id)) return;
    unlocked.current.add(achievement.id);
    setProgress((p) => ({ ...p, achievements: withItem(p.achievements, achievement.id) }));
    setToasts((queue) => [...queue, achievement]);
  }, []);

  const dismissToast = useCallback(() => setToasts((queue) => queue.slice(1)), []);

  const reset = useCallback(() => {
    unlocked.current = new Set();
    setToasts([]);
    setProgress(EMPTY);
  }, []);

  const value = useMemo(
    () => ({ ...progress, hydrated, toasts, verifyRecord, verifyExhibit, unlock, dismissToast, reset }),
    [progress, hydrated, toasts, verifyRecord, verifyExhibit, unlock, dismissToast, reset]
  );

  return <CaseContext.Provider value={value}>{children}</CaseContext.Provider>;
}

export function useCase() {
  const context = useContext(CaseContext);
  if (!context) throw new Error("useCase must be used inside <CaseProvider>");
  return context;
}
