# RESTAURANT QR ORDERING SYSTEM

# BILLING ARCHITECTURE

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

The system manages restaurant billing and operational bill closure.

The system does NOT process customer payments.

Actual payment occurs directly between the customer and the hotel/restaurant.

The application is responsible for:

- Calculating the authoritative bill.
- Displaying the bill.
- Allowing customers to request the bill.
- Tracking bill status.
- Allowing authorized staff/manager to confirm that payment was received by the hotel/restaurant.
- Closing the applicable bill.
- Closing the applicable dining session when all closure conditions are satisfied.
- Maintaining appropriate audit records.

---

# 2. PAYMENT BOUNDARY

The application has NO online payment gateway integration in the MVP.

The application does NOT:

- Process UPI payments.
- Process card payments.
- Process online wallet payments.
- Process bank payments.
- Connect to Razorpay.
- Connect to Stripe.
- Connect to PayPal.
- Process payment-provider webhooks.
- Verify online payment transactions.
- Store card information.
- Store UPI credentials.
- Store payment-provider credentials.
- Process customer financial transactions.

The customer pays the hotel/restaurant directly.

---

# 3. MVP PAYMENT PRINCIPLE

The MVP payment flow is:

CUSTOMER RECEIVES BILL

↓

CUSTOMER PAYS HOTEL/RESTAURANT DIRECTLY

↓

AUTHORIZED STAFF/MANAGER CONFIRMS PAYMENT

↓

SYSTEM RECORDS PAYMENT CONFIRMATION

↓

BILL MAY PROCEED TO CLOSURE

↓

SESSION MAY PROCEED TO CLOSURE

The application does not verify how the customer actually transferred money.

---

# 4. PAYMENT METHOD

The MVP does not require the application to know the payment method.

The customer may pay using:

- Cash
- UPI
- Card
- Bank transfer
- Other restaurant-supported methods

These transactions happen outside the application.

The application records only the operational fact:

"Authorized restaurant staff/manager confirmed that payment was received."

---

# 5. BILL LIFECYCLE

The conceptual lifecycle is:

ACTIVE ORDERS

↓

BILL REQUESTED

↓

BILL CALCULATED / GENERATED

↓

CUSTOMER PAYS HOTEL/RESTAURANT DIRECTLY

↓

STAFF/MANAGER CONFIRMS PAYMENT

↓

BILL CLOSED

↓

SESSION CLOSURE EVALUATED

↓

SESSION CLOSED WHEN ALL CONDITIONS ARE SATISFIED

---

# 6. BILL STATES

Recommended bill states:

OPEN

BILL_REQUESTED

READY_FOR_CLOSURE

PAID

CLOSED

The exact enum names may vary during implementation, but the business meaning must remain consistent.

---

# 7. BILL OPEN

OPEN means:

- The dining session is active.
- Orders may still be created if allowed.
- The bill has not been requested/finalized for closure.

The exact ability to create new orders depends on the session/order state rules.

---

# 8. BILL REQUESTED

BILL_REQUESTED means:

The customer has requested the bill.

Requesting the bill does NOT automatically:

- Close the bill.
- Close the session.
- Cancel active orders.
- Mark payment as received.
- Prevent the backend from resolving outstanding billable orders.

---

# 9. BILL REQUEST WHILE ORDERS ARE PREPARING

A customer may request the bill while an order is still:

ACCEPTED

or

PREPARING

The system must NOT close the session at this point.

The system must continue tracking the unresolved order.

Once the order becomes billable according to the approved business rules, it may be included in the authoritative bill.

---

# 10. BILLABLE ORDERS

The bill must include all applicable billable orders belonging to the relevant:

- Dining group
- Table session
- Customer/session relationship

according to the approved billing rules.

The system must not accidentally include orders belonging to another dining group or restaurant.

---

# 11. MULTIPLE ORDERS

A customer may create multiple orders during one active dining session.

Example:

Customer A

Order 1
Order 2
Order 3

All eligible billable orders must be included according to their state and the applicable billing rules.

---

# 12. MULTIPLE CUSTOMERS

A dining group may contain multiple authenticated customers.

Example:

Dining Group G1

Customer A
Customer B
Customer C
Customer D

