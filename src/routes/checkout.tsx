import { createFileRoute, Link } from '@tanstack/react-router';
import { ShieldCheck, ArrowLeft, ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageIntro, pageHead } from '@/components/bloom/shared';
import { REPORT_PRICE } from '@/lib/decision';
import { availableCheckoutUrl } from '@/lib/payment-config';
export const Route = createFileRoute('/checkout')({ head: () => pageHead('Full report checkout', 'A proposed ₹299 full decision report with Razorpay checkout awaiting merchant configuration.'), component: Checkout });
function Checkout() {
 const url = availableCheckoutUrl();
 return <main className="page-width content-page"><PageIntro eyebrow="BLOOM DECISION STUDIO · FULL REPORT" title={url ? 'Your next step toward clarity.' : 'A little more clarity, coming soon.'} description={`Proposed ₹${REPORT_PRICE} one-time full-report offer. ${url ? 'Continue to Razorpay to review the merchant’s payment details before paying.' : 'Razorpay checkout and verified report delivery are not yet configured.'}`}/><div className="prose"><div className="report-notice"><ShieldCheck size={18}/><p>{url ? 'Payment is handled on Razorpay. Returning here does not confirm payment or unlock a report.' : 'No payment is collected here. No paid access is granted.'}</p></div><h2>{url ? 'Before you pay' : 'Before purchases open'}</h2><p>{url ? 'Confirm the ₹299 amount, seller name, final report inclusions, delivery timing, and refund terms on the merchant checkout. The studio never treats a redirect as payment verification.' : 'A merchant-owned Razorpay payment link for ₹299 INR, verified payment confirmation, paid-report fulfillment, tax handling, final purchase terms, and dedicated support must be set up. The free preview works now.'}</p></div><div className="form-actions">{url ? <Button asChild><a href={url} rel="noopener noreferrer">Buy Now · ₹{REPORT_PRICE}<ArrowUpRight/></a></Button> : <Button disabled>Buy Now · ₹{REPORT_PRICE} · unavailable</Button>}<Button asChild variant="outline"><Link to="/decision"><ArrowLeft/>Try the free preview</Link></Button></div></main>;
}
