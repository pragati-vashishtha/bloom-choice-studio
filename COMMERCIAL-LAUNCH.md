# Bloom Decision Studio: commercial launch checklist

## Working now
- Browser-only decision form for 2–5 options, relative weights, transparent scores, affordability checks, risk/trade-off notes, editable inputs, copy and print/save-as-PDF.
- Free sample and free preview. No database, accounts, AI APIs, or stored decision inputs.
- Branding inspected on https://bloomardochsho.in/; public logo reused through Lovable Assets. Inter and Playfair Display, cream #FCFAF4, gold #8F6B25, text #2B2621 / #5A5147, border #E5E7EB.

## Razorpay configuration (not active)
1. Create/verify the merchant's Razorpay account and create a merchant-owned payment link for INR 299. Confirm tax treatment and the exact product being sold.
2. Set the public `VITE_RAZORPAY_PAYMENT_LINK_URL` environment value to that HTTPS Razorpay link. Only Razorpay-owned supported hosts are accepted. This is a public URL, not a secret key.
3. Before enabling the link, implement verified payment confirmation and paid report fulfillment in a secure service outside this browser-only first version. Browser callbacks, URL parameters and redirects are never proof of payment.
4. Never put a Razorpay secret or webhook secret in frontend code. A future SDK/order integration needs secure server-side order creation, signature verification, and webhook handling.
5. Test cancellation, failed payment, successful verification, duplicate callbacks, refunds, and delivery before accepting real money.

## Product, support, legal
- Finalize paid report content: deeper paid analysis/delivery is not implemented in this first version.
- Confirm dedicated support address. The public brand contact is reused as a mail draft destination; email sending depends on the visitor's mail app.
- Finalize legal seller identity, jurisdiction, delivery timing, tax handling, cancellation/refund terms, and privacy disclosures before sale.
- This app does not modify or redeploy the existing main website.
