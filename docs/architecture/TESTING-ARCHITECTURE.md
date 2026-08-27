# Testing Architecture

Version: 1.0

Status: APPROVED

---

# 1. Testing Goal

Testing must verify business behavior, security, data integrity and user workflows.

The purpose of testing is not only to confirm that the UI works.

The system must be tested at multiple levels.

---

# 2. Testing Levels

The project should use:

1. Unit Tests
2. Integration Tests
3. API Tests
4. End-to-End Tests
5. Security Tests
6. Regression Tests
7. Manual User Acceptance Testing

---

# 3. Unit Tests

Unit tests should verify isolated business logic.

Examples:

- Order state transitions
- Order cancellation rules
- Bill calculation
- Tax calculation
- Discount calculation
- Join-code validation
- Permission logic
- Table validation
- Session validation
- Dining-group rules

---

# 4. Order State Testing

Every valid order state transition must have a positive test.

Every invalid state transition must have a negative test.

Example:

PENDING
→ ACCEPTED

Valid.

Example:

SERVED
→ ACCEPTED

Invalid.

The backend must reject invalid transitions even if the client attempts them manually.

---

# 5. Customer Cancellation Testing

Test:

PENDING
→ Customer cancels

Expected:

Cancellation succeeds.

Test:

ACCEPTED
→ Customer cancels

Expected:

Customer cancellation is rejected.

Test:

PREPARING
→ Customer cancels

Expected:

Customer cancellation is rejected.

Test:

READY
→ Customer cancels

Expected:

Customer cancellation is rejected.

Test:

SERVED
→ Customer cancels

Expected:

Customer cancellation is rejected.

---

# 6. Staff Order Modification Testing

Test order modification according to the approved rules.

Before preparation:

Allowed modifications should succeed.

During preparation:

Restricted modifications should be rejected or require appropriate staff handling.

After READY:

Modification must not be allowed.

After SERVED:

Modification must not be allowed.

The exact modification rules must be enforced server-side.

---

# 7. Customer Authentication Testing

Test:

Valid phone number
→ OTP
→ Valid OTP
→ Authentication succeeds

Test:

Invalid OTP
→ Authentication fails

Test:

Expired OTP
→ Authentication fails

Test:

Too many OTP attempts
→ Further attempts are blocked according to security rules

Test:

Repeated OTP requests
→ Rate limiting is applied

---

# 8. QR Code Testing

Test:

Valid QR
→ Correct restaurant/table identified

Test:

Invalid QR
→ Access rejected

Test:

QR for inactive/invalid table
→ Access rejected

Test:

Customer scans QR
→ Must authenticate before protected actions

Scanning the QR alone must not grant unrestricted access.

---

# 9. Dining Group Testing

Test:

First customer scans table
→ Authenticates
→ Creates dining group

Test:

Second customer scans same table
→ Authenticates
→ Enters valid join code
→ Joins same group

Test:

Second customer enters invalid join code
→ Join rejected

Test:

Customer attempts to join unrelated group
→ Rejected

Test:

Group is closed
→ Join code no longer works

---

# 10. Multiple Customer Testing

Test that multiple authenticated customers can belong to the same dining group.

Each customer must be able to:

- View permitted group/session information
- Create their own orders
- View their own applicable order information

The system must not accidentally expose unrelated customer data.

---

# 11. Multiple Orders Testing

Test:

Customer creates Order 1
→ Order 1 tracked

Customer creates Order 2
→ Order 2 tracked separately

Customer creates Order 3
→ All orders remain correctly associated with the customer/session/group.

---

# 12. Multiple Table Group Testing

Test a large group occupying multiple tables.

Example:

Group A:

Table 4
Table 5
Table 6

Customers may place orders across the tables.

Expected:

Orders remain associated with the correct table/session/group.

Staff/Manager must be able to combine eligible bills according to business rules.

---

# 13. Table Transfer Testing

Test:

Active session
→ Staff transfers session to valid table

Expected:

Session moves correctly.

Test:

Transfer to unavailable/occupied table

Expected:

Transfer is rejected according to business rules.

Test:

Unauthorized customer attempts table transfer

Expected:

Rejected.

---

# 14. Concurrent Table Testing

Test two users attempting to perform conflicting table operations simultaneously.

Examples:

Two staff members attempting to assign the same table.

Two operations attempting to transfer the same session.

Expected:

Database and backend rules prevent inconsistent state.

---

# 15. Menu Testing

Customer:

- Can view available menu items
- Can view categories
- Cannot modify menu

Manager:

- Can add menu item
- Can edit menu item
- Can change availability
- Can remove/deactivate menu item where allowed

Unauthorized users must be rejected.

---

# 16. Menu Price Testing

