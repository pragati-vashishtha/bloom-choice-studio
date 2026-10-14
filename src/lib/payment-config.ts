/**
 * Razorpay-hosted Payment Link integration point (no SDK or private key).
 * Set VITE_RAZORPAY_PAYMENT_LINK_URL to a merchant-owned ₹299 INR link only
 * after configuring verified fulfillment, purchase terms, and tax handling.
 * Never grant paid access based on a redirect or query string.
 */
export const paymentConfig = {
  provider: 'razorpay' as const,
  paymentLinkUrl: import.meta.env['VITE_RAZORPAY_PAYMENT_LINK_URL'] as string | undefined,
};
export function validateRazorpayLink(value: string | undefined): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    const trustedHost = url.hostname === 'rzp.io' || url.hostname === 'rzp.in' || url.hostname === 'razorpay.com' || url.hostname === 'pages.razorpay.com';
    if (url.protocol !== 'https:' || !trustedHost || url.username || url.password || url.port) return null;
    return url.href;
  } catch { return null; }
}
export function availableCheckoutUrl() { return validateRazorpayLink(paymentConfig.paymentLinkUrl); }
