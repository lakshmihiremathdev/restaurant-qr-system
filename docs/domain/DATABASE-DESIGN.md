# Restaurant QR Ordering System
# Database Design

Version: 1.0
Status: APPROVED DESIGN DIRECTION

---

# 1. Purpose

This document defines the database-level design requirements.

The exact database technology may be selected during architecture planning.

The schema must preserve the domain model and business rules defined in the product and workflow documentation.

---

# 2. Database Design Principles

The database must:

- Preserve historical records.
- Enforce important relationships.
- Prevent invalid references.
- Support transactional operations.
- Support concurrent restaurant activity.
- Prevent duplicate active table sessions.
- Preserve historical order pricing.
- Preserve payment history.
- Support auditability.
- Support future scalability.

---

# 3. Core Tables / Entities

The initial logical schema consists of:

1. restaurants
2. users
3. customers
4. physical_tables
5. table_sessions
6. dining_groups
7. dining_group_members
8. menu_categories
9. menu_items
10. menu_item_variants
11. menu_item_addons/modifiers
12. orders
13. order_items
14. order_item_customizations
15. bills
16. bill_items or bill allocations
17. payments
18. audit_events

The exact normalization of customization and billing entities will be finalized during implementation design.

---

# 4. restaurants

Conceptual fields:

- id
- name
- description
- phone
- email
- address
- currency
- timezone
- tax configuration reference/settings
- created_at
- updated_at

Primary key:

id

---

# 5. users

Represents restaurant staff and management users.

Conceptual fields:

- id
- restaurant_id
- name
- phone/email
- role reference
- status
- created_at
- updated_at

Relationships:

users.restaurant_id
→ restaurants.id

---

# 6. customers

Represents customer accounts.

Conceptual fields:

- id
- phone
- name where collected
- status
- created_at
- updated_at

Customer identity should be designed so the same customer can participate in multiple dining groups.

---

# 7. physical_tables

Represents physical restaurant tables.

Conceptual fields:

- id
- restaurant_id
- table_number/label
- capacity
- qr_identifier
- status or derived availability
- is_active
- created_at
- updated_at

Relationships:

physical_tables.restaurant_id
→ restaurants.id

Constraints:

- Table identifier unique within restaurant.
- QR identifier unique as required.
- At most one active session for a table.

---

# 8. table_sessions

Represents a dining activity at a physical table.

Conceptual fields:

- id
- restaurant_id
- table_id
- dining_group_id
- status
- started_at
- closed_at
- created_at
- updated_at

Relationships:

table_sessions.restaurant_id
→ restaurants.id

table_sessions.table_id
→ physical_tables.id

table_sessions.dining_group_id
→ dining_groups.id

Important constraint:

A physical table must not have multiple active table sessions simultaneously.

---

# 9. dining_groups

Represents a logical group of people dining together.

Conceptual fields:

- id
- restaurant_id
- join_code_hash or equivalent secure representation
- status
- created_by_customer_id
- created_at
- closed_at
- updated_at

Relationships:

dining_groups.restaurant_id
→ restaurants.id

dining_groups.created_by_customer_id
→ customers.id

Join code must not be treated as a permanent table property.

---

# 10. dining_group_members

Represents customer membership in a dining group.

Conceptual fields:

- id
- dining_group_id
- customer_id
- status
- joined_at
- left_at

Relationships:

dining_group_members.dining_group_id
→ dining_groups.id

dining_group_members.customer_id
→ customers.id

A customer may participate in many groups over time.

---

# 11. menu_categories

Conceptual fields:

- id
- restaurant_id
- name
- description
- display_order
- is_active
- created_at
- updated_at

Relationships:

menu_categories.restaurant_id
→ restaurants.id

---

# 12. menu_items

Conceptual fields:

- id
- restaurant_id
- category_id
- name
- description
- image_reference
- base_price
- availability
- is_active
- created_at
- updated_at

Relationships:

menu_items.restaurant_id
→ restaurants.id

menu_items.category_id
→ menu_categories.id

Historical orders must not depend on the current menu item price.

---

# 13. Menu Variants / Add-ons / Modifiers

The system should support structured customization.

Examples:

Variant:

Burger size:
- Regular
- Large

Add-on:

- Extra cheese
- Extra patty

Modifier:

- Spicy
- No onions

These may be modeled as separate entities depending on implementation.

The design must allow:

- Reusable configuration
- Price adjustments
- Availability
- Restaurant ownership
- Historical snapshotting into order items

---

# 14. orders

Conceptual fields:

- id
- restaurant_id
- order_number
- dining_group_id
- table_session_id
- created_by_customer_id
- status
- notes
- subtotal
- discount_amount
- tax_amount
- total_amount
- created_at
- updated_at
- completed_at

Relationships:

orders.restaurant_id
→ restaurants.id

orders.dining_group_id
→ dining_groups.id

orders.table_session_id
→ table_sessions.id

orders.created_by_customer_id
→ customers.id

---

# 15. order_items

Conceptual fields:

- id
- order_id
- menu_item_id
- item_name_snapshot
- unit_price
- quantity
- subtotal
- special_instructions
- status
- created_at
- updated_at

