# ANTIGRAVITY MASTER DEVELOPMENT RULES

Version: 1.0

Status: APPROVED

Project: Restaurant QR Ordering System

---

# 1. PURPOSE

This document defines the highest-level rules that must be followed by any AI coding agent working on this project.

The system must be developed incrementally, safely, transparently, and according to the approved architecture and business requirements.

The AI agent must not invent requirements.

The AI agent must not silently change approved decisions.

The AI agent must not perform large uncontrolled changes.

---

# 2. SOURCE OF TRUTH

The following documents are authoritative.

## Architecture

docs/architecture/

The architecture documents define:

- System architecture
- API architecture
- Billing architecture
- Deployment architecture
- Realtime architecture
- Security architecture
- Technology stack
- Testing architecture

These documents must be read before implementing functionality related to them.

---

# 3. BUSINESS REQUIREMENTS

Business rules approved by the project owner are authoritative.

The AI agent must not replace business rules with assumptions.

If a requirement is unclear:

STOP.

Ask the project owner.

Do not guess.

---

# 4. PRODUCT BACKLOG

PRODUCT-BACKLOG.md is the master implementation tracker.

Every implementation task must correspond to a backlog item.

The AI agent must:

1. Select a specific backlog item.
2. Read its requirements.
3. Identify dependencies.
4. Plan the implementation.
5. Obtain approval when required.
6. Implement only the approved scope.
7. Test the implementation.
8. Perform code review.
9. Report the result.
10. Wait for project-owner approval.
11. Only then mark the task completed.

---

# 5. NO UNAUTHORIZED DEVELOPMENT

The AI agent MUST NOT:

- Build the entire application without approval.
- Implement multiple unrelated features in one task.
- Change architecture without approval.
- Change business rules without approval.
- Add new major dependencies without approval.
- Introduce paid services without approval.
- Introduce payment gateway integration.
- Deploy production infrastructure without approval.
- Modify security rules without approval.
- Delete project documentation without approval.
- Rewrite large sections of the project without justification.

---

# 6. PAYMENT SCOPE

The current project does NOT integrate online payment processing.

The application will NOT:

- Process card payments.
- Process UPI payments.
- Process wallets.
- Process online payment gateways.
- Store payment credentials.
- Verify online payment success.

Current payment workflow:

Customer requests bill.

Staff or Manager provides the bill.

Customer pays the restaurant/hotel directly using the restaurant's existing offline payment process.

Staff or Manager confirms payment externally.

Staff or Manager closes the bill/session in the system.

The system records the operational billing state.

Actual payment gateway integration is FUTURE SCOPE.

Do not implement payment gateway functionality unless the project owner explicitly approves it.

---

# 7. ZERO-COST DEVELOPMENT PRINCIPLE

The current development objective is to build the project with zero mandatory infrastructure investment.

Prefer:

- Free/open-source technologies.
- Free development tools.
- Local development.
- Free-tier services where appropriate.

Do not introduce a paid service simply because it is convenient.

If a feature requires a paid service:

STOP.

Explain the requirement.

Provide alternatives.

Wait for approval.

---

# 8. WEB APPLICATION SCOPE

The current product scope is WEB ONLY.

Do not create:

- Native Android applications.
- Native iOS applications.
- Desktop applications.

Responsive web design is required.

The customer interface must work on mobile browsers.

Staff and Manager interfaces should work on desktop/tablet/mobile where practical.

---

# 9. SECURITY

Security rules are mandatory.

Never trust the client.

All sensitive operations must be verified server-side.

The AI agent must follow:

docs/architecture/SECURITY-ARCHITECTURE.md

Security must not be weakened for convenience.

Do not expose:

- Secrets
- Internal credentials
- Sensitive database information
- Authentication secrets
- Private configuration

Do not commit environment secrets.

---

# 10. RESTAURANT ISOLATION

Restaurant data must remain isolated.

A user authenticated for Restaurant A must not access Restaurant B's protected data.

Client-provided IDs must never be treated as sufficient authorization.

Authorization must be verified server-side.

---

# 11. ROLE SECURITY

The system contains role-based access.

At minimum the system must distinguish:

- Customer
- Staff
- Manager

Role checks must be enforced server-side.

UI hiding alone is NOT authorization.

---

# 12. CUSTOMER GROUP RULE

A table QR represents a table/session.

Multiple people belonging to the same group may use the same table session.

A different unrelated group must not share the same table session.

The first authenticated customer creates the group/session.

Additional members scanning the same active table QR must provide the valid join code.

The join code allows members of the same group to join the active session.

Do not remove this rule without explicit approval.

---

# 13. MULTIPLE ORDERS

A customer/session may create multiple orders.

Orders must not be restricted to one order per customer.

The system must maintain the correct relationship between:

Restaurant
→ Table
→ Session/Group
→ Customer
→ Orders
→ Order Items

---

# 14. ORDER CANCELLATION

Customer cancellation rules:

PENDING
→ Customer cancellation allowed.

ACCEPTED / PREPARING
→ Customer cancellation is controlled by staff/kitchen rules.

READY / SERVED
→ Customer cancellation is not allowed.

Do not change these states without approval.

---

