# Growth Center update

Added `/growth-center` as an additive workspace area. It reads the current user's prospect, completed website analysis, email message and follow-up sequence records through Supabase.

## Included now

- Transparent heuristic prospect prioritization. It is an opportunity triage score, not a purchase-intent prediction.
- Pipeline counts for New, Ready for Outreach, Contacted, Replied, Interested, Meeting Booked and Won.
- Operational sent/reply/failure counts and a deliverability checklist that explicitly marks DNS/reputation checks as requiring authoritative verification.
- Client-side proposal PDF export with prospect selection and editable service, scope, confirmed price, ISO currency code and timeline. The proposal is not sent automatically and does not invent payment/legal terms.
- Explicit proposal currency entry with no regional default, and amount precision that follows the selected currency's standard minor units.
- Manually recorded partial or full payments for accepted proposals, with per-currency totals and a count of distinct prospects with payment records. These are operator-entered receipts, not payment-provider transactions or verified settlements.
- User-scoped payment records protected by Row Level Security. Existing accepted proposals are not backfilled as paid.
- New route and sidebar entry; existing dashboard pages and themes remain in place.

## Deliberately not claimed as complete

The workspace does not perform authoritative SPF/DKIM/DMARC DNS checks or pause campaigns server-side. Payment totals reflect only manually entered records; the app has no payment gateway integration and cannot verify settlement, refunds, fees, or taxes. Apply migration `20261201181725_record_proposal_payments.sql` before deploying the frontend that uses the payment ledger.
