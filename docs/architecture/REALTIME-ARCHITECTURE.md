# RESTAURANT QR ORDERING SYSTEM

# REAL-TIME ARCHITECTURE

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

This document defines the real-time communication architecture for the Restaurant QR Ordering System.

Real-time communication is used to improve operational responsiveness between:

- Customer
- Staff
- Kitchen
- Manager

Real-time communication is an enhancement to the user experience.

It is NOT the authoritative source of business state.

The database and backend API remain authoritative.

---

# 2. WHY REAL-TIME IS REQUIRED

Restaurant operations benefit from immediate updates.

Examples:

Customer places order
    ↓
Kitchen receives NEW ORDER notification

Kitchen accepts order
    ↓
Customer sees ACCEPTED

Kitchen starts preparation
    ↓
Customer sees PREPARING

Kitchen marks order READY
    ↓
Staff sees READY

Staff serves order
    ↓
Customer sees SERVED

Customer requests bill
    ↓
Staff receives bill request

Staff confirms restaurant-side payment
    ↓
Customer receives appropriate bill/payment status update

---

# 3. REAL-TIME PRINCIPLE

Real-time events are notifications of changes.

They are not the source of truth.

The authoritative flow is:

Client
    ↓
API
    ↓
Business Logic
    ↓
Database
    ↓
Committed State
    ↓
Real-Time Notification

A real-time event must only be published after the relevant business operation has been successfully committed.

---

# 4. SOURCE OF TRUTH

The database is the authoritative source of:

- Orders
- Order states
- Dining groups
- Group members
- Table sessions
- Tables
- Bills
- Payment confirmations
- Session state
- Audit records

Real-time messages must never be used as the only source for determining business state.

---

# 5. REAL-TIME CHANNELS

The system may conceptually use separate authorization scopes for:

Customer

Staff

Kitchen

Manager

The exact technical implementation may use channels, topics, rooms, subscriptions, or another managed real-time mechanism.

The implementation must preserve the authorization boundaries defined in SECURITY-ARCHITECTURE.md.

---

# 6. CUSTOMER REAL-TIME UPDATES

Customers may receive updates relevant to:

- Their own orders
- Their active dining group
- Their table session
- Their bill
- Relevant session state changes

Examples:

OrderAccepted

OrderPreparing

OrderReady

OrderServed

OrderCancelled

BillUpdated

SessionUpdated

The customer must never receive another customer's private information.

---

# 7. KITCHEN REAL-TIME UPDATES

Kitchen users may receive events relevant to their authorized restaurant.

Important events:

OrderCreated

OrderCancelled

OrderUpdated

OrderAccepted

OrderPreparing

OrderReady

The kitchen interface should be able to update without requiring continuous manual page refresh.

---

# 8. STAFF REAL-TIME UPDATES

Staff users may receive restaurant-scoped operational events.

Examples:

OrderCreated

OrderAccepted

OrderPreparing

OrderReady

OrderServed

OrderCancelled

BillRequested

BillUpdated

PaymentConfirmed

SessionTransferred

TableSessionUpdated

Staff notifications must be restricted to the authenticated restaurant.

---

# 9. MANAGER REAL-TIME UPDATES

Managers may receive broader operational updates for their authorized restaurant.

Examples:

OrderCreated

OrderCancelled

BillRequested

PaymentConfirmed

SessionTransferred

SessionClosed

TableSessionUpdated

The manager must still respect restaurant isolation.

---

# 10. INITIAL REAL-TIME EVENTS

Initial event types include:

OrderCreated

OrderUpdated

OrderAccepted

OrderPreparing

OrderReady

OrderServed

OrderCancelled

BillRequested

BillUpdated

PaymentConfirmed

SessionTransferred

SessionUpdated

SessionClosed

TableSessionUpdated

DiningGroupUpdated

---

# 11. ORDER EVENT FLOW

Example:

Customer
    ↓
POST /orders
    ↓
Backend validates request
    ↓
Order created in database
    ↓
Transaction committed
    ↓
OrderCreated event
    ↓
Kitchen receives notification

The real-time event must not be emitted before the database transaction successfully commits.

