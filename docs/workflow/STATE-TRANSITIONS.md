# State Transitions

Version: 1.0
Status: APPROVED

---

# 1. Order States

Primary lifecycle:

PENDING
→ ACCEPTED
→ PREPARING
→ READY
→ SERVED
→ BILLED
→ PAID
→ COMPLETED

Exceptional states:

REJECTED
CANCELLED
PAYMENT_FAILED

---

# 2. Order Transition Matrix

| Current State | Allowed Next States |
|---|---|
| PENDING | ACCEPTED |
| PENDING | REJECTED |
| PENDING | CANCELLED |
| ACCEPTED | PREPARING |
| ACCEPTED | CANCELLED |
| PREPARING | READY |
| PREPARING | CANCELLED |
| READY | SERVED |
| SERVED | BILLED |
| BILLED | PAID |
| PAID | COMPLETED |

No other transitions are allowed unless explicitly approved.

---

# 3. Order Cancellation

PENDING:
- Customer allowed
- Staff allowed
- Kitchen may reject

ACCEPTED:
- Customer not allowed
- Staff/kitchen restricted

PREPARING:
- Customer not allowed
- Staff/kitchen highly restricted

READY:
- Cancellation not normally allowed

SERVED:
- Cancellation not allowed

---

# 4. Order Modification

PENDING:
- Customer allowed
- Staff allowed

ACCEPTED:
- Customer not allowed
- Staff restricted

PREPARING:
- Customer not allowed
- Staff highly restricted

READY:
- Not allowed

SERVED:
- Not allowed

---

# 5. Dining Group States

Primary lifecycle:

CREATED
→ ACTIVE
→ CLOSING
→ CLOSED

Optional future/exceptional state:

EXPIRED

---

# 6. Dining Group Rules

CREATED:
- Initial customer can complete group setup.

ACTIVE:
- Customers may join with valid authentication + join code.
- Orders may be placed.

CLOSING:
- New ordering should be restricted according to closure rules.
- Outstanding financial/operational work may be resolved.

CLOSED:
- No new orders.
- Join code invalid.
- Group cannot be reactivated implicitly.

---

# 7. Table Session States

Suggested lifecycle:

CREATED
→ ACTIVE
→ BILL_REQUESTED
→ PAYMENT_PENDING
→ CLOSED

Possible exceptional states:

TRANSFERRED
EXPIRED

Transfer is primarily an event/operation and should not necessarily be treated as a terminal state.

---

# 8. Table States

Physical table states should represent operational availability.

Initial conceptual states:

AVAILABLE
OCCUPIED
ACTIVE
BILL_REQUESTED
PAYMENT_PENDING
CLOSING

Final database representation may simplify these states if derived from active sessions.

The implementation must avoid contradictory state between table and session.

---

# 9. Payment States

INITIATED
→ PENDING
→ SUCCESS

or:

PENDING
→ FAILED

or:

PENDING
→ EXPIRED

Payment state is separate from order and bill state.

---

# 10. Bill States

Conceptual lifecycle:

DRAFT
→ FINALIZED
→ PAYMENT_PENDING
→ PAID
→ CLOSED

Exceptional:

CANCELLED

Exact implementation state names may be refined during architecture/database design, but the business lifecycle must remain consistent.

---

# 11. Transition Enforcement

State transitions must be enforced by backend/domain logic.

Frontend controls are not sufficient.

Invalid transition example:

PAID
→ PREPARING

must be rejected.

Another invalid transition:

SERVED
→ PENDING

must be rejected.

---

# 12. Auditability

Important transitions should record:

- Who performed the action
- Previous state
- New state
- Timestamp
- Reason where applicable
- Relevant entity
- Relevant context
