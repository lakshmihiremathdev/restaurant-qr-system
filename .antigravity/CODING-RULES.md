# ANTIGRAVITY CODING RULES

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines mandatory coding standards for the Restaurant QR Ordering System.

The AI development agent must follow these rules whenever creating or modifying code.

The goal is:

- Clean code
- Secure code
- Maintainable code
- Testable code
- Scalable code
- Understandable code
- Consistent code
- Minimal unnecessary complexity

---

# 2. GENERAL PRINCIPLE

Prefer:

SIMPLE
+
CLEAR
+
SAFE
+
TESTABLE

over:

COMPLEX
+
CLEVER
+
UNNECESSARY

Do not introduce complexity unless there is a clear technical reason.

---

# 3. FOLLOW THE APPROVED ARCHITECTURE

All implementation must follow:

docs/architecture/ARCHITECTURE.md

Relevant architecture documents must also be followed.

These include:

docs/architecture/API-ARCHITECTURE.md

docs/architecture/BILLING-ARCHITECTURE.md

docs/architecture/REALTIME-ARCHITECTURE.md

docs/architecture/SECURITY-ARCHITECTURE.md

docs/architecture/TECHNOLOGY-STACK.md

docs/architecture/TESTING-ARCHITECTURE.md

docs/architecture/DEPLOYMENT-ARCHITECTURE.md

If code conflicts with approved architecture:

STOP.

Do not silently change the architecture.

Report the conflict.

---

# 4. USE THE APPROVED TECHNOLOGY STACK

Use the technologies defined in:

docs/architecture/TECHNOLOGY-STACK.md

Do not replace major technologies without approval.

Do not introduce another framework simply because it is familiar or convenient.

---

# 5. TYPESCRIPT

If TypeScript is part of the approved stack:

Use TypeScript consistently.

Prefer explicit types for:

- API contracts
- Database entities
- Function parameters
- Function return values
- Important state objects
- Authentication context
- Authorization context

Avoid:

any

unless there is a documented technical reason.

Do not use:

// @ts-ignore

to hide errors without a clear explanation.

Do not disable strict type checking merely to make code compile.

---

# 6. NAMING

Use descriptive names.

GOOD:

getActiveTableSession()

calculateBillTotal()

verifyCustomerIdentity()

createOrder()

BAD:

doThing()

process()

handleData()

temp()

x()

Names should describe intent.

---

# 7. VARIABLES

Prefer meaningful variable names.

GOOD:

const tableSession = ...

const authenticatedCustomer = ...

const orderItems = ...

const calculatedTotal = ...

Avoid unclear abbreviations.

Avoid unnecessary single-letter variables except in very small local contexts such as loops.

---

# 8. FUNCTIONS

Functions should have one clear responsibility.

Prefer:

createOrder()

validateOrderItems()

calculateOrderTotal()

over one large function that performs everything.

Avoid functions that:

- Validate input
- Query database
- Calculate prices
- Send notifications
- Modify multiple unrelated resources
- Return UI-specific data

all at the same time.

---

# 9. FUNCTION SIZE

Keep functions reasonably small.

If a function becomes difficult to understand:

Consider splitting it into smaller functions.

Do not split code artificially just to create many tiny functions.

Clarity is the goal.

---

# 10. SINGLE RESPONSIBILITY

Each module should have a clear responsibility.

Examples:

Authentication service:

- Authentication-related operations.

Order service:

- Order-related operations.

Billing service:

- Billing-related operations.

Table service:

- Table/session-related operations.

Do not place unrelated business logic into random utility files.

---

# 11. BUSINESS LOGIC

Business rules must be implemented in appropriate backend/domain/service layers.

Do not rely on the frontend to enforce important business rules.

Examples:

- Order cancellation.
- Order state transitions.
- Table ownership.
- Group joining.
- Session closure.
- Staff permissions.
- Manager permissions.
- Bill calculation.

The backend must independently enforce these rules.

---

# 12. NEVER TRUST THE CLIENT

Client-provided values must be treated as untrusted.

Never trust:

- Price
- Total
- Discount
- Tax
- Restaurant ID
- Customer ID
- Staff ID
- Manager ID
- Order status
- Permission
- Payment status
- Table ownership
- Session ownership