---

# 12. ORDER STATE EVENTS

When an order changes state:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY
    ↓
SERVED

The corresponding real-time event should be published after each successful state transition.

Examples:

OrderAccepted

OrderPreparing

OrderReady

OrderServed

If the transition fails, the event must not be published.

---

# 13. ORDER CANCELLATION EVENT

When a valid cancellation occurs:

PENDING
    ↓
CANCELLED

The backend commits the cancellation.

Then:

OrderCancelled

may be published to authorized subscribers.

Customer cancellation is subject to the rules defined in STATE-MACHINES.md.

---

# 14. BILL REAL-TIME EVENTS

Bill-related events may include:

BillRequested

BillUpdated

PaymentConfirmed

SessionClosed

Example:

Customer requests bill
    ↓
Backend records request
    ↓
BillRequested event
    ↓
Staff receives notification

The bill request does NOT automatically close the session.

---

# 15. PAYMENT REAL-TIME EVENTS

The MVP does NOT integrate an online payment provider.

There are no payment gateway events.

There are no:

- Payment webhooks
- Card gateway callbacks
- UPI gateway callbacks
- Online payment provider notifications

The only MVP payment-related real-time event is an internal restaurant-side payment confirmation.

Example:

Customer pays restaurant directly
    ↓
Authorized staff/manager confirms payment
    ↓
Backend records confirmation
    ↓
PaymentConfirmed event

This means:

"Restaurant staff/manager confirmed payment."

It does NOT mean:

"Online payment provider confirmed payment."

---

# 16. SESSION AND TABLE EVENTS

Relevant session events may include:

SessionTransferred

SessionUpdated

SessionClosed

TableSessionUpdated

Example:

Staff transfers session
    ↓
Backend validates transfer
    ↓
Database transaction commits
    ↓
SessionTransferred event
    ↓
Authorized staff/customer interfaces update

The event must not be used to perform the transfer itself.

The API performs the business operation.

Real-time only communicates the result.

---

# 17. MULTI-TABLE DINING GROUPS

A dining group may contain multiple table sessions.

Example:

Dining Group G1

    ├── Table A
    ├── Table B
    ├── Table C
    └── Table D

Real-time updates for the group must respect group membership and authorization.

A customer belonging to Group G1 may receive relevant updates for Group G1.

A customer outside Group G1 must not receive those updates.

---

# 18. EVENT AUTHORIZATION

Every real-time subscription must be authorized.

Authorization must consider:

Identity
+
Role
+
Restaurant
+
Resource
+
Dining Group / Session
+
Business Rules

A valid authenticated user must not automatically receive every event.

---

# 19. RESTAURANT ISOLATION

Real-time communication must maintain restaurant isolation.

Example:

Restaurant A
    ↓
Staff A

must not receive:

Restaurant B
    ↓
OrderCreated

Similarly:

Customer belonging to Restaurant A / Group A

must not receive:

Restaurant B / Group B events.

---

# 20. EVENT PAYLOADS

Events should contain only the information required by the receiving client.

Example conceptual event:

{
    "type": "OrderReady",
    "orderId": "order-id",
    "sessionId": "session-id",
    "timestamp": "..."
}

Payloads must not unnecessarily expose:

- Secrets
- OTP values
- Authentication tokens
- Internal database credentials
- Sensitive payment credentials
- Unnecessary customer information
- Internal infrastructure information

---

# 21. EVENT IDENTIFIERS

Events should have a unique event identifier.

Conceptually:

{
    "eventId": "unique-event-id",
    "type": "OrderReady",
    "timestamp": "...",
    "data": {}
}

The event identifier can help with:

- Deduplication
- Debugging
- Observability
- Retry handling

---

# 22. EVENT ORDERING

The system should attempt to preserve logical ordering of events where required.

Example:

OrderAccepted

must not logically appear after:

OrderReady

because the state machine requires:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY

Clients must not blindly trust event arrival order.

When necessary, the client should fetch authoritative state from the backend.

---

# 23. DUPLICATE EVENTS

Clients must tolerate duplicate real-time events.

The same event may potentially be delivered more than once because of:

