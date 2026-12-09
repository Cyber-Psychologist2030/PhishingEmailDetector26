# Project memory

## Product intent & audience

- **PhishGuard**: educational phishing email detector that explains the psychology behind manipulation tactics, not just detection.
- Target audience: general users, learners; tied to a Cyber Psychology student project (footer: "Built by a Cyber Psychology student | For learning only").
- Pakistan-focused examples (JazzCash, Easypaisa, NADRA, FIA, HEC).

## Brand personality & voice

- Educational, reassuring, plain-language psychology explanations (e.g. "amygdala hijack", "Milgram effect" explained simply).
- Tone: helpful guide, not alarmist.

## Visual design & UX direction

- **Ocean blues color scheme** (user-requested change from original white/grey): very light blue page background, white cards with soft blue tint and border, deep navy text, ocean-blue primary "Check Email" button with matching links and bar fills.
- Risk colors tuned to palette while staying distinguishable: teal-green (Safe), warm amber (Suspicious), coral red (Dangerous).
- Layout: header → demo buttons → input card (sender, subject, body, optional link) → result card with animated score circle + trick list + psychology explanations + advice box → horizontal breakdown bars → 4-card Learn section (Urgency, Fear, Authority, Greed) → footer.
- Mobile responsive; animated bar fills; results hidden until "Check Email" clicked.

## Decisions, constraints & rationale

- Built with plain HTML/CSS/JS (`index.html`, `style.css`, `script.js`), despite the Vite+React template; files kept separate and beginner-friendly with comments.
- To work with Vite's bundler, `script.js` is loaded as a module so the build bundles it correctly.
- Scoring logic in lowercase-matched keyword categories: Urgency +15, Fear +15, Authority +10, Greed +15, Suspicious link +25 (shorteners, http://, IP hosts, misspelled domains), sender mismatch +20; capped at 100; thresholds 0–30 Safe, 31–60 Suspicious, 61–100 Dangerous.
- Empty input triggers "Please paste email first" alert.
- Three demo auto-fill buttons: Safe Example, JazzCash Scam, Prize Scam (run check on fill).
- Bar fill colors are set inline from JavaScript, so palette changes must update both stylesheet and JS color values.

## Open questions & assumptions

- Long-term whether to migrate to React components or stay plain JS is unresolved; currently plain files within Vite.
- Scoring keywords are a fixed hand-authored list; no ML or heuristic expansion yet.
- Assumed single-page, client-only app (no backend, no email parsing of raw headers).
- Whether the user wants further palette iterations (the "ocean blues" direction was chosen from options) is unconfirmed.