The server must verify sensitive values.

---

# 13. AUTHENTICATION

Authentication must be handled according to:

docs/architecture/SECURITY-ARCHITECTURE.md

Do not implement authentication shortcuts for convenience.

Do not trust:

localStorage

client state

URL parameters

hidden fields

or frontend role information

as proof of identity.

---

# 14. AUTHORIZATION

Authorization must happen server-side.

Do not rely only on:

if (user.role === "manager")

on the frontend.

The backend must verify:

- Identity.
- Role.
- Restaurant.
- Resource ownership.
- Resource state.
- Permission.

---

# 15. RESTAURANT ISOLATION

This is a multi-restaurant system.

Every protected resource must be scoped correctly.

Example:

Restaurant A user

must not access

Restaurant B orders.

Never allow an arbitrary client-provided ID to bypass restaurant authorization.

Always verify ownership/access on the server.

---

# 16. DATABASE ACCESS

Database access must remain controlled.

Do not expose unrestricted database access to the client.

Use appropriate server-side data-access patterns.

Validate data before persistence.

Do not blindly save client-provided objects.

---

# 17. DATABASE QUERIES

Queries should retrieve only the required data.

Avoid unnecessary:

SELECT *

when specific fields are sufficient.

Avoid loading large datasets unnecessarily.

Use appropriate:

- Filtering
- Pagination
- Indexing
- Sorting
- Limits

when required.

---

# 18. DATABASE MUTATIONS

Before modifying a resource:

Verify:

- Authentication.
- Authorization.
- Restaurant scope.
- Resource existence.
- Resource state.

Example:

Do not update an order simply because the client supplied:

orderId

First verify that the authenticated user is authorized to modify that order.

---

# 19. TRANSACTIONS

Use database transactions when multiple related operations must succeed or fail together.

Examples:

- Creating an order and its items.
- Closing a bill and updating session state.
- Combining multiple bill records where consistency is required.

Do not use transactions unnecessarily.

---

# 20. ORDER STATE MACHINE

Order status changes must follow the approved workflow.

Typical lifecycle:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

Invalid transitions must be rejected.

Do not allow arbitrary client-supplied status changes.

---

# 21. ORDER CANCELLATION

Cancellation rules:

PENDING:

Customer cancellation allowed.

ACCEPTED / PREPARING:

Staff/Kitchen controlled.

READY / SERVED:

Customer cancellation not allowed.

The exact authorization must be enforced server-side.

---

# 22. ORDER MODIFICATION

Before preparation:

Allowed according to approved rules.

During preparation:

Restricted.

After READY:

Not allowed.

Do not implement unrestricted order modification.

---

# 23. CUSTOMER GROUPS

Multiple people from the same group may share one table session.

The first authenticated customer may create the group/session.

Additional customers must:

Scan the same valid table QR.

Authenticate.

Provide the valid join code.

Then they may join the active group.

Do not allow unrelated users to join an active session without the required authorization mechanism.

---

# 24. JOIN CODES

Join codes must be handled according to security requirements.

Do not:

- Use predictable codes.
- Expose internal identifiers.
- Store sensitive values unnecessarily.
- Allow unlimited attempts.

Validate:

- Code.
- Expiration.
- Session state.
- Table.
- Restaurant.
- User authorization.

---

# 25. TABLE SESSIONS

A table session represents an active customer group associated with a table.

Do not confuse:

TABLE

with:

TABLE SESSION

with:

CUSTOMER

with:

ORDER

with:

BILL

These are separate concepts.

---

# 26. MULTIPLE TABLE GROUPS

A large customer group may occupy multiple tables.

Example:

Group

→ Table 10

→ Table 11

→ Table 12

→ Table 13

The tables remain individually identifiable.

Staff may combine their bills during settlement.

Do not automatically merge unrelated tables or sessions.

---

# 27. TABLE TRANSFER

Table session transfers must:

- Verify authorization.
- Verify source session.
- Verify destination table.
- Prevent invalid conflicts.
- Preserve order relationships.
- Maintain auditability where required.

Never perform a transfer based solely on client-provided table IDs.