Relationships:

order_items.order_id
→ orders.id

order_items.menu_item_id
→ menu_items.id

The item name and price snapshot must preserve what was actually ordered.

---

# 16. Order Item Customizations

Order customizations should preserve what the customer selected at order time.

Potential fields:

- order_item_id
- customization type
- source menu configuration
- selected name snapshot
- price adjustment snapshot
- quantity where applicable

The historical order must remain correct even if menu configuration changes later.

---

# 17. bills

Conceptual fields:

- id
- restaurant_id
- dining_group_id where applicable
- table_session_id where applicable
- bill_type
- status
- subtotal
- discount_amount
- tax_amount
- total_amount
- finalized_at
- paid_at
- created_at
- updated_at

Bill types should support:

- SESSION
- GROUP

A GROUP bill may aggregate multiple sessions.

---

# 18. Bill Allocation

The design must allow a bill to reference financial amounts from multiple sessions.

For combined billing:

Bill #500
|
+-- Session #1001
+-- Session #1002
+-- Session #1003
+-- Session #1004

This should not require duplicating order data.

A dedicated bill-item/allocation structure may be used.

---

# 19. payments

Conceptual fields:

- id
- restaurant_id
- bill_id
- amount
- payment_method
- status
- transaction_reference
- provider_reference
- initiated_at
- completed_at
- failure_reason where appropriate
- metadata
- created_at
- updated_at

Relationships:

payments.restaurant_id
→ restaurants.id

payments.bill_id
→ bills.id

A bill may have multiple payment attempts.

---

# 20. audit_events

Conceptual fields:

- id
- restaurant_id
- actor_type
- actor_id
- action
- entity_type
- entity_id
- previous_state/data where appropriate
- new_state/data where appropriate
- reason
- created_at

Audit records should be append-oriented.

Historical audit events should not normally be edited or deleted.

---

# 21. Primary Keys

All major entities require stable unique identifiers.

The exact identifier technology may be:

- UUID
- UUIDv7
- database-generated identifier
- another approved globally unique identifier

The final choice belongs to architecture design.

Do not introduce different identifier strategies randomly across entities.

---

# 22. Foreign Keys

Foreign key relationships should be enforced wherever appropriate.

Examples:

table_sessions.table_id
→ physical_tables.id

table_sessions.dining_group_id
→ dining_groups.id

orders.table_session_id
→ table_sessions.id

orders.dining_group_id
→ dining_groups.id

order_items.order_id
→ orders.id

payments.bill_id
→ bills.id

---

# 23. Restaurant Isolation

Every restaurant-owned entity must be associated with a restaurant.

Backend queries must enforce restaurant ownership.

Example:

A staff member from Restaurant A must never be able to retrieve:

Restaurant B
→ Tables
→ Orders
→ Customers
→ Bills
→ Payments

through manipulated IDs.

---

# 24. Historical Pricing

Menu prices are mutable.

Order prices are historical.

Example:

Menu Item:
Burger
Current price = ₹250

Old Order:
Burger
Charged price = ₹200

The old order must continue to show ₹200.

---

# 25. Monetary Values

Financial values must not rely on floating-point arithmetic.

Use an appropriate exact monetary representation.

The final implementation must define:

- Currency
- Precision
- Rounding rules
- Tax rounding
- Discount rounding

These must be centralized.

---

# 26. Dates and Times

All persistent timestamps must use a consistent strategy.

The restaurant timezone must be stored.

Backend/database timestamps should be unambiguous.

Frontend formatting may convert timestamps to the appropriate local display format.

---

# 27. Soft Delete / Archive

Historical transactional data should generally not be physically deleted.

Examples:

- Orders
- Order items
- Bills
- Payments
- Audit events

Menu items, categories, and tables may use active/inactive/archive states.

The exact deletion policy must be finalized during architecture implementation.

---

# 28. Indexing

Indexes should support frequent queries such as:

- Active session by table
- Orders by session
- Orders by dining group
- Orders by status
- Group members by dining group
- Bills by dining group
- Payments by bill
- Menu items by category
- Users by restaurant
- Tables by restaurant

Indexes must be added based on actual query patterns rather than blindly indexing every field.

---

# 29. Transactions

Operations that change multiple related records must use database transactions where required.

Examples:

Creating an order:

- Validate session
- Validate items
- Calculate prices
- Create order
- Create order items

These operations should not leave partially created orders.

---

# 30. Concurrency

The system must account for concurrent operations.

Examples:

Two customers ordering simultaneously.

Two staff members modifying the same order.

Two customers attempting to join a group simultaneously.

Two requests attempting to create an active session for the same table.

Database constraints and transactional logic must protect against race conditions.

---

# 31. Database Source of Truth

The database must be the persistent source of truth.

Frontend state must never be treated as authoritative for:

- Prices
- Order status
- Payment status
- User permissions
- Table availability
- Dining group status
- Bill totals

---

# 32. Schema Evolution

Database changes must be versioned/migrated.

Never manually modify production schema without a tracked migration.

Every schema change should be reproducible.

---

# 33. Important Constraint

Do not implement the database solely from UI screens.

The database must implement the approved domain model and state rules.