- Network retry
- Reconnection
- Infrastructure retry
- Client reconnect
- Delivery semantics

Events should therefore be designed to be safely repeatable at the UI level.

The event ID may be used for deduplication.

---

# 24. MISSED EVENTS

If a client misses a real-time event:

The application must continue functioning.

Example:

Customer disconnects while order changes:

PREPARING
    ↓
READY

When the customer reconnects:

Client
    ↓
GET /orders/{id}
    ↓
Backend
    ↓
Current authoritative state = READY

The client then updates its UI.

---

# 25. RECONNECTION

Clients must support reconnection.

After reconnecting, the client should not assume that it received every event during the disconnected period.

The application should:

1. Re-establish authorized subscription.
2. Refresh relevant authoritative data.
3. Reconcile the current UI state.
4. Continue receiving new events.

---

# 26. REAL-TIME FAILURE

If real-time communication fails:

The application must continue functioning through normal API/database requests.

Examples:

Customer can still:

- View order status.
- Request bill.
- Refresh data.

Staff can still:

- View orders.
- Accept orders.
- Update order state.
- Manage sessions.

Kitchen can still:

- View orders.
- Update preparation state.

Real-time failure must degrade the user experience rather than break the business workflow.

---

# 27. API REMAINS AUTHORITATIVE

A real-time event must never replace the API for sensitive state changes.

Incorrect:

Client receives:

OrderReady

and directly changes the database.

Correct:

Kitchen
    ↓
POST /orders/{id}/ready
    ↓
Backend authorization
    ↓
Domain validation
    ↓
Database update
    ↓
Transaction commit
    ↓
OrderReady event
    ↓
Clients update UI

---

# 28. REAL-TIME AND STATE MACHINES

Real-time events must follow:

STATE-MACHINES.md

The event system must never create an invalid state transition.

For example:

OrderReady

must not be emitted if the backend did not successfully transition:

PREPARING → READY

---

# 29. REAL-TIME AND SECURITY

Real-time communication must follow:

SECURITY-ARCHITECTURE.md

Minimum requirements:

- Authenticated subscriptions where required.
- Server-side authorization.
- Restaurant isolation.
- Resource-level authorization.
- Secure transport.
- No sensitive secrets in event payloads.
- No unauthorized event broadcasting.

---

# 30. REAL-TIME AND API ARCHITECTURE

Real-time communication works together with:

API-ARCHITECTURE.md

The API performs business operations.

Real-time communicates successful changes.

Example:

API:
POST /orders/{id}/accept

Real-time:
OrderAccepted

API:
POST /orders/{id}/ready

Real-time:
OrderReady

API:
POST /bills/{id}/confirm-payment

Real-time:
PaymentConfirmed

---

# 31. REAL-TIME AND DATABASE ARCHITECTURE

The real-time system must not bypass:

- Database constraints
- Transactions
- Foreign keys
- Restaurant isolation
- State rules
- Audit requirements

Database changes must occur through approved application operations.

---

# 32. EVENT PUBLICATION

Events should be published only after successful business operations.

Preferred conceptual flow:

BEGIN TRANSACTION
    ↓
Validate
    ↓
Execute business operation
    ↓
Update database
    ↓
Commit
    ↓
Publish / trigger real-time event

The implementation must avoid notifying clients about changes that were ultimately rolled back.

---

# 33. EVENT DELIVERY MODEL

The MVP should prefer a managed real-time capability where practical.

A dedicated custom WebSocket infrastructure is NOT required unless implementation needs demonstrate that it is necessary.

The exact provider/technology will be determined by:

TECHNOLOGY-STACK.md

and

DATABASE-ARCHITECTURE.md

The chosen solution must support the required authorization and reliability behavior.

---

# 34. NO UNNECESSARY INFRASTRUCTURE

The MVP should avoid introducing:

- Dedicated WebSocket servers
- Message brokers
- Kafka
- Redis event infrastructure
- Complex event buses

unless there is a demonstrated requirement.

The goal is:

Simple
+
Reliable
+
Free/low-cost for MVP
+
Maintainable

---

# 35. PERFORMANCE

