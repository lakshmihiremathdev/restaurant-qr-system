# RESTAURANT QR ORDERING SYSTEM

# API ARCHITECTURE

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

This document defines the API architecture for the Restaurant QR Ordering System.

The API is responsible for exposing controlled business operations to:

- Customer Web App
- Staff Web App
- Kitchen Web App
- Manager Web App

The API is the authoritative boundary between clients and the application domain.

Clients must never directly manipulate business state.

---

# 2. API PRINCIPLE

APIs represent business operations.

They must not simply expose database CRUD operations without authorization and business validation.

Bad:

PATCH /orders/{id}

with:

{
  "status": "SERVED"
}

Better:

POST /orders/{id}/served

The server determines whether:

- The actor is authorized.
- The restaurant is correct.
- The order exists.
- The current state allows the transition.
- The requested operation is valid.

---

# 3. API ARCHITECTURE

The conceptual request flow is:

Client
    ↓
Authentication
    ↓
Authorization
    ↓
Input Validation
    ↓
Application Use Case
    ↓
Domain Rules
    ↓
Database / Infrastructure
    ↓
Response

API handlers should remain thin.

Complex business logic must not be buried inside route handlers.

---

# 4. API DOMAINS

Initial API domains:

/auth

/customers

/restaurants

/tables

/dining-groups

/sessions

/menu

/orders

/kitchen

/staff

/bills

/payments

/audit

The `/payments` domain in the MVP is limited to recording restaurant-side payment confirmation.

It does NOT process online customer payments.

---

# 5. AUTHENTICATION

Protected endpoints must require an authenticated identity where appropriate.

Authentication must happen before authorization.

Customer authentication:

Phone
    ↓
OTP
    ↓
OTP verification
    ↓
Authenticated Customer Identity

Staff/Manager/Kitchen authentication:

Secure authentication mechanism
    ↓
Authenticated User Identity

The exact authentication implementation must follow SECURITY-ARCHITECTURE.md and TECHNOLOGY-STACK.md.

---

# 6. AUTHENTICATION APIs

Conceptual customer authentication operations:

POST /auth/customer/request-otp

POST /auth/customer/verify-otp

POST /auth/customer/logout

GET /auth/me

Conceptual staff authentication operations:

POST /auth/login

POST /auth/logout

GET /auth/me

The final authentication mechanism may differ according to the selected technology.

Authentication endpoints must implement appropriate:

- Expiration
- Attempt limits
- Rate limiting
- Abuse prevention
- Secure token/session handling

---

# 7. AUTHORIZATION

Every protected operation must verify authorization server-side.

Authorization must consider:

Identity
+
Role
+
Restaurant
+
Resource
+
Current State
+
Business Rule

Role alone is not sufficient.

Example:

STAFF
+
Restaurant A
+
Order belonging to Restaurant A
+
Order currently PENDING
+
Cancellation/modification rule permits operation

may allow the operation.

A STAFF user from Restaurant B must not be able to access Restaurant A resources.

---

# 8. RESTAURANT ISOLATION

Every restaurant-owned API operation must verify restaurant ownership.

The client must never be trusted merely because it supplied:

restaurantId

The backend must derive or verify restaurant scope from the authenticated identity and resource relationship.

Invalid cross-restaurant requests must be rejected.

---

# 9. CUSTOMER APIs

Conceptual customer operations:

GET /customers/me

GET /customers/me/groups

GET /customers/me/orders

GET /customers/me/sessions

Customers may access only resources to which they are authorized.

Customers must never be able to enumerate all customers or all restaurant sessions.

---

# 10. TABLE APIs

Conceptual operations:

GET /tables/{id}

GET /tables/{id}/session

POST /tables/{id}/session

GET /tables/{id}/qr

POST /tables/{id}/qr/regenerate

POST /tables/{id}/activate

POST /tables/{id}/deactivate

The exact management endpoints require appropriate staff/manager authorization.

A QR identifier does not itself authorize access to an occupied dining group.

---

# 11. TABLE SESSION START

Conceptual:

POST /tables/{id}/session

The backend must validate:

- Customer authentication
- Table existence
- Restaurant ownership
- Table operational status
- Existing active session
- Applicable group/session rules

If the table is available:

A new Dining Group and associated Table Session may be created.

If the table already belongs to an active group:

The customer must use the join flow instead of automatically creating a new unrelated group.

---

# 12. DINING GROUP APIs

Conceptual operations:

POST /dining-groups

GET /dining-groups/{id}

