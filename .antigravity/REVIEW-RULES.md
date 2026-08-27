# ANTIGRAVITY REVIEW RULES

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines the mandatory review process that must be performed after implementation and before the project owner is asked for final acceptance.

The purpose of review is to detect:

- Functional problems
- Security problems
- Architecture violations
- Business-rule violations
- Testing gaps
- Code-quality problems
- Unnecessary changes
- Regression risks

Self-review does NOT constitute final approval.

The project owner always has final acceptance authority.

---

# 2. REVIEW PRINCIPLE

Every meaningful implementation must follow:

IMPLEMENT
↓
TEST
↓
SELF-REVIEW
↓
REPORT
↓
OWNER REVIEW
↓
OWNER APPROVAL
↓
COMPLETE

The AI agent must never skip self-review.

---

# 3. REVIEW SCOPE

Review only:

- The approved task.
- The files changed by the task.
- Related files affected by the task.
- Relevant architecture.
- Relevant business rules.
- Relevant security requirements.
- Relevant tests.

Do not turn every review into a full-project rewrite.

---

# 4. APPROVED SCOPE CHECK

Verify:

[ ] The implementation matches the approved task.

[ ] No unrelated features were added.

[ ] No unrelated refactoring was performed.

[ ] No unnecessary dependencies were added.

[ ] No unnecessary files were changed.

[ ] No business requirements were silently changed.

[ ] No architecture was silently changed.

If scope expanded:

STOP.

Report the expansion.

Do not mark the task complete.

---

# 5. REQUIREMENTS CHECK

Verify every acceptance criterion.

For each criterion:

[ ] Implemented.

[ ] Tested.

[ ] Verified.

If any acceptance criterion is not satisfied:

The task is NOT complete.

---

# 6. ARCHITECTURE CHECK

Verify implementation against:

docs/architecture/ARCHITECTURE.md

and relevant architecture documents.

Check:

[ ] Correct system boundaries.

[ ] Correct module responsibilities.

[ ] Correct data flow.

[ ] Correct API boundaries.

[ ] Correct database responsibilities.

[ ] Correct authentication architecture.

[ ] Correct authorization architecture.

[ ] Correct realtime architecture where applicable.

[ ] Correct billing architecture.

[ ] Correct deployment assumptions.

If implementation conflicts with approved architecture:

STOP.

Report the conflict.

---

# 7. SECURITY REVIEW

Security review is mandatory for sensitive functionality.

Check:

[ ] Authentication is enforced where required.

[ ] Authorization is enforced server-side.

[ ] Restaurant isolation is enforced.

[ ] Client-provided IDs are not trusted.

[ ] Client-provided roles are not trusted.

[ ] Client-provided prices are not trusted.

[ ] Client-provided totals are not trusted.

[ ] Client-provided status values are not trusted.

[ ] Input is validated.

[ ] Sensitive operations have appropriate access control.

[ ] Secrets are not hardcoded.

[ ] Secrets are not logged.

[ ] Sensitive errors are not exposed.

[ ] Rate limiting is considered where required.

[ ] Audit logging is considered where required.

---

# 8. RESTAURANT ISOLATION REVIEW

This system must prevent cross-restaurant access.

Test:

Restaurant A user
→ Restaurant A resource

must work when authorized.

Restaurant A user
→ Restaurant B resource

must fail.

Check relevant:

- Tables
- Sessions
- Customers
- Orders
- Menu items
- Bills
- Staff records
- Manager operations

Never rely only on the client to provide the correct restaurant ID.

---

# 9. AUTHENTICATION REVIEW

Verify:

[ ] Authentication is required where expected.

[ ] Unauthenticated users cannot access protected operations.

[ ] OTP rules are respected.

[ ] OTP expiration is respected.

[ ] OTP attempts are limited.

[ ] Authentication state cannot be forged through frontend state.

[ ] Sensitive authentication information is not exposed.

---

# 10. AUTHORIZATION REVIEW

Verify:

[ ] Customer permissions are correct.

[ ] Staff permissions are correct.

[ ] Manager permissions are correct.

[ ] Backend authorization is enforced.

[ ] Role checks are not frontend-only.

[ ] Resource ownership is verified.