Real-time updates should improve responsiveness without creating unnecessary traffic.

The implementation should avoid:

- Broadcasting every database change.
- Sending events to unrelated clients.
- Large event payloads.
- Excessive polling combined with real-time subscriptions.

Only relevant clients should receive relevant events.

---

# 36. CUSTOMER PRIVACY

Customer-facing events must expose only information necessary for that customer's experience.

For example, a customer may receive:

Their order status.

They should not receive:

- Another customer's phone number.
- Another customer's order details.
- Internal staff information.
- Other dining groups' information.
- Internal operational data not required by the customer.

---

# 37. STAFF PRIVACY AND AUTHORIZATION

Staff users may receive restaurant operational information according to their role.

However:

STAFF

does not automatically mean:

FULL ADMINISTRATIVE ACCESS.

Role permissions must follow the authorization rules.

---

# 38. AUDIT

Important real-time-triggering operations should have corresponding audit records where required.

Examples:

- Order cancellation
- Order state changes
- Table transfer
- Payment confirmation
- Bill finalization
- Session closure

Real-time events are not a replacement for audit records.

---

# 39. OBSERVABILITY

The system should be able to diagnose real-time problems.

Useful information includes:

- Event ID
- Event type
- Request/correlation ID
- Timestamp
- Restaurant ID where appropriate
- Resource ID where appropriate
- Delivery/retry information where supported

Do not log secrets or sensitive authentication data.

---

# 40. TESTING REQUIREMENTS

Real-time functionality must be tested for:

- Event publication
- Event authorization
- Restaurant isolation
- Correct event after state transition
- No event after failed transaction
- Duplicate events
- Missed events
- Reconnection
- Stale client state
- Concurrent operations
- Closed sessions
- Unauthorized subscriptions

---

# 41. MVP REAL-TIME PRIORITY

The MVP should prioritize real-time functionality for the most important workflows.

Priority 1:

OrderCreated

OrderAccepted

OrderPreparing

OrderReady

OrderServed

OrderCancelled

Priority 2:

BillRequested

BillUpdated

PaymentConfirmed

SessionTransferred

SessionClosed

Priority 3:

Additional operational notifications.

---

# 42. FALLBACK STRATEGY

Every critical real-time screen must have an API-based fallback.

Example:

Kitchen screen:

Real-time event
    ↓
Update UI

If no event:

Refresh/fetch
    ↓
GET /kitchen/orders

Customer order screen:

Real-time event
    ↓
Update UI

If no event:

GET /orders/{id}

Real-time must never be the only mechanism for recovering state.

---

# 43. FUTURE EXTENSIONS

Future versions may introduce:

- Advanced notifications
- Push notifications
- SMS notifications
- Email notifications
- Advanced event processing
- Background event queues
- Dedicated WebSocket infrastructure
- Event streaming

These are NOT required for the MVP.

Any such addition must be evaluated against project cost, complexity, and actual need.

---

# 44. ARCHITECTURE CHANGE CONTROL

If the selected real-time technology creates a conflict with:

- Product requirements
- Domain Model
- State Machines
- API Architecture
- Database Architecture
- Security Architecture

STOP.

Document the conflict.

Explain the technical limitation.

Propose alternatives.

Request human approval.

Do not silently change an approved business requirement.

---

# 45. FINAL REAL-TIME PRINCIPLE

The system follows:

BUSINESS ACTION
    ↓
API
    ↓
AUTHORIZATION
    ↓
VALIDATION
    ↓
DOMAIN RULE
    ↓
DATABASE TRANSACTION
    ↓
COMMIT
    ↓
REAL-TIME EVENT
    ↓
AUTHORIZED CLIENTS
    ↓
UI UPDATE

If the real-time event is missed:

CLIENT
    ↓
API
    ↓
AUTHORITATIVE DATABASE STATE
    ↓
UI RECONCILIATION

Therefore:

REAL-TIME = NOTIFICATION

DATABASE = SOURCE OF TRUTH

API = BUSINESS AUTHORITY

SECURITY = SERVER-SIDE

---

# END OF REAL-TIME ARCHITECTURE