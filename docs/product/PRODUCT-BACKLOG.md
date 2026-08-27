# RESTAURANT QR ORDERING SYSTEM

# PRODUCT BACKLOG

Version: 1.0

Status: APPROVED

---

# BACKLOG STATUS LEGEND

[ ] NOT STARTED

[~] IN PROGRESS

[?] BLOCKED

[x] COMPLETED

[!] NEEDS REVIEW

A task may only become:

[x] COMPLETED

after explicit project-owner approval.

Passing tests does NOT automatically mean COMPLETED.

---

# PRIORITY LEGEND

P0 = Critical foundation

P1 = High priority

P2 = Normal priority

P3 = Future / optional

---

# EPIC 00 — PROJECT FOUNDATION

Status: [ ] NOT STARTED

Priority: P0

Purpose:

Create the technical foundation for the entire system.

---

## F00.01 — Repository Initialization

Status: [ ] NOT STARTED

Priority: P0

Tasks:

### T00.01.01 — Initialize project repository

Status: [ ] NOT STARTED

Acceptance Criteria:

- Repository exists.
- Project root is established.
- Git is configured.
- Initial project structure is established.

---

### T00.01.02 — Configure package management

Status: [ ] NOT STARTED

Acceptance Criteria:

- Package manager selected.
- package.json/package configuration exists.
- Development scripts are defined.

---

### T00.01.03 — Configure environment management

Status: [ ] NOT STARTED

Acceptance Criteria:

- Environment configuration strategy exists.
- Secrets are not committed.
- Example environment file exists where appropriate.

---

### T00.01.04 — Configure linting

Status: [ ] NOT STARTED

Acceptance Criteria:

- Linter configured.
- Project can run lint checks.

---

### T00.01.05 — Configure formatting

Status: [ ] NOT STARTED

Acceptance Criteria:

- Formatter configured.
- Project formatting rules are consistent.

---

## F00.02 — Project Architecture Foundation

Status: [ ] NOT STARTED

Priority: P0

Tasks:

### T00.02.01 — Establish frontend structure

Status: [ ] NOT STARTED

Acceptance Criteria:

- Frontend structure follows approved architecture.
- Responsibilities are clearly separated.

---

### T00.02.02 — Establish backend structure

Status: [ ] NOT STARTED

Acceptance Criteria:

- Backend structure follows approved architecture.
- Routes/services/data access responsibilities are separated.

---

### T00.02.03 — Establish shared types/models

Status: [ ] NOT STARTED

Acceptance Criteria:

- Shared domain concepts are defined where appropriate.
- Duplicate definitions are minimized.

---

# EPIC 01 — DATABASE FOUNDATION

Status: [ ] NOT STARTED

Priority: P0

Purpose:

Create the core database model.

---

## F01.01 — Restaurant Model

### T01.01.01 — Create restaurant entity

Status: [ ] NOT STARTED

Acceptance Criteria:

- Restaurant entity exists.
- Unique identifier exists.
- Required restaurant fields exist.
- Timestamps exist where appropriate.

---

## F01.02 — User Model

### T01.02.01 — Create user entity

Status: [ ] NOT STARTED

Acceptance Criteria:

- User identity is represented.
- Phone authentication information is represented appropriately.
- User status is represented.

---

## F01.03 — Roles

### T01.03.01 — Create role model

Status: [ ] NOT STARTED

Acceptance Criteria:

Supported roles can be represented:

- CUSTOMER
- STAFF
- KITCHEN
- MANAGER

---

## F01.04 — Table Model

### T01.04.01 — Create table entity

Status: [ ] NOT STARTED

Acceptance Criteria:

- Table belongs to restaurant.
- Table has unique identity.
- Table status can be represented.

---

## F01.05 — QR Model

### T01.05.01 — Create table QR representation

Status: [ ] NOT STARTED

Acceptance Criteria:

- QR identifies table safely.
- Sensitive internal information is not exposed.

---

## F01.06 — Customer Group

### T01.06.01 — Create customer group entity

Status: [ ] NOT STARTED

Acceptance Criteria:

- Group can be created.
- Group belongs to appropriate restaurant/session context.
- Group lifecycle can be represented.

---

## F01.07 — Session

### T01.07.01 — Create dining session entity

Status: [ ] NOT STARTED

Acceptance Criteria:

Session can represent:

- Restaurant.
- Table.
- Customer group.
- Active/closed state.
- Start/end timestamps.

---

## F01.08 — Group Membership

### T01.08.01 — Create customer group membership

Status: [ ] NOT STARTED

Acceptance Criteria:

- Multiple customers can belong to one group.
- Membership can be tracked.
- Membership is restaurant/session scoped.

---

## F01.09 — Join Code

### T01.09.01 — Create secure join code model

Status: [ ] NOT STARTED

Acceptance Criteria:

- Join code can be generated.
- Join code can expire.
- Join code can be invalidated.
- Closed sessions reject join codes.

---

# EPIC 02 — AUTHENTICATION

Status: [ ] NOT STARTED

Priority: P0

---

## F02.01 — Customer OTP Authentication

### T02.01.01 — Phone number entry

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer can enter phone number.
- Input is validated.

---

### T02.01.02 — OTP generation

Status: [ ] NOT STARTED

Acceptance Criteria:

- Secure OTP generation.
- Expiration.
- Attempt limits.
- Abuse protection.

---

### T02.01.03 — OTP verification

Status: [ ] NOT STARTED

Acceptance Criteria:

- Valid OTP authenticates user.
- Invalid OTP is rejected.
- Expired OTP is rejected.
- Excessive attempts are blocked.

---

## F02.02 — Staff Authentication

### T02.02.01 — Staff login

Status: [ ] NOT STARTED

Acceptance Criteria:

- Staff can authenticate securely.
- Invalid credentials are rejected.

---

## F02.03 — Manager Authentication

### T02.03.01 — Manager login

Status: [ ] NOT STARTED

Acceptance Criteria:

- Manager can authenticate securely.
- Invalid credentials are rejected.

---

## F02.04 — Session Management

### T02.04.01 — Implement authenticated sessions

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authenticated identity persists securely.
- Protected endpoints verify authentication.

---

# EPIC 03 — AUTHORIZATION & SECURITY

Status: [ ] NOT STARTED

Priority: P0

---

## F03.01 — Role Authorization

### T03.01.01 — Implement server-side role authorization

Status: [ ] NOT STARTED

Acceptance Criteria:

- Role permissions enforced server-side.
- Frontend cannot bypass authorization.

---

## F03.02 — Restaurant Isolation

### T03.02.01 — Enforce tenant isolation

Status: [ ] NOT STARTED

Acceptance Criteria:

- Restaurant A cannot access Restaurant B data.
- Resource ownership verified server-side.

---

## F03.03 — Resource Authorization

### T03.03.01 — Protect resource access

Status: [ ] NOT STARTED

Acceptance Criteria:

Protected resources verify:

- User.
- Role.
- Restaurant.
- Resource ownership.
- Resource state.

---

## F03.04 — Rate Limiting

### T03.04.01 — Protect authentication endpoints

Status: [ ] NOT STARTED

Acceptance Criteria:

- OTP requests rate limited.
- OTP verification rate limited.
- Abuse protection exists.

---

# EPIC 04 — RESTAURANT MANAGEMENT

Status: [ ] NOT STARTED

Priority: P1

---

## F04.01 — Restaurant Setup

### T04.01.01 — Create restaurant

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized user can create/configure restaurant.

---

### T04.01.02 — Edit restaurant

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized user can edit restaurant information.

---

# EPIC 05 — TABLE MANAGEMENT

Status: [ ] NOT STARTED

Priority: P0

---

## F05.01 — Table Creation

### T05.01.01 — Create table

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff/manager can create table.
- Table belongs to correct restaurant.

---

## F05.02 — Table Management

### T05.02.01 — Edit table

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized user can update table information.

---

### T05.02.02 — Deactivate table

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized user can deactivate table.
- Inactive table cannot start an invalid session.

---

## F05.03 — QR Generation

### T05.03.01 — Generate table QR

Status: [ ] NOT STARTED

