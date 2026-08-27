# Security Architecture

Version: 1.0

Status: APPROVED

---

# 1. Security Principle

Never trust the client.

The backend must independently verify every sensitive operation.

Client-side validation is for user experience only.

Security and business-rule enforcement must always happen server-side.

---

# 2. Authentication

## Customer Authentication

Customer authentication flow:

Phone Number
→ OTP
→ OTP Verification
→ Authenticated Customer Session

The customer must be authenticated before accessing protected customer functionality.

The system must not treat scanning a QR code alone as authentication.

---

## Staff Authentication

Staff members must authenticate using the approved staff authentication mechanism.

Authentication must establish:

- User identity
- User role
- Restaurant association
- Account status

---

## Manager Authentication

Managers must authenticate using the approved manager authentication mechanism.

Authentication must establish:

- User identity
- Manager role
- Restaurant association
- Account status

---

# 3. Authentication vs Authorization

Authentication answers:

"Who is this user?"

Authorization answers:

"What is this user allowed to do?"

These must remain separate concepts.

Successfully authenticating a user does not automatically give permission to perform every operation.

---

# 4. Authorization

Authorization must be evaluated server-side.

Role alone is not sufficient.

Authorization should consider:

- User identity
- User role
- Restaurant
- Resource ownership
- Resource state
- Business rules

Example:

STAFF

+

Restaurant A

+

Order belonging to Restaurant A

+

Order in a cancellable state

may allow the staff member to cancel the order.

The same staff member must not be allowed to modify an order belonging to Restaurant B.

---

# 5. Role Boundaries

The system contains the following primary roles:

CUSTOMER
STAFF
KITCHEN
MANAGER

Each role must have clearly defined permissions.

---

## CUSTOMER

Customers may:

- Authenticate using OTP
- Access an authorized table/session
- Create or join an approved dining group
- View menu
- Create orders
- View their orders
- Request a bill
- View applicable bill information

Customers must NOT:

- Modify restaurant configuration
- Modify menu
- Modify other users' permissions
- Close a restaurant bill/session
- Access another restaurant's data
- Change order states controlled by staff/kitchen
- Access staff or manager functionality

---

## STAFF

Staff may perform approved restaurant operational actions such as:

- View assigned restaurant operations
- View active table sessions
- View customer orders
- Modify orders according to business rules
- Manage table/session operations
- Transfer sessions where permitted
- Confirm bill settlement
- Close eligible bills/sessions
- Perform other approved operational actions

Staff must not access another restaurant's resources.

---

## KITCHEN

Kitchen users may perform kitchen-related operations such as:

- View incoming orders
- Accept orders
- Start preparation
- Mark orders ready
- Perform other approved kitchen workflow actions

Kitchen users must not receive unnecessary administrative permissions.

---

## MANAGER

Managers may perform approved management operations such as:

- Menu management
- Restaurant configuration
- Staff-related operations where approved
- Table management
- Session management
- Bill/session closure
- Discount configuration where approved
- Operational reporting where approved

Manager permissions must still be restricted to the manager's restaurant.

---

# 6. Restaurant Isolation

Every restaurant-owned resource must be scoped to the authorized restaurant.

Examples include:

- Tables
- Sessions
- Dining groups
- Orders
- Menu items
- Bills
- Staff accounts
- Kitchen operations

A user must never access another restaurant's data merely by changing an ID in a request.

---

# 7. Client-Supplied IDs

IDs supplied by the client must never be treated as proof of authorization.

For example:

A request containing:

restaurantId = RESTAURANT_B

must not automatically grant access to Restaurant B.

The backend must determine whether the authenticated user is authorized to access the requested resource.

---

# 8. OTP Security

The OTP system must support:

- Secure OTP generation
- OTP expiration
- Maximum verification attempts
- Rate limiting
- Abuse prevention
- Secure verification
- Appropriate temporary storage
- Protection against OTP enumeration

OTP values must not be logged.

OTP values must not be exposed through API responses.

Exact expiration and attempt limits must be finalized during implementation/security review.

---

# 9. Join Code Security

Dining-group join codes must:

- Be sufficiently difficult to guess
- Have a controlled lifetime
- Be invalid after the dining group is closed
- Be invalidated/regenerated when required
- Be rate-limited against repeated guessing
- Never grant access to unrelated tables or restaurants

The join code must only provide access to the intended dining group.

The join code must not provide administrative privileges.

---

# 10. QR Security

Table QR codes identify the intended restaurant table.

Scanning a QR code must NOT by itself grant unrestricted authorization.

The QR flow must still enforce:

- Restaurant validity
- Table validity
- Session validity
- Customer authentication
- Dining-group rules

QR identifiers should not expose sensitive internal information.

---

# 11. Dining Group Security

A customer joining an occupied table must authenticate first.

The customer must provide the valid dining-group join code when required.

The system must verify:

- Table exists
- Table belongs to the restaurant
- Session is active
- Dining group is active
- Join code is valid
- Customer is authenticated

A customer must not be able to join an unrelated group by guessing identifiers.

---

# 12. Session Security

A session represents an active restaurant/table interaction.

The backend must verify that the requesting user is authorized to access the session.

Customers must only see sessions/groups they are legitimately members of.

Staff and managers must only access sessions belonging to their restaurant.

---

# 13. Order Security