Client-supplied prices must never be trusted.

Test:

Client submits manipulated price.

Expected:

Backend ignores/rejects manipulated price and uses authoritative menu pricing.

---

# 17. Order Pricing Testing

Test:

Correct item
+
Correct quantity
=
Correct subtotal

Test:

Multiple items
=
Correct total

Test:

Discount
=
Correct discounted total

Test:

Tax
=
Correct tax calculation

Test:

Client manipulates total
=
Backend rejects/ignores manipulated value.

---

# 18. Bill Testing

Test:

Customer requests bill.

Expected:

Bill is generated from authoritative order data.

Test:

Customer requests bill while an order is still PREPARING.

Expected:

Bill request may be recorded, but the session must NOT close while unresolved billable orders remain.

---

# 19. Bill Closure Testing

Test:

Customer attempts to close bill.

Expected:

Rejected.

Test:

Unauthorized staff attempts to close bill.

Expected:

Rejected.

Test:

Authorized staff closes eligible bill.

Expected:

Bill closes successfully.

Test:

Authorized manager closes eligible bill.

Expected:

Bill closes successfully.

---

# 20. Bill Closure With Unresolved Orders

Test:

Bill requested
+
Order still PREPARING

Attempt closure.

Expected:

Closure rejected.

Test:

Bill requested
+
All billable orders resolved

Attempt closure.

Expected:

Closure allowed if all other closure rules are satisfied.

---

# 21. Actual Payment Boundary Testing

The application does NOT process actual customer payment.

Therefore the test suite must NOT include:

- Payment gateway testing
- UPI API testing
- Card gateway testing
- Payment webhook testing
- Payment-provider integration testing
- Payment transaction verification

Instead test:

Customer pays hotel outside the system
→ Authorized staff/manager confirms settlement
→ Bill/session closes

The application records operational closure only.

---

# 22. Combined Bill Testing

Test:

Table 4 session
+
Table 5 session
+
Table 6 session
=
Same dining group

Expected:

Eligible bills can be combined.

Test:

Table 4 session
+
Unrelated Table 10 session

Expected:

Combination is rejected.

---

# 23. Restaurant Isolation Testing

This is mandatory.

Create:

Restaurant A
Restaurant B

Test:

Restaurant A staff attempts to access Restaurant B table.

Expected:

Rejected.

Restaurant A staff attempts to access Restaurant B order.

Expected:

Rejected.

Restaurant A staff attempts to access Restaurant B bill.

Expected:

Rejected.

Restaurant A customer attempts to access Restaurant B resources.

Expected:

Rejected.

---

# 24. Role Authorization Testing

Test each role against permitted and forbidden actions.

Roles:

CUSTOMER
STAFF
KITCHEN
MANAGER

Examples:

Customer → Modify menu

Expected:

Rejected.

Customer → Close bill

Expected:

Rejected.

Kitchen → Modify restaurant configuration

Expected:

Rejected.

Staff → Modify manager permissions

Expected:

Rejected.

Manager → Approved management operation

Expected:

Allowed.

---

# 25. API Testing

API tests must verify:

- Authentication
- Authorization
- Input validation
- Business rules
- Error responses
- Restaurant isolation
- State transitions
- Data integrity

API tests must not rely only on frontend validation.

---

# 26. Invalid Input Testing

Test invalid:

- Phone numbers
- OTP values
- Join codes
- IDs
- Quantities
- Menu item IDs
- Table IDs
- Session IDs
- Bill IDs
- Discount values

Expected:

Safe validation error.

The application must not crash.

---

# 27. Security Testing

Test:

- Authentication bypass attempts
- Authorization bypass attempts
- Restaurant isolation
- Invalid IDs
- Manipulated request payloads
- Join-code guessing
- OTP abuse
- Unauthorized bill closure
- Unauthorized order modification
- Unauthorized table transfer

---

# 28. Client Trust Testing

Attempt to manipulate:

- Restaurant ID
- User ID
- Role
- Order status
- Table ID
- Session ID
- Group ID
- Item price
- Quantity
- Bill total

Expected:

Backend validates all sensitive values.

The client must never be treated as authoritative.

---

# 29. Concurrency Testing

Test multiple users performing operations simultaneously.

Examples:

Two customers order simultaneously.

Two customers join the same dining group simultaneously.

Two staff members modify the same order.

Two staff members attempt to close the same bill.

Expected:

The backend/database maintains consistent state.

---

# 30. Duplicate Request Testing

Test repeated requests.

Examples:

Customer accidentally submits the same order twice.

User refreshes during order submission.

Staff double-clicks a state-change action.

Expected:

The system must avoid unintended duplicate operations where idempotency is required.

---

# 31. Real-Time Testing