Each customer may create their own orders.

The billing system must be able to aggregate the applicable orders belonging to the same dining group/session.

---

# 13. MULTIPLE TABLES

A large dining group may occupy multiple tables.

Example:

Dining Group G1

    ├── Table 4
    ├── Table 5
    ├── Table 6
    └── Table 7

Each table may have its own table session/order activity while remaining part of the same dining group.

---

# 14. COMBINED BILLING

Staff/Manager may combine eligible table sessions belonging to the same dining group into one bill.

Example:

Dining Group G1

Table 4 → ₹500

Table 5 → ₹800

Table 6 → ₹650

Combined Bill → ₹1,950

The backend must calculate the combined total.

The client must never be trusted to provide the final combined amount.

---

# 15. COMBINED BILL VALIDATION

Before combining sessions, the backend must verify:

- All sessions exist.
- All sessions belong to the same restaurant.
- All sessions belong to the same dining group.
- Sessions are eligible for combined billing.
- Sessions are not already closed.
- Orders are included only once.
- No unrelated session is included.

The client cannot arbitrarily combine session IDs from unrelated groups.

---

# 16. BILL CALCULATION

The backend is responsible for the authoritative bill calculation.

The backend must determine:

- Menu item price.
- Quantity.
- Subtotal.
- Applicable discounts.
- Applicable taxes.
- Other approved charges.
- Final total.

The exact pricing/tax rules are defined by the approved business requirements.

---

# 17. UNTRUSTED BILL DATA

Never trust client-provided:

- Item prices.
- Quantity.
- Subtotal.
- Discount.
- Tax.
- Total.
- Bill status.
- Payment status.

The backend must independently calculate or verify all sensitive financial values.

---

# 18. BILL FINALIZATION

A bill may be finalized only when the backend determines that the applicable billing information is sufficiently resolved.

Finalization must be protected against duplicate/concurrent requests.

The backend must ensure that:

- Orders are not accidentally omitted.
- Orders are not duplicated.
- Unrelated orders are not included.
- The authoritative amount is calculated server-side.

---

# 19. BILL REQUEST DOES NOT CLOSE SESSION

The following operation:

Customer → Request Bill

does NOT mean:

Session → Closed

The session remains active until all required closure conditions are satisfied.

---

# 20. PAYMENT CONFIRMATION

The customer does not directly mark the bill as paid.

Only an authorized:

STAFF

or

MANAGER

may confirm payment received by the hotel/restaurant.

Conceptually:

POST /bills/{id}/confirm-payment

The backend must validate:

- Authenticated user.
- Correct restaurant.
- Authorized role.
- Bill exists.
- Bill is eligible for payment confirmation.
- Bill has not already been confirmed/closed.
- Authoritative bill amount is valid.

---

# 21. PAYMENT CONFIRMATION MEANING

Payment confirmation means:

"An authorized restaurant staff/manager has confirmed that the customer paid the restaurant."

It does NOT mean:

"An external payment provider confirmed an online transaction."

---

# 22. PAYMENT CONFIRMATION DATA

The application may record:

- Bill ID.
- Session ID.
- Dining group ID where applicable.
- Confirmed by user ID.
- Confirmation timestamp.
- Confirmation action.
- Authoritative bill amount at the time of confirmation.

The application does not need to store:

- Card numbers.
- UPI credentials.
- Bank credentials.
- Payment gateway tokens.
- Payment-provider secrets.

---

# 23. PAYMENT CONFIRMATION IS PRIVILEGED

A customer must never be able to perform:

paymentStatus = PAID

through a client-side request.

The backend must perform the authorization and state transition.

---

# 24. DUPLICATE PAYMENT CONFIRMATION

The system must prevent duplicate payment confirmation.

Example:

Staff A confirms payment.

↓

Bill becomes PAID.

↓

Staff B attempts to confirm the same bill.

↓

Backend rejects the duplicate operation.

The final state must remain consistent.

---

# 25. BILL CLOSURE

Closing a bill is an authorized business operation.

Conceptually:

Bill Finalized

↓

Customer pays restaurant

↓

Staff/Manager confirms payment

↓

Bill becomes PAID

↓

Bill becomes CLOSED when closure requirements are satisfied