[ ] Restaurant ownership is verified.

[ ] Resource state is verified before sensitive operations.

---

# 11. QR REVIEW

Verify:

[ ] QR identifies the correct table.

[ ] QR does not expose sensitive internal information.

[ ] Scanning a QR does not automatically grant administrative access.

[ ] Invalid QR identifiers are rejected.

[ ] Inactive/invalid table conditions are handled.

[ ] Restaurant/table association is validated server-side.

---

# 12. CUSTOMER GROUP REVIEW

Verify:

[ ] First authenticated customer can create the group/session.

[ ] Additional customers can join using the approved join process.

[ ] Join code is required where required.

[ ] Invalid join codes are rejected.

[ ] Expired join codes are rejected.

[ ] Unrelated users cannot join without authorization.

[ ] Group/session closure prevents further joining.

[ ] Users from different groups cannot accidentally share the same session.

---

# 13. TABLE SHARING REVIEW

Verify the business rule:

Multiple people from the same customer group may share one table/session.

Different unrelated groups must not automatically share the same QR session.

Verify:

[ ] Same group can access the same session.

[ ] Different group cannot join without the required authorization.

[ ] Table identity remains correct.

[ ] Session identity remains correct.

---

# 14. ORDER REVIEW

Verify the approved order lifecycle:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

Check:

[ ] Valid transitions work.

[ ] Invalid transitions are rejected.

[ ] Customer cannot arbitrarily change order state.

[ ] Staff permissions are correct.

[ ] Kitchen permissions are correct.

[ ] Manager permissions are correct.

---

# 15. ORDER CANCELLATION REVIEW

Verify:

PENDING:

[ ] Customer cancellation allowed.

ACCEPTED:

[ ] Customer cancellation restricted.

PREPARING:

[ ] Customer cancellation restricted.

READY:

[ ] Customer cancellation blocked.

SERVED:

[ ] Customer cancellation blocked.

Verify backend enforcement.

Do not rely only on hidden UI buttons.

---

# 16. ORDER MODIFICATION REVIEW

Verify:

Before preparation:

[ ] Allowed according to approved rules.

During preparation:

[ ] Restricted according to approved rules.

After READY:

[ ] Modification blocked.

The backend must enforce these rules.

---

# 17. MULTIPLE ORDERS REVIEW

Verify that one authenticated customer/session can create multiple orders when allowed.

Check:

[ ] Orders remain associated with the correct session.

[ ] Orders remain associated with the correct customer/group where applicable.

[ ] Order history remains accurate.

[ ] Multiple orders do not overwrite each other.

[ ] Bill calculation includes the correct billable orders.

---

# 18. MULTI-TABLE GROUP REVIEW

For a large group using multiple tables:

Example:

Table A
Table B
Table C
Table D

Verify:

[ ] Tables remain individually identifiable.

[ ] Orders remain associated with their correct table/session.

[ ] Staff can identify all relevant tables.

[ ] Bills can be combined during settlement when authorized.

[ ] Unrelated customer groups are not merged.

---

# 19. TABLE TRANSFER REVIEW

Verify:

[ ] Only authorized staff/manager can transfer sessions.

[ ] Source table is valid.

[ ] Destination table is valid.

[ ] Destination conflicts are handled.

[ ] Orders remain associated correctly.

[ ] Session identity remains correct.

[ ] Audit requirements are satisfied where applicable.

---

# 20. BILLING REVIEW

Verify all bill calculations are server-controlled.

Check:

[ ] Menu prices come from authoritative data.

[ ] Quantity is validated.

[ ] Subtotal is calculated correctly.

[ ] Discounts are validated.

[ ] Tax is calculated correctly where applicable.

[ ] Final total is calculated server-side.

[ ] Client totals are ignored or independently verified.

[ ] Only correct billable orders are included.

---

# 21. BILL REQUEST REVIEW

A customer may request the bill while an order is still preparing.

Verify:

[ ] Bill request is accepted according to business rules.

[ ] Session does not close automatically.

[ ] Unresolved billable orders are handled correctly.

[ ] Final closure is performed only by authorized staff/manager.

---

# 22. PAYMENT REVIEW

Current product scope:

NO ONLINE PAYMENT PROCESSING.

Verify:

[ ] No payment gateway has been introduced.

[ ] No card information is stored.

[ ] No fake online payment success mechanism exists.

[ ] Staff/manager can record/confirm external payment according to approved workflow.

[ ] Staff/manager can close the bill/session after external payment.

The system must treat external payment confirmation as an authorized operational action, not as a payment gateway integration.

---

# 23. API REVIEW

For every changed API:

[ ] Input validation exists.

[ ] Authentication is correct.

[ ] Authorization is correct.

[ ] Restaurant isolation is enforced.

[ ] Resource existence is handled.

[ ] Resource state is validated.

[ ] Errors are safe.

[ ] Response data is appropriate.

[ ] HTTP status codes are appropriate.

[ ] Duplicate side effects are considered.

---

# 24. DATABASE REVIEW

Check:

[ ] Schema matches approved architecture.

[ ] Relationships are correct.

[ ] Constraints are appropriate.

[ ] Required indexes exist where appropriate.

[ ] Queries are scoped correctly.

[ ] Mutations validate authorization.

[ ] Transactions are used where required.

[ ] No destructive migration was performed without approval.

[ ] No unnecessary database changes were introduced.

---

# 25. CONCURRENCY REVIEW

Consider simultaneous actions.

Examples:

Two customers place orders simultaneously.

Two staff members modify an order.

Two staff members close a bill.

Two users attempt to join.

Two staff members transfer a table.

Verify that the system does not create inconsistent state.

---

# 26. IDEMPOTENCY REVIEW

For operations with important side effects:

Check whether retries could create duplicate effects.

Examples:

- Order creation.
- Bill closure.
- Administrative actions.

If duplicate execution is possible:

Assess whether idempotency protection is required.

---

# 27. FRONTEND REVIEW

Verify:

[ ] UI matches approved requirements.

[ ] Responsive layout works.

[ ] Mobile experience works.

[ ] Buttons perform correct actions.

[ ] Loading states exist.

[ ] Error states exist.

[ ] Empty states exist.

[ ] Unauthorized states are handled.

[ ] Forms validate input.

[ ] Duplicate submissions are prevented where appropriate.

[ ] No sensitive authorization logic exists only in frontend code.

---

# 28. ACCESSIBILITY REVIEW

Where applicable:

[ ] Semantic HTML is used.

[ ] Forms have labels.

[ ] Buttons are accessible.

[ ] Keyboard interaction works.

[ ] Focus states are visible.

[ ] Error messages are understandable.

[ ] Important information is not conveyed only through color.

---

# 29. ERROR HANDLING REVIEW

Check:

[ ] Expected errors are handled.

[ ] Unexpected errors do not crash the application unnecessarily.

[ ] Users receive safe messages.

[ ] Internal details are not exposed.

[ ] Server logs contain useful diagnostics where appropriate.

[ ] Sensitive information is not logged.

---

# 30. PERFORMANCE REVIEW

Check for obvious problems:

[ ] N+1 database queries.

[ ] Unnecessary repeated API requests.

[ ] Large unnecessary payloads.

[ ] Unbounded database queries.

[ ] Obvious expensive rendering.

[ ] Unnecessary realtime subscriptions.

Do not perform premature optimization.

---

# 31. DEPENDENCY REVIEW

If dependencies changed:

[ ] Dependency is actually necessary.

[ ] Dependency is compatible.

[ ] Dependency is maintained.

[ ] No obvious security concern exists.

[ ] License considerations are understood.

[ ] Package does not unnecessarily increase complexity.

---

# 32. CODE QUALITY REVIEW

Check:

[ ] Naming is clear.

[ ] Functions have clear responsibilities.

[ ] Modules have clear responsibilities.

[ ] Duplication is controlled.

[ ] Error handling is clear.

[ ] Types are appropriate.

[ ] No unnecessary any usage.

[ ] No unexplained magic values.

[ ] No dead code.

[ ] No debug statements.

[ ] No unnecessary comments.

[ ] No temporary development code remains.

---

# 33. TEST REVIEW

Verify:

[ ] Relevant unit tests exist.

[ ] Relevant integration tests exist.

[ ] Relevant API tests exist.

