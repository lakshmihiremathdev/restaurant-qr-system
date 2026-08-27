# RESTAURANT QR ORDERING SYSTEM

# PRODUCT REQUIREMENTS DOCUMENT

Version: 1.0

Status: APPROVED

---

# 1. PRODUCT OVERVIEW

The Restaurant QR Ordering System is a web-based restaurant ordering and table-management platform.

Customers scan a QR code associated with a restaurant table, authenticate using OTP, join or create a customer group/session, browse the menu, and place orders.

Restaurant staff and managers manage:

- Tables
- Customer sessions
- Orders
- Kitchen workflow
- Bills
- Table transfers
- Multi-table groups
- External payment confirmation
- Session closure

The system does NOT process online payments in the current version.

---

# 2. PRIMARY GOAL

The primary goal is to allow restaurants to manage table-based customer ordering digitally without requiring customers to install a mobile application.

The system should provide:

- Simple QR-based access.
- Secure customer authentication.
- Group-based table sessions.
- Multiple orders.
- Real-time order status.
- Staff/kitchen workflows.
- Billing.
- External payment confirmation.
- Session closure.
- Restaurant isolation.

---

# 3. PLATFORM

Current product scope:

WEB APPLICATION ONLY.

No native Android application.

No native iOS application.

The system must be responsive and usable on:

- Mobile phones.
- Tablets.
- Desktop computers.

---

# 4. PAYMENT SCOPE

The system will NOT integrate online payment processing in the current version.

No:

- Razorpay.
- Stripe.
- PayPal.
- Card processing.
- UPI gateway.
- Payment gateway.
- Online payment webhook.

Customer payment happens directly at the restaurant.

The application only manages the operational bill/payment confirmation workflow.

---

# 5. ACTORS

The system contains the following primary actors:

## CUSTOMER

A person using the restaurant ordering system.

## CUSTOMER GROUP

A group of people dining together and sharing the same table session.

One customer group may contain multiple individual customers.

## STAFF

Restaurant employees who manage operational workflows.

## KITCHEN STAFF

Staff responsible for preparing and updating food orders.

## MANAGER

Authorized restaurant management user with higher operational permissions.

## RESTAURANT

A tenant/business using the platform.

---

# 6. MULTI-TENANT PRINCIPLE

The system must support multiple restaurants.

Restaurant A data must never be accessible to Restaurant B users.

All protected resources must be restaurant-scoped.

Examples:

- Tables.
- Sessions.
- Customers.
- Orders.
- Menu items.
- Bills.
- Staff.
- Manager operations.

---

# 7. TABLE MODEL

Each restaurant has multiple tables.

Example:

Restaurant A

Table 1
Table 2
Table 3
Table 4
Table 5

Each table may have a QR code.

The QR identifies the restaurant table.

---

# 8. QR FLOW

Customer:

Scan QR
↓
Open web application
↓
Authenticate
↓
Create or join permitted customer group/session
↓
Browse menu
↓
Order

The QR does NOT itself grant administrative authorization.

---

# 9. CUSTOMER AUTHENTICATION

Customer authentication uses:

Phone number
↓
OTP
↓
Verification
↓
Authenticated customer identity

OTP must follow security requirements.

See:

docs/architecture/SECURITY-ARCHITECTURE.md

---

# 10. CUSTOMER GROUP

A customer group represents people dining together.

Example:

GROUP A

Customer 1
Customer 2
Customer 3
Customer 4

All can order against the same table session.

---

# 11. GROUP CREATION

The first authenticated customer entering an available table session may create the group/session.

The system provides a join code.

Example:

Customer 1:

Scan QR
↓
OTP
↓
Create group
↓
Receive join code

---

# 12. GROUP JOINING

Another customer:

Scan same table QR
↓
OTP
↓
Enter join code
↓
Join existing group

The join code is required for joining an existing group.

---

# 13. GROUP ISOLATION

Different customer groups must not automatically share a session.

Same table QR does NOT automatically mean same customer group.

A customer must use the approved joining mechanism.

---

# 14. MULTIPLE CUSTOMERS

One customer group may contain multiple authenticated customers.

Each customer may place orders.

Orders remain associated with the correct session/group.

---

# 15. MULTIPLE ORDERS

A customer/session may create multiple orders.

Example:

Order 001
Order 002
Order 003

Orders must remain individually identifiable.

---

# 16. ORDER LIFECYCLE

Approved lifecycle:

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

---

# 17. CUSTOMER CANCELLATION

PENDING:

Customer cancellation allowed.

ACCEPTED:

Customer cancellation restricted.

PREPARING:

Customer cancellation restricted.

READY:

Customer cancellation not allowed.

SERVED:

Customer cancellation not allowed.

Backend enforcement is mandatory.

---

# 18. STAFF ORDER MODIFICATION

Before preparation:

Allowed according to approved staff permissions.

During preparation:

Restricted.

After READY:

Not allowed.

Backend enforcement is required.

---

# 19. BILL REQUEST

Customers may request a bill while an order is still being prepared.

The bill request does NOT automatically close the session.

The session remains active until all billable orders are resolved.

---

# 20. BILL CLOSURE

The customer does not close the final session.

Authorized staff/manager confirms the external payment and closes the bill/session.

---

# 21. EXTERNAL PAYMENT

The real-world flow is:

Customer requests bill
↓
Staff provides bill
↓
Customer pays restaurant
↓
Staff/Manager confirms payment
↓
Staff/Manager closes bill/session

The application does not process the payment itself.

---