Acceptance Criteria:

- QR generated for table.
- QR opens correct web flow.
- QR does not expose sensitive information.

---

### T05.03.02 — Regenerate QR

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized user can regenerate QR.
- Old identifier becomes invalid where required.

---

# EPIC 06 — CUSTOMER TABLE ENTRY

Status: [ ] NOT STARTED

Priority: P0

---

## F06.01 — QR Landing

### T06.01.01 — Customer scans QR

Status: [ ] NOT STARTED

Acceptance Criteria:

- Correct restaurant/table identified.
- Invalid QR handled safely.

---

## F06.02 — Customer Session Creation

### T06.02.01 — Create first customer group

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authenticated first customer can create group.
- Session is created.
- Join code generated.

---

## F06.03 — Customer Join

### T06.03.01 — Join active group

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer authenticates.
- Customer enters valid join code.
- Customer joins correct group.

---

### T06.03.02 — Reject invalid join code

Status: [ ] NOT STARTED

Acceptance Criteria:

- Invalid code rejected.
- Expired code rejected.
- Closed session rejected.

---

# EPIC 07 — MENU MANAGEMENT

Status: [ ] NOT STARTED

Priority: P0

---

## F07.01 — Menu

### T07.01.01 — Create menu categories

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff can create categories.

---

### T07.01.02 — Create menu items

Status: [ ] NOT STARTED

Acceptance Criteria:

- Menu item has name.
- Description can be stored.
- Price stored server-side.
- Availability can be represented.

---

### T07.01.03 — Edit menu item

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff can edit item.

---

### T07.01.04 — Disable menu item

Status: [ ] NOT STARTED

Acceptance Criteria:

- Disabled item cannot be newly ordered.

---

# EPIC 08 — CUSTOMER ORDERING

Status: [ ] NOT STARTED

Priority: P0

---

## F08.01 — Browse Menu

### T08.01.01 — Customer views menu

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer sees available menu.
- Prices come from authoritative backend data.

---

## F08.02 — Cart

### T08.02.01 — Add item to cart

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer can add available item.

---

### T08.02.02 — Update quantity

Status: [ ] NOT STARTED

Acceptance Criteria:

- Quantity validated.
- Invalid quantity rejected.

---

### T08.02.03 — Remove item

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer can remove cart item.

---

## F08.03 — Place Order

### T08.03.01 — Submit order

Status: [ ] NOT STARTED

Acceptance Criteria:

- Valid order submitted.
- Server calculates price.
- Order belongs to correct session.
- Order begins as PENDING.

---

### T08.03.02 — Prevent duplicate order

Status: [ ] NOT STARTED

Acceptance Criteria:

- Duplicate submission does not create unintended duplicate orders.

---

# EPIC 09 — ORDER MANAGEMENT

Status: [ ] NOT STARTED

Priority: P0

---

## F09.01 — Order Acceptance

### T09.01.01 — Staff accepts order

Status: [ ] NOT STARTED

Acceptance Criteria:

PENDING
→
ACCEPTED

Only authorized staff can perform action.

---

## F09.02 — Preparation

### T09.02.01 — Kitchen starts preparation

Status: [ ] NOT STARTED

Acceptance Criteria:

ACCEPTED
→
PREPARING

---

## F09.03 — Ready

### T09.03.01 — Kitchen marks order ready

Status: [ ] NOT STARTED

Acceptance Criteria:

PREPARING
→
READY

---

## F09.04 — Served

### T09.04.01 — Staff marks order served

Status: [ ] NOT STARTED

Acceptance Criteria:

READY
→
SERVED

---

## F09.05 — Customer Cancellation

### T09.05.01 — Cancel pending order

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer can cancel PENDING order.
- Backend verifies state.
- Cancellation recorded.

---

### T09.05.02 — Block cancellation after acceptance

Status: [ ] NOT STARTED

Acceptance Criteria:

Customer cannot cancel:

- ACCEPTED
- PREPARING
- READY
- SERVED

---

## F09.06 — Staff Modification

### T09.06.01 — Modify order before preparation

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff can modify permitted order.

---

### T09.06.02 — Restrict modification during preparation

