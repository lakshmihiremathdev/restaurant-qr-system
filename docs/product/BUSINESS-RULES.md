# RESTAURANT QR ORDERING SYSTEM

# BUSINESS RULES

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

This document defines the approved business rules for the Restaurant QR Ordering System.

These rules represent product decisions and must be enforced by the application.

Where a business rule affects security or authorization, the backend must enforce it independently of the frontend.

---

# 2. CORE CONCEPTS

The system must distinguish between:

- Restaurant
- Table
- Table QR
- Customer
- Customer Group
- Session
- Order
- Bill
- Staff
- Kitchen Staff
- Manager

These concepts must not be treated as interchangeable.

---

# 3. RESTAURANT

A restaurant is an independent tenant.

Every restaurant owns its own:

- Tables
- QR identifiers
- Menu
- Customers/sessions
- Orders
- Bills
- Staff
- Managers

Restaurant data must remain isolated.

---

# 4. RESTAURANT ISOLATION

A user belonging to Restaurant A must not access protected resources belonging to Restaurant B.

This must be enforced server-side.

Client-provided restaurant IDs must never be trusted by themselves.

---

# 5. TABLE

A table belongs to exactly one restaurant.

A table has:

- A unique identity.
- A restaurant association.
- An operational status.
- A QR identifier.

A table may have an active dining session.

---

# 6. TABLE QR

A QR identifies a restaurant table.

The QR must not contain sensitive information.

The QR does not itself provide administrative authorization.

Scanning a QR starts the customer access flow.

---

# 7. CUSTOMER

A customer is an authenticated individual user.

Customer authentication:

Phone number
↓
OTP
↓
Verified identity
↓
Authenticated session

A customer may participate in a customer group.

---

# 8. CUSTOMER GROUP

## TABLE GROUPING

Staff may temporarily group multiple physical tables into one Table Group
for a large dining party.

A Table Group:

- Belongs to one restaurant.
- Contains two or more physical tables.
- Is created by authorized Staff/Manager.
- Is associated with one active dining session/group.
- Allows customers using any grouped table to participate in the same session.
- Uses one order stream.
- Produces one bill.

The physical tables remain individually identifiable in the database.

When the dining session ends, the Table Group can be released and the
physical tables become independently available again.
---

# 9. CUSTOMER VS CUSTOMER GROUP

The following distinction is mandatory:

Customer = individual authenticated person.

Customer Group = group of people dining together.

One customer group may contain multiple customers.

---

# 10. FIRST CUSTOMER

When a table has no active customer group/session:

The first authenticated customer may create the group/session.

The system should provide a secure join code.

---

# 11. JOIN CODE

The join code allows additional authenticated customers to join an existing customer group.

The join code must:

- Be difficult to guess.
- Have limited validity.
- Be associated with the appropriate active session.
- Become invalid when the session closes.
- Be rejected when invalid or expired.
- Not provide administrative access.

---

# 12. CUSTOMER JOIN FLOW

New customer:

Scan same table QR
↓
Authenticate using OTP
↓
Enter join code
↓
Join existing customer group
↓
Access menu
↓
Place orders

---

# 13. SAME QR RULE

Multiple people from the same customer group may use the same table QR.

The QR alone does NOT prove that a person belongs to the group.

The approved join mechanism must establish membership.

---

# 14. DIFFERENT GROUP RULE

Different customer groups must not automatically share the same session.

Example:

Group A
↓
Table 5

Group B
↓
Table 5

Group B must not automatically gain access to Group A's session merely by scanning the QR.

---

# 15. ACTIVE SESSION

A table/session may remain active while customers are dining.

An active session may contain:

- Multiple customers.
- Multiple orders.
- Bill requests.
- Multiple billable order items.

---

# 16. MULTIPLE ORDERS

A customer group/session may create multiple orders.

Example:

Order 001
Order 002
Order 003

Each order must remain individually identifiable.

Orders must not overwrite previous orders.

---

# 17. ORDER OWNERSHIP

Every order must be associated with the correct:

- Restaurant.
- Session.
- Customer/group context.
- Table context where applicable.

---

# 18. ORDER LIFECYCLE

Approved order lifecycle:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

The system must reject invalid state transitions.

---

# 19. PENDING

PENDING means:

The customer has submitted the order.

The restaurant has not yet accepted it.

Customer cancellation is allowed.

---

# 20. ACCEPTED

ACCEPTED means:

The restaurant/staff has accepted the order.

Customer cancellation is no longer freely available.

Staff may modify the order according to approved rules.

---

# 21. PREPARING

PREPARING means:

The kitchen has started preparation.

Customer cancellation is not allowed.

Order modification is restricted.

---

# 22. READY

READY means:

The order is ready to be served.

Customer cancellation is not allowed.

Order modification is not allowed.

---

# 23. SERVED

SERVED means:

The order has been delivered/served.

Customer cancellation is not allowed.

Order modification is not allowed.

---

# 24. CUSTOMER CANCELLATION

Customer cancellation rules:

| Order Status | Customer Cancellation |
|---|---|
| PENDING | ALLOWED |
| ACCEPTED | NOT ALLOWED |
| PREPARING | NOT ALLOWED |
| READY | NOT ALLOWED |
| SERVED | NOT ALLOWED |

The backend must enforce this.

---

# 25. STAFF ORDER MODIFICATION

Staff modification rules:

Before preparation:

ALLOWED according to staff permissions.

During preparation:

RESTRICTED.

After READY:

NOT ALLOWED.

The backend must enforce the current order state.

---

# 26. KITCHEN CONTROL

Kitchen staff may update orders according to their permitted workflow.

Typical flow:

ACCEPTED
↓
PREPARING
↓
READY

Kitchen staff must not bypass authorization.

---

# 27. STAFF CONTROL

Staff may perform authorized restaurant operational actions.

Examples:

- View tables.
- View sessions.
- View orders.
- Accept orders.
- Modify permitted orders.
- Update order workflow.
- View bill requests.
- Confirm external payment.
- Close sessions.
- Transfer tables where permitted.

---

# 28. MANAGER CONTROL

Managers may perform authorized administrative and operational actions.

Manager permissions must be explicitly defined by authorization rules.

Manager access must still remain restaurant-scoped.

---

# 29. BILL REQUEST

A customer may request a bill while an order is still being prepared.

This is allowed.

---

# 30. BILL REQUEST DOES NOT CLOSE SESSION

A bill request does NOT automatically close the customer session.

Example:

Customer requests bill
↓
Order still PREPARING
↓
Session remains ACTIVE

---

# 31. BILLABLE ORDERS

The bill must include all appropriate billable orders associated with the relevant session/table group.

Unresolved orders must be handled according to the approved billing workflow.

---

# 32. EXTERNAL PAYMENT

The restaurant receives payment directly from the customer.

The application does not process the payment.

Flow:

Customer receives bill
↓
Customer pays restaurant
↓
Staff/Manager confirms payment
↓
Staff/Manager closes session

---

# 33. NO ONLINE PAYMENT

The current product must not integrate:

- Razorpay
- Stripe
- PayPal
- UPI gateway
- Card processor
- Payment gateway
- Online payment webhook

Any future payment integration requires a separate approved requirement.

---

# 34. PAYMENT CONFIRMATION

Payment confirmation is an operational staff/manager action.

The system may record:

- Payment status.
- Confirmation time.
- Confirming user.
- Relevant bill/session.

The exact data model must follow the approved architecture.

---

# 35. SESSION CLOSURE

Only authorized staff/manager may close the final session.

Customer cannot directly close the restaurant session.

---

# 36. SESSION CLOSURE CONDITIONS

Before closure, the system should verify:

- Correct session.
- Correct restaurant.
- Appropriate bill state.
- Billable orders resolved.
- Authorized staff/manager.
- Payment confirmation where required.

---

# 37. CLOSED SESSION

Once a session is closed:

- New customers cannot join.
- Join code becomes invalid.
- New orders cannot be created.
- Customer ordering is stopped.
- Session becomes historical.

---

# 38. NEW CUSTOMER JOINING ACTIVE SESSION

A new customer may join an active group when:

1. They scan the correct table QR.
2. They authenticate.
3. They provide the valid join code.
4. The session remains active.
5. The join operation is authorized.

---

# 39. CLOSED SESSION JOINING

A customer must not join a closed session.

An invalid/expired join code must be rejected.

---

# 40. MULTI-TABLE GROUP

A large customer group may occupy multiple tables.

Example:

GROUP A

Table 1
Table 2
Table 3
Table 4

All relevant tables may belong to the same overall customer group/session arrangement.

---

# 41. TABLE IDENTITY IN MULTI-TABLE GROUP

Even when multiple tables belong to one group:

Each table must remain individually identifiable.

Orders must retain the correct table association where applicable.

---

# 42. MULTI-TABLE BILL COMBINATION

Staff may combine the bills of multiple tables belonging to the same customer group when required.

Example:

Table 1 Bill = ₹1,000
Table 2 Bill = ₹1,500
Table 3 Bill = ₹800

Combined Bill = ₹3,300

The system must calculate the combined amount from authoritative order/bill data.

The client must not provide the final combined total.

---

# 43. UNRELATED TABLES

Staff must not accidentally combine unrelated customer groups.

Before combining bills, the system should verify:

- Same restaurant.
- Correct authorized staff/manager.
- Correct customer group/session relationship.
- Appropriate bill state.

---

# 44. TABLE TRANSFER

Authorized staff/manager may transfer an active table session.

Example:

Table 5
↓
Transfer
↓
Table 8