# 22. MULTI-TABLE GROUP

Large groups may require multiple tables.

Example:

Group A

Table 1
Table 2
Table 3
Table 4

Staff can group multiple physical tables into one temporary Table Group.

The Table Group represents one logical dining area.

The active dining group/session associated with that Table Group
contains the customers and their orders.

All orders belonging to that session are billed together as one bill.

---

# 23. TABLE TRANSFER

Authorized staff/manager may transfer a table session.

Transfer must preserve:

- Customer group.
- Session.
- Orders.
- Billing relationships.

---

# 24. NEW CUSTOMER JOINING

A new customer may join an active table group if:

- They scan the same valid table QR.
- They authenticate.
- They provide the valid join code.

---

# 25. SESSION CLOSURE

After staff/manager confirms external payment:

The session can be closed.

After closure:

- New customers cannot join.
- New orders cannot be created.
- Join code becomes invalid.
- Session becomes historical/closed.

---

# 26. CUSTOMER EXPERIENCE

Expected customer flow:

1. Scan QR.
2. Open website.
3. Enter phone number.
4. Verify OTP.
5. Create or join group.
6. View menu.
7. Select items.
8. Place order.
9. Track order status.
10. Request bill.
11. Pay restaurant directly.
12. Staff confirms payment.
13. Session closes.

---

# 27. STAFF EXPERIENCE

Expected staff flow:

1. Authenticate.
2. View restaurant dashboard.
3. View tables.
4. View active sessions.
5. View customer groups.
6. View orders.
7. Accept orders.
8. Modify orders where permitted.
9. Manage preparation workflow.
10. Mark orders READY/SERVED.
11. View bill requests.
12. Combine relevant table bills where required.
13. Confirm external payment.
14. Close session.
15. Transfer tables when required.

---

# 28. KITCHEN EXPERIENCE

Kitchen staff should be able to:

- View accepted orders.
- Begin preparation.
- Update order status.
- Mark orders READY.

Kitchen users must only perform authorized actions.

---

# 29. MANAGER EXPERIENCE

Managers may have higher permissions for:

- Restaurant operations.
- Staff management.
- Table management.
- Sessions.
- Orders.
- Billing.
- Transfers.
- Administrative actions.

Exact permissions must follow the approved authorization architecture.

---

# 30. REALTIME REQUIREMENTS

Where appropriate, important order/session updates should appear without requiring manual page refresh.

Potential realtime events include:

- New order.
- Order accepted.
- Order preparing.
- Order ready.
- Order served.
- Bill requested.
- Session changes.

Implementation must follow approved architecture.

---

# 31. BILLING

The system must calculate bills from authoritative server-side data.

The browser must not be trusted for:

- Item price.
- Discount.
- Tax.
- Subtotal.
- Final total.

---

# 32. SECURITY

Security requirements are defined in:

docs/architecture/SECURITY-ARCHITECTURE.md

Core principle:

NEVER TRUST THE CLIENT.

---

# 33. RESTAURANT ISOLATION

Every protected request must verify restaurant ownership/scope.

Example:

Restaurant A staff:

Can access Restaurant A data.

Cannot access Restaurant B data.

---

# 34. SESSION MODEL

A table may have an active session.

A session represents a dining interaction associated with:

- Restaurant.
- Table or tables.
- Customer group.
- Customers.
- Orders.
- Bills.

---

# 35. TABLE SESSION RULE

A table cannot be treated as a simple user account.

The system must distinguish:

TABLE

CUSTOMER

CUSTOMER GROUP

SESSION

ORDER

BILL

These are separate concepts.

---

# 36. IMPORTANT BUSINESS RULE

One QR does not automatically mean one customer.

One table/session may contain multiple people.

Those people belong to the same customer group when they use the approved group-joining mechanism.

---

# 37. IMPORTANT BUSINESS RULE

Different customer groups must not automatically share the same session.

---

# 38. IMPORTANT BUSINESS RULE

Multiple tables may belong to one large customer group.

Staff may combine the bills of those tables when authorized.

---

# 39. IMPORTANT BUSINESS RULE

Customer bill request does not equal session closure.

---

# 40. IMPORTANT BUSINESS RULE

External payment confirmation is performed by authorized staff/manager.

The system does not process online payment.

---

# 41. NON-FUNCTIONAL REQUIREMENTS

The system should be:

- Secure.
- Responsive.
- Maintainable.
- Testable.
- Scalable.
- Restaurant-isolated.
- Accessible.
- Reliable.

---

# 42. CURRENT PRODUCT BOUNDARY

Included:

- Web application.
- QR table access.
- Customer OTP authentication.
- Customer groups.
- Join codes.
- Menu.
- Ordering.
- Order lifecycle.
- Kitchen workflow.
- Staff workflow.
- Manager workflow.
- Billing.
- External payment confirmation.
- Table transfer.
- Multi-table billing.
- Session closure.

Excluded:

- Online payments.
- Native mobile apps.
- Payment gateways.
- Card storage.
- Cryptocurrency payments.
- Automated financial settlement.

---

# 43. CHANGE CONTROL

Any requirement not documented here or in approved product documentation must be treated as a new requirement.

Do not silently add functionality.

New requirements must be reviewed and approved by the project owner.

---

# 44. SOURCE OF TRUTH

Product behavior must follow:

1. Explicit project-owner decisions.
2. Approved product requirements.
3. Approved business rules.
4. Approved architecture.
5. Approved security requirements.
6. Approved backlog acceptance criteria.

---

# END OF PRODUCT REQUIREMENTS