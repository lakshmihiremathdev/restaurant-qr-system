# Roles & Permissions

Version: 1.0
Status: APPROVED

---

# 1. Roles

Initial system roles:

- CUSTOMER
- STAFF
- KITCHEN
- MANAGER

---

# 2. Customer Permissions

## Allowed

- Scan table QR
- Authenticate
- Create dining group when appropriate
- Join existing dining group with valid join code
- View menu
- View menu categories
- View menu item details
- Select customizations
- Manage own cart
- Place orders
- View relevant dining-group orders
- Track order status
- Cancel eligible PENDING orders
- Request bill
- View bill
- Make payment
- View receipt

## Not Allowed

- Manage restaurant
- Manage tables
- Generate/change permanent QR configuration
- Manage menu
- Change menu prices
- Manage staff
- Manage roles
- Configure GST
- Access manager functions
- Change unauthorized order states
- Modify another restaurant's data
- Bypass backend business rules

---

# 3. Kitchen Permissions

## Allowed

- Access kitchen interface
- View kitchen-relevant orders
- View order details
- Accept orders
- Reject eligible orders
- Start preparation
- Mark orders ready
- Perform permitted kitchen cancellation/rejection operations
- Add kitchen notes where supported

## Not Allowed

- Manage restaurant
- Manage users
- Manage roles
- Change menu prices
- Configure GST
- Manage restaurant tables unless explicitly granted
- Access unrelated customer information
- Perform unauthorized payment actions

---

# 4. Staff Permissions

## Allowed

- View tables
- View table status
- View active dining groups
- View sessions
- View orders
- View order details
- Mark orders served
- Perform permitted order modifications
- Perform permitted order cancellation
- Transfer table sessions
- Combine physical tables into dining groups
- Request bills
- Generate/finalize bills where authorized
- Handle counter payments
- View operational information

## Restricted

- Permanent menu price changes
- Restaurant configuration
- GST configuration
- Staff management
- Role management
- Sensitive administrative operations

These should require manager permissions unless explicitly delegated.

---

# 5. Manager Permissions

Manager may:

- Manage restaurant information
- Manage physical tables
- Manage table configuration
- Manage QR configuration
- Manage menu categories
- Manage menu items
- Manage prices
- Manage availability
- Manage staff
- Manage roles/permissions
- Manage discounts
- Manage tax/GST configuration
- View orders
- View bills
- View payments
- View reports
- Perform approved administrative operations
- Regenerate group join codes where operationally required

---

# 6. Backend Authorization

Every protected backend operation must verify authorization.

The system must never rely only on:

- Hidden buttons
- Disabled UI elements
- Frontend route protection
- Client-side role checks

Backend authorization is mandatory.

---

# 7. Resource Isolation

A user must only access resources they are authorized to access.

Examples:

Customer:
- Can access relevant dining-group information.
- Cannot access arbitrary restaurant records.

Staff:
- Can access operational records within their restaurant.

Manager:
- Can access administrative records within their restaurant.

Cross-restaurant access must be denied.

---

# 8. State + Permission Rule

Having permission to perform an action does not automatically mean the action is valid.

Both must be true:

Authorization
+
Valid state transition
+
Business rules
=
Allowed operation

Example:

A staff member may have cancellation permission.

But cancelling a SERVED order must still be rejected if the state machine does not permit it.

---

# 9. Audit Requirements

Important privileged actions should be auditable.

Examples:

- Price changes
- Order cancellation
- Restricted order modification
- Table transfer
- Table combination
- Bill modification
- Payment adjustment
- Join-code regeneration
- Staff/role changes

Audit information should include actor, action, timestamp, entity, and relevant before/after information where appropriate.