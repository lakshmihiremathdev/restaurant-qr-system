# RESTAURANT QR ORDERING SYSTEM

# SYSTEM ARCHITECTURE

Version: 1.0

Status: APPROVED

---

# 1. ARCHITECTURE GOAL

The system will use a modular monolithic architecture for the MVP.

The application will remain one deployable system while maintaining strong internal boundaries between business domains.

The architecture must support:

- Authentication
- Customer ordering
- Restaurant management
- Table management
- Dining groups
- Sessions
- Menu management
- Orders
- Kitchen operations
- Staff operations
- Manager operations
- Billing
- External payment confirmation
- Notifications
- Audit
- Realtime updates

Microservices are NOT required for the MVP.

The system should prioritize:

- Correctness
- Security
- Maintainability
- Testability
- Simplicity

over premature distributed architecture.

---

# 2. HIGH-LEVEL ARCHITECTURE

The conceptual architecture is:

Customer Web App
        |
        |
Staff Web App
        |
        |
Kitchen Web App
        |
        |
Manager Web App
        |
        v
Application API
        |
        +----------------------+
        |                      |
        v                      v
Domain Services          Authentication
        |
        +----------------------+
        |                      |
        v                      v
   Relational Database    External Services
                               |
                               +-- OTP Provider
                               +-- File/Image Storage if required
                               +-- Notification Services if required
                               +-- Future Payment Provider
                                   NOT USED IN MVP

The frontend communicates with the backend/application API.

The browser must never have unrestricted access to the database.

---

# 3. APPLICATION ARCHITECTURE

The application should be organized primarily by business domain rather than only by technical type.

Recommended conceptual modules:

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

/billing

/payment-confirmation

/notifications

/audit

The exact folder structure may vary according to the selected framework.

The implementation must preserve clear domain boundaries even if the framework uses a different physical folder structure.

---

# 4. MODULAR MONOLITH PRINCIPLE

The MVP should be implemented as a modular monolith.

This means:

- One primary application.
- One primary deployment.
- Clear internal modules.
- Clear domain boundaries.
- Shared infrastructure where appropriate.
- No unnecessary microservices.

A module must not directly bypass another module's business rules simply because the modules exist in the same application.

Communication between domains should happen through clear services/use cases/interfaces.

---

# 5. ARCHITECTURAL LAYERS

Each major domain should maintain separation between:

Presentation/API
        ↓
Application/Use Cases
        ↓
Domain/Business Rules
        ↓
Data Access/Infrastructure

The exact naming may differ according to the selected framework.

The important principle is separation of responsibility.

Business rules must not be buried inside:

- UI components
- Controllers
- Database queries
- Client-side state
- Route handlers

---

# 6. FRONTEND

The frontend will provide role-appropriate web experiences.

Initial interfaces:

1. Customer
2. Staff
3. Kitchen
4. Manager

For the MVP, a shared web application with clear route boundaries and role-based interfaces is preferred.

Separate applications should NOT be introduced unless implementation complexity clearly justifies them.

The frontend is responsible for:

- Presentation
- Navigation
- User interaction
- Form handling
- Client-side validation for usability
- Displaying server responses
- Local UI state

The frontend is NOT authoritative for:

- Permissions
- Prices
- Order state
- Billing totals
- Payment confirmation
- Restaurant ownership
- Session ownership

---

# 7. BACKEND

The backend is the authoritative application layer.

The backend is responsible for:

- Authentication
- Authorization
- Restaurant isolation
- Table validation
- Session validation
- Dining group logic
- Customer membership
- Join-code validation
- Menu availability
- Order creation
- Order state transitions
- Order cancellation rules
- Staff order modifications
- Pricing
- Billing
- External payment confirmation
- Session closure
- Audit events
- Data integrity

The backend must independently validate every sensitive operation.

---

# 8. DATABASE

A relational database is required for the core transactional system.

A relational model is preferred because the system has strong relationships between:

- Restaurants
- Users
- Roles
- Tables
- QR identifiers
- Sessions
- Dining groups
- Group memberships
- Menu categories
- Menu items
- Orders
- Order items
- Bills
- Bill items
- Payment confirmations
- Audit records

The database must enforce appropriate:

- Foreign keys
- Unique constraints
- Required fields
- Indexes
- Data integrity rules

Detailed database design will be defined in:

docs/architecture/DATABASE-ARCHITECTURE.md

---

# 9. CORE DOMAIN MODEL

The system contains the following core concepts:

Restaurant

User

Role

Table

Table QR

Customer Group

Group Membership

Dining Session

Join Code

Menu Category

Menu Item

Order

Order Item

Bill

Bill Item

Payment Confirmation

Audit Event

These concepts must remain distinct.

For example:

A customer is not the same thing as a customer group.

A customer group is not the same thing as a table.

A table is not the same thing as a session.

A payment confirmation is not the same thing as an online payment transaction.

---

# 10. CUSTOMER AND GROUP MODEL

One authenticated customer represents one individual person.

A customer group represents multiple people dining together.

Example:

Customer A
Customer B
Customer C
Customer D
        ↓
Customer Group
        ↓
Dining Session

Multiple customers may therefore place orders against the same group/session.

The group is the shared dining context.

---

# 11. TABLE AND GROUP MODEL

A normal customer group may use one table.

A large customer group may use multiple tables.

Example:

Customer Group A
        |
        +-- Table 1
        +-- Table 2
        +-- Table 3
        +-- Table 4

The system must preserve the identity of every individual table while allowing them to belong to the same approved group/session structure.

---

# 12. MULTI-TABLE BILLING

A large customer group may occupy multiple tables.

Staff may combine the bills of related tables when required.

Example:

Table 1
Bill = ₹1,000

Table 2
Bill = ₹1,500

Table 3
Bill = ₹800

Combined bill:

₹3,300

The combined total must be calculated from authoritative server-side billing data.

The client must never provide the final combined amount.

Unrelated tables/groups must not be combined.

---

# 13. CUSTOMER QR FLOW

The customer workflow is:

Scan Table QR
        ↓
Identify Restaurant + Table
        ↓
Authenticate using OTP
        ↓
Determine session state
        ↓
Create new group OR join existing group
        ↓
Access menu
        ↓
Create orders
        ↓
Track orders
        ↓
Request bill
        ↓
Receive bill
        ↓
Pay restaurant directly
        ↓
Staff/Manager confirms payment
        ↓
Session closes

---

# 14. TABLE QR ARCHITECTURE

The QR identifies a table.

The QR must NOT contain:

- Passwords
- OTPs
- Authentication tokens
- Database credentials
- Sensitive customer information
- Administrative permissions

Scanning the QR does not itself authorize access to another customer's private session.

Additional authentication and group membership rules must be applied.

---

# 15. CUSTOMER GROUP JOINING

The first authenticated customer may establish the customer group/session when the table has no active group/session.

The system generates a secure join code.

Additional customers must:

1. Scan the appropriate table QR.
2. Authenticate using OTP.
3. Enter the valid join code.
4. Pass server-side validation.
5. Become a member of the appropriate group/session.

The join code does not provide staff or manager permissions.

---

# 16. JOIN CODE SECURITY

Join codes must:

- Be securely generated.
- Be difficult to guess.
- Have limited lifetime.
- Be validated server-side.
- Be associated with the correct active session/group.
- Become invalid after session closure.
- Be invalidated when explicitly regenerated.
- Be protected against brute-force attempts.

---

# 17. DIFFERENT GROUP ISOLATION

Scanning the same physical table QR does not automatically grant access to an existing customer group.

If an active group exists:

A new authenticated customer must provide the valid join mechanism.

Without valid group membership:

The customer must not access:

- Existing customer orders
- Existing customer information
- Existing customer session details
- Existing group data

---

