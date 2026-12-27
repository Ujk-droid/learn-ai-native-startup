# Step 1 Notes — Your Founder Workspace

## 1. Venture skeleton and founder bio
- Created `venture/` skeleton (no commit/push):
  - `venture/CLAUDE.md` (26 lines): company = **Ledger Desk (working name)** (bookkeeping and monthly close for small businesses and retailers), aligned with the TechExaVision direction (no personal details/secrets). Records session rules (no commit/push; no real names/contact details/customer data; no keys in files; notes in each step's `NOTES.md`) and the three AI roles (co-founder, developer, domain expert) with decision/commit ownership.
  - `venture/AGENTS.md`: one line telling Codex to read and follow `venture/CLAUDE.md`.
  - `venture/docs/decision-log.md`: table with required columns (date, decision, options considered, who decided, why, evidence, what would change it) plus the first dated decision row (2026-12-27).
  - `venture/evidence/.gitkeep`: empty anonymized-evidence folder placeholder.
- Created `venture/founder-bio.md`: one-page, grounded founder bio for the Ledger Desk guided path (solo founder, founder-owned core/two faces, current stage = Step 1 in progress, no product/prototype/deployment/interviews/pilot/revenue yet). States AI is domain expert for now and a qualified human bookkeeping/accounting professional must sign off before customers rely on rules. No invented achievements, no personal details.

## 2. Dr. Gilsdorf bio grades (Rounds 1–3)
Weakest brief part: **Context** (gave role/direction but not real starting point; would otherwise guess background, concrete TechExaVision meaning, built artifacts, audience, and whether any human expert/SME contact exists).

| Round | Clear | Specific | Honest | Evidence |
| --- | ---: | ---: | ---: | --- |
| 1 (draft) | 7.5/10 | 6.5/10 | 8.0/10 | Readable but abstract ("trusted workflow"); SME focus named but no stage/artifacts or meaning of "AI expert for now"; early/no-evidence stated but missing explicit "no product/prototype/deployment/validated problem". |
| 2 (rewrite) | 9.0/10 | 8.8/10 | 9.6/10 | Plain sections; concrete first focus (record expenses, answer book questions). Names `venture/` skeleton, decision log, evidence folder, "Step 1 in progress", founder-only; TechExaVision left generic per brief. Explicit "not yet true" list (no validated problem/interviews/design partners/pilot/revenue/production). |
| 3 (final) | 9.2/10 | 9.0/10 | 9.7/10 | Tightened sign-off ("before customers rely on them"); remaining vagueness reflects brief limits. Claims current progress only, no outcomes. |

## 3. Co-founder interview (confirmed, matches decision log)
- **Consensus:** Wedge = month-end expense categorization, receipt/invoice matching, and reconciliation for retail/SME owner-operators (5-25 staff, ~150-600 tx/month) before close; messy POS/cash/split/missing-receipt cases cause manual rework and delayed sign-off. First target = owner-operator is payer and primary approver; bookkeeper/external accountant is secondary reviewer; today exports POS/bank/paper to spreadsheets and coordinates by chat/email. Edge = founder can ship/test full-stack and agentic/MCP workflow prototypes fast (small demos/prototypes, no production accounting proof); AI drafts rules and a qualified accountant must sign off before customer reliance.
- **V1 autonomy boundary:** Autonomous only for draft/flag/match-score work on provided exports. Owner approval required for any posting, ambiguous/split-tender resolution, or tax classification. Never autonomous: sends, payments, or unredacted PII export. Accounting/tax rules and close sign-off criteria require qualified accountant confirmation before customer reliance.
- **2-week gate:** Build only if >=5 owner discovery reviews completed AND (>=2 paid-pilot commitments OR >=1 qualified accountant/bookkeeper signs off on matching rules on anonymized exports). Otherwise pause (fewer than 5 owner reviews, fewer than 2 paid-pilot commitments, or zero qualified accountant rule review).
- **3 biggest unknowns:** (1) Owners' willingness to pay/trust an AI-assisted reconciliation worker on messy real data vs manual work/existing tools (no evidence yet). (2) A qualified accountant/bookkeeper can review and sign off on matching/tax rules on anonymized fixtures within 2 weeks. (3) Access to 5+ owners and realistic messy transaction fixtures within 2 weeks (synthetic fixtures may miss real mess).

## 4. Practice
- Practice score/misses: **not yet recorded in this session**.

## 5. Reflection (what changed in my thinking)
- I narrowed from a broad "AI bookkeeping" idea to one testable wedge: month-end matching/reconciliation for retail owner-operators.
- I treated "AI expert for now" as a draft, not proof; a qualified accountant must sign off before any customer relies on the rules.
- I replaced vague momentum with a measurable 2-week gate (owner reviews + paid-pilot/qualified sign-off) so I pause instead of building on assumptions.
