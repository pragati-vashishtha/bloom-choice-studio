import type { ReactNode } from 'react';
import { DEMO_LABEL, severity, type Severity } from '@/lib/arch';
export const DemoBadge = ({ show }: { show?: boolean | undefined }) => show ? <span className="arch-badge demo">{DEMO_LABEL}</span> : null;
export const SevBadge = ({ score }: { score: number }) => { const s: Severity = severity(score); return <span className={`arch-badge sev-${s.toLowerCase()}`}>{score} · {s}</span>; };
export const Head = ({ title, desc, children }: { title: string; desc: string; children?: ReactNode }) => <div className="arch-head"><div><h1>{title}</h1><p>{desc}</p></div><div className="arch-actions no-print">{children}</div></div>;
export const Stat = ({ label, value }: { label: string; value: ReactNode }) => <div className="arch-stat"><span>{label}</span><strong>{value}</strong></div>;
export const confirmAction = (msg: string) => typeof window !== 'undefined' && window.confirm(msg);
