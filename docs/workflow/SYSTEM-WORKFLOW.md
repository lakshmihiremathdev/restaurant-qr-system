# System Workflow

Version: 1.0
Status: APPROVED

---

# 1. High-Level Workflow

Customer:

SCAN QR
→ VALIDATE TABLE
→ PHONE NUMBER
→ OTP
→ CREATE/JOIN DINING GROUP
→ MENU
→ CART
→ PLACE ORDER
→ KITCHEN
→ PREPARING
→ READY
→ STAFF
→ SERVED
→ REQUEST BILL
→ PAYMENT
→ RECEIPT
→ CLOSE SESSION

---

# 2. QR Workflow

SCAN QR
↓
Extract secure table identifier
↓
Find physical table
↓
Validate QR
↓
Validate table status
↓
Check active dining group

If no active dining group:
→ Create dining group

If active dining group exists:
→ Ask whether customer wants to join
→ Require group join code
→ Authenticate customer
→ Add customer to group

---

# 3. Authentication Workflow

Enter phone number
↓
Validate input
↓
Generate OTP
↓
Send OTP
↓
Customer enters OTP
↓
Verify OTP
↓
Authenticate customer
↓
Continue to dining flow

OTP security requirements must include appropriate:
- Expiration
- Retry limits
- Rate limiting
- Attempt limits

Exact values are implementation/security decisions and must not be invented as product behavior without approval.

---

# 4. Dining Group Creation

Authenticated customer
↓
No active group found
↓
Create Dining Group
↓
Create initial table session
↓
Generate join code
↓
Add customer as group member
↓
Show group join code
↓
Customer enters menu

---

# 5. Existing Group Join

Authenticated customer
↓
Active group detected
↓
Ask:
"Join existing group?"
↓
Customer enters join code
↓
Validate join code
↓
Add customer to group
↓
Create/associate appropriate table session
↓
Show menu

Invalid code:
→ Reject join
→ Allow retry according to security limits

---

# 6. Multi-Table Workflow

Staff:

Select tables
↓
Confirm tables belong to same dining group
↓
Associate sessions/tables with dining group
↓
Generate/maintain group join code
↓
Customers may join using each table's QR + group code

Physical tables remain separate resources.

Dining Group is the logical group.

---

# 7. Menu Workflow

Customer:

MENU
↓
CATEGORY
↓
ITEM
↓
ITEM DETAILS
↓
SELECT VARIANT
↓
SELECT ADD-ONS/MODIFIERS
↓
SPECIAL INSTRUCTIONS
↓
QUANTITY
↓
ADD TO CART

---

# 8. Cart Workflow

Cart may contain multiple items.

Customer can:

- Increase quantity
- Decrease quantity
- Remove item
- Modify item
- Continue browsing

Before order creation:

- Validate menu item availability
- Validate permitted customizations
- Validate prices server-side
- Validate dining group/session
- Calculate totals server-side

---

# 9. Order Creation

Customer confirms order.

System:

Validate authenticated customer
↓
Validate active dining group
↓
Validate active table session
↓
Validate items
↓
Validate item availability
↓
Calculate authoritative prices
↓
Calculate subtotal
↓
Create order
↓
Create order items
↓
Assign order number
↓
Set status PENDING
↓
Send order to kitchen workflow

---

# 10. Kitchen Workflow

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY

Exceptional paths:

PENDING
→ REJECTED

Allowed cancellation paths depend on order state and permissions.

---

# 11. Serving Workflow

READY
↓
Staff notification/queue
↓
Staff picks up order
↓
Staff serves customer
↓
SERVED

---

# 12. Continue Ordering

After an order is served:

Customer remains in the active dining group/session.

Customer may:

MENU
→ CART
→ NEW ORDER

Multiple orders may exist during one dining session.

---

# 13. Bill Request

Customer/staff requests bill.

System:

Collect applicable completed/billable items
↓
Calculate subtotal
↓
Apply discounts
↓
Calculate taxes/GST
↓
Calculate final amount
↓
Create/finalize bill according to rules

Bill request does not automatically close the session.

---

# 14. Bill With Active Orders

If an order is still PREPARING:

The system must not falsely mark the entire dining session as completed.

Example:

Order 1 → SERVED
Order 2 → SERVED
Order 3 → PREPARING

Bill request:
→ Allowed according to billing rules
→ Session remains active
→ Order 3 remains unresolved
→ Final closure waits for required conditions

---

# 15. Individual Billing

Table/session
↓
Bill
↓
Payment
↓
Receipt
↓
Session closure when all required conditions are met

---

# 16. Combined Billing

Dining Group
↓
Collect billable amounts from multiple table sessions
↓
Create combined bill
↓
Payment
↓
Receipt
↓
Close affected sessions/group when closure requirements are satisfied

---

# 17. Online Payment

Bill
↓
Initiate payment
↓
Payment provider
↓
Backend verification
↓
Payment SUCCESS/FAILED
↓
If successful:
Generate/record receipt
↓
Continue closure workflow

Frontend success alone must never be treated as authoritative payment confirmation.

---

# 18. Counter Payment

Bill
↓
Customer selects counter payment
↓
Staff receives payment
↓
Staff verifies payment
↓
Staff records payment
↓
Payment SUCCESS
↓
Receipt
↓
Closure workflow

---

# 19. Table Transfer

Staff:

Select active session
↓
Select destination table
↓
Validate destination table
↓
Confirm transfer
↓
Update active table association
↓
Record transfer event/audit
↓
Continue same session

Do not recreate the session simply because the physical table changed.

---

# 20. Session Closure

Required conditions satisfied
↓
Finalize bill/payment
↓
Close session/group
↓
Invalidate group join code
↓
Release table
↓
Table becomes available

---

# 21. Error Principles

The system must fail safely.

Examples:

Invalid QR
→ Reject access

Disabled table
→ Reject ordering

Invalid OTP
→ Reject authentication

Invalid join code
→ Reject joining

Expired session
→ Prevent ordering

Invalid order transition
→ Reject operation

Unauthorized action
→ Reject operation

Unverified payment
→ Do not close session

---

# 22. Source of Truth

Frontend:
- User interface
- User experience
- Local state

Backend:
- Authentication
- Authorization
- Business rules
- State transitions
- Pricing
- Order totals
- Billing
- Payment verification
- Session lifecycle
- Data integrity

Database:
- Persistent source of truth
- Historical records
- Relationships
- State
- Audit data