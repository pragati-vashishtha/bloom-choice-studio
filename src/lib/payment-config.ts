// Configure a verified provider-backed checkout and fulfillment before launch.
// Do not place a secret key here or use a success URL as proof of payment.
export const paymentConfig: { checkoutUrl: string | null } = { checkoutUrl: null };
export function availableCheckoutUrl() { const url = paymentConfig.checkoutUrl; if (!url) return null; try { const parsed = new URL(url); return parsed.protocol === 'https:' ? parsed.href : null; } catch { return null; } }
