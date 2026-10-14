import { createFileRoute } from '@tanstack/react-router';
import { FullReport } from '@/components/bloom/full-report';
import { sampleDecision } from '@/lib/decision';
import { pageHead } from '@/components/bloom/shared';
export const Route = createFileRoute('/sample-report')({ head: () => pageHead('Sample report', 'Explore a sample business decision with transparent scores and trade-offs.'), component: Sample });
function Sample() { return <FullReport decision={sampleDecision} sample/>; }