The transfer must preserve the appropriate:

- Session.
- Customer group.
- Orders.
- Billing relationships.

---

# 45. TABLE TRANSFER VALIDATION

Before transfer:

- Source table must exist.
- Destination table must exist.
- Both must belong to the same restaurant unless an explicitly approved cross-restaurant workflow exists.
- User must have permission.
- Destination conflicts must be handled.
- Session integrity must be preserved.

---

# 46. CUSTOMER ACCESS

Customers may access only data belonging to their authorized session/group.

Customers must not access:

- Other restaurant data.
- Other customer group data.
- Unauthorized sessions.
- Unauthorized orders.
- Staff functions.
- Manager functions.

---

# 47. STAFF ACCESS

Staff may access only authorized resources belonging to their restaurant.

Staff from Restaurant A must not access Restaurant B data.

---

# 48. MANAGER ACCESS

Managers may access authorized restaurant administrative resources.

Manager privileges remain restricted to their restaurant.

---

# 49. INPUT VALIDATION

The system must validate:

- Phone number.
- OTP.
- Join code.
- QR identifier.
- Table ID.
- Session ID.
- Order ID.
- Menu item ID.
- Quantity.
- Discounts.
- Bill operations.

---

# 50. SERVER AUTHORITY

The backend is authoritative for:

- User identity.
- Restaurant ownership.
- Session membership.
- Order state.
- Order price.
- Bill calculations.
- Permissions.
- Payment confirmation.
- Session closure.

---

# 51. CLIENT TRUST

The client must never be trusted for:

- Role.
- Restaurant ownership.
- Order status.
- Price.
- Discount.
- Tax.
- Final total.
- Payment success.
- Session ownership.

---

# 52. CONCURRENT ACTIONS

The system must safely handle simultaneous actions.

Examples:

Two customers ordering simultaneously.

Two staff members modifying an order.

Two staff members closing a bill.

Two customers attempting to join simultaneously.

Two staff members transferring a table.

The system must avoid inconsistent state.

---

# 53. DUPLICATE ACTIONS

Important operations should protect against duplicate execution.

Examples:

- Duplicate order submission.
- Duplicate bill closure.
- Duplicate table transfer.
- Duplicate join request.

---

# 54. AUDITABLE ACTIONS

Sensitive administrative actions should be auditable.

Potential audit events:

- Staff login.
- Manager login.
- Order modification.
- Order cancellation by staff.
- Table transfer.
- Bill modification.
- Payment confirmation.
- Session closure.

---

# 55. DATA OWNERSHIP

Every protected record must have a clear ownership relationship.

Typical ownership chain:

Restaurant
↓
Table
↓
Session
↓
Customer Group
↓
Orders
↓
Bill

The exact database model must follow the approved architecture.

---

# 56. BILLING AUTHORITY

Bill totals must be calculated from authoritative data.

Never accept a client-provided final amount without server verification.

---

# 57. PRICE AUTHORITY

Menu prices stored/controlled by the restaurant are authoritative.

The browser must not be able to arbitrarily change:

- Item price.
- Discount.
- Tax.
- Total.

---

# 58. SESSION DATA CONSISTENCY

If a session is transferred or tables are combined:

The system must preserve historical relationships.

Existing orders must remain traceable.

---

# 59. HISTORICAL DATA

Closed sessions and completed orders should remain available for authorized historical viewing according to the product architecture.

Historical data must not become editable simply because it is visible.

---

# 60. BUSINESS RULE PRIORITY

If two business rules appear to conflict:

1. Project-owner decision.
2. Approved business rule.
3. Approved product requirement.
4. Approved architecture.
5. Implementation assumption.

Never resolve a conflict silently.

---

# 61. CHANGE CONTROL

A new business behavior must not be introduced silently.

Examples:

- New payment method.
- New customer role.
- New order state.
- New cancellation rule.
- New joining method.
- New billing method.

Such changes require owner approval.

---

# 62. FINAL BUSINESS PRINCIPLE

The system must preserve these core concepts:

ONE RESTAURANT
→ MANY TABLES

ONE TABLE
→ MAY HAVE AN ACTIVE SESSION

ONE CUSTOMER GROUP
→ MAY CONTAIN MANY CUSTOMERS

ONE SESSION
→ MAY CONTAIN MANY ORDERS

ONE LARGE GROUP
→ MAY USE MULTIPLE TABLES

MULTIPLE TABLE BILLS
→ MAY BE COMBINED BY AUTHORIZED STAFF

CUSTOMER REQUESTS BILL
→ DOES NOT AUTOMATICALLY CLOSE SESSION

CUSTOMER PAYS RESTAURANT DIRECTLY
→ STAFF/MANAGER CONFIRMS PAYMENT

STAFF/MANAGER CLOSES SESSION
→ SESSION BECOMES CLOSED

---

# END OF BUSINESS RULES