---

# 28. BILLING

The application must calculate bill values server-side.

Never trust client-provided:

- Subtotal.
- Tax.
- Discount.
- Grand total.

Use authoritative menu/product pricing.

---

# 29. PAYMENT

The current product does NOT implement online payment processing.

Do not add payment gateway functionality.

Current workflow:

Customer requests bill.

Staff/Manager generates/provides bill.

Customer pays restaurant directly.

Staff/Manager confirms payment externally.

Staff/Manager closes the bill/session.

Do not create fake payment-success mechanisms.

Do not store card information.

Do not create unnecessary payment abstractions unless approved for future architecture purposes.

---

# 30. MONEY CALCULATIONS

Avoid unsafe floating-point money calculations where inappropriate.

Use an approved monetary representation.

Prefer integer minor units where appropriate.

Example:

₹100.50

may be represented as:

10050 paise

The exact implementation must follow the approved billing architecture.

---

# 31. MENU PRICES

The server must use authoritative menu prices.

Do not trust:

clientPrice

submittedPrice

calculatedTotal

from the browser.

If menu price changes, the approved pricing/versioning behavior must be followed.

---

# 32. INPUT VALIDATION

Validate all external input.

Examples:

- Phone number.
- OTP.
- Join code.
- Table ID.
- Restaurant ID.
- Menu item ID.
- Quantity.
- Order ID.
- Session ID.
- Notes.
- Discounts.
- Administrative fields.

Reject malformed input.

---

# 33. ERROR HANDLING

Errors must be handled intentionally.

Do not expose:

- Stack traces.
- Database errors.
- Secrets.
- Internal paths.
- Sensitive implementation details.

to end users.

Return appropriate safe error messages.

Log useful diagnostic information server-side where appropriate.

---

# 34. ERROR MESSAGES

User-facing messages should be:

- Clear.
- Short.
- Helpful.
- Non-sensitive.

GOOD:

"Unable to join this table session. Please check the join code."

BAD:

"PostgreSQL foreign key constraint failed at /src/services/session.ts line 173."

---

# 35. LOGGING

Logs must never contain:

- Passwords.
- OTP values.
- Secrets.
- Tokens.
- Payment credentials.
- Sensitive personal information unnecessarily.

Use structured logs where appropriate.

---

# 36. SECRETS

Never hardcode:

- API keys.
- Passwords.
- Tokens.
- Database credentials.
- Encryption keys.
- Authentication secrets.

Use environment configuration according to the deployment architecture.

Never commit secrets to Git.

---

# 37. ENVIRONMENT VARIABLES

Use environment variables for environment-specific configuration.

Examples:

DATABASE_URL

AUTH_SECRET

API_URL

Do not hardcode production values in source code.

Provide safe development defaults only when appropriate.

---

# 38. API DESIGN

API endpoints must:

- Validate input.
- Authenticate where required.
- Authorize access.
- Validate resource ownership.
- Validate state transitions.
- Return consistent responses.
- Avoid unnecessary data exposure.

Follow:

docs/architecture/API-ARCHITECTURE.md

---

# 39. HTTP STATUS CODES

Use appropriate status codes.

Examples:

200

Successful request.

201

Resource created.

400

Invalid request.

401

Unauthenticated.

403

Authenticated but not authorized.

404

Resource not found or safely hidden where appropriate.

409

Conflict.

422

Validation failure where appropriate.

500

Unexpected server error.

Do not return 200 for every failure.

---

# 40. FRONTEND API CALLS

Frontend code must handle:

- Loading.
- Success.
- Validation errors.
- Authentication errors.
- Authorization errors.
- Network failures.
- Empty results.

Do not assume every request succeeds.

---

# 41. LOADING STATES

Every meaningful asynchronous UI operation should have an appropriate loading state.

Examples:

- OTP verification.
- Joining a table.
- Loading menu.
- Adding item.
- Placing order.
- Requesting bill.

Prevent accidental duplicate submissions where appropriate.

---

# 42. EMPTY STATES

Provide useful empty states.

Examples:

No menu items.

No active orders.

No pending orders.

No billing records.

Do not leave users staring at an empty page without context.

---