Status: [ ] NOT STARTED

Acceptance Criteria:

- Restricted changes are rejected.

---

### T09.06.03 — Block modification after READY

Status: [ ] NOT STARTED

Acceptance Criteria:

- READY/SERVED orders cannot be modified.

---

# EPIC 10 — KITCHEN WORKFLOW

Status: [ ] NOT STARTED

Priority: P0

---

## F10.01 — Kitchen Dashboard

### T10.01.01 — Display active kitchen orders

Status: [ ] NOT STARTED

Acceptance Criteria:

- Kitchen sees relevant active orders.
- Orders grouped by status.

---

## F10.02 — Kitchen Status Updates

### T10.02.01 — Update preparation state

Status: [ ] NOT STARTED

Acceptance Criteria:

- Kitchen can move authorized orders through preparation states.

---

# EPIC 11 — STAFF DASHBOARD

Status: [ ] NOT STARTED

Priority: P1

---

## F11.01 — Table Overview

### T11.01.01 — Display restaurant tables

Status: [ ] NOT STARTED

Acceptance Criteria:

- Staff sees restaurant tables.
- Active/inactive state visible.

---

## F11.02 — Active Sessions

### T11.02.01 — Display active sessions

Status: [ ] NOT STARTED

Acceptance Criteria:

- Staff can see active customer sessions.

---

## F11.03 — Active Orders

### T11.03.01 — Display restaurant orders

Status: [ ] NOT STARTED

Acceptance Criteria:

- Staff sees authorized restaurant orders.
- Orders can be filtered by status.

---

# EPIC 12 — CUSTOMER ORDER STATUS

Status: [ ] NOT STARTED

Priority: P1

---

## F12.01 — Order Tracking

### T12.01.01 — Customer views order status

Status: [ ] NOT STARTED

Acceptance Criteria:

Customer can see:

- PENDING
- ACCEPTED
- PREPARING
- READY
- SERVED

---

## F12.02 — Realtime Updates

### T12.02.01 — Realtime order status

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer receives status updates without unnecessary refresh.

---

# EPIC 13 — BILLING

Status: [ ] NOT STARTED

Priority: P0

---

## F13.01 — Bill Request

### T13.01.01 — Customer requests bill

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer can request bill.
- Session remains active.

---

## F13.02 — Bill Calculation

### T13.02.01 — Calculate bill server-side

Status: [ ] NOT STARTED

Acceptance Criteria:

- Item prices authoritative.
- Quantity validated.
- Subtotal calculated server-side.
- Final total calculated server-side.

---

## F13.03 — Staff Bill View

### T13.03.01 — Staff views bill request

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff can view bill request.

---

# EPIC 14 — EXTERNAL PAYMENT CONFIRMATION

Status: [ ] NOT STARTED

Priority: P0

IMPORTANT:

This epic does NOT integrate online payments.

---

## F14.01 — External Payment Confirmation

### T14.01.01 — Staff confirms customer paid restaurant

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff/manager can confirm external payment.
- Payment gateway is not used.

---

### T14.01.02 — Prevent unauthorized payment confirmation

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer cannot confirm final payment.
- Unauthorized staff cannot confirm payment.

---

# EPIC 15 — SESSION CLOSURE

Status: [ ] NOT STARTED

Priority: P0

---

## F15.01 — Close Session

### T15.01.01 — Staff closes paid session

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff/manager can close session.
- Appropriate payment confirmation exists.
- Session becomes CLOSED.

---

## F15.02 — Closed Session Protection

### T15.02.01 — Block new orders after closure

Status: [ ] NOT STARTED

Acceptance Criteria:

- Closed session cannot create new orders.

---

### T15.02.02 — Block joining after closure

Status: [ ] NOT STARTED

Acceptance Criteria:

- Closed session cannot be joined.
- Join code invalidated.

---

# EPIC 16 — MULTI-TABLE GROUPS

Status: [ ] NOT STARTED

Priority: P1

---

## F16.01 — Associate Multiple Tables

### T16.01.01 — Support large group across tables

Status: [ ] NOT STARTED

Acceptance Criteria:

- One customer group can be associated with multiple tables according to approved architecture.

---

## F16.02 — Combined Billing

### T16.02.01 — Combine table bills

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff can combine related table bills.
- Only correct group/session bills included.
- Total calculated server-side.

---

### T16.02.02 — Prevent unrelated bill combination

Status: [ ] NOT STARTED

Acceptance Criteria:

- Unrelated customer groups cannot be accidentally combined.

---

# EPIC 17 — TABLE TRANSFER

Status: [ ] NOT STARTED

Priority: P1

---

## F17.01 — Transfer Session

### T17.01.01 — Transfer active session

Status: [ ] NOT STARTED

Acceptance Criteria:

- Authorized staff/manager can transfer session.
- Source and destination validated.
- Orders remain intact.

---

### T17.01.02 — Prevent invalid transfer

Status: [ ] NOT STARTED

Acceptance Criteria:

- Invalid destination rejected.
- Unauthorized user rejected.
- Conflicting table state handled.

---

# EPIC 18 — REALTIME SYSTEM

Status: [ ] NOT STARTED

Priority: P1

---

## F18.01 — Realtime Orders

### T18.01.01 — Notify staff of new order

Status: [ ] NOT STARTED

Acceptance Criteria:

- New order appears without unnecessary refresh.

---

### T18.01.02 — Notify customer of status changes

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer sees updated order state.

---

## F18.02 — Realtime Sessions

### T18.02.01 — Session updates

Status: [ ] NOT STARTED

Acceptance Criteria:

- Relevant staff/customer views update appropriately.

---

# EPIC 19 — AUDIT LOGGING

Status: [ ] NOT STARTED

Priority: P1

---

## F19.01 — Administrative Audit

### T19.01.01 — Record sensitive staff actions

Status: [ ] NOT STARTED

Acceptance Criteria:

Important administrative actions are recorded.

---

### T19.01.02 — Record session closure

Status: [ ] NOT STARTED

Acceptance Criteria:

- Closing user recorded.
- Timestamp recorded.
- Relevant session/bill identified.

---

# EPIC 20 — ERROR HANDLING

Status: [ ] NOT STARTED

Priority: P1

---

## F20.01 — API Error Handling

### T20.01.01 — Standardize API errors

Status: [ ] NOT STARTED

Acceptance Criteria:

- Consistent error structure.
- Safe user messages.
- Internal details not exposed.

---

## F20.02 — Frontend Error Handling

### T20.02.01 — Display user-friendly errors

Status: [ ] NOT STARTED

Acceptance Criteria:

- Network errors handled.
- Validation errors handled.
- Authorization errors handled.
- Session errors handled.

---

# EPIC 21 — ACCESSIBILITY & RESPONSIVE WEB

Status: [ ] NOT STARTED

Priority: P1

---

## F21.01 — Mobile Experience

### T21.01.01 — Responsive customer interface

Status: [ ] NOT STARTED

Acceptance Criteria:

- Customer flow works on mobile devices.

---

## F21.02 — Staff/Desktop Experience

### T21.02.01 — Responsive staff dashboard

Status: [ ] NOT STARTED

Acceptance Criteria:

- Staff dashboard usable on desktop/tablet.

---

## F21.03 — Accessibility

### T21.03.01 — Basic accessibility compliance

Status: [ ] NOT STARTED

Acceptance Criteria:

- Semantic elements.
- Accessible forms.
- Keyboard navigation.
- Visible focus.
- Clear errors.

---

# EPIC 22 — TESTING

Status: [ ] NOT STARTED

Priority: P0

---

## F22.01 — Unit Testing

### T22.01.01 — Test business logic

Status: [ ] NOT STARTED

Acceptance Criteria:

Test:

- Order states.
- Cancellation.
- Billing calculations.
- Join codes.
- Permissions.

---

## F22.02 — API Testing

### T22.02.01 — Test protected APIs

Status: [ ] NOT STARTED

Acceptance Criteria:

Test:

- Authentication.
- Authorization.
- Restaurant isolation.
- Invalid input.
- Invalid states.

---

## F22.03 — Integration Testing