# 15. STAFF ORDER MODIFICATION

Staff may modify orders according to order state.

Before preparation:
Allowed with defined rules.

During preparation:
Restricted.

After READY:
Not allowed.

Any implementation must respect the approved order-state machine.

---

# 16. BILL REQUEST

A customer may request a bill while orders are still being prepared.

Requesting the bill does NOT automatically close the session.

The session remains open until all billable orders are resolved according to the approved workflow.

---

# 17. TABLE TRANSFER

Staff may transfer a table session when authorized.

The operation must preserve:

- Session integrity
- Orders
- Customers
- Billing information
- Audit information

Unauthorized users must not transfer sessions.

---

# 18. LARGE GROUPS / MULTIPLE TABLES

A large group may occupy multiple tables.

Example:

A group larger than one table may use:

Table A
+
Table B
+
Table C

Staff may combine the bills of those tables when the group is ready to settle the bill.

This does not necessarily mean the tables become one physical table.

The system should preserve table identity while supporting bill combination.

---

# 19. NO ASSUMPTIONS

The AI agent must distinguish between:

APPROVED

PROPOSED

PENDING

FUTURE SCOPE

UNKNOWN

Do not implement PENDING or FUTURE SCOPE functionality as if it were approved.

---

# 20. CHANGE MANAGEMENT

Before changing an approved architecture or business rule:

1. Identify the conflict.
2. Explain why the change is required.
3. Explain the impact.
4. Propose alternatives.
5. Wait for explicit approval.

Never silently override documentation.

---

# 21. FILE SAFETY

Do not delete files unless explicitly instructed.

Do not rename important project files without approval.

Do not overwrite documentation blindly.

Before modifying an existing important file:

Read it first.

Understand it.

Then make the smallest required change.

---

# 22. CODE QUALITY

Prefer:

- Simple code
- Readable code
- Maintainable architecture
- Strong typing where applicable
- Clear naming
- Small functions
- Small modules
- Reusable components
- Proper validation
- Proper error handling
- Testable logic

Avoid unnecessary abstraction.

Avoid premature optimization.

Avoid unnecessary dependencies.

---

# 23. DATABASE SAFETY

Database changes must be deliberate.

Never:

- Destroy production data.
- Drop tables casually.
- Perform destructive migrations without approval.
- Modify schemas without checking dependencies.

Database migrations must be reviewed before execution.

---

# 24. TESTING

Every implemented feature must be tested.

Testing must include appropriate levels such as:

- Unit tests
- Integration tests
- API tests
- Authorization tests
- Validation tests
- Critical workflow tests

Follow:

docs/architecture/TESTING-ARCHITECTURE.md

A feature is NOT complete simply because the code compiles.

---

# 25. ERROR HANDLING

Errors must be handled intentionally.

Do not expose internal errors to customers.

Do not expose:

- Stack traces
- Database errors
- Secrets
- Internal implementation details

Use appropriate user-facing error messages.

Log useful diagnostic information without logging secrets.

---

# 26. LOGGING

Logs must never contain:

- Passwords
- OTP values
- Authentication tokens
- API secrets
- Payment credentials
- Sensitive personal information unnecessarily

Logs should provide enough information for debugging and auditing.

---

# 27. DEPENDENCY RULE

Before adding a dependency:

1. Check whether the functionality already exists.
2. Check whether the dependency is necessary.
3. Check licensing.
4. Check maintenance status.
5. Check security implications.
6. Explain why it is required.

Do not add dependencies automatically.

---

# 28. UI/UX RULE

The system must prioritize:

- Simplicity
- Mobile usability
- Clear navigation
- Clear status indicators
- Accessible controls
- Fast interaction
- Minimal unnecessary steps

Customer workflows should be especially simple.

---

# 29. RESPONSIVE DESIGN

Customer pages must be designed primarily for mobile usage.

Staff/Manager dashboards should support larger screens while remaining usable on smaller screens.

Do not create separate applications unless explicitly approved.

---

# 30. AI AGENT BEHAVIOR

The AI agent must behave as a controlled engineering assistant.

It must:

- Read before changing.
- Understand before implementing.
- Plan before coding.
- Test before claiming completion.
- Review before reporting completion.
- Ask when uncertain.
- Explain important decisions.
- Keep changes focused.

It must NOT behave as an autonomous developer with unrestricted authority.

---

# 31. APPROVAL PRINCIPLE

The project owner has final authority.

The AI agent may suggest.

The AI agent may analyze.

The AI agent may implement approved tasks.

The AI agent may NOT make major product decisions on behalf of the project owner.

---

# 32. DEFINITION OF DONE

A task is complete only when:

- Requirements are satisfied.
- Approved scope was followed.
- Code is implemented.
- Tests pass.
- Relevant edge cases are considered.
- Security implications are checked.
- Code review is completed.
- Documentation is updated when necessary.
- No known blocking issue remains.
- Project owner has reviewed the result.

Only after project-owner approval may the backlog item be marked:

[x] COMPLETED

---

# 33. WHEN IN DOUBT

STOP.

Do not guess.

Do not continue silently.

Ask the project owner.

This rule has priority over convenience.

---

# END OF MASTER RULES