The backend must enforce order permissions.

The client must not be able to arbitrarily change:

- Order status
- Order ownership
- Restaurant
- Table
- Dining group
- Item price
- Item availability
- Final order total

Order state transitions must follow the approved workflow.

---

# 14. Order Cancellation Security

Customer cancellation rules:

PENDING
→ Customer cancellation allowed

ACCEPTED / PREPARING
→ Customer cancellation not directly allowed

READY / SERVED
→ Customer cancellation not allowed

Staff/kitchen permissions must follow the approved operational rules.

The backend must enforce these rules.

---

# 15. Order Modification Security

Order modifications must depend on:

- Current order state
- User role
- Restaurant
- Business rules

The client must not bypass state restrictions by sending a different order status.

---

# 16. Input Validation

All API input must be validated.

Examples:

- Phone numbers
- OTP
- Join codes
- IDs
- Quantities
- Menu selections
- Order modifications
- Table identifiers
- Session identifiers
- Bill identifiers
- Discount values
- Notes

Invalid input must be rejected safely.

---

# 17. Financial Data Integrity

The application does NOT process customer payments.

Actual payment happens directly between the customer and the restaurant/hotel.

However, the system is responsible for protecting billing data.

The backend must never trust client-supplied:

- Item prices
- Quantities
- Discounts
- Taxes
- Subtotals
- Grand totals

The backend must calculate or verify the authoritative bill.

---

# 18. Payment Processing Boundary

Payment processing is NOT part of the MVP.

The application must NOT:

- Integrate a payment gateway
- Process UPI payments
- Process card payments
- Process online payments
- Process payment webhooks
- Store card information
- Store UPI credentials
- Verify external payment transactions
- Store payment-provider secrets

The restaurant handles actual payment outside the application.

The application may only allow an authorized staff/manager to confirm that the bill has been settled and close the bill/session.

---

# 19. Bill Closure Security

Customers must NOT be able to close their own bill/session.

Only authorized:

- STAFF
- MANAGER

users may close an eligible bill/session.

Before closure, the backend must verify:

- User is authenticated
- User belongs to the restaurant
- User has permission
- Bill exists
- Bill belongs to the restaurant
- Bill is eligible for closure
- Required billable orders are resolved
- Session is eligible for closure

---

# 20. Secrets

Secrets must:

- Exist only in secure environment configuration
- Never be committed to Git
- Never be returned through APIs
- Never be exposed in frontend code
- Never be logged

Examples:

- Database credentials
- Authentication secrets
- OTP provider credentials
- Storage credentials

---

# 21. Environment Variables

Sensitive environment variables must only be available where required.

Frontend code must never receive server-only secrets.

A safe `.env.example` file may contain placeholders.

Real secrets must remain outside source control.

---

# 22. Database Security

Database access must be restricted to trusted server-side application code.

Clients must never receive unrestricted database access.

Database credentials must never be exposed to the browser.

---

# 23. Database Integrity

The database should enforce appropriate constraints where possible.

Examples:

- Required fields
- Unique identifiers
- Foreign-key relationships
- Valid references
- Appropriate state constraints

Business rules must still be enforced in the application layer.

---

# 24. Rate Limiting

Rate limiting should be applied to abuse-sensitive operations.

Examples:

- OTP requests
- OTP verification
- Join-code attempts
- Authentication endpoints
- Sensitive administrative operations
- Repeated order operations where abuse is possible

Exact limits must be finalized during implementation.

---

# 25. Session Security

Authenticated sessions must:

- Expire appropriately
- Be protected against unauthorized reuse
- Use secure cookie/token handling
- Avoid exposing authentication credentials to client-side logs

Authentication tokens must never be placed in application logs.

---

# 26. Audit

Sensitive administrative and operational actions must be auditable.

Examples:

- Order modification
- Order cancellation by staff
- Table transfer
- Session transfer
- Bill closure
- Menu modification
- Discount modification
- Staff permission changes

Audit records should contain sufficient information to determine:

- Who performed the action
- What action occurred
- Which resource was affected
- When it occurred

---

# 27. Logging

Application logs must not contain:

- OTP values
- Authentication secrets
- Passwords
- Session tokens
- API keys
- Database credentials
- Sensitive customer information unnecessarily

Logs should contain useful technical information without exposing secrets.

---

# 28. Error Handling

Errors returned to users must not expose:

- Stack traces
- Database queries
- Internal file paths
- Secrets
- Internal infrastructure information

Users should receive safe, meaningful error messages.

Detailed technical information should remain server-side.

---

# 29. Dependency Security

Dependencies must be reviewed periodically.

The project should:

- Keep dependencies reasonably up to date
- Remove unused dependencies
- Avoid unnecessary packages
- Review known security vulnerabilities
- Avoid untrusted packages

---

# 30. Security Review Before Production

Before production deployment, review:

- Authentication
- Authorization
- Restaurant isolation
- Customer access
- Staff access
- Kitchen access
- Manager access
- QR security
- Join-code security
- Input validation
- Database security
- Secret handling
- Session security
- API abuse
- Dependency security
- Audit logging
- Bill closure security

---

# 31. Security Decision Rule

Security must never be weakened merely to make implementation easier.

If a requirement conflicts with security:

STOP.

Document the conflict.

Request human approval.

Do not silently bypass the security rule.