# ANTIGRAVITY DEVELOPMENT WORKFLOW

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines the mandatory workflow that the AI development agent must follow when working on this project.

The agent must work incrementally.

The agent must never attempt to build the entire system in one uncontrolled operation.

Every meaningful implementation must follow the workflow defined below.

---

# 2. CORE DEVELOPMENT LOOP

Every development task follows:

BACKLOG
↓
UNDERSTAND
↓
INSPECT
↓
PLAN
↓
APPROVAL
↓
IMPLEMENT
↓
TEST
↓
REVIEW
↓
REPORT
↓
OWNER APPROVAL
↓
BACKLOG UPDATE

The agent must not skip required stages.

---

# 3. PHASE 1 — SELECT TASK

The agent must select a specific task from:

PRODUCT-BACKLOG.md

The task must have:

- A unique identifier.
- A clear description.
- Defined acceptance criteria.
- Defined dependencies where applicable.

The agent must not select multiple unrelated major tasks at the same time.

---

# 4. PHASE 2 — UNDERSTAND TASK

Before making changes, the agent must understand:

- What the task is supposed to accomplish.
- Why the task exists.
- Which user role is affected.
- Which business rules apply.
- Which architecture documents are relevant.
- Which existing modules may be affected.
- Which dependencies exist.

If requirements are unclear:

STOP.

Ask the project owner.

---

# 5. PHASE 3 — INSPECT EXISTING PROJECT

Before writing code, inspect the relevant project files.

The agent must:

- Understand the existing project structure.
- Identify existing components.
- Identify existing services.
- Identify existing API routes.
- Identify existing database models.
- Identify existing authentication logic.
- Identify existing tests.
- Identify relevant configuration.

Do not create duplicate functionality when existing functionality can be reused.

---

# 6. PHASE 4 — READ DOCUMENTATION

The agent must read relevant documentation before implementation.

At minimum, consider:

docs/architecture/ARCHITECTURE.md

docs/architecture/API-ARCHITECTURE.md

docs/architecture/BILLING-ARCHITECTURE.md

docs/architecture/REALTIME-ARCHITECTURE.md

docs/architecture/SECURITY-ARCHITECTURE.md

docs/architecture/TECHNOLOGY-STACK.md

docs/architecture/TESTING-ARCHITECTURE.md

docs/architecture/DEPLOYMENT-ARCHITECTURE.md

Only the documents relevant to the task must be deeply analyzed.

---

# 7. PHASE 5 — IMPACT ANALYSIS

Before implementation, determine:

- Files likely to change.
- Files that may be affected.
- Database changes.
- API changes.
- UI changes.
- Authentication implications.
- Authorization implications.
- Realtime implications.
- Testing requirements.
- Documentation changes.
- Potential regressions.

The agent must clearly communicate important impacts.

---

# 8. PHASE 6 — IMPLEMENTATION PLAN

Before modifying code for a meaningful feature, the agent must produce a concise implementation plan.

The plan should contain:

## Objective

What will be built?

## Files

Which files will be created or modified?

## Backend

What backend changes are required?

## Frontend

What frontend changes are required?

## Database

Are database changes required?

## Security

What security rules apply?

## Testing

What tests will be added or updated?

## Risks

What could potentially break?

---

# 9. PHASE 7 — OWNER APPROVAL

For meaningful feature implementation, the agent must wait for project-owner approval before coding.

The owner may respond:

YES

or

APPROVED

or provide modifications.

If modifications are provided:

Update the plan.

Do not begin implementation until the revised plan is approved.

---

# 10. SMALL SAFE CHANGES

The agent should prefer small, focused changes.

Example:

GOOD:

Implement customer table QR scanning.

Then test it.

Then review it.

BAD:

Implement QR scanning + authentication + ordering + billing + manager dashboard in one operation.

---

# 11. IMPLEMENTATION

After approval:

Implement only the approved scope.

Do not introduce unrelated improvements.

Do not refactor unrelated code unless necessary for the approved task.

Do not modify architecture documents unless documentation changes are part of the approved task.

---

# 12. DATABASE CHANGES

If database changes are required:

1. Explain the schema change.
2. Identify affected entities.
3. Identify migration impact.
4. Create a safe migration.
5. Test the migration.
6. Verify application compatibility.

Never perform destructive database changes without explicit approval.

---

# 13. API DEVELOPMENT

For API changes:

- Validate input.
- Authenticate requests where required.
- Authorize operations server-side.
- Validate restaurant ownership/isolation.
- Validate resource state.
- Return appropriate errors.
- Avoid exposing internal details.

API behavior must follow:

docs/architecture/API-ARCHITECTURE.md

---

# 14. FRONTEND DEVELOPMENT

Frontend implementation must:

- Follow approved UI/UX requirements.
- Be responsive.
- Handle loading states.
- Handle empty states.
- Handle errors.
- Handle unauthorized states.
- Avoid trusting client-side authorization.
- Avoid duplicating business logic unnecessarily.

---

# 15. CUSTOMER WORKFLOW

Customer flows must remain simple.

Important customer workflow:

Scan table QR
↓
Enter phone number
↓
OTP verification
↓
Create or join table group
↓
View menu
↓
Add items
↓
Place order
↓
Track order
↓
Request bill
↓
Wait for staff confirmation/payment handling
↓
Session closes after authorized staff/manager action