The customer does not close the bill.

---

# 26. BILL CLOSURE VALIDATION

Before closing a bill, the backend must verify:

- Authenticated actor.
- Correct restaurant.
- Appropriate permission.
- Bill exists.
- Bill is in a valid state.
- Payment confirmation exists where required.
- Required billable orders are resolved.
- No conflicting operation is currently modifying the bill.

If validation fails:

The bill remains open.

---

# 27. SESSION CLOSURE

Bill closure and session closure are related but are not automatically identical operations.

After bill/payment processing, the backend must evaluate whether the dining session satisfies all session closure conditions.

Example:

Bill CLOSED

↓

Check active orders

↓

Check active table sessions

↓

Check dining group conditions

↓

Check unresolved billable activity

↓

If all conditions satisfied

↓

SESSION CLOSED

---

# 28. SESSION CLOSURE CONDITIONS

A session may be closed only when the approved business rules determine that:

- Required orders are resolved.
- Required billing is resolved.
- Payment has been confirmed where required.
- No unresolved billable activity remains.
- Applicable multi-table group conditions are satisfied.
- No conflicting active operation prevents closure.

---

# 29. MULTI-TABLE SESSION CLOSURE

For a dining group using multiple tables:

Dining Group G1

    ├── Table 4
    ├── Table 5
    ├── Table 6
    └── Table 7

The system must evaluate the complete applicable group/session state before releasing all associated tables.

A single table must not accidentally cause the entire dining group to close unless the approved business rule explicitly allows it.

---

# 30. SESSION CLOSURE EFFECTS

When a session is successfully closed:

- New customers cannot join the closed group.
- Join code becomes invalid.
- New orders are rejected.
- Active table sessions are released according to table rules.
- Tables become available for future sessions.
- Historical orders remain preserved.
- Historical billing remains preserved.
- Payment confirmation remains preserved.
- Audit records remain preserved.

---

# 31. JOIN CODE INVALIDATION

When a dining group/session closes:

The active join code must become invalid.

A previously issued join code must not allow a new customer to enter a closed dining group.

---

# 32. BILL REOPENING

The MVP should not silently reopen a closed bill.

If a closed bill requires correction:

The operation must follow an explicitly approved administrative workflow.

Do not implement ad-hoc client-side reopening.

---

# 33. BILL CONCURRENCY

The backend must protect billing operations from concurrent modification.

Examples:

Two staff members attempt to confirm payment simultaneously.

Two staff members attempt to close the same bill.

Two staff members attempt to modify the same combined bill.

The backend must re-check current state and use appropriate transactional controls.

---

# 34. BILL TRANSACTIONS

Operations involving multiple related records should be transactional.

Examples:

Bill finalization:

Validate
    ↓
Calculate
    ↓
Create/update bill
    ↓
Commit

Payment confirmation:

Validate
    ↓
Verify bill state
    ↓
Record confirmation
    ↓
Update bill state
    ↓
Commit
    ↓
Audit / notification

Session closure:

Validate
    ↓
Verify bill state
    ↓
Verify unresolved activity
    ↓
Close session
    ↓
Release applicable tables
    ↓
Commit
    ↓
Audit / notification

---

# 35. AUDIT

Important billing operations must create audit records.

Examples:

- Bill requested.
- Bill finalized.
- Payment confirmed.
- Bill closed.
- Session closed.
- Combined bill created.
- Table/session included in combined billing.

Audit data should include, where applicable:

- Actor/user ID.
- Restaurant ID.
- Bill ID.
- Session ID.
- Dining group ID.
- Action.
- Timestamp.
- Relevant state transition.

---

# 36. CUSTOMER BILL VIEW

Customers may view the bill applicable to their authorized dining group/session.

The customer must not be able to:

- View another restaurant's bill.
- View another dining group's bill.
- Modify the total.
- Mark the bill paid.
- Close the bill.
- Remove another customer's order.

---

# 37. STAFF BILL VIEW

Staff may view bills belonging to their authorized restaurant according to their role.

Staff permissions must still be evaluated server-side.

Role alone must not bypass:

- Restaurant isolation.
- Bill state.
- Session state.
- Authorization rules.

