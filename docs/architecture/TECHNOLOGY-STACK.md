# Technology Stack

Version: 1.0
Status: PROPOSED — HUMAN APPROVAL REQUIRED BEFORE IMPLEMENTATION

---

# 1. Technology Selection Principles

Technology must be:

- Free/open-source where practical
- Easy to develop locally
- Well supported
- Compatible with Antigravity
- Production capable
- Maintainable
- Type-safe where practical
- Suitable for a relational transactional application

---

# 2. Recommended Stack

## Frontend

Next.js
TypeScript
React

Reason:

- Mature React ecosystem
- Strong TypeScript support
- Good routing
- Suitable for customer and staff interfaces
- Can support server-side functionality where useful

---

# 3. Backend

Use a TypeScript backend within the same application architecture initially.

Recommended approach:

Next.js application routes/server-side application layer

If backend complexity grows significantly, a dedicated backend framework may be introduced later.

Do NOT introduce a separate backend service during MVP unless required.

---

# 4. Database

Recommended:

PostgreSQL

Reason:

- Strong relational model
- Transactions
- Constraints
- Excellent support for financial data
- Strong concurrency capabilities
- Mature ecosystem
- Suitable for multi-tenant restaurant data

---

# 5. ORM / Database Access

Recommended:

Prisma

The ORM must not replace domain/business rules.

Business rules remain in application/domain services.

---

# 6. Authentication

Recommended initial direction:

OTP-based customer authentication.

Staff/manager authentication should use a secure credential/authentication mechanism appropriate for the chosen authentication provider.

Authentication provider selection must be finalized before implementation.

---

# 7. Validation

Recommended:

Zod or equivalent TypeScript schema validation.

Validation should exist at API boundaries.

---

# 8. Styling

Recommended:

Tailwind CSS

A reusable component system should be established.

Do not duplicate styling across screens unnecessarily.

---

# 9. State Management

Prefer:

Server state:
React/server data fetching approach appropriate to framework.

Local UI state:
React state/hooks.

Do not introduce Redux or another global state library unless actual complexity requires it.

---

# 10. Testing

Recommended:

Unit tests
Integration tests
API tests
End-to-end tests

Recommended tools may include:

Vitest/Jest
Playwright

Exact selection will be finalized before implementation.

---

# 11. Code Quality

Recommended:

TypeScript strict mode
ESLint
Prettier
Automated checks

No unnecessary any types.

No ignored TypeScript errors.

---

# 12. Database Migrations

All database schema changes must use versioned migrations.

No uncontrolled manual production schema modifications.

---

# 13. Environment Configuration

Environment-specific configuration must use environment variables.

Examples:

DATABASE_URL
AUTH_SECRET
PAYMENT_SECRET
OTP_PROVIDER_KEY

Secrets must never be committed to Git.

---

# 14. Package Management

Use one package manager consistently.

The selected package manager must be documented in the project README.

Do not mix package managers.

---

# 15. Deployment

Initial deployment should use managed hosting appropriate for:

- Next.js
- PostgreSQL
- External payment provider
- Authentication/OTP provider

The architecture should remain portable.

---

# 16. Technology Decision Rule

A technology may be replaced if:

- It creates unnecessary complexity.
- It conflicts with free-tier requirements.
- It creates unacceptable vendor lock-in.
- It does not support required functionality.
- A simpler alternative is demonstrably better.

Any major replacement must be documented in DECISION-LOG.md before implementation.