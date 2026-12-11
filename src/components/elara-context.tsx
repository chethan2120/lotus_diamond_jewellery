import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type ElaraApi = {
  open: boolean;
  setOpen: (open: boolean) => void;
  pending: string | null;
  ask: (question: string) => void;
  clearPending: () => void;
};

const ElaraContext = createContext<ElaraApi | null>(null);

export function ElaraProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const api = useMemo<ElaraApi>(
    () => ({
      open,
      setOpen,
      pending,
      ask: (question: string) => {
        setOpen(true);
        setPending(question);
      },
      clearPending: () => setPending(null),
    }),
    [open, pending],
  );
  return <ElaraContext.Provider value={api}>{children}</ElaraContext.Provider>;
}

export function useElara() {
  const value = useContext(ElaraContext);
  if (!value) throw new Error("Elara is unavailable");
  return value;
}
