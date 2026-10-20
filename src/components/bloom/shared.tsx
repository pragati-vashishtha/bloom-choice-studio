import { Link, useRouterState } from '@tanstack/react-router';
import { ArrowUpRight, ArrowRight, Menu, X, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import bloomLogo from '@/assets/bloom-logo.webp.asset.json';
export function BloomMark() { return <img src={bloomLogo.url} alt="" width="48" height="48" className="bloom-mark"/>; }
export function SiteHeader() {
  const [open, setOpen] = useState(false); const path = useRouterState({ select: s => s.location.pathname });
  return <header className="site-header no-print"><div className="page-width header-inner"><Link to="/" className="brand" onClick={() => setOpen(false)}><BloomMark/><span>Bloom <span className="brand-light">Ardochsho</span><small>DECISION STUDIO</small></span></Link><nav aria-label="Main navigation" className={open ? 'main-nav is-open' : 'main-nav'}>{([{ to: '/', name: 'Overview' }, { to: '/how-it-works', name: 'How it works' }, { to: '/sample-report', name: 'Sample report' }, { to: '/pricing', name: 'Pricing' }, { to: '/architecture', name: 'Architecture' }] as const).map(l => <Link key={l.to} to={l.to} className={path === l.to ? 'nav-link active' : 'nav-link'} onClick={() => setOpen(false)}>{l.name}</Link>)}</nav><Button asChild className="header-cta"><Link to="/decision">Try free <ArrowUpRight/></Link></Button><Button variant="ghost" size="icon" className="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</Button></div></header>;
}
export function SiteFooter() { return <footer className="site-footer no-print"><div className="page-width footer-inner"><Link to="/" className="footer-brand"><BloomMark/><span>Better decisions. A little more bloom.</span></Link><div><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><span>© {new Date().getUTCFullYear()} Bloom Ardochsho</span></div></div></footer>; }
export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) { return <div className="page-intro"><span className="eyebrow"><Sparkles size={13}/>{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>; }
export function StartButton({ text = 'Start your decision' }: { text?: string }) { return <Button asChild size="lg"><Link to="/decision">{text}<ArrowRight/></Link></Button>; }
export function pageHead(title: string, description: string) { return { meta: [{ title: `${title} · Bloom Decision Studio` }, { name: 'description', content: description }, { property: 'og:title', content: `${title} · Bloom Decision Studio` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }; }
export function FAQ() { return <div className="faq-list">{[
  ['Is this an AI-generated recommendation?', 'No. The studio uses transparent weighted calculations based on the ratings and priorities you provide. It does not call an external AI service.'],
  ['What is included in the free preview?', 'You can compare 2–5 options, view weighted scores and a recommendation, and copy or print your decision preview.'],
  ['Can I buy a full report now?', 'Not yet. The proposed full-report price is ₹299. Razorpay checkout and verified paid report fulfillment must be configured before purchases are available.'],
  ['Is my decision data stored?', 'No. Your entries stay in memory in this browser tab and are cleared when you refresh or close it. Nothing is sent to a decision analysis service.'],
].map(([q, a]) => <details key={q}><summary>{q}<span>+</span></summary><p>{a}</p></details>)}</div>; }
