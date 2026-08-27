# RESTAURANT QR ORDERING SYSTEM

# STATE MACHINES AND BUSINESS LIFECYCLE RULES

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

This document defines the approved state machines and lifecycle rules for the Restaurant QR Ordering System.

The purpose is to ensure that:

- Business state transitions are predictable.
- Invalid transitions are rejected.
- Customer permissions are enforced.
- Staff permissions are enforced.
- Kitchen permissions are enforced.
- Manager permissions are enforced.
- Billing cannot be closed incorrectly.
- Payment confirmation cannot be performed by customers.
- Dining groups cannot be accessed by unauthorized customers.
- Table/session relationships remain consistent.
- Antigravity must not invent business behavior.

These state machines represent approved business rules.

Implementation must follow these rules.

If implementation requires changing a state or transition:

STOP.

Document the issue.

Request project-owner approval.

Do not silently change the state machine.

---

# 2. STATE MACHINE PRINCIPLES

Every state transition must:

1. Start from a valid current state.
2. Be explicitly allowed.
3. Be authorized for the actor.
4. Validate the target resource.
5. Validate restaurant ownership.
6. Validate required relationships.
7. Validate business conditions.
8. Be performed server-side.
9. Be recorded when operationally significant.
10. Preserve historical information.

The client must never be trusted to choose an arbitrary state.

For example:

The client must not be able to send:

status = SERVED

and expect the server to accept it.

The backend must determine whether:

PENDING → SERVED

is valid.

If it is not valid, the operation must be rejected.

---

# 3. ACTOR TYPES

The system has four primary application roles:

- CUSTOMER
- STAFF
- KITCHEN
- MANAGER

Authorization is not based on role alone.

The backend must also consider:

- Restaurant
- Resource
- Ownership
- Session membership
- Current state
- Business rules

---

# 4. STATE TRANSITION FORMAT

The notation used in this document is:

CURRENT STATE
    ↓
ACTION
    ↓
NEXT STATE

A transition is valid only when explicitly defined.

Anything not explicitly allowed is considered invalid.

---

# 5. TABLE LIFECYCLE

A physical restaurant table has the following high-level states:

AVAILABLE
OCCUPIED
INACTIVE

Conceptual flow:

AVAILABLE
    ↓
Customer session starts
    ↓
OCCUPIED
    ↓
Session closes
    ↓
AVAILABLE

A table may also become:

AVAILABLE
    ↓
Staff/Manager disables table
    ↓
INACTIVE

And:

INACTIVE
    ↓
Staff/Manager enables table
    ↓
AVAILABLE

---

# 6. TABLE STATE RULES

## AVAILABLE

The table is available for a new dining session.

A valid table QR may be scanned.

A new customer group may start a session if all required conditions are satisfied.

---

## OCCUPIED

The table belongs to an active dining session.

A new unrelated customer must NOT automatically join the existing group.

A new customer must:

- Authenticate
- Provide valid join authorization
- Pass backend validation

The same group's members may continue ordering.

---

## INACTIVE

The table cannot be used for new customer sessions.

Customers must not be able to start a session on an inactive table.

Only authorized restaurant staff/manager may change the table's operational status.

---

# 7. TABLE QR LIFECYCLE

A table QR identifier has two conceptual states:

ACTIVE
INACTIVE

Flow:

INACTIVE
    ↓
Generate/activate QR
    ↓
ACTIVE

ACTIVE
    ↓
Regenerate/deactivate
    ↓
INACTIVE

A QR identifies a physical table.

A QR does NOT grant permission to access an existing customer group.

---

# 8. QR SECURITY RULE

Scanning a valid QR establishes:

"This customer is attempting to access this physical table."

It does NOT establish:

"This customer is authorized to access the current dining session."

Authorization must be determined separately.

---

# 9. DINING GROUP LIFECYCLE

A Dining Group represents customers dining together.

States:

CREATED
ACTIVE
BILL_REQUESTED
CLOSED

High-level flow:

CREATED
    ↓
First customer starts session
    ↓
ACTIVE
    ↓
Bill requested
    ↓
BILL_REQUESTED
    ↓
Payment confirmed and closure conditions satisfied
    ↓
CLOSED

---

# 10. DINING GROUP CREATED

A group is created when the first authenticated customer starts a new dining session.

Required conditions:

- Valid restaurant
- Valid table
- Active table
- Authenticated customer
- No conflicting active session on the table