GET /dining-groups/{id}/members

POST /dining-groups/{id}/join

POST /dining-groups/{id}/leave

POST /dining-groups/{id}/regenerate-join-code

The backend must validate membership before returning private group information.

---

# 13. JOIN CODE API

Conceptual operation:

POST /dining-groups/{id}/join

Request:

{
  "joinCode": "..."
}

The backend must verify:

- Authenticated customer
- Dining group exists
- Dining group is active
- Join code is valid
- Join code has not expired
- Join code has not been invalidated
- Customer is not already a member
- Restaurant/table relationship is valid

If valid:

The customer becomes an ACTIVE member.

---

# 14. JOIN CODE SECURITY

Join codes must:

- Have sufficient entropy.
- Have limited lifetime.
- Be invalid after group closure.
- Be invalidated when regenerated.
- Be invalidated when required.
- Be protected against brute-force attempts.

Join-code verification must be rate limited.

The exact code format and expiration values are implementation/security decisions subject to review.

---

# 15. DINING GROUP MEMBER APIs

Conceptual operations:

GET /dining-groups/{id}/members

POST /dining-groups/{id}/leave

Staff/Manager may have additional operational membership controls where required.

Customers may only modify their own membership unless another approved business rule grants permission.

---

# 16. MENU APIs

Customer:

GET /menu

GET /menu/categories

GET /menu/items/{id}

Management:

POST /menu/categories

PATCH /menu/categories/{id}

POST /menu/items

PATCH /menu/items/{id}

PATCH /menu/items/{id}/availability

Management operations require appropriate restaurant authorization.

---

# 17. MENU VALIDATION

When creating an order, the backend must validate:

- Menu item exists.
- Menu item belongs to the restaurant.
- Menu item is currently available.
- Requested quantity is valid.
- Customization is valid.
- Applicable price is authoritative.

The client must not be trusted to submit the final price.

---

# 18. ORDER APIs

Conceptual operations:

POST /orders

GET /orders/{id}

GET /orders/{id}/status

POST /orders/{id}/cancel

POST /orders/{id}/accept

POST /orders/{id}/start-preparing

POST /orders/{id}/ready

POST /orders/{id}/served

Only valid state transitions may succeed.

---

# 19. ORDER CREATION

POST /orders

The backend must validate:

- Authenticated customer
- Active dining group/session
- Customer membership
- Restaurant
- Table/session relationship
- Menu item availability
- Quantity
- Customization
- Pricing
- Applicable business rules

The backend calculates the authoritative order amount.

The client-provided total must never be trusted.

---

# 20. ORDER CANCELLATION

POST /orders/{id}/cancel

Customer cancellation is allowed only when:

Order = PENDING

If the order is:

ACCEPTED
PREPARING
READY
SERVED

customer cancellation must be rejected.

The backend must re-check the current state immediately before applying cancellation.

---

# 21. ORDER STATE APIs

Conceptual transitions:

POST /orders/{id}/accept

PENDING → ACCEPTED

POST /orders/{id}/start-preparing

ACCEPTED → PREPARING

POST /orders/{id}/ready

PREPARING → READY

POST /orders/{id}/served

READY → SERVED

Each operation must validate:

- Current state
- Actor role
- Restaurant
- Resource ownership
- Business rules

The client must never directly set arbitrary order states.

---

# 22. ORDER MODIFICATION APIs

Order modification must be implemented as controlled business operations.

Possible conceptual operation:

PATCH /orders/{id}

However, the backend must enforce state-specific rules.

PENDING:

Modification may be allowed.

ACCEPTED:

Modification restricted.

PREPARING:

Modification highly restricted.

READY:

Modification not allowed.

SERVED:

Modification not allowed.

CANCELLED:

Modification not allowed.

The exact fields permitted at each state must follow STATE-MACHINES.md.

---

# 23. KITCHEN APIs

Conceptual operations:

GET /kitchen/orders

GET /kitchen/orders/{id}

POST /orders/{id}/start-preparing

POST /orders/{id}/ready

Kitchen users may operate only on kitchen-relevant orders belonging to their restaurant.

Kitchen users must not be able to:

- Confirm payment
- Close bills
- Transfer tables
- Modify financial totals
- Access another restaurant

unless explicitly authorized by a future approved rule.

---

# 24. STAFF APIs

Conceptual operations:

GET /staff/orders

GET /staff/sessions

GET /staff/tables

POST /orders/{id}/accept

POST /orders/{id}/served

POST /sessions/{id}/transfer

POST /bills/{id}/finalize

POST /bills/{id}/confirm-payment

POST /sessions/{id}/close

Each operation requires appropriate authorization.

---

# 25. TABLE TRANSFER API

Conceptual operation:

POST /sessions/{id}/transfer

Request:

{
  "destinationTableId": "..."
}

The backend must validate:

- Staff/Manager authorization
- Source session
- Destination table
- Same restaurant
- Destination table availability
- Active session rules
- Dining group relationship

The transfer must be transactional.

The transfer must create an audit record.

Historical relationships must not be destroyed.

---

# 26. MULTI-TABLE APIs

A dining group may contain multiple table sessions.

Conceptual operations:

POST /dining-groups/{id}/tables

GET /dining-groups/{id}/tables

DELETE /dining-groups/{id}/tables/{tableSessionId}

These operations require appropriate authorization.

The backend must prevent:

- Cross-restaurant table assignment
- Assignment of unavailable tables
- Assignment to conflicting active sessions
- Accidental reassignment of unrelated tables

---

# 27. BILL APIs

Conceptual operations:

POST /bills/request

GET /bills/{id}

POST /bills/{id}/finalize

GET /dining-groups/{id}/bill

POST /bills/{id}/confirm-payment

POST /bills/{id}/close

The exact route structure may vary during implementation, but the business operations must remain equivalent.

---

# 28. BILL REQUEST

Customers may request the bill while orders are still being prepared.

Conceptual:

POST /bills/request

The request does NOT automatically close the session.

The backend must identify unresolved orders and continue the applicable billing workflow.

---

# 29. BILL FINALIZATION

Conceptual:

POST /bills/{id}/finalize

The backend must calculate/verify:

- Applicable orders
- Order items
- Authoritative prices
- Quantities
- Discounts, if applicable
- Taxes, if applicable
- Final total

The client must never control the final bill total.

Bill finalization must be protected against duplicate/concurrent requests.

---

# 30. COMBINED BILLING

One dining group may contain multiple table sessions.

Example:

Dining Group G1

    ├── Table Session 1
    ├── Table Session 2
    ├── Table Session 3
    └── Table Session 4

The combined bill must include only sessions belonging to that dining group.

The backend must validate every included session.

A client must never be able to combine arbitrary table/session IDs from unrelated groups.

---

# 31. PAYMENT ARCHITECTURE

The MVP does NOT process customer payments.

There is no:

- Razorpay integration
- Stripe integration
- UPI API integration
- Card gateway
- Wallet gateway
- Payment webhook
- Payment-provider callback

The customer pays the restaurant/hotel directly.

The application records the authorized restaurant staff/manager confirmation.

---

# 32. PAYMENT CONFIRMATION API

Conceptual operation:

POST /bills/{id}/confirm-payment

Example request:

{
  "amount": 1250,
  "method": "COUNTER"
}

The backend must verify:

- Authenticated actor
- Actor role
- Restaurant ownership
- Bill state
- Authoritative bill amount
- Applicable session
- Payment has not already been confirmed

The client cannot directly set:

paymentStatus = PAID

---

# 33. PAYMENT CONFIRMATION

A successful confirmation means:

"An authorized restaurant staff/manager has confirmed that the customer paid the restaurant."

It does NOT mean:

"An online payment provider confirmed the transaction."

The MVP payment confirmation is an internal restaurant operation.

---

# 34. PAYMENT AMOUNT VALIDATION

The server must determine the authoritative bill amount.

The client-provided amount is treated as untrusted input.

The backend must reject:

- Negative amounts
- Invalid amounts
- Amounts exceeding applicable bill rules
- Amounts inconsistent with the finalized bill

The exact behavior for:

- Partial payment
- Split payment
- Refund
- Overpayment
- Payment reversal

is NOT part of the MVP unless separately approved.

---

# 35. BILL CLOSURE

A bill/session must not close simply because:

- Customer requested the bill.
- Bill was generated.
- Customer claims payment.
- Client submitted a payment status.

Closure requires the approved lifecycle conditions.

Conceptual:

Bill Finalized
    ↓
Customer pays restaurant
    ↓
Staff/Manager confirms payment
    ↓
Bill PAID
    ↓
Closure conditions satisfied
    ↓
Bill CLOSED
    ↓
Session CLOSED

---

# 36. SESSION CLOSURE API

Conceptual operation:

POST /sessions/{id}/close

The backend must verify:

- Authorized actor
- Restaurant ownership
- Session state
- Bill state
- Payment confirmation
- Unresolved orders
- Multi-table session conditions
- Group state

If closure conditions are not satisfied, the operation must fail.

---

# 37. SESSION CLOSURE EFFECTS

When a session/group is successfully closed:

- Join code becomes invalid.
- New customers cannot join.
- New orders are rejected.
- Active table sessions are released.
- Tables become available according to table state rules.
- Historical orders remain preserved.
- Historical billing information remains preserved.
- Audit records remain preserved.

---

# 38. AUDIT APIs

Audit data should normally not be exposed to customers.

Conceptual management operations:

GET /audit

GET /audit/{id}

Access requires appropriate staff/manager authorization.

Audit records must not be editable through normal application APIs.

---

# 39. ERROR FORMAT

All APIs should use a consistent structured error format.

Example:

{
  "code": "ORDER_INVALID_STATE",
  "message": "Order cannot be cancelled in its current state.",
  "details": {}
}

Suggested error categories:

AUTHENTICATION_REQUIRED

AUTHENTICATION_FAILED

FORBIDDEN

RESOURCE_NOT_FOUND

VALIDATION_ERROR

INVALID_STATE

CONFLICT

RATE_LIMITED

RESTAURANT_ACCESS_DENIED

JOIN_CODE_INVALID

JOIN_CODE_EXPIRED

ORDER_INVALID_STATE

BILL_INVALID_STATE

PAYMENT_CONFIRMATION_INVALID

SESSION_CLOSED

INTERNAL_ERROR

Internal implementation details, stack traces, secrets, and sensitive infrastructure information must never be exposed.

---

# 40. HTTP STATUS CODES

Use appropriate HTTP status codes.

Examples:

200
Successful read/update operation.

201
Resource successfully created.

204
Successful operation with no response body.

400
Invalid request.

401
Authentication required/failed.

403
Authenticated but not authorized.

404
Resource not found or intentionally hidden where appropriate.

409
Business conflict or invalid concurrent operation.

422
Validation/business input failure where appropriate.

429
Rate limit exceeded.

500
Unexpected server error.

The exact mapping may be standardized during implementation.

---

# 41. IDEMPOTENCY

Operations that may be retried must be protected against accidental duplication where appropriate.

Important examples:

- Order creation
- Bill finalization
- Payment confirmation
- Session closure

The implementation may use idempotency keys or equivalent mechanisms.

Repeated identical requests must not create duplicate business effects.

---

# 42. CONCURRENCY

The backend must safely handle concurrent operations.

Examples:

Two staff users accepting the same order.

Two users attempting to transfer the same table.

Two staff users confirming the same payment.

Two users attempting to close the same session.

The server must re-check the current state and enforce transactional consistency.

---

# 43. INPUT VALIDATION

All API inputs must be validated.

Examples:

- Phone numbers
- OTP
- Join codes
- UUIDs/IDs
- Quantities
- Menu selections
- Customizations
- Order modifications
- Table IDs
- Session IDs
- Bill IDs
- Payment confirmation amounts

Malformed or unauthorized input must be rejected.

---

# 44. UNTRUSTED CLIENT DATA

Never trust:

- Client restaurant IDs
- Client role claims
- Client order status
- Client payment status
- Client prices
- Client totals
- Client bill totals
- Client authorization claims
- Client table ownership
- Client session ownership

The backend must independently derive or verify sensitive information.

---

# 45. API SECURITY

APIs must implement appropriate:

- Authentication
- Authorization
- Input validation
- Rate limiting
- Secure session/token handling
- HTTPS
- CSRF protection where applicable
- Secure headers where applicable
- Request logging without secrets
- Restaurant isolation

Sensitive operations require stronger validation and auditing.

---

# 46. RATE LIMITING

Rate limiting should be applied to abuse-sensitive endpoints.

Examples:

- OTP request
- OTP verification
- Join-code verification
- Login
- Password/security operations if applicable
- Payment confirmation
- Sensitive administrative operations

Exact limits are implementation/security decisions.

---

# 47. API VERSIONING

The API should be designed so future versioning is possible.

Versioning must not introduce unnecessary complexity into the MVP.

The implementation should establish a consistent strategy before public production release.

---

# 48. API RESPONSE PRINCIPLES

Responses should:

- Return only authorized data.
- Avoid exposing internal database structure unnecessarily.
- Avoid exposing secrets.
- Avoid exposing unrelated restaurant data.
- Use consistent response shapes.
- Clearly distinguish successful business operations from errors.

---

# 49. DATABASE BOUNDARY

Clients must never have unrestricted direct database access.

The normal application flow is:

Client
    ↓
API
    ↓
Application Services
    ↓
Domain Rules
    ↓
Database

Database security policies may provide additional protection, but application authorization remains required.

---

# 50. REAL-TIME OPERATIONS

Real-time functionality may be used for:

- New orders
- Order status changes
- Kitchen updates
- Staff notifications
- Customer order updates
- Bill status updates where appropriate

Real-time events must not bypass normal API authorization.

A real-time notification does not itself grant permission to modify a resource.

The real-time architecture is defined separately in:

REALTIME-ARCHITECTURE.md

---

# 51. API AND STATE MACHINES

All state-changing APIs must follow:

STATE-MACHINES.md

Examples:

Order:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY
    ↓
SERVED

Cancellation:

PENDING
    ↓
CANCELLED

Bill:

OPEN
    ↓
REQUESTED
    ↓
FINALIZED
    ↓
PAID
    ↓
CLOSED

The API must reject transitions not explicitly permitted by the state machine.

---

# 52. API AND DATABASE ARCHITECTURE

API behavior must respect:

DATABASE-ARCHITECTURE.md

The API must not bypass:

- Foreign keys
- Restaurant isolation
- Transaction boundaries
- Unique constraints
- State constraints
- Audit requirements

The database is not merely a storage layer.

It is part of the system's data integrity boundary.

---

# 53. TRANSACTIONAL OPERATIONS

The following operations should be treated as transactional where multiple records must change together:

Order creation

Order state transition + history

Dining group creation

Join group + membership creation

Table transfer

Adding a table to a group

Bill finalization

Payment confirmation

Session closure

The system must avoid partially completed business operations.

---

# 54. API LOGGING

API logs may record:

- Request type
- Endpoint
- Timestamp
- Request correlation ID
- Authenticated actor ID where appropriate
- Restaurant ID where appropriate
- Response status
- Processing duration
- Error category

Logs must not contain:

- OTP values
- Authentication secrets
- Session secrets
- Payment credentials
- Sensitive tokens
- Raw passwords

---

# 55. CORRELATION IDs

Requests should support a correlation/request ID for troubleshooting.

Example:

X-Request-ID

The identifier should allow related application logs to be connected without exposing sensitive information.

---

# 56. API DOCUMENTATION

The implemented API should eventually have machine-readable API documentation such as OpenAPI.

The API documentation must remain consistent with:

- Domain Model
- State Machines
- Database Architecture
- Security Architecture
- Testing Architecture

API documentation must not become the source of truth for business rules.

Business rules remain defined by the approved architecture/domain documents.

---

# 57. API TESTING REQUIREMENTS

Every important API must have tests for:

- Successful operation
- Invalid input
- Unauthenticated request
- Unauthorized request
- Wrong restaurant
- Wrong resource owner
- Invalid state
- Duplicate request
- Concurrent request
- Closed session
- Expired join code
- Invalid join code
- Missing required data

Sensitive endpoints must include security tests.

---

# 58. API CHANGE CONTROL

If an API requirement conflicts with:

- Product requirements
- Approved workflow
- Domain Model
- State Machines
- Database Architecture
- Security Architecture

STOP.

Do not silently change the business behavior.

Document:

1. The conflict.
2. The affected API.
3. The affected business rule.
4. The proposed solution.
5. The implementation impact.

Request project-owner approval.

Only after approval may the API contract be changed.

---

# 59. FUTURE PAYMENT INTEGRATION

Future versions may introduce online payment providers.

Such integrations must be isolated behind a payment abstraction/interface.

Future payment providers may include:

- Payment gateway
- UPI provider
- Card provider
- Wallet provider

However:

NONE are part of the MVP.

The MVP must remain fully functional without online payment integration.

---

# 60. FINAL MVP API PRINCIPLE

The API must follow:

AUTHENTICATE
    ↓
AUTHORIZE
    ↓
VALIDATE
    ↓
CHECK RESTAURANT
    ↓
CHECK RESOURCE
    ↓
CHECK CURRENT STATE
    ↓
CHECK BUSINESS RULE
    ↓
EXECUTE TRANSACTION
    ↓
AUDIT WHEN REQUIRED
    ↓
RETURN RESPONSE

Never:

CLIENT REQUEST
    ↓
DIRECT DATABASE UPDATE

The backend is the authoritative business boundary.

---

# END OF API ARCHITECTURE