### T22.03.01 — Test customer ordering flow

Status: [ ] NOT STARTED

Acceptance Criteria:

QR
→
Authentication
→
Group
→
Menu
→
Order

works end-to-end.

---

## F22.04 — End-to-End Testing

### T22.04.01 — Test restaurant workflow

Status: [ ] NOT STARTED

Acceptance Criteria:

Customer
→
Order
→
Kitchen
→
Staff
→
Bill
→
External payment confirmation
→
Closure

works correctly.

---

# EPIC 23 — SECURITY TESTING

Status: [ ] NOT STARTED

Priority: P0

---

## F23.01 — Authentication Security

### T23.01.01 — Test OTP abuse protection

Status: [ ] NOT STARTED

Acceptance Criteria:

- Expired OTP rejected.
- Excessive attempts rejected.
- Invalid OTP rejected.

---

## F23.02 — Authorization Security

### T23.02.01 — Test role restrictions

Status: [ ] NOT STARTED

Acceptance Criteria:

Unauthorized users cannot perform restricted actions.

---

## F23.03 — Tenant Isolation

### T23.03.01 — Test cross-restaurant access

Status: [ ] NOT STARTED

Acceptance Criteria:

Restaurant A cannot access Restaurant B resources.

---

## F23.04 — Resource Ownership

### T23.04.01 — Test ID-based access attacks

Status: [ ] NOT STARTED

Acceptance Criteria:

Changing resource IDs cannot bypass authorization.

---

# EPIC 24 — DEPLOYMENT

Status: [ ] NOT STARTED

Priority: P1

---

## F24.01 — Production Build

### T24.01.01 — Configure production build

Status: [ ] NOT STARTED

Acceptance Criteria:

- Production build succeeds.
- Environment configuration documented.

---

## F24.02 — Deployment

### T24.02.01 — Deploy web application

Status: [ ] NOT STARTED

Acceptance Criteria:

- Application deploys successfully.
- Environment variables configured safely.

---

## F24.03 — Production Verification

### T24.03.01 — Smoke test production

Status: [ ] NOT STARTED

Acceptance Criteria:

- Application loads.
- Authentication works.
- Customer ordering works.
- Staff workflow works.
- Billing workflow works.

---

# EPIC 25 — DOCUMENTATION

Status: [ ] NOT STARTED

Priority: P1

---

## F25.01 — Product Documentation

### T25.01.01 — Maintain product requirements

Status: [ ] NOT STARTED

Acceptance Criteria:

Product requirements reflect approved behavior.

---

## F25.02 — Architecture Documentation

### T25.02.01 — Maintain architecture documentation

Status: [ ] NOT STARTED

Acceptance Criteria:

Architecture matches implementation.

---

## F25.03 — API Documentation

### T25.03.01 — Document APIs

Status: [ ] NOT STARTED

Acceptance Criteria:

Important APIs are documented.

---

# EPIC 26 — PRODUCTION HARDENING

Status: [ ] NOT STARTED

Priority: P1

---

## F26.01 — Security Review

### T26.01.01 — Final security review

Status: [ ] NOT STARTED

Acceptance Criteria:

Review:

- Authentication.
- Authorization.
- Restaurant isolation.
- Input validation.
- Secrets.
- API abuse.
- Dependencies.
- Logging.

---

## F26.02 — Performance Review

### T26.02.01 — Production performance review

Status: [ ] NOT STARTED

Acceptance Criteria:

No obvious:

- N+1 queries.
- Unbounded queries.
- Excessive API requests.
- Severe frontend performance issues.

---

## F26.03 — Reliability Review

### T26.03.01 — Failure scenario testing

Status: [ ] NOT STARTED

Acceptance Criteria:

Test:

- Network failure.
- Duplicate requests.
- Concurrent actions.
- Session closure conflicts.
- Invalid state transitions.

---

# EPIC 27 — FUTURE PAYMENT INTEGRATION

Status: [ ] NOT STARTED

Priority: P3

IMPORTANT:

NOT PART OF CURRENT MVP.

This epic exists only as a future placeholder.

---

## F27.01 — Payment Gateway Research