The creator becomes an active group member.

A join code is generated for additional group members.

---

# 11. DINING GROUP ACTIVE

While ACTIVE:

- Members may place orders.
- New authorized members may join.
- Multiple orders may exist.
- Multiple table sessions may be associated.
- Staff may manage the session.
- Kitchen may process orders.
- Customers may request a bill.

The group must remain accessible only to authorized members and restaurant staff with appropriate permissions.

---

# 12. JOINING AN ACTIVE DINING GROUP

A new customer must not automatically join an occupied table.

Required flow:

Scan QR
    ↓
Authenticate
    ↓
Enter Join Code
    ↓
Backend validates Join Code
    ↓
Backend validates active Dining Group
    ↓
Backend validates restaurant/table/session relationship
    ↓
Create Group Membership
    ↓
Customer becomes ACTIVE member

If validation fails:

Join must be rejected.

---

# 13. DINING GROUP JOIN CODE LIFECYCLE

Join Code states:

ACTIVE
EXPIRED
INVALIDATED

Flow:

ACTIVE
    ↓
Time limit reached
    ↓
EXPIRED

ACTIVE
    ↓
Group closed / code regenerated / staff invalidates
    ↓
INVALIDATED

A join code that is:

- Expired
- Invalidated
- Incorrect
- Associated with another restaurant
- Associated with another group
- Associated with a closed group

must be rejected.

---

# 14. GROUP MEMBERSHIP LIFECYCLE

Membership states:

ACTIVE
LEFT

Flow:

ACTIVE
    ↓
Customer leaves group / session ends
    ↓
LEFT

A LEFT member must not retain access to active group resources unless explicitly authorized by another valid mechanism.

Historical membership information must be preserved.

---

# 15. TABLE SESSION LIFECYCLE

A Table Session represents the participation of one physical table in a Dining Session.

States:

ACTIVE
RELEASED

Flow:

ACTIVE
    ↓
Table removed/transferred/session closed
    ↓
RELEASED

A table session records historical participation.

It must not be deleted simply because the table is no longer active.

---

# 16. MULTI-TABLE SESSION

One Dining Group may use multiple physical tables.

Example:

Dining Group G1

    ├── Table Session A
    ├── Table Session B
    ├── Table Session C
    └── Table Session D

All table sessions belong to the same Dining Group/Dining Session context.

Orders may originate from any participating table.

The final bill may include orders from all participating tables.

---

# 17. ADDING ANOTHER TABLE

An authorized staff/manager may associate an additional table with an active group when business conditions allow.

Required validation:

- Destination table exists.
- Destination table belongs to the same restaurant.
- Destination table is available.
- Existing active session conflict does not exist.
- Actor is authorized.
- Dining group is active.

If valid:

New Table Session
    ↓
ACTIVE

---

# 18. TABLE TRANSFER

An authorized staff/manager may transfer a table session.

Example:

Table 5
    ↓
Transfer
    ↓
Table 9

The original table session becomes:

RELEASED

The destination table session becomes:

ACTIVE

Orders already created must remain historically associated with their original table/session context unless an explicitly approved business rule says otherwise.

The transfer must be auditable.

---

# 19. MULTI-TABLE TRANSFER

For a large group:

Table 5
Table 6
Table 7
Table 8

may participate in one dining group.

Staff/Manager may transfer one or more tables subject to validation.

The system must never accidentally:

- Move the group to another restaurant.
- Attach a table already occupied by another active group.
- Delete historical table relationships.
- Reassign unrelated orders.

---

# 20. ORDER LIFECYCLE

The approved Order states are:

PENDING
ACCEPTED
PREPARING
READY
SERVED
CANCELLED

Primary flow:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY
    ↓
SERVED

Cancellation flow:

PENDING
    ↓
CANCELLED

---

# 21. ORDER: PENDING

PENDING means:

The customer has submitted the order and the order has not yet been accepted by the restaurant/kitchen workflow.

While PENDING:

Customer:

- May request cancellation.

Staff:

- May review.
- May process according to workflow.
- May perform allowed modifications.

Kitchen:

- May receive/process according to the implementation workflow.

---

# 22. CUSTOMER CANCELLATION

Customer cancellation is allowed only while:

PENDING

Flow:

PENDING
    ↓
Customer requests cancellation
    ↓
Backend validates current state
    ↓
CANCELLED

If the order is no longer PENDING:

Customer cancellation must be rejected.

---