# 43. RESPONSIVE DESIGN

The web application must support:

- Desktop.
- Tablet.
- Mobile.

Customer ordering is especially important on mobile devices.

Do not design only for desktop.

---

# 44. ACCESSIBILITY

Use appropriate:

- Semantic HTML.
- Labels.
- Buttons.
- Keyboard accessibility.
- Form validation messages.
- Accessible focus states.
- Meaningful text.

Do not use clickable divs when a semantic button is appropriate.

---

# 45. UI COMPONENTS

Prefer reusable components where repetition exists.

Avoid creating multiple nearly identical components unnecessarily.

However, do not over-engineer components simply to eliminate a few lines of duplication.

---

# 46. STATE MANAGEMENT

Use the simplest appropriate state management approach.

Do not introduce global state for information that can remain local.

Keep server state and UI state conceptually separate where appropriate.

---

# 47. REALTIME

Realtime functionality must follow:

docs/architecture/REALTIME-ARCHITECTURE.md

Do not introduce realtime communication unnecessarily.

Use realtime only where the product requires live updates.

Examples may include:

- Kitchen order updates.
- Staff order status.
- Customer order status.

---

# 48. CONCURRENCY

Consider concurrent actions.

Examples:

Two staff members modify the same order.

Two customers add orders simultaneously.

Two staff members attempt to close the same session.

Two users attempt to transfer the same table.

The backend must prevent inconsistent states.

---

# 49. IDEMPOTENCY

Where duplicate requests could cause serious side effects, consider idempotency.

Examples:

- Creating orders.
- Closing bills.
- Sending sensitive actions.
- Administrative operations.

Do not create duplicate records simply because a client retried a request.

---

# 50. SECURITY BY DEFAULT

Default behavior should be secure.

Prefer:

DENY

until explicitly authorized.

Do not expose new endpoints publicly unless they are intentionally public.

---

# 51. DEPENDENCIES

Before adding a dependency:

Check whether the existing stack can solve the problem.

Avoid unnecessary packages.

Prefer maintained and well-supported packages.

Do not install packages merely because they are popular.

---

# 52. DEPENDENCY SECURITY

When adding or updating dependencies consider:

- Security.
- Maintenance.
- License.
- Bundle size.
- Compatibility.
- Necessity.

Do not knowingly introduce vulnerable dependencies.

---

# 53. COMMENTS

Write comments for:

WHY

not:

WHAT

GOOD:

// Prevent closing the session while unresolved billable orders remain.

BAD:

// Check if orders are unresolved.

Do not fill code with obvious comments.

---

# 54. TODO COMMENTS

Do not leave vague TODOs.

BAD:

// TODO fix later

GOOD:

// TODO: Add table-transfer audit event.
// Related backlog item: TABLE-TRANSFER-XX

If a TODO represents meaningful future work, create or reference a backlog item.

---

# 55. DUPLICATION

Avoid unnecessary duplication.

If the same business rule appears in multiple places:

Consider centralizing it.

Especially avoid duplicating:

- Authorization logic.
- Bill calculations.
- Order state rules.
- Restaurant isolation rules.

---

# 56. MAGIC VALUES

Avoid unexplained magic numbers and strings.

BAD:

if (attempts > 5)

Prefer a named configuration/value where appropriate.

Example:

MAX_OTP_ATTEMPTS

---

# 57. CONFIGURATION

Configurable values should not be scattered throughout the codebase.

Examples:

- OTP expiry.
- Rate limits.
- Pagination limits.
- Session durations.

Keep configuration organized according to project architecture.

---

# 58. VALIDATION LAYERS

Important validation should occur at appropriate layers.

Frontend validation:

Useful for user experience.

Backend validation:

Required for correctness and security.

Database constraints:

Useful as a final integrity layer where appropriate.

Never rely only on frontend validation.

---

# 59. TESTING REQUIREMENT

Every meaningful feature must have appropriate tests.

Depending on the feature, use:

- Unit tests.
- Integration tests.
- API tests.
- Component tests.
- End-to-end tests.

Follow:

docs/architecture/TESTING-ARCHITECTURE.md

---

# 60. TEST EDGE CASES

Do not test only the happy path.

