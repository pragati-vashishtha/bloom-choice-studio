import { createFileRoute, Link, Outlet } from '@tanstack/react-router';
import { useWorkspace, storageAvailable } from '@/components/arch/store';
import { pageHead } from '@/components/bloom/shared';
export const Route = createFileRoute('/architecture')({ head: () => pageHead('Architecture Decision Studio', 'Make better technical decisions. Document the reasoning. Reduce future complexity.'), component: ArchLayout });
const links = [{ to: '/architecture', name: 'Overview' }, { to: '/architecture/projects', name: 'Projects' }, { to: '/architecture/decisions', name: 'Decisions' }, { to: '/architecture/risks', name: 'Risks' }, { to: '/architecture/readiness', name: 'Readiness' }, { to: '/architecture/templates', name: 'Templates' }, { to: '/architecture/reports', name: 'Reports & data' }] as const;
function ArchLayout() {
  useWorkspace();
  return <main className="page-width content-page arch"><nav aria-label="Architecture studio" className="arch-nav no-print">{links.map(l => <Link key={l.to} to={l.to} activeOptions={{ exact: l.to === '/architecture' }} activeProps={{ className: 'active' }}>{l.name}</Link>)}</nav>{!storageAvailable && <p className="error-box" role="alert">Browser storage is unavailable, so changes will be lost when you leave this page. Export your data to keep it.</p>}<Outlet/></main>;
}