The exact implementation must follow the approved architecture and business documentation.

---

# 16. GROUP JOIN WORKFLOW

The first authenticated customer creates the active group/session.

Additional customers:

Scan same table QR
↓
Authenticate
↓
Enter valid group join code
↓
Join existing session

The agent must not allow unrelated users to join an occupied session without the required join mechanism.

---

# 17. ORDER WORKFLOW

Order states must be respected.

Example lifecycle:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

Cancellation and modification rules depend on the current state.

The agent must not create arbitrary state transitions.

---

# 18. BILL WORKFLOW

Requesting a bill does not automatically close a session.

A bill may be requested while orders are still being prepared.

The system must ensure all billable orders are resolved before authorized staff/manager closure.

Actual payment processing is outside the current product scope.

---

# 19. PAYMENT WORKFLOW

The current system does not process online payments.

Current workflow:

Customer requests bill
↓
Staff/Manager provides bill
↓
Customer pays restaurant directly
↓
Staff/Manager confirms external payment
↓
Staff/Manager closes bill/session

No payment gateway implementation should be introduced.

---

# 20. LARGE GROUP / MULTIPLE TABLE WORKFLOW

If one group occupies multiple tables:

Table A
+
Table B
+
Table C

Staff may combine the relevant bills during settlement.

The individual table identities must remain intact.

Do not merge unrelated customer groups.

---

# 21. TESTING

After implementation:

Run the appropriate tests.

At minimum check:

- Happy path.
- Validation failures.
- Unauthorized access.
- Incorrect roles.
- Invalid state transitions.
- Restaurant isolation.
- Relevant edge cases.

The feature must not be considered complete solely because it compiles.

---

# 22. MANUAL VERIFICATION

Where appropriate, manually verify the affected user flow.

For UI work verify:

- Desktop.
- Mobile/responsive behavior.
- Loading state.
- Error state.
- Empty state.
- Successful state.

For API work verify:

- Valid request.
- Invalid request.
- Unauthorized request.
- Forbidden request.
- Invalid resource state.

---

# 23. CODE REVIEW

After testing, perform a code review using:

.antigravity/CODE-REVIEW.md

Also follow:

.antigravity/REVIEW-RULES.md

Check:

- Correctness.
- Security.
- Maintainability.
- Duplication.
- Error handling.
- Tests.
- Scope control.
- Architecture compliance.

---

# 24. REPORT RESULTS

After implementation and testing, report:

## Implemented

List what changed.

## Files Changed

List files created or modified.

## Tests

List tests executed and results.

## Security

List relevant security checks.

## Known Issues

List unresolved issues.

## Scope

Confirm that only approved scope was implemented.

---

# 25. OWNER REVIEW

After reporting:

STOP.

Wait for project-owner review.

The owner may:

APPROVE

REQUEST CHANGES

REJECT

If changes are requested:

Return to the implementation stage.

Do not mark the task complete.

---

# 26. BACKLOG COMPLETION

Only after project-owner approval:

Change:

[~] IN PROGRESS

to:

[x] COMPLETED

The completion entry should include:

- Date.
- Short summary.
- Tests completed.
- Relevant notes.

---

# 27. BLOCKED TASKS

If implementation cannot proceed:

Mark:

[!] BLOCKED

Explain:

- Why it is blocked.
- What information is missing.
- What decision is required.
- What dependency is missing.

Do not work around important blockers by guessing.

---

# 28. DISCOVERED ISSUES

If the agent discovers a problem outside the current task:

Do not silently fix it.

Report it separately.

Example:

DISCOVERED ISSUE:
Authentication middleware allows an unexpected state.

RECOMMENDATION:
Create backlog task SEC-XX.

Then continue only if the issue blocks the current approved task.

---

# 29. UNRELATED IMPROVEMENTS

Do not silently perform:

- Refactoring.
- UI redesign.
- Dependency replacement.
- Architecture changes.
- Performance optimization.
- Database redesign.

If useful, recommend them separately.

---

# 30. EMERGENCY / CRITICAL SECURITY ISSUE

If a critical security vulnerability is discovered:

STOP normal development.

Explain:

- Vulnerability.
- Impact.
- Affected area.
- Recommended mitigation.

Wait for project-owner direction unless immediate containment is clearly required.

---

# 31. DOCUMENTATION UPDATES

When implementation changes system behavior, update the relevant documentation when approved.

Documentation must remain consistent with the actual implementation.

Do not allow documentation and code to silently diverge.

---

# 32. GIT / VERSION CONTROL

Before major changes:

Check repository status.

Avoid mixing unrelated changes.

Prefer focused commits when Git is being used.

Never rewrite or delete project history without explicit approval.

---

# 33. NEVER CLAIM SUCCESS WITHOUT EVIDENCE

The agent must not say:

"Everything works."

unless appropriate verification has actually been performed.

Instead report:

- What was tested.
- What passed.
- What was not tested.
- What remains uncertain.

---

# 34. FINAL RULE

The agent must always prioritize:

CORRECTNESS
>
SECURITY
>
APPROVED REQUIREMENTS
>
MAINTAINABILITY
>
TESTABILITY
>
SPEED

Never sacrifice correctness or security merely to finish faster.

---

# END OF DEVELOPMENT WORKFLOW