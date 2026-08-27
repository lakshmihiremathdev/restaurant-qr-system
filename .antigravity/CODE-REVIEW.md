# CODE REVIEW PROCEDURE

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines the practical code-review procedure for every meaningful implementation.

The AI development agent must review the actual code changes before presenting the work for owner acceptance.

The review must focus on:

- Correctness
- Security
- Architecture
- Business rules
- Maintainability
- Testing
- Scope
- Regression risk

Self-review is mandatory.

Self-review is NOT final approval.

---

# 2. CODE REVIEW FLOW

Use this process:

APPROVED TASK
↓
IMPLEMENTATION
↓
RUN TESTS
↓
INSPECT CHANGED FILES
↓
INSPECT DIFF
↓
REVIEW ARCHITECTURE
↓
REVIEW SECURITY
↓
REVIEW BUSINESS RULES
↓
REVIEW TESTS
↓
CHECK REGRESSIONS
↓
FIX BLOCKING ISSUES
↓
RUN TESTS AGAIN
↓
FINAL SELF-REVIEW
↓
REPORT
↓
OWNER REVIEW
↓
OWNER APPROVAL

---

# 3. REVIEW THE ACTUAL CHANGES

Do not review only the final application behavior.

Inspect:

- Files created.
- Files modified.
- Files deleted.
- Configuration changes.
- Database changes.
- API changes.
- Tests.
- Documentation.

Determine whether every changed file is justified by the approved task.

---

# 4. CHECK FOR UNEXPECTED FILE CHANGES

Before completing review:

Check repository status.

Identify:

- New files.
- Modified files.
- Deleted files.
- Renamed files.

If unexpected files were changed:

Investigate.

Do not silently ignore them.

---

# 5. REVIEW THE DIFF

Inspect the actual code diff.

Look for:

- Accidental changes.
- Debug code.
- Temporary code.
- Commented-out code.
- Hardcoded values.
- Unrelated refactoring.
- Duplicate logic.
- Security regressions.
- Incorrect assumptions.

The diff should be focused on the approved task.

---

# 6. REQUIREMENT-TO-CODE REVIEW

For each acceptance criterion:

1. Identify where it is implemented.
2. Verify the behavior.
3. Verify the relevant tests.
4. Confirm the requirement is actually satisfied.

Use this format internally:

REQUIREMENT
→ IMPLEMENTATION
→ TEST
→ RESULT

If a requirement cannot be mapped to implementation and verification:

FLAG IT.

---

# 7. ARCHITECTURE REVIEW

Compare the implementation against:

docs/architecture/ARCHITECTURE.md

and all relevant architecture documents.

Check:

- Module boundaries.
- Data flow.
- API boundaries.
- Database responsibilities.
- Authentication.
- Authorization.
- Realtime behavior.
- Billing.
- Deployment assumptions.

Do not approve architecture drift silently.

---

# 8. BACKEND REVIEW

For backend changes inspect:

- Routes.
- Controllers.
- Services.
- Repositories/data-access code.
- Validation.
- Authentication middleware.
- Authorization.
- Error handling.
- Transactions.
- Database queries.

Ask:

Does the backend independently enforce the business rule?

If the answer is no:

FLAG IT.

---

# 9. API REVIEW

For each changed endpoint verify:

- HTTP method.
- Route.
- Authentication.
- Authorization.
- Input validation.
- Resource lookup.
- Restaurant isolation.
- State validation.
- Response format.
- Error handling.
- HTTP status codes.

Do not accept an endpoint simply because the frontend works.

---

# 10. DATABASE REVIEW

For database-related changes inspect:

- Schema.
- Models.
- Relations.
- Constraints.
- Indexes.
- Migrations.
- Queries.
- Transactions.

Check:

- Correct ownership.
- Correct restaurant scope.
- Correct relationships.
- No accidental data deletion.
- No unnecessary schema duplication.

---

# 11. SECURITY REVIEW

