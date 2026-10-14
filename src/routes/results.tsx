import { createFileRoute } from '@tanstack/react-router';
import { useStudio } from '@/components/bloom/studio-context';
import { FullReport } from '@/components/bloom/full-report';
import { PageIntro, StartButton, pageHead } from '@/components/bloom/shared';
export const Route = createFileRoute('/results')({ head: () => pageHead('Decision preview', 'Your weighted comparison, recommendation, and actionable next steps.'), component: Results });
function Results() { const { decision } = useStudio(); if (!decision) return <main className="page-width content-page"><PageIntro eyebrow="A FRESH START" title="Your next decision is waiting." description="No decision is open in this tab. Create a decision to see your comparison; refreshing clears previous entries."/><StartButton/></main>; return <FullReport decision={decision}/>; }
