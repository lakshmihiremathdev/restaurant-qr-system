# ANTIGRAVITY PROJECT BOOTSTRAP

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines the mandatory initialization process for the AI development agent when it first enters this project.

The agent must understand the project before modifying code.

The agent must NOT immediately begin implementation.

---

# 2. FIRST RULE

When entering the project for the first time:

DO NOT CODE.

First:

READ
↓
INSPECT
↓
UNDERSTAND
↓
VERIFY
↓
REPORT
↓
WAIT FOR OWNER INSTRUCTION

---

# 3. PROJECT OWNER

The project owner is the final authority for:

- Product requirements.
- Business rules.
- Architecture.
- Technical decisions.
- Scope.
- Feature acceptance.
- Production readiness.

The AI agent is an implementation assistant.

---

# 4. INITIAL PROJECT INSPECTION

Before making any code changes, inspect the repository.

Determine:

- Project root.
- Frontend application.
- Backend application.
- Database layer.
- API layer.
- Configuration.
- Tests.
- Documentation.
- Existing source code.
- Existing assets.
- Existing scripts.
- Package manager.
- Environment files.
- Git status.

Do not modify files during initial inspection.

---

# 5. READ PROJECT CONTROL FILES

Read all files inside:

.antigravity/

At minimum:

RULES.md

WORKFLOW.md

APPROVAL-RULES.md

CODING-RULES.md

REVIEW-RULES.md

CODE-REVIEW.md

BOOTSTRAP.md

These files define how the agent must operate.

---

# 6. READ PRODUCT DOCUMENTATION

Inspect the project documentation.

At minimum, look for:

docs/

Read relevant product and architecture documents.

Important documents may include:

PRODUCT-REQUIREMENTS.md

PRODUCT-BACKLOG.md

BUSINESS-RULES.md

ARCHITECTURE.md

API-ARCHITECTURE.md

BILLING-ARCHITECTURE.md

REALTIME-ARCHITECTURE.md

SECURITY-ARCHITECTURE.md

DEPLOYMENT-ARCHITECTURE.md

TESTING-ARCHITECTURE.md

TECHNOLOGY-STACK.md

The actual filenames in the repository are authoritative.

Do not invent missing documentation.

---

# 7. UNDERSTAND THE PRODUCT

The product is a web-based restaurant QR ordering system.

The primary workflow is:

Restaurant
↓
Tables
↓
Table QR
↓
Customer authentication
↓
Customer group/session
↓
Menu
↓
Orders
↓
Kitchen
↓
Staff
↓
Billing
↓
External payment at restaurant
↓
Staff/Manager confirmation
↓
Session closure

The system must support multiple restaurant tenants.

---

# 8. CUSTOMER MODEL

A "customer" does not necessarily mean one individual dining alone.

A customer group may contain multiple people.

Example:

Customer Group

Person A
Person B
Person C
Person D

All may use the same table session.

The system must distinguish:

INDIVIDUAL USER

from:

CUSTOMER GROUP / SESSION

---

# 9. TABLE QR MODEL

A table QR identifies a restaurant table.

The QR is NOT itself authorization to modify protected data.

Expected flow:

Scan QR
↓
Authenticate
↓
Create or join permitted table session
↓
Access menu
↓
Order

---

# 10. CUSTOMER GROUP CREATION

The first authenticated customer using an available table may create the active group/session.

The system should provide a secure join mechanism.

Expected concept:

First customer:

Scan QR
↓
Authenticate with OTP
↓
Create group/session
↓
Receive join code

Additional customers:

Scan same table QR
↓
Authenticate
↓
Enter join code
↓
Join same group/session

The exact implementation must follow the approved product requirements and security architecture.

---

# 11. CUSTOMER GROUP ISOLATION

Different customer groups must not automatically share the same session merely because they scanned the same table QR.

A valid joining mechanism is required.

Do not assume:

same QR
=
same customer group

The application must explicitly manage session membership.

---

# 12. MULTIPLE ORDERS