Test:

Customer creates order
→ Kitchen receives update

Kitchen changes order status
→ Staff receives update

Relevant order status changes
→ Customer receives appropriate update

Real-time failure must not corrupt the underlying database state.

---

# 32. Real-Time Recovery Testing

Simulate:

Real-time connection lost.

Expected:

Application can recover current state from the backend.

Real-time communication must not be the only source of truth.

---

# 33. Database Testing

Verify:

- Foreign-key relationships
- Unique constraints
- Required fields
- Data consistency
- Transaction behavior
- Migration correctness

---

# 34. Transaction Testing

Test operations that require multiple database changes.

Examples:

Order creation

Table transfer

Bill generation

Bill closure

Expected:

Either all required changes succeed or the operation does not leave inconsistent partial state.

---

# 35. End-to-End Testing

Critical workflows must be tested from the user's perspective.

---

# 36. E2E Scenario 1 — Normal Customer Journey

Customer:

Scan QR
→ Enter phone
→ Verify OTP
→ Create dining group
→ View menu
→ Add items
→ Place order
→ View order
→ Order accepted
→ Preparing
→ Ready
→ Served
→ Request bill
→ View bill
→ Pay hotel outside application
→ Staff confirms settlement
→ Session closes

Expected:

Complete workflow succeeds.

---

# 37. E2E Scenario 2 — Multiple Customers

Customer 1:

Scan QR
→ Authenticate
→ Create group

Customer 2:

Scan same QR
→ Authenticate
→ Enter join code
→ Join group

Expected:

Both customers belong to the same dining group.

Both can place their own orders.

---

# 38. E2E Scenario 3 — Multiple Tables

Large group:

Table 4
+
Table 5
+
Table 6

Expected:

The group can operate across multiple tables.

Orders remain correctly associated.

Staff can combine eligible billing information.

---

# 39. E2E Scenario 4 — Customer Cancellation

Customer places order.

Status:

PENDING

Customer cancels.

Expected:

Cancellation succeeds.

---

# 40. E2E Scenario 5 — Restricted Cancellation

Customer places order.

Status changes to:

ACCEPTED

Customer attempts cancellation.

Expected:

Cancellation rejected.

---

# 41. E2E Scenario 6 — Bill Requested While Preparing

Customer requests bill.

One order is still:

PREPARING

Expected:

Bill/session does not close prematurely.

After the order becomes resolved:

Closure may proceed according to billing rules.

---

# 42. E2E Scenario 7 — Staff Bill Closure

Customer requests bill.

All required orders are resolved.

Staff verifies customer has paid the hotel outside the system.

Staff selects:

CONFIRM & CLOSE

Expected:

Bill closes.

Session closes when all session closure rules are satisfied.

Audit record is created.

---

# 43. E2E Scenario 8 — Manager Bill Closure

Same as staff closure.

Manager confirms settlement.

Expected:

Bill/session closes successfully.

---

# 44. E2E Scenario 9 — Unauthorized Closure

Customer attempts to access the bill closure operation.

Expected:

Rejected.

Unauthorized staff attempts another restaurant's bill closure.

Expected:

Rejected.

---

# 45. Regression Testing

Every completed feature must be tested against existing functionality.

A new feature must not silently break:

- Authentication
- QR flow
- Dining groups
- Orders
- Kitchen
- Staff operations
- Billing
- Table sessions
- Authorization

---

# 46. Test Data

Development/test environments should use controlled test data.

Example:

Restaurant A
Restaurant B

Tables:

A-01
A-02
A-03
B-01
B-02

Test users:

Customer
Staff
Kitchen
Manager

Production customer data must never be used for automated tests.

---

# 47. Test Environment Isolation

Automated tests must not accidentally modify production data.

Test configuration must explicitly identify the test environment.

Destructive test operations must only run against test data.

---

# 48. Definition of Done

A feature is technically complete only when:

- Code implemented
- Type checks pass
- Lint passes
- Relevant unit tests pass
- Relevant integration tests pass
- Relevant API tests pass
- Relevant E2E tests pass
- Security implications reviewed
- Restaurant isolation verified
- Documentation updated
- Product backlog updated
- Human approval received where required

---

# 49. Human Approval

Passing automated tests does NOT automatically mean the feature is approved for production.

The human owner must review the feature where required.

The system should never mark a feature as fully approved merely because automated tests passed.

---

# 50. Testing Decision Rule

Tests must protect:

CORRECTNESS
+
SECURITY
+
DATA INTEGRITY
+
BUSINESS RULES
+
USER EXPERIENCE

If a test exposes a conflict with an approved business rule:

STOP.

Document the conflict.

Request human clarification.

Do not silently change the business rule.