[ ] Relevant UI/component tests exist where appropriate.

[ ] Relevant end-to-end tests exist where appropriate.

[ ] Happy path tested.

[ ] Error path tested.

[ ] Authorization tested.

[ ] Restaurant isolation tested.

[ ] Business rules tested.

[ ] Edge cases tested.

---

# 34. TEST FAILURE RULE

If relevant tests fail:

DO NOT report the feature as complete.

Determine:

- Implementation bug.
- Test bug.
- Requirement conflict.
- Environment issue.

Fix or report appropriately.

---

# 35. REGRESSION REVIEW

Check whether the change could affect existing functionality.

Review relevant:

- Authentication.
- Customer ordering.
- Staff workflow.
- Kitchen workflow.
- Manager workflow.
- Billing.
- Table sessions.
- Realtime updates.

Run appropriate regression tests.

---

# 36. DOCUMENTATION REVIEW

If system behavior changed:

Verify relevant documentation.

Check:

[ ] Architecture documentation remains accurate.

[ ] API documentation remains accurate.

[ ] Business rules remain accurate.

[ ] Testing documentation remains accurate.

[ ] Deployment instructions remain accurate where relevant.

Do not leave major code/documentation contradictions.

---

# 37. GIT REVIEW

Before reporting:

[ ] Check changed files.

[ ] Confirm only expected files changed.

[ ] Confirm no secrets are included.

[ ] Confirm no generated junk files were accidentally committed.

[ ] Confirm unrelated changes are not mixed into the task.

---

# 38. FINAL REVIEW SCORE

Before reporting, classify the implementation:

PASS

or

PASS WITH NOTES

or

FAIL

Use:

PASS

only when the approved scope is correctly implemented and relevant checks pass.

Use:

PASS WITH NOTES

when implementation is acceptable but non-blocking observations remain.

Use:

FAIL

when important requirements, security checks, tests, or architecture rules are not satisfied.

---

# 39. BLOCKING ISSUES

The following are automatically blocking:

- Security vulnerability.
- Cross-restaurant data access.
- Broken authentication.
- Broken authorization.
- Incorrect financial calculation.
- Invalid order state transition.
- Unauthorized bill/session closure.
- Major data corruption risk.
- Failing critical tests.
- Unapproved architecture change.
- Unapproved scope expansion.
- Exposed secrets.
- Payment functionality introduced outside approved scope.

A task with a blocking issue must NOT be marked complete.

---

# 40. REVIEW REPORT

After self-review, produce:

## REVIEW RESULT

PASS / PASS WITH NOTES / FAIL

## IMPLEMENTATION

Summary of implemented work.

## FILES CHANGED

List files.

## REQUIREMENTS

List acceptance criteria and status.

## TESTS

List tests and results.

## SECURITY

List security checks.

## BUSINESS RULES

List important business-rule checks.

## ARCHITECTURE

Confirm architecture compliance.

## BLOCKING ISSUES

List any blocking issues.

## NON-BLOCKING NOTES

List optional observations.

## DEVIATIONS

List anything different from the approved plan.

## RECOMMENDATIONS

Optional future improvements.

---

# 41. OWNER REVIEW GATE

After the review report:

STOP.

Do not mark the backlog item complete.

Wait for project-owner review.

The owner may:

APPROVE

REQUEST CHANGES

REJECT

---

# 42. FINAL ACCEPTANCE

Only the project owner can provide final acceptance.

Valid examples:

YES

APPROVED

ACCEPTED

MARK COMPLETE

Only after explicit approval may the task become:

[x] COMPLETED

---

# 43. NO SELF-APPROVAL

The AI agent must never say:

"Since all tests pass, I have marked the task complete."

That is prohibited.

Tests passing means:

TECHNICALLY VERIFIED

not:

OWNER APPROVED

---

# 44. FINAL PRINCIPLE

A successful implementation must satisfy:

CORRECT REQUIREMENTS
+
SECURE IMPLEMENTATION
+
APPROVED ARCHITECTURE
+
PASSING TESTS
+
SUCCESSFUL REVIEW
+
OWNER ACCEPTANCE

Only then is the feature complete.

---

# END OF REVIEW RULES