# 18. SESSION ARCHITECTURE

A dining session represents the active dining lifecycle.

A session connects the appropriate:

- Restaurant
- Customer group
- Table/table relationships
- Orders
- Billing context

A session remains active until the authorized closure process is completed.

---

# 19. SESSION LIFECYCLE

The conceptual lifecycle is:

ACTIVE
    ↓
BILL REQUESTED
    ↓
PAYMENT CONFIRMED
    ↓
CLOSED

The exact database state model may be refined during database design.

A bill request does NOT automatically close the session.

---

# 20. BILL REQUEST WHILE ORDERS ARE PREPARING

Customers may request the bill while one or more orders are still being prepared.

The session must remain active.

Example:

Customer requests bill
        ↓
Order still PREPARING
        ↓
Session remains ACTIVE

The system must not close the session merely because a bill was requested.

All billable orders must be appropriately resolved before final closure.

---

# 21. ORDER ARCHITECTURE

The order lifecycle is:

PENDING
    ↓
ACCEPTED
    ↓
PREPARING
    ↓
READY
    ↓
SERVED

Invalid state transitions must be rejected by the backend.

---

# 22. CUSTOMER ORDER CANCELLATION

Customer cancellation rules:

PENDING
→ Customer cancellation ALLOWED

ACCEPTED
→ Customer cancellation NOT ALLOWED

PREPARING
→ Customer cancellation NOT ALLOWED

READY
→ Customer cancellation NOT ALLOWED

SERVED
→ Customer cancellation NOT ALLOWED

The backend must enforce these rules.

---

# 23. STAFF ORDER MODIFICATION

Staff may modify an order according to its current state and permissions.

Before preparation:

Allowed with appropriate rules.

During preparation:

Restricted.

After READY:

Not allowed.

The backend must enforce the current order state.

---

# 24. KITCHEN ARCHITECTURE

Kitchen workflow:

ACCEPTED
    ↓
PREPARING
    ↓
READY

Kitchen staff may update authorized orders.

Kitchen users must be restricted to their authorized restaurant.

Kitchen actions must be auditable where appropriate.

---

# 25. STAFF ARCHITECTURE

Staff may perform authorized restaurant operational actions.

Examples:

- View tables
- View active sessions
- View orders
- Accept orders
- Modify permitted orders
- Update order workflow
- View bill requests
- Confirm external payment
- Close sessions
- Transfer table sessions
- Combine related table bills

All operations must be server-authorized.

---

# 26. MANAGER ARCHITECTURE

Managers may perform authorized restaurant management and operational actions.

Manager permissions must be explicitly defined.

Manager access remains restaurant-scoped.

A manager from Restaurant A must not access Restaurant B data.

---

# 27. TABLE TRANSFER

Authorized staff/manager may transfer an active table session.

Conceptual flow:

Validate source table
        ↓
Validate destination table
        ↓
Validate session
        ↓
Validate permissions
        ↓
Transfer appropriate session/table relationship
        ↓
Record audit event

Existing orders and billing relationships must remain traceable.

---

# 28. TRANSACTION BOUNDARIES

Database transactions should be used when multiple related records must change atomically.

Examples:

## Order creation

Validate request
        ↓
Validate session
        ↓
Validate menu items
        ↓
Calculate authoritative prices
        ↓
Create order
        ↓
Create order items
        ↓
Commit

---

## Table transfer

Validate source
        ↓
Validate destination
        ↓
Validate session
        ↓
Update appropriate relationships
        ↓
Create audit event
        ↓
Commit

---

## Bill finalization

Validate session
        ↓
Validate billable orders
        ↓
Calculate authoritative totals
        ↓
Create/finalize bill
        ↓
Commit

---

## External payment confirmation

Validate staff/manager authorization
        ↓
Validate bill
        ↓
Validate payment state
        ↓
Record external payment confirmation
        ↓
Update bill/session state
        ↓
Create audit event
        ↓
Commit