Inspect the actual code for:

- Authentication bypass.
- Authorization bypass.
- IDOR vulnerabilities.
- Cross-restaurant access.
- Missing validation.
- Trusting client prices.
- Trusting client totals.
- Trusting client roles.
- Trusting client status.
- Secret exposure.
- Sensitive logs.
- Unsafe error messages.

Any serious security issue is blocking.

---

# 12. IDOR / RESOURCE ACCESS REVIEW

For every endpoint accepting an identifier such as:

orderId

tableId

sessionId

billId

menuItemId

customerId

verify:

1. Who is making the request?
2. What restaurant do they belong to?
3. What resource does the ID identify?
4. Does that resource belong to the correct restaurant?
5. Does the user have permission?
6. Is the resource in a valid state?

Never assume that possession of an ID grants access.

---

# 13. RESTAURANT ISOLATION REVIEW

Test the mental model:

Restaurant A
→ User A
→ Resource A

must work.

Restaurant A
→ User A
→ Resource B belonging to Restaurant B

must fail.

Inspect every affected query and mutation for proper restaurant scoping.

---

# 14. AUTHENTICATION REVIEW

Check:

- Login/verification flow.
- OTP handling.
- Session/token handling.
- Expiration.
- Attempt limits.
- Protected endpoints.

Look for:

- Authentication missing.
- Authentication performed only on frontend.
- Trusting user-provided identity.
- Sensitive credentials in logs.

---

# 15. AUTHORIZATION REVIEW

Check every sensitive operation.

For example:

Customer:
- Can view permitted data.
- Can place permitted orders.
- Can cancel only allowed orders.

Staff:
- Can perform permitted restaurant operations.

Manager:
- Can perform permitted administrative operations.

Authorization must be evaluated server-side.

---

# 16. QR REVIEW

Inspect QR-related code.

Verify:

- QR identifies the correct table.
- QR does not expose sensitive information.
- QR does not itself grant administrative permission.
- Table belongs to the correct restaurant.
- Invalid QR values are rejected.

---

# 17. GROUP JOIN REVIEW

Inspect:

- Group creation.
- Join code generation.
- Join code validation.
- Session membership.
- Session closure.

Verify:

- First customer can create the session.
- Additional customers require the approved join mechanism.
- Invalid codes fail.
- Expired codes fail.
- Closed sessions cannot be joined.
- Unrelated groups cannot access the session.

---

# 18. ORDER STATE REVIEW

Inspect every order status transition.

Expected lifecycle:

PENDING
↓
ACCEPTED
↓
PREPARING
↓
READY
↓
SERVED

Verify:

- Valid transitions are allowed.
- Invalid transitions are rejected.
- Client cannot directly force a status.
- Correct role controls each transition.

---

# 19. ORDER CANCELLATION REVIEW

Verify:

PENDING
→ Customer cancellation allowed.

ACCEPTED
→ Customer cancellation restricted.

PREPARING
→ Customer cancellation restricted.

READY
→ Customer cancellation blocked.

SERVED
→ Customer cancellation blocked.

Verify backend enforcement.

---

# 20. ORDER MODIFICATION REVIEW

Verify:

Before preparation
→ Allowed according to approved rules.

During preparation
→ Restricted.

After READY
→ Not allowed.

Do not rely on frontend button visibility as authorization.

---

# 21. MULTIPLE ORDER REVIEW

Verify that multiple orders can coexist when allowed.

Check:

- Correct session association.
- Correct customer/group association.
- Correct order numbering/identity.
- No overwriting.
- Correct billing aggregation.

---

# 22. MULTI-TABLE REVIEW

For large customer groups using multiple tables verify:

- Tables remain identifiable.
- Orders remain traceable.
- Sessions remain correct.
- Staff can combine bills where authorized.
- Unrelated tables/groups are not accidentally merged.

---

# 23. TABLE TRANSFER REVIEW

Check:

- Authorization.
- Source table.
- Destination table.
- Session integrity.
- Order integrity.
- Conflict handling.
- Audit requirements.

Ensure transfer does not orphan orders or sessions.

---

# 24. BILLING REVIEW

Inspect calculations.

Verify server-side calculation of:

- Item price.
- Quantity.
- Subtotal.
- Discount.
- Tax.
- Final total.

Never trust a total supplied by the browser.

---

# 25. PAYMENT SCOPE REVIEW

The current system does not process online payments.

During review verify that the implementation has NOT introduced:

- Payment gateway integration.
- Card storage.
- Online payment confirmation.
- Payment webhooks.
- Payment credentials.

The approved flow remains:

Customer requests bill
↓
Staff/Manager provides bill
↓
Customer pays restaurant directly
↓
Staff/Manager confirms external payment
↓
Staff/Manager closes bill/session

---

# 26. CONCURRENCY REVIEW

Look for race conditions involving:

- Order creation.
- Order modification.
- Order cancellation.
- Session joining.
- Bill closure.
- Table transfer.

Consider two or more users performing the same action simultaneously.

---

# 27. DUPLICATE REQUEST REVIEW

Consider:

- Double-click.
- Network retry.
- Browser retry.
- Refresh.
- Repeated API request.

Verify that important operations do not accidentally create duplicate side effects.

---

# 28. FRONTEND REVIEW

Inspect:

- Components.
- Hooks.
- State.
- Forms.
- API calls.
- Loading states.
- Error states.
- Empty states.
- Responsive behavior.

Check that frontend code does not pretend to be the security boundary.

---

# 29. UI/UX REVIEW

Check:

- Clear user flow.
- Correct button labels.
- Appropriate disabled states.
- Useful errors.
- Mobile usability.
- No confusing navigation.
- No accidental destructive actions.

Do not redesign unrelated screens during review.

---

# 30. TYPE SAFETY REVIEW

For TypeScript code:

Look for:

- any
- unknown used incorrectly.
- Type assertions hiding errors.
- @ts-ignore
- @ts-expect-error without justification.
- Optional values used unsafely.

Prefer proper types.

---

# 31. ERROR HANDLING REVIEW

Look for:

- Empty catch blocks.
- Swallowed errors.
- Generic errors hiding important failures.
- Sensitive errors exposed to clients.
- Unhandled promise rejections.
- Incorrect status codes.

Errors should be handled intentionally.

---

# 32. LOGGING REVIEW

Inspect logs for:

- OTP values.
- Passwords.
- Tokens.
- Secrets.
- Payment information.
- Excessive personal data.

Remove sensitive logging.

---

# 33. SECRET REVIEW

Search changed code/configuration for:

- API keys.
- Passwords.
- Tokens.
- Database credentials.
- Authentication secrets.

Secrets must be environment-managed.

If a secret appears in source code:

BLOCK THE TASK.

---

# 34. DEPENDENCY REVIEW

If a new dependency was added:

Check:

- Why it was added.
- Whether it is necessary.
- Whether an existing package could solve the problem.
- Compatibility.
- Security.
- License.
- Maintenance.

Unnecessary dependencies should be removed or discussed.

---

# 35. TEST REVIEW

Inspect the tests themselves.

Do not accept:

- Tests that only test implementation details.
- Tests that never fail when behavior is broken.
- Tests that simply mock everything.
- Tests added only to increase coverage numbers.

Tests should verify meaningful behavior.

---

# 36. NEGATIVE TEST REVIEW

For security and business logic, verify negative cases.

Examples:

- Unauthorized user.
- Wrong restaurant.
- Invalid order state.
- Invalid join code.
- Expired join code.
- Invalid quantity.
- Invalid menu item.
- Closed session.
- Duplicate request.

---

# 37. REGRESSION REVIEW

Ask:

"What existing functionality could this change break?"

Check affected flows.

Examples:

Changing order logic may affect:

- Customer ordering.
- Kitchen.
- Staff.
- Billing.
- Notifications.
- Realtime status.

Changing table logic may affect:

- QR.
- Sessions.
- Groups.
- Orders.
- Billing.

---

# 38. PERFORMANCE REVIEW

Look for obvious performance problems.

Examples:

- N+1 queries.
- Unnecessary database calls.
- Repeated API calls.
- Huge payloads.
- Unbounded queries.
- Excessive realtime subscriptions.

Do not perform speculative optimization.

---

# 39. CLEANUP REVIEW

Before final report remove:

- console.log used for debugging.
- Temporary files.
- Test credentials.
- Commented-out experiments.
- Unused imports.
- Dead code.
- Temporary bypasses.

---

# 40. DOCUMENTATION REVIEW

If behavior changed:

Check relevant documentation.

Documentation must not describe behavior that the code no longer implements.

If documentation needs updating and it is within the approved task:

Update it.

If it represents a new requirement:

Report it separately.

---

# 41. DIFF SIZE REVIEW

Ask:

"Is every changed line necessary for this task?"

If not:

Consider removing unrelated changes.

Avoid large noisy diffs.

---

# 42. FINAL CODE REVIEW CHECKLIST

Before reporting:

## Scope

[ ] Only approved scope changed.

[ ] No unrelated features.

[ ] No unnecessary refactoring.

## Architecture

[ ] Architecture followed.

[ ] Correct module boundaries.

[ ] Correct data flow.

## Security

[ ] Authentication verified.

[ ] Authorization verified.

[ ] Restaurant isolation verified.

[ ] Input validation verified.

[ ] Secrets checked.

[ ] Sensitive logging checked.

## Business Rules

[ ] Customer workflow verified.

[ ] Group workflow verified.

[ ] Order lifecycle verified.

[ ] Cancellation verified.

[ ] Modification rules verified.

[ ] Billing verified.

[ ] Payment scope verified.

## Database

[ ] Queries scoped correctly.

[ ] Relationships correct.

[ ] Transactions considered.

[ ] Migrations safe.

## Frontend

[ ] Loading states.

[ ] Error states.

[ ] Empty states.

[ ] Responsive behavior.

[ ] No frontend-only authorization.

## Testing

[ ] Tests pass.

[ ] Negative cases tested.

[ ] Business rules tested.

[ ] Security cases tested.

[ ] Regression cases considered.

## Cleanup

[ ] No debug code.

[ ] No secrets.

[ ] No unnecessary files.

[ ] No unused imports.

---

# 43. REVIEW RESULT

Choose one:

PASS

PASS WITH NOTES

FAIL

---

# 44. PASS

Use PASS only when:

- Approved scope is implemented.
- Important tests pass.
- No blocking security issue exists.
- Architecture is respected.
- Business rules are respected.
- No important regression is identified.

Then report to the project owner.

Do NOT mark the task complete yet.

---

# 45. PASS WITH NOTES

Use PASS WITH NOTES when:

- Core requirements are satisfied.
- No blocking issue exists.
- Minor non-blocking observations remain.

List each observation.

Then wait for owner approval.

---

# 46. FAIL

Use FAIL when:

- Critical requirement is missing.
- Important test fails.
- Security vulnerability exists.
- Architecture is violated.
- Business rule is incorrect.
- Restaurant isolation is broken.
- Secrets are exposed.
- Payment scope was violated.
- Data integrity is at risk.

Fix the issue before requesting final acceptance.

---

# 47. OWNER ACCEPTANCE

After self-review:

STOP.

Present the review report to the project owner.

The owner decides:

APPROVE

REQUEST CHANGES

REJECT

Only explicit owner approval allows:

[x] COMPLETED

---

# 48. FINAL RULE

Self-review answers:

"Is this implementation technically ready for owner review?"

It does NOT answer:

"Has the owner accepted this feature?"

Only the project owner can answer the second question.

---

# END OF CODE REVIEW PROCEDURE