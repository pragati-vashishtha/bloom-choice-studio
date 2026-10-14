import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Decision } from '@/lib/decision';
const StudioContext = createContext<{ decision: Decision | null; setDecision: (d: Decision | null) => void } | null>(null);
export function StudioProvider({ children }: { children: ReactNode }) {
  const [decision, setDecision] = useState<Decision | null>(null);
  return <StudioContext.Provider value={{ decision, setDecision }}>{children}</StudioContext.Provider>;
}
export function useStudio() { const value = useContext(StudioContext); if (!value) throw new Error('Studio provider missing'); return value; }