Consider:

- Invalid input.
- Missing input.
- Unauthorized users.
- Wrong restaurant.
- Invalid state.
- Duplicate request.
- Expired OTP.
- Expired join code.
- Concurrent action.
- Empty data.
- Network failure.

---

# 61. TEST BUSINESS RULES

Business rules must be tested explicitly.

Examples:

Customer cannot cancel READY order.

Customer can cancel PENDING order.

Unauthorized staff cannot modify another restaurant's order.

Unrelated customer cannot join an occupied group without valid authorization.

Bill cannot close while unresolved billable orders remain.

---

# 62. TEST RESTAURANT ISOLATION

Cross-restaurant access must be tested.

Example:

Restaurant A user

must not access:

Restaurant B table.

Restaurant B order.

Restaurant B customer session.

Restaurant B bill.

This is a mandatory security test category.

---

# 63. DO NOT MODIFY TESTS TO HIDE BUGS

Never modify or remove a test merely because the implementation fails it.

If a test is incorrect:

Explain why.

If the implementation is incorrect:

Fix the implementation.

If the requirement changed:

Obtain approval and update the test accordingly.

---

# 64. DO NOT DISABLE SAFETY CHECKS

Do not disable:

- Type checking.
- Linting.
- Tests.
- Authentication.
- Authorization.
- Validation.
- Security middleware

merely to make development easier.

---

# 65. NO COPY-PASTE ARCHITECTURE

Do not blindly copy code from external examples.

Understand:

- Security implications.
- Compatibility.
- Project architecture.
- Error handling.
- Data model.

Then adapt appropriately.

---

# 66. NO UNNECESSARY REFACTORING

When implementing a feature:

Do not rewrite unrelated code.

Keep changes focused.

Small focused diffs are preferred.

---

# 67. FILE ORGANIZATION

Follow the existing project structure.

Do not create random folders.

Do not move files without a reason.

Do not rename public interfaces casually.

---

# 68. API CONTRACT CHANGES

If an API contract changes:

Check:

- Backend.
- Frontend.
- Tests.
- Documentation.
- Consumers.

Do not silently break existing clients.

---

# 69. BACKWARD COMPATIBILITY

When appropriate, prefer backward-compatible changes.

If breaking compatibility is required:

STOP.

Explain the impact.

Request approval.

---

# 70. PERFORMANCE

Do not optimize prematurely.

First ensure:

- Correctness.
- Security.
- Maintainability.

Optimize when there is evidence of a performance issue or an architectural requirement.

---

# 71. DATABASE PERFORMANCE

Watch for:

- N+1 queries.
- Missing indexes.
- Unbounded queries.
- Large unnecessary payloads.
- Repeated database calls.

Fix meaningful problems without over-engineering.

---

# 72. FRONTEND PERFORMANCE

Avoid unnecessary:

- Re-renders.
- Large bundles.
- Repeated API requests.
- Expensive computations.

Do not add complex optimization without evidence that it is needed.

---

# 73. SECURITY REVIEW BEFORE COMPLETION

Before considering a security-sensitive feature complete, verify:

Authentication.

Authorization.

Restaurant isolation.

Input validation.

State validation.

Secret handling.

Error handling.

Logging.

Rate limiting where applicable.

Audit requirements where applicable.

---

# 74. CODE QUALITY CHECKLIST

Before reporting implementation complete:

[ ] Code compiles.

[ ] Relevant tests pass.

[ ] No obvious TypeScript errors.

[ ] No obvious lint errors.

[ ] No secrets committed.

[ ] Inputs validated.

[ ] Authorization enforced.

[ ] Restaurant isolation enforced.

[ ] Business rules enforced server-side.

[ ] Errors handled.

[ ] Relevant edge cases considered.

[ ] No unnecessary dependencies added.

[ ] No unrelated files modified unnecessarily.

[ ] Documentation updated if required.

---

# 75. FINAL CODING PRINCIPLE

Write code that another developer can understand six months from now.

Prefer:

CLEAR

SAFE

BORING

PREDICTABLE

TESTABLE

over:

CLEVER

COMPLICATED

MAGICAL

FRAGILE

---

# END OF CODING RULES