### T27.01.01 — Evaluate future payment providers

Status: [ ] NOT STARTED

Acceptance Criteria:

- Compare available providers.
- Compare pricing.
- Compare free/paid tiers.
- Compare integration complexity.

NO IMPLEMENTATION.

---

## F27.02 — Future Online Payment Architecture

### T27.02.01 — Design future payment integration

Status: [ ] NOT STARTED

Acceptance Criteria:

- Future architecture documented.
- No payment gateway integrated into current MVP.

---

# EPIC 28 — FUTURE MOBILE APPLICATION

Status: [ ] NOT STARTED

Priority: P3

IMPORTANT:

NOT PART OF CURRENT MVP.

---

## F28.01 — Future Mobile Research

### T28.01.01 — Evaluate mobile architecture

Status: [ ] NOT STARTED

Acceptance Criteria:

- Future mobile architecture researched.

NO IMPLEMENTATION.

---

# EPIC 29 — FUTURE ANALYTICS

Status: [ ] NOT STARTED

Priority: P3

---

## F29.01 — Restaurant Analytics

### T29.01.01 — Future sales analytics

Status: [ ] NOT STARTED

Acceptance Criteria:

Future reporting requirements documented.

NO MVP IMPLEMENTATION.

---

# EPIC 30 — FINAL MVP ACCEPTANCE

Status: [ ] NOT STARTED

Priority: P0

---

## F30.01 — Functional Acceptance

### T30.01.01 — Complete MVP acceptance testing

Status: [ ] NOT STARTED

Acceptance Criteria:

All critical MVP workflows pass.

---

## F30.02 — Security Acceptance

### T30.02.01 — Complete security acceptance

Status: [ ] NOT STARTED

Acceptance Criteria:

No unresolved critical security issues.

---

## F30.03 — Owner Acceptance

### T30.03.01 — Project owner final approval

Status: [ ] NOT STARTED

Acceptance Criteria:

The project owner explicitly approves the completed MVP.

---

# MVP DEFINITION

The current MVP includes:

- Restaurant management.
- Table management.
- QR generation.
- Customer OTP authentication.
- Customer groups.
- Join codes.
- Menu.
- Customer ordering.
- Multiple orders.
- Order lifecycle.
- Customer cancellation rules.
- Staff modification rules.
- Kitchen workflow.
- Staff workflow.
- Billing.
- External payment confirmation.
- Session closure.
- Multi-table groups.
- Combined billing.
- Table transfer.
- Restaurant isolation.
- Authorization.
- Security.
- Testing.
- Deployment.

---

# EXPLICITLY OUT OF MVP

The following are NOT part of the current MVP:

- Online payment gateway.
- Card processing.
- UPI payment integration.
- Payment webhooks.
- Native mobile applications.
- Cryptocurrency payments.
- Advanced analytics.
- Automated financial settlement.

---

# DEPENDENCY PRINCIPLE

A task should not begin until its required dependencies are completed or explicitly approved for parallel development.

Typical dependency flow:

Foundation
↓
Database
↓
Authentication
↓
Authorization
↓
Restaurant/Tables
↓
Customer Sessions
↓
Menu
↓
Ordering
↓
Kitchen/Staff
↓
Billing
↓
External Payment Confirmation
↓
Session Closure
↓
Testing
↓
Deployment
↓
Final Acceptance

---

# BACKLOG GOVERNANCE

The backlog is controlled by the project owner.

Antigravity may:

- Read the backlog.
- Suggest task ordering.
- Update implementation notes.
- Report task status.
- Mark a task IN PROGRESS when explicitly authorized.

Antigravity must NOT:

- Invent major features.
- Remove requirements.
- Change business rules.
- Mark tasks COMPLETED without owner approval.
- Skip dependencies without explanation.

---

# COMPLETION RULE

A task is considered technically complete only when:

1. Implementation exists.
2. Relevant tests pass.
3. Code review passes.
4. Security review passes where applicable.
5. Acceptance criteria are satisfied.
6. Owner reviews the result.
7. Owner explicitly approves.

Only then:

[ ] → [x]

---

# END OF PRODUCT BACKLOG