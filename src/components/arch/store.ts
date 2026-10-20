import { useSyncExternalStore } from 'react';
import { emptyWorkspace, resetDemo, uid, type Workspace } from '@/lib/arch';
const KEY = 'bloom-architecture-studio-v1';
let state: Workspace = emptyWorkspace(); let loaded = false; export let storageAvailable = true;
const listeners = new Set<() => void>();
function load() {
  if (loaded || typeof window === 'undefined') return; loaded = true;
  try { const raw = window.localStorage.getItem(KEY); state = raw ? { ...emptyWorkspace(), ...JSON.parse(raw) } : resetDemo(emptyWorkspace()); if (!raw) window.localStorage.setItem(KEY, JSON.stringify(state)); }
  catch { storageAvailable = false; state = resetDemo(emptyWorkspace()); }
}
const server = emptyWorkspace();
export function useWorkspace() { return useSyncExternalStore(cb => { listeners.add(cb); return () => listeners.delete(cb); }, () => { load(); return state; }, () => server); }
export function update(fn: (w: Workspace) => Workspace, activity?: string) {
  load(); let next = fn(state); if (activity) next = { ...next, activity: [{ id: uid('act'), at: new Date().toISOString(), text: activity }, ...next.activity].slice(0, 100) };
  state = next; try { window.localStorage.setItem(KEY, JSON.stringify(state)); storageAvailable = true; } catch { storageAvailable = false; }
  listeners.forEach(l => l());
}
export function download(name: string, content: string, type: string) { const url = URL.createObjectURL(new Blob([content], { type })); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
