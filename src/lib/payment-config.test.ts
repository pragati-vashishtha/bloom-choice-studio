import { describe, expect, it } from 'vitest';
import { availableCheckoutUrl, validateRazorpayLink } from './payment-config';
describe('Razorpay checkout integration point', () => {
 it('does not enable checkout without merchant setup', () => expect(availableCheckoutUrl()).toBeNull());
 it('accepts a secure Razorpay-hosted payment link', () => expect(validateRazorpayLink('https://rzp.io/l/merchant-link')).toBe('https://rzp.io/l/merchant-link'));
 it('rejects non-Razorpay destinations', () => expect(validateRazorpayLink('https://example.com/pay')).toBeNull());
 it('rejects deceptive Razorpay lookalikes', () => expect(validateRazorpayLink('https://rzp.io.example.com/pay')).toBeNull());
 it('rejects insecure checkout links', () => expect(validateRazorpayLink('http://rzp.io/l/merchant-link')).toBeNull());
});