---

# 38. MANAGER BILL VIEW

Managers may have broader billing visibility within their authorized restaurant.

Managers may perform approved administrative billing operations.

All privileged operations remain subject to authorization and audit requirements.

---

# 39. PAYMENT METHOD FUTURE EXTENSION

Future versions may introduce online payment processing.

Possible future functionality:

- UPI integration.
- Card payment.
- Payment gateway.
- Payment provider verification.
- Payment webhooks.
- Refunds.
- Payment reconciliation.

These features are intentionally excluded from the MVP.

Do not implement them unless separately approved.

---

# 40. MVP PAYMENT BOUNDARY

The MVP boundary is:

GENERATE BILL

↓

CUSTOMER PAYS HOTEL/RESTAURANT DIRECTLY

↓

AUTHORIZED STAFF/MANAGER CONFIRMS PAYMENT

↓

SYSTEM RECORDS CONFIRMATION

↓

BILL CLOSURE

↓

SESSION CLOSURE WHEN ELIGIBLE

The application does not process the financial transaction itself.

---

# 41. BILLING SECURITY

Billing operations must follow:

SECURITY-ARCHITECTURE.md

Minimum requirements:

- Server-side authorization.
- Restaurant isolation.
- Input validation.
- Server-side financial calculation.
- Protected payment confirmation.
- Protected bill closure.
- Audit logging.
- Concurrency protection.
- No sensitive payment credentials.

---

# 42. BILLING AND API ARCHITECTURE

Billing APIs must follow:

API-ARCHITECTURE.md

Conceptual operations include:

POST /bills/request

GET /bills/{id}

GET /dining-groups/{id}/bill

POST /bills/{id}/finalize

POST /bills/{id}/confirm-payment

POST /bills/{id}/close

POST /sessions/{id}/close

The final route structure may vary during implementation, but the business operations must remain consistent.

---

# 43. BILLING AND STATE MACHINES

Billing behavior must follow:

STATE-MACHINES.md

The API must reject invalid billing transitions.

The application must never allow the client to arbitrarily change:

- Bill state.
- Payment state.
- Session state.

---

# 44. BILLING AND DATABASE

Billing must follow:

DATABASE-ARCHITECTURE.md

The database must protect:

- Bill relationships.
- Order relationships.
- Session relationships.
- Dining group relationships.
- Payment confirmation relationships.
- Restaurant isolation.
- Unique constraints.
- Transactional consistency.

---

# 45. REAL-TIME BILLING EVENTS

Relevant billing events may include:

BillRequested

BillUpdated

PaymentConfirmed

SessionClosed

These events must follow:

REALTIME-ARCHITECTURE.md

Real-time notifications are not authoritative.

The database remains the source of truth.

---

# 46. BILLING TESTING REQUIREMENTS

The billing system must be tested for:

- Single customer billing.
- Multiple customers in one group.
- Multiple orders.
- Multiple tables.
- Combined billing.
- Bill requested while order is preparing.
- Bill requested while multiple orders are active.
- Payment confirmation.
- Duplicate payment confirmation.
- Unauthorized payment confirmation.
- Wrong restaurant access.
- Invalid bill state.
- Invalid session state.
- Concurrent bill closure.
- Concurrent payment confirmation.
- Session closure.
- Join-code invalidation after closure.

---

# 47. BILLING CHANGE CONTROL

If a billing requirement conflicts with:

- Product requirements.
- Domain Model.
- State Machines.
- Database Architecture.
- API Architecture.
- Security Architecture.

STOP.

Document:

1. The conflict.
2. The affected billing rule.
3. The proposed solution.
4. The implementation impact.

Request human approval.

Do not silently change approved billing behavior.

---

# 48. FINAL BILLING PRINCIPLE

The MVP manages:

ORDERING

KITCHEN

TABLES

DINING GROUPS

SESSIONS

BILLS

PAYMENT CONFIRMATION

OPERATIONAL CLOSURE

The MVP does NOT manage:

ONLINE PAYMENT PROCESSING

PAYMENT GATEWAYS

PAYMENT PROVIDER WEBHOOKS

CARD DATA

UPI CREDENTIALS

---

# END OF BILLING ARCHITECTURE