# 23. ORDER: ACCEPTED

ACCEPTED means the restaurant has accepted the order.

Transition:

PENDING
    ↓
Restaurant accepts
    ↓
ACCEPTED

Once ACCEPTED:

Customer cancellation is NOT allowed.

Staff modifications may be allowed only according to the approved modification rules.

---

# 24. ORDER: PREPARING

PREPARING means preparation has started.

Transition:

ACCEPTED
    ↓
Preparation begins
    ↓
PREPARING

Customer cancellation:

NOT ALLOWED

Staff modification:

RESTRICTED

Kitchen may update the order according to kitchen workflow.

---

# 25. ORDER: READY

READY means the food/order is ready to be served.

Transition:

PREPARING
    ↓
Preparation completed
    ↓
READY

Customer cancellation:

NOT ALLOWED

Order modification:

NOT allowed through normal customer workflow.

---

# 26. ORDER: SERVED

SERVED means the order has been delivered/served to the customer.

Transition:

READY
    ↓
Staff serves order
    ↓
SERVED

Customer cancellation:

NOT ALLOWED

Normal order modification:

NOT ALLOWED

Historical order data must remain preserved.

---

# 27. ORDER: CANCELLED

CANCELLED is a terminal state for normal order processing.

Allowed normal transition:

PENDING
    ↓
CANCELLED

A CANCELLED order must not transition to:

ACCEPTED
PREPARING
READY
SERVED

unless a future explicitly approved business process introduces a restoration/reopen mechanism.

No such restoration mechanism is part of the MVP.

---

# 28. INVALID ORDER TRANSITIONS

The following are invalid:

PENDING → PREPARING

PENDING → READY

PENDING → SERVED

ACCEPTED → PENDING

PREPARING → PENDING

READY → PREPARING

SERVED → PREPARING

SERVED → ACCEPTED

CANCELLED → ACCEPTED

CANCELLED → PREPARING

CANCELLED → READY

CANCELLED → SERVED

The backend must reject invalid transitions.

---

# 29. ORDER MODIFICATION

Order modification depends on state.

## PENDING

Modification may be allowed according to staff/business rules.

## ACCEPTED

Modification is restricted.

## PREPARING

Modification is highly restricted.

## READY

Modification is not allowed.

## SERVED

Modification is not allowed.

## CANCELLED

Modification is not allowed.

The exact allowed fields and actor permissions must be enforced server-side.

---

# 30. ORDER STATUS HISTORY

Important order state changes should be historically traceable.

Example:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY
    ↓
SERVED

The system should preserve:

- Previous state
- New state
- Actor
- Timestamp
- Relevant reason/metadata

This may be implemented using a dedicated status-history entity or audit mechanism.

---

# 31. ORDER ITEM LIFECYCLE

Order Items inherit the lifecycle constraints of their parent Order.

An Order Item must not be modified independently in a way that bypasses the Order's state rules.

For example:

If Order = SERVED

The system must not allow a client to modify:

Order Item quantity

or:

Order Item price

through a direct request.

---

# 32. MENU ITEM AVAILABILITY

Menu Item availability is independent from Order state.

A Menu Item may be:

AVAILABLE
UNAVAILABLE

Flow:

AVAILABLE
    ↓
Restaurant disables item
    ↓
UNAVAILABLE

UNAVAILABLE
    ↓
Restaurant enables item
    ↓
AVAILABLE

An unavailable menu item must not be accepted for a new order.

Historical orders containing that item remain valid.

---

# 33. BILL LIFECYCLE

The approved Bill states are:

OPEN
REQUESTED
FINALIZED
PAID
CLOSED

Primary flow:

OPEN
    ↓
Customer requests bill
    ↓
REQUESTED
    ↓
Staff/Manager finalizes bill
    ↓
FINALIZED
    ↓
Customer pays restaurant directly
    ↓
Staff/Manager confirms payment
    ↓
PAID
    ↓
Session closure conditions satisfied
    ↓
CLOSED

---

# 34. BILL: OPEN

OPEN means:

The dining session is still active and the bill has not yet been requested/finalized.

Orders may continue.

Customers may continue ordering.

The session remains active.

---

# 35. BILL REQUEST

A customer may request a bill even while some orders are still:

PENDING
ACCEPTED
PREPARING
READY

Requesting the bill does NOT automatically close the session.

The system must continue resolving billable orders.

---

# 36. BILL: REQUESTED

REQUESTED means the customer has requested billing.

While REQUESTED:

- Staff is notified.
- Current billable information may be prepared.
- Unresolved orders remain part of the active session.
- New orders may be restricted or handled according to approved billing workflow.
- The session is NOT automatically closed.

---

# 37. BILL: FINALIZED

FINALIZED means the authoritative bill total has been calculated and finalized by the system/staff workflow.

The total must be calculated server-side.

The client cannot submit an arbitrary final amount.

Before finalization:

- Required orders must be resolved.
- Applicable order items must be identified.
- Prices must come from authoritative records/snapshots.
- Discounts/taxes, if applicable, must be calculated according to approved rules.

---

# 38. CUSTOMER PAYMENT

The customer pays the restaurant/hotel directly.

The application does not process the payment.

There is no online payment gateway in the MVP.

The application waits for authorized staff/manager confirmation.

---

# 39. PAYMENT CONFIRMATION LIFECYCLE

Payment confirmation states:

PENDING
CONFIRMED

Flow:

PENDING
    ↓
Staff/Manager confirms money received
    ↓
CONFIRMED

The customer cannot perform this transition.

---

# 40. PAYMENT CONFIRMATION RULES

Only an authorized:

- STAFF
- MANAGER

may confirm payment.

The backend must verify:

- User identity
- Restaurant membership
- Appropriate role
- Bill ownership
- Bill state
- Amount
- Session relationship

A customer must never be allowed to send:

paymentStatus = CONFIRMED

and cause the server to accept it.

---

# 41. PAYMENT CONFIRMATION AMOUNT

The payment confirmation amount must be compared with the authoritative bill amount.

The system must not trust a client-provided amount without validation.

If the business later supports partial payments, split payments, refunds, or payment adjustments:

STOP.

Create a new approved payment specification.

Do not invent those behaviors in the MVP.

---

# 42. BILL: PAID

PAID means:

An authorized staff/manager has confirmed that the applicable bill amount has been received by the restaurant.

PAID does NOT mean:

- Payment gateway succeeded.
- Bank API confirmed payment.
- Card provider confirmed payment.
- UPI provider confirmed payment.

It means:

Restaurant staff confirmed receipt.

---

# 43. BILL: CLOSED

CLOSED means:

The bill and associated dining session have completed their operational lifecycle.

A bill should not become CLOSED merely because:

- Customer requested bill.
- Bill was generated.
- Customer says they paid.
- Payment is pending.

Required conditions include:

- Applicable orders resolved.
- Bill finalized.
- Payment confirmed by authorized staff/manager.
- Session closure conditions satisfied.

---

# 44. BILL INVALID TRANSITIONS

The backend must reject transitions such as:

OPEN → PAID

OPEN → CLOSED

REQUESTED → CLOSED

FINALIZED → CLOSED

without satisfying required conditions.

Customer request alone must never directly produce:

CLOSED

---

# 45. DINING SESSION CLOSURE

A Dining Session may close only after all required conditions are satisfied.

Conceptual flow:

ACTIVE
    ↓
Bill requested
    ↓
Orders resolved
    ↓
Bill finalized
    ↓
Customer pays restaurant
    ↓
Staff/Manager confirms payment
    ↓
CLOSED

When CLOSED:

- Join code becomes invalid.
- Active group membership ends according to lifecycle rules.
- Active table sessions are released.
- Tables become available.
- New orders are rejected.
- New customers cannot join the closed group.

---

# 46. SESSION CLOSURE PROTECTION

The backend must prevent closure if unresolved conditions remain.

Examples:

If an order is:

PENDING

or:

PREPARING

the system must not silently close the session if that order is still billable/unresolved.

If payment is not confirmed:

The session must not close.

If another active table session belongs to the group:

It must be handled according to the approved multi-table closure rules.

---

# 47. NEW CUSTOMER JOIN AFTER CLOSURE

After session closure:

Existing join code:

INVALID

New customer:

CANNOT JOIN

Existing group:

CLOSED

Existing orders:

READ-ONLY HISTORICAL DATA

A new customer scanning the old table QR may start a new session only if the physical table is available.

---

# 48. CUSTOMER ACCESS AFTER SESSION CLOSURE

Customers may retain access to appropriate historical information if the product UI supports it.

They must NOT be allowed to:

- Create new orders in the closed session.
- Modify closed orders.
- Modify the bill.
- Confirm payment.
- Reopen the session.
- Add new members.

---

# 49. STAFF SESSION CONTROL

Staff may perform operational actions according to their permissions.

Examples may include:

- Accept order
- Modify allowed order information
- Update order status
- Serve order
- Request/manage bill
- Transfer table
- Confirm payment if permitted
- Manage table status

The exact permission matrix must be enforced server-side.

---

# 50. KITCHEN CONTROL

Kitchen users primarily operate on kitchen-relevant order states.

Typical transitions:

ACCEPTED
    ↓
PREPARING
    ↓
READY

Kitchen users must not be able to:

- Confirm customer payment
- Close a dining session
- Modify financial totals
- Access unrelated restaurant data
- Change arbitrary order states

unless explicitly authorized by the final permission model.

---

# 51. MANAGER CONTROL

Managers have the highest operational authority within their restaurant among the MVP roles.

Managers may perform approved administrative/operational actions such as:

- Manage staff
- Manage menu
- Manage tables
- Manage sessions
- Manage orders
- Manage billing
- Confirm payment
- Transfer tables
- Review audit records

Manager authority is still limited to their authorized restaurant.

---

# 52. RESTAURANT ISOLATION

No state transition may cross restaurant boundaries.

Example:

A staff user from Restaurant A must never be able to transition:

Restaurant B order

from:

PENDING → ACCEPTED

The backend must verify:

Actor Restaurant

=

Resource Restaurant

before performing the transition.

---

# 53. CONCURRENT ACTIONS

The backend must handle simultaneous actions safely.

Example:

Two staff users attempt to accept the same PENDING order.

Only one valid transition should succeed.

The second request must re-check the current state and fail safely if the order is no longer PENDING.

Similar protection is required for:

- Bill finalization
- Payment confirmation
- Table transfers
- Table assignment
- Session closure
- Group joining

---

# 54. STATE TRANSITION ATOMICITY

Important state changes must be atomic.

Example:

Order acceptance:

Validate current state
    ↓
Authorize actor
    ↓
Update order
    ↓
Create audit/history record
    ↓
Commit

If a required operation fails:

The transaction should not leave the system in a partially updated state.

---

# 55. AUDIT REQUIREMENTS

The following state changes should be auditable:

- Group created
- Member joined
- Member removed/left
- Join code invalidated
- Table added
- Table transferred
- Order created
- Order modified
- Order accepted
- Order preparation started
- Order ready
- Order served
- Order cancelled
- Bill requested
- Bill finalized
- Payment confirmed
- Session closed

Audit records must identify:

- Actor
- Restaurant
- Action
- Resource
- Timestamp
- Relevant metadata

---

# 56. CUSTOMER PERMISSION SUMMARY

Customers may:

- Authenticate
- Start a dining group
- Join an existing group with valid join code
- View authorized menu
- Create orders
- View their authorized group/session information
- Request bill
- Cancel PENDING orders

Customers may NOT:

- Cancel ACCEPTED orders
- Cancel PREPARING orders
- Cancel READY orders
- Cancel SERVED orders
- Confirm payment
- Close sessions
- Transfer tables
- Modify financial totals
- Access another group's data
- Access another restaurant's data

---

# 57. STAFF PERMISSION SUMMARY

Staff may perform approved operational actions within their restaurant.

Staff may:

- View authorized restaurant sessions
- Manage orders according to state rules
- Perform allowed order modifications
- Update operational states
- Manage tables
- Transfer tables
- Manage billing
- Confirm payment if authorized
- Close sessions when all conditions are satisfied

Staff may NOT bypass:

- Restaurant isolation
- State validation
- Financial calculations
- Audit requirements

---

# 58. KITCHEN PERMISSION SUMMARY

Kitchen may:

- View kitchen-relevant orders
- Move orders through preparation workflow
- Mark orders READY according to workflow

Kitchen may NOT normally:

- Confirm payment
- Close bills
- Close dining sessions
- Transfer tables
- Modify financial totals
- Access unrelated restaurant data

---

# 59. MANAGER PERMISSION SUMMARY

Manager may perform approved restaurant-level operational and administrative actions.

Manager authority remains scoped to the manager's restaurant.

Manager must not be able to access another restaurant's data merely by changing a client-provided restaurant ID.

---

# 60. FINAL ORDER STATE MATRIX

| State | Customer Cancel | Staff Modify | Kitchen Action |
|---|---|---|---|
| PENDING | YES | YES, according to rules | Workflow-dependent |
| ACCEPTED | NO | RESTRICTED | YES |
| PREPARING | NO | RESTRICTED | YES |
| READY | NO | NO | LIMITED |
| SERVED | NO | NO | NO |
| CANCELLED | NO | NO | NO |

Any modification that changes this matrix requires explicit approval.

---

# 61. FINAL SESSION/BILL FLOW

The approved high-level lifecycle is:

Customer scans QR
    ↓
OTP authentication
    ↓
Start new group OR join existing group with Join Code
    ↓
Dining Session ACTIVE
    ↓
Customers place orders
    ↓
Orders move through kitchen workflow
    ↓
Customer may request bill
    ↓
Orders continue resolving if necessary
    ↓
Bill finalized
    ↓
Customer pays restaurant directly
    ↓
Staff/Manager confirms payment
    ↓
Bill PAID
    ↓
Session CLOSED
    ↓
Join Code invalidated
    ↓
Tables released

---

# 62. FINAL MULTI-TABLE FLOW

Large group:

Customer Group
    ↓
Table 1
Table 2
Table 3
Table 4
    ↓
Multiple orders from all tables
    ↓
One dining session
    ↓
Combined bill
    ↓
Customer pays restaurant
    ↓
Staff/Manager confirms payment
    ↓
Session closes
    ↓
All participating tables released

Historical orders must remain traceable to their originating table/session context.

---

# 63. FINAL JOIN FLOW

New customer:

Scan QR
    ↓
Authenticate with OTP
    ↓
Is table/session already occupied?
    ↓
YES
    ↓
Request Join Code
    ↓
Enter Join Code
    ↓
Backend validation
    ↓
Valid?
    ├── NO → Reject
    │
    └── YES
          ↓
       Add Group Member
          ↓
       Access authorized group/session
          ↓
       Order

A QR code alone is never sufficient to access an occupied group's private data.

---

# 64. FINAL CANCELLATION FLOW

Customer:

PENDING
    ↓
Cancel
    ↓
Backend validates
    ↓
CANCELLED

If current state is:

ACCEPTED
PREPARING
READY
SERVED

Customer cancellation:

REJECTED

---

# 65. FINAL BILL/PAYMENT FLOW

Customer requests bill:

ACTIVE SESSION
    ↓
BILL REQUESTED
    ↓
Resolve billable orders
    ↓
Bill FINALIZED
    ↓
Customer pays restaurant directly
    ↓
Staff/Manager confirms payment
    ↓
PAYMENT CONFIRMED
    ↓
BILL PAID
    ↓
SESSION CLOSED
    ↓
BILL CLOSED

No online payment gateway exists in this flow.

---

# 66. INVALID STATE ASSUMPTION RULE

The system must never infer a business state merely from:

- Client request
- UI button
- URL
- QR scan
- Local storage
- Browser state
- Client-provided status
- Client-provided restaurant ID
- Client-provided total
- Client-provided payment status

The backend must determine and validate the actual state.

---

# 67. STATE MACHINE IMPLEMENTATION RULE

State machines must be implemented centrally.

Do not duplicate business state logic across:

- Customer UI
- Staff UI
- Kitchen UI
- Manager UI

Frontend interfaces may hide or show actions based on state.

However:

The backend remains authoritative.

---

# 68. STATE MACHINE TESTING

Every state machine must have tests for:

- Valid transitions
- Invalid transitions
- Unauthorized transitions
- Wrong restaurant
- Wrong user
- Wrong session
- Wrong current state
- Concurrent requests
- Duplicate requests
- Closed resources
- Expired join codes

The test suite must explicitly verify that forbidden transitions fail.

---

# 69. CHANGE CONTROL

These state machines are approved business rules.

If implementation reveals a conflict between:

- Product requirement
- Domain model
- Database architecture
- API design
- State machine

STOP.

Do not choose silently.

Document:

1. The conflict.
2. The affected workflow.
3. The proposed solution.
4. The impact.

Request project-owner approval.

Only then may the implementation proceed.

---

# 70. FINAL PRINCIPLE

The application must behave according to:

CURRENT STATE
    +
ACTOR
    +
AUTHORIZATION
    +
RESOURCE
    +
BUSINESS CONDITIONS
    ↓
VALID TRANSITION
    ↓
NEW STATE

Never:

CLIENT REQUEST
    ↓
BLIND DATABASE UPDATE

The backend must always validate the transition.

---

# END OF STATE MACHINES