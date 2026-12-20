"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

type WritingState = {
  isOpen: boolean;
  activeId: string | null;
  open: (id?: string) => void;
  close: () => void;
  select: (id: string) => void;
};

const Ctx = createContext<WritingState | null>(null);

export function WritingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [activeId, setActive] = useState<string | null>(null);
  const open = useCallback((id?: string) => {
    if (id) setActive(id);
    setOpen(true);
  }, []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ isOpen, activeId, open, close, select: setActive }), [isOpen, activeId, open, close]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useWriting(): WritingState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useWriting must be used inside <WritingProvider>");
  return v;
}