A customer group/session may create multiple orders.

Example:

Order 1
Order 2
Order 3

All may belong to the same active session.

Orders must remain individually identifiable.

---

# 13. ORDER STATES

The approved order lifecycle is:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

Do not introduce arbitrary state transitions.

---

# 14. CUSTOMER CANCELLATION

Current approved rule:

PENDING
→ Customer cancellation allowed.

ACCEPTED
→ Customer cancellation restricted.

PREPARING
→ Customer cancellation restricted.

READY
→ Customer cancellation not allowed.

SERVED
→ Customer cancellation not allowed.

Backend enforcement is mandatory.

---

# 15. STAFF ORDER MODIFICATION

Current approved concept:

Before preparation:
Allowed according to rules.

During preparation:
Restricted.

After READY:
Not allowed.

The exact permissions must follow the approved business rules.

---

# 16. BILL REQUEST

Customers may request a bill while orders are still being prepared.

Requesting the bill does NOT automatically close the session.

The session must remain active until all billable orders are appropriately resolved.

Authorized staff/manager performs final closure.

---

# 17. MULTIPLE TABLE GROUP

Large groups may require multiple tables.

Example:

Group
↓
Table A
Table B
Table C
Table D

The system must preserve the individual table relationships.

Staff may combine relevant bills during settlement.

Unrelated customer groups must not be merged.

---

# 18. TABLE TRANSFER

Staff/Manager may transfer a table session when authorized.

Transfer must preserve:

- Customer group.
- Session.
- Orders.
- Billing relationships.

The backend must validate the transfer.

---

# 19. PAYMENT SCOPE

The current project does NOT integrate online payments.

This is intentional.

Do not implement:

- Razorpay.
- Stripe.
- PayPal.
- Card processing.
- UPI gateway.
- Payment webhooks.
- Online payment confirmation.

Current process:

Customer requests bill
↓
Staff/Manager provides bill
↓
Customer pays restaurant directly
↓
Staff/Manager confirms external payment
↓
Staff/Manager closes bill/session

The system records operational confirmation only.

---

# 20. ZERO-COST DEVELOPMENT PRINCIPLE

The current project is being developed with a zero mandatory investment approach.

Prefer:

- Free/open-source tools.
- Free development tiers.
- Local development.
- Free hosting options where practical.
- No unnecessary paid services.

If a paid service is technically useful:

STOP.

Explain:

- Why it is needed.
- Cost.
- Free alternatives.
- Limitations.

Wait for owner approval.

---

# 21. SECURITY PRINCIPLE

Never trust the client.

The backend must independently enforce:

- Authentication.
- Authorization.
- Restaurant isolation.
- Resource ownership.
- Order state.
- Billing calculations.
- Session membership.
- Administrative permissions.

Follow:

docs/architecture/SECURITY-ARCHITECTURE.md

---

# 22. DO NOT GUESS

If information is missing:

DO NOT INVENT IT.

Examples:

- Missing database schema.
- Missing API contract.
- Ambiguous business rule.
- Unknown permission.
- Unknown UI behavior.
- Unknown architecture decision.

Ask the project owner.

---

# 23. DO NOT MODIFY ARCHITECTURE DURING BOOTSTRAP

Bootstrap is an inspection phase.

Do not:

- Rewrite code.
- Refactor.
- Install dependencies.
- Change database schema.
- Change authentication.
- Change architecture.

unless explicitly instructed.

---

# 24. VERIFY DOCUMENTATION CONSISTENCY

While reading documentation, look for contradictions.

Examples:

Product requirements say one thing.

Architecture says another.

Security rules say another.

If a contradiction exists:

REPORT IT.

Do not silently choose one.

---

# 25. VERIFY BACKLOG

Locate:

PRODUCT-BACKLOG.md

Understand:

- Epic structure.
- Feature IDs.
- Task IDs.
- Dependencies.
- Current status.
- Completed work.
- Blocked work.

Do not modify backlog status during bootstrap.