No payment gateway transaction occurs.

---

# 29. PAYMENT BOUNDARY

The MVP does NOT process customer payments online.

The customer pays the restaurant/hotel directly.

The application does NOT integrate:

- Razorpay
- Stripe
- PayPal
- UPI payment gateway
- Card processor
- Payment gateway
- Payment webhook
- Online payment SDK

The application only records an authorized staff/manager confirmation that the restaurant received payment.

---

# 30. PAYMENT CONFIRMATION

Payment confirmation is an operational action.

Conceptual flow:

Customer receives bill
        ↓
Customer pays restaurant directly
        ↓
Staff/Manager verifies payment
        ↓
Staff/Manager confirms payment in system
        ↓
System records confirmation
        ↓
Bill/session can proceed to closure

The system must not claim that an external payment was successful unless the authorized staff/manager confirms it.

---

# 31. FUTURE PAYMENT INTEGRATION

Future online payment integration may be introduced later.

Potential future providers may be evaluated separately.

Future payment processing must NOT be implemented as part of the MVP.

Any future payment integration requires:

- New requirements
- Architecture review
- Security review
- Payment-provider review
- Owner approval

---

# 32. AUTHENTICATION BOUNDARY

Authentication is responsible for:

"Who is this user?"

Authorization is responsible for:

"What is this user allowed to do?"

Conceptual flow:

Authentication
        ↓
Authenticated Identity
        ↓
Authorization
        ↓
Restaurant Scope
        ↓
Resource Scope
        ↓
Business Operation

Authentication must remain separated from domain business logic.

---

# 33. AUTHORIZATION

Authorization must be enforced server-side.

Authorization should consider:

- Identity
- Role
- Restaurant
- Resource ownership
- Session membership
- Current resource state
- Business rules

Role alone is not sufficient.

Example:

STAFF

+

Restaurant A

+

Order belonging to Restaurant A

+

Order in an allowed state

may allow a particular operation.

---

# 34. RESTAURANT ISOLATION

Every restaurant-owned resource must be scoped to the appropriate restaurant.

Examples:

- Tables
- Sessions
- Customer groups
- Orders
- Menu
- Bills
- Staff
- Managers

A client-provided restaurant ID must never be trusted without server-side authorization.

---

# 35. API ARCHITECTURE

The API should expose business operations rather than database internals.

Bad conceptual API:

POST /update-order-row

Better conceptual API:

POST /orders/{id}/cancel

Examples of meaningful business operations:

- Create order
- Cancel order
- Accept order
- Start preparation
- Mark ready
- Mark served
- Request bill
- Confirm external payment
- Close session
- Transfer table
- Join group

API details will be defined in:

docs/architecture/API-ARCHITECTURE.md

---

# 36. API REQUEST FLOW

Protected request flow:

Client
    ↓
Request
    ↓
Authentication
    ↓
Authorization
    ↓
Input validation
    ↓
Restaurant isolation check
    ↓
Resource ownership check
    ↓
Business rule validation
    ↓
Domain service/use case
    ↓
Database transaction where required
    ↓
Response

No sensitive operation should bypass this general security model.

---

# 37. ERROR HANDLING

The backend should return structured errors.

Errors should distinguish between:

- Authentication failure
- Authorization failure
- Validation failure
- Resource not found
- Invalid state transition
- Conflict
- Rate-limit failure
- External service failure
- Internal server error

The system must not expose:

- Stack traces
- Database credentials
- Secrets
- Internal security information
- Sensitive implementation details

---

# 38. LOGGING

The system should provide structured application logging.

Important technical events may include:

- Authentication failures
- Authorization failures
- API failures
- Order creation
- Order state changes
- Billing errors
- External payment confirmation events
- Table transfers
- Session closure
- Critical system errors

Logs must not expose:

- OTP values
- Passwords
- Authentication secrets
- Access tokens
- Database credentials
- Other sensitive secrets

---

# 39. AUDIT

Audit records are separate from normal application logs.

Logs answer:

"What happened technically?"

Audit records answer:

"Who performed a business action and what changed?"

Important auditable actions include:

- Order modification
- Order cancellation by staff
- Table transfer
- Bill modification
- External payment confirmation
- Session closure
- Important administrative changes

---

# 40. REALTIME COMMUNICATION

Realtime communication may be used for:

- New order notifications
- Order status updates
- Kitchen updates
- Staff updates
- Customer order status
- Bill request notifications
- Relevant session changes

Realtime communication must never bypass normal authorization.

A realtime event must only be delivered to users who are authorized to receive it.

Detailed realtime architecture will be defined in:

docs/architecture/REALTIME-ARCHITECTURE.md

---

# 41. DOMAIN EVENTS

The architecture should allow internal domain events where useful.

Possible events include:

- OrderCreated
- OrderAccepted
- OrderPreparing
- OrderReady
- OrderServed
- OrderCancelled
- BillRequested
- BillFinalized
- ExternalPaymentConfirmed
- SessionTransferred
- SessionClosed

The MVP does NOT require an external event bus.

Simple internal event handling is preferred initially.

---

# 42. CONCURRENCY

The system must account for simultaneous operations.

Examples:

- Multiple customers placing orders simultaneously.
- Multiple customers joining a group simultaneously.
- Two staff members updating the same order.
- Two staff members confirming the same bill.
- Two staff members closing the same session.
- Two staff members transferring the same table.

The system must use appropriate transactions, constraints, locking, or equivalent mechanisms where necessary.

---

# 43. IDEMPOTENCY

Important operations should protect against duplicate execution.

Examples:

- Duplicate order submission
- Duplicate join operation
- Duplicate payment confirmation
- Duplicate session closure
- Duplicate table transfer

The exact idempotency mechanism will be selected during implementation.

---

# 44. PERFORMANCE

The MVP should prioritize correctness and maintainability.

The system should avoid:

- N+1 database queries
- Unbounded queries
- Excessive API calls
- Excessive realtime events
- Unnecessary database writes
- Large uncontrolled payloads

Pagination should be used where datasets may grow significantly.

---

# 45. CACHING

Caching may be introduced for relatively stable read-heavy information.

Potential examples:

- Menu
- Restaurant configuration
- Static information

Authoritative transactional data must remain database-backed.

Do not introduce caching that can cause incorrect:

- Order states
- Bill totals
- Payment states
- Session states

---

# 46. FILE STORAGE

Images and uploaded assets should use an appropriate file/object storage abstraction.

Large binary files should not be unnecessarily stored directly in relational database rows.

File storage details will be defined if required by the implementation.

---

# 47. BACKGROUND JOBS

Background jobs may be introduced for:

- Notifications
- Cleanup
- Retryable external operations
- Reports
- Non-critical processing

The MVP should avoid unnecessary background infrastructure.

Synchronous processing is preferred where it is simple, safe, and sufficient.

---

# 48. SECURITY PRINCIPLE

The core security principle is:

NEVER TRUST THE CLIENT.

Security must cover:

- Authentication
- Authorization
- Restaurant isolation
- Input validation
- Rate limiting
- Secure session/token handling
- Secret management
- HTTPS
- Database access controls
- Audit logging
- Concurrency protection

Detailed requirements are defined in:

docs/architecture/SECURITY-ARCHITECTURE.md

---

# 49. CONFIGURATION

Environment-specific configuration must be separated from source code.

Secrets must:

- Exist only in secure environment configuration.
- Never be committed to source control.
- Never be returned through APIs.
- Never be logged.

---

# 50. DEPENDENCIES

Use the minimum number of dependencies required.

Before adding a dependency, consider:

- Is it necessary?
- Can existing project functionality solve the problem?
- Is it maintained?
- Does it introduce security risk?
- Does it introduce unnecessary complexity?
- Is the license acceptable?
- Does it significantly increase bundle/runtime size?

---

# 51. DATABASE ACCESS

The browser/client must never receive unrestricted database access.

The expected flow is:

Browser
    ↓
Application API
    ↓
Authorized domain/application service
    ↓
Data access layer
    ↓
Database

Direct browser-to-database access is not allowed for protected business data.

---

# 52. SCALABILITY

The MVP should support:

- Multiple restaurants
- Multiple tables
- Multiple active sessions
- Multiple customers
- Multiple customer groups
- Multiple simultaneous orders
- Multiple kitchen users
- Multiple staff users
- Multiple managers

The architecture should allow future scaling without requiring a complete rewrite.

Premature microservices are not required.

---

# 53. FUTURE EXTENSIBILITY

The architecture should leave room for future:

- Online payment integration
- Mobile applications
- Advanced analytics
- Notifications
- Advanced reporting
- Additional restaurant branches
- Additional integrations

Future capabilities must not complicate the MVP unnecessarily.

---

# 54. ARCHITECTURAL SOURCE OF TRUTH

Implementation must follow the approved project documentation.

Priority order:

1. Project Owner Decisions
2. PRODUCT-REQUIREMENTS.md
3. BUSINESS-RULES.md
4. ARCHITECTURE.md
5. SECURITY-ARCHITECTURE.md
6. DATABASE-ARCHITECTURE.md
7. API-ARCHITECTURE.md
8. REALTIME-ARCHITECTURE.md
9. TESTING-ARCHITECTURE.md
10. DEPLOYMENT-ARCHITECTURE.md
11. PRODUCT-BACKLOG.md

If two documents conflict, implementation must STOP and the conflict must be reported.

Antigravity must not silently choose a new business rule.

---

# 55. ARCHITECTURAL CHANGE CONTROL

Technology may be changed before implementation if a technically better option is identified.

However, approved business requirements must not be changed silently.

Examples of changes requiring project-owner approval:

- Changing authentication model
- Changing database technology
- Changing order lifecycle
- Changing customer joining rules
- Changing session model
- Changing billing rules
- Adding online payment
- Changing restaurant isolation
- Changing role permissions
- Changing deployment architecture

If an architectural limitation affects an approved requirement:

STOP.

Document the issue.

Explain the impact.

Request human approval.

Do not silently redesign the product.

---

# 56. MVP ARCHITECTURAL BOUNDARY

The MVP is:

WEB ONLY

MODULAR MONOLITH

RELATIONAL DATABASE

SERVER-AUTHORITATIVE BUSINESS LOGIC

MULTI-RESTAURANT ISOLATION

CUSTOMER OTP AUTHENTICATION

CUSTOMER GROUPS

JOIN CODES

TABLE QR ACCESS

MULTIPLE ORDERS

KITCHEN WORKFLOW

STAFF WORKFLOW

MANAGER WORKFLOW

BILLING

EXTERNAL PAYMENT CONFIRMATION

SESSION CLOSURE

MULTI-TABLE GROUPS

COMBINED TABLE BILLING

TABLE TRANSFER

REALTIME UPDATES WHERE REQUIRED

AUDIT LOGGING

TESTING

DEPLOYMENT

---

# 57. EXPLICITLY OUT OF MVP ARCHITECTURE

The following are NOT part of the current MVP:

- Online payment gateways
- Card processing
- UPI payment processing
- Payment webhooks
- Payment SDKs
- Native Android application
- Native iOS application
- Microservices
- Distributed event bus
- Complex analytics infrastructure
- Cryptocurrency payments
- Automated payment settlement

These may be considered in future phases only after explicit approval.

---

# 58. ARCHITECTURAL PRINCIPLE

The system should always prefer:

Simple
+
Correct
+
Secure
+
Testable
+
Maintainable

over:

Complex
+
Distributed
+
Prematurely scalable

The architecture exists to support the approved product.

The architecture must never silently redefine the product.

---

# END OF SYSTEM ARCHITECTURE