<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep decision calculations in a pure browser-safe module with rule tests; all recommendations must be traceable to user ratings.
- Choice studio entries live in a shared React context without persistence (refresh clears them); the Architecture Decision Studio (/architecture) persists only to browser localStorage via src/components/arch/store.ts, with pure logic in src/lib/arch.ts.
- Use lightweight CSS-only motion and semantic global styles; avoid adding motion dependencies.
- Paid checkout uses a configurable, allowlisted Razorpay-hosted Payment Link; never grant access from a browser redirect because payment verification and fulfillment require a secure service.

- Reuse verified public brand assets through Lovable Assets and keep the favicon derived from the same logo; the main website remains untouched.