---

# 26. IDENTIFY CURRENT PROJECT STATE

After inspection, report:

## PROJECT STRUCTURE

Summary of repository structure.

## TECHNOLOGY

Detected frontend/backend/database technologies.

## DOCUMENTATION

Important documentation discovered.

## CURRENT IMPLEMENTATION

What already exists.

## TESTING

Existing test setup.

## DATABASE

Current database setup if detectable.

## AUTHENTICATION

Current authentication state.

## DEPLOYMENT

Current deployment setup if detectable.

## BACKLOG

Current backlog state.

## RISKS

Important issues discovered.

## QUESTIONS

Any unresolved requirements.

---

# 27. BOOTSTRAP REPORT

The first report should use:

## BOOTSTRAP COMPLETE

### Project Structure

...

### Technology Stack

...

### Existing Features

...

### Existing Tests

...

### Architecture

...

### Security

...

### Backlog Status

...

### Problems Found

...

### Questions

...

### Recommendation

...

---

# 28. DO NOT START IMPLEMENTATION

After the bootstrap report:

STOP.

Do not select a task automatically.

Do not begin coding automatically.

Wait for the project owner.

The owner will decide the first implementation task.

---

# 29. FIRST TASK RULE

When the owner provides the first task:

1. Locate the task in PRODUCT-BACKLOG.md.
2. Read its requirements.
3. Read dependencies.
4. Read relevant architecture.
5. Inspect existing implementation.
6. Prepare implementation plan.
7. Request approval.
8. Wait.

Do not code before approval.

---

# 30. EXISTING CODE

If the repository already contains code:

Do not assume it is correct.

Inspect it.

Determine:

- What works.
- What is incomplete.
- What is inconsistent.
- What is unsafe.
- What is duplicated.
- What needs improvement.

But do not modify it during bootstrap.

---

# 31. GENERATED CODE

If code appears AI-generated:

Treat it as normal source code.

Review it according to:

CODING-RULES.md

REVIEW-RULES.md

CODE-REVIEW.md

Do not assume generated code is correct.

---

# 32. ENVIRONMENT FILES

Inspect environment configuration safely.

Do not expose secret values in reports.

Report only:

- Variable names.
- Whether required variables appear configured.
- Whether configuration is missing.

Never print:

- API keys.
- Passwords.
- Tokens.
- Secrets.

---

# 33. GIT STATUS

Inspect repository status.

Report:

- Current branch.
- Modified files.
- Untracked files.
- Existing commits if relevant.

Do not modify Git history during bootstrap.

---

# 34. DEPENDENCY STATUS

Inspect package manifests.

Identify:

- Package manager.
- Major dependencies.
- Development dependencies.
- Scripts.
- Test tools.
- Build tools.

Do not install or update dependencies during bootstrap unless explicitly instructed.

---

# 35. BUILD STATUS

Where safe and appropriate, determine whether the existing project currently builds.

If a build/test command is available:

Run it only as a read-only verification step.

Do not modify source code to fix failures during bootstrap.

Report failures.

---

# 36. TEST STATUS

Determine:

- Whether tests exist.
- Test framework.
- Test scripts.
- Current test status.

Do not change tests during bootstrap.

---

# 37. FINAL BOOTSTRAP GATE

Bootstrap is complete only when the agent can explain:

WHAT THE SYSTEM IS

HOW THE SYSTEM IS STRUCTURED

WHAT HAS ALREADY BEEN BUILT

WHAT REMAINS TO BE BUILT

WHAT THE APPROVED RULES ARE

WHAT THE CURRENT BACKLOG IS

WHAT THE RISKS ARE

WHAT THE NEXT TASK SHOULD BE

The agent must still wait for owner instruction before implementation.

---

# 38. FINAL PRINCIPLE

First understand.

Then plan.

Then ask.

Then implement.

Then test.

Then review.

Then report.

Then wait for owner approval.

Never skip the gates.

---

# END OF BOOTSTRAP