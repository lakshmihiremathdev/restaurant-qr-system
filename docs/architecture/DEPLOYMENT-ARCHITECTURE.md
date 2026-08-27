# Deployment Architecture

Version: 1.0

Status: APPROVED

---

# 1. Deployment Goal

The MVP must be deployable with zero mandatory investment.

The project should use free-tier or free/open-source services wherever practical.

The architecture must avoid unnecessary infrastructure costs.

---

# 2. MVP Scope

The MVP is WEB ONLY.

The MVP does NOT include:

- Native Android application
- Native iOS application
- Desktop application
- Payment gateway
- Online payment processing
- Payment webhooks
- Paid infrastructure requirements

---

# 3. Application Deployment

The web application should be deployed using a managed hosting platform that supports the selected web framework.

The initial deployment should prioritize:

- Free tier availability
- Easy deployment
- Git integration
- HTTPS
- Environment variable management
- Automatic builds
- Simple rollback capability where available

The exact hosting provider may be selected during implementation.

---

# 4. Database Deployment

The application requires a relational database.

Recommended database:

PostgreSQL

The initial deployment should use a free-tier PostgreSQL provider where practical.

The application must not depend on a local development database in production.

---

# 5. Development Environment

Local development should be possible without paid services wherever practical.

Developers should be able to run:

- Web application
- Database
- Tests
- Development tools

locally.

---

# 6. Environments

The project should recognize these environments:

DEVELOPMENT
STAGING
PRODUCTION

---

## DEVELOPMENT

Used for:

- Local coding
- Feature development
- Debugging
- Automated tests

Development data must not be treated as production data.

---

## STAGING

Used for:

- Integration testing
- Final feature validation
- Deployment testing
- User acceptance testing

A staging environment may be introduced when required.

---

## PRODUCTION

Used for:

- Real restaurant operation
- Real customer usage
- Production data

Production access must be restricted.

---

# 7. Environment Variables

Sensitive configuration must be stored using environment variables.

Examples:

DATABASE_URL
AUTH_SECRET
OTP_PROVIDER_KEY
STORAGE_PROVIDER_KEY

Only variables actually required by the implementation should be added.

Payment-provider variables must NOT exist in the MVP.

Examples that must NOT be added:

PAYMENT_SECRET
RAZORPAY_KEY
STRIPE_SECRET
PAYMENT_WEBHOOK_SECRET

---

# 8. `.env` Files

Local secrets may be stored in:

`.env.local`

or the environment-file convention selected by the framework.

Real environment files containing secrets must never be committed to Git.

The repository should contain:

`.env.example`

The example file must contain placeholders only.

Example:

DATABASE_URL=your_database_url_here

AUTH_SECRET=your_auth_secret_here

---

# 9. Source Control

Git must be used for source control.

The repository should contain:

- Source code
- Documentation
- Tests
- Configuration templates
- Database migrations

The repository must NOT contain:

- Secrets
- Production credentials
- Private API keys
- Local environment files
- Unnecessary generated files

---

# 10. `.gitignore`

The project must include an appropriate `.gitignore`.

At minimum, it should prevent committing:

- `.env`
- `.env.local`
- Environment-specific secret files
- `node_modules`
- Build output
- Temporary files
- Local IDE configuration where appropriate

---

# 11. CI/CD

The project should eventually automate:

1. Dependency installation
2. Type checking
3. Linting
4. Automated tests
5. Production build

Deployment should not occur when required checks fail.

---

# 12. Build Verification

A production build must successfully complete before production deployment.

The build process must detect:

- Type errors
- Compilation errors
- Missing environment requirements
- Invalid imports
- Broken production configuration

---

# 13. Database Migrations

All database schema changes must use version-controlled migrations.

Database changes must not depend on manually editing production tables.

Every migration must be reviewed before production execution.

---

# 14. Database Backups

Production database data is important and must have a backup strategy.

Where the selected free-tier provider supports backups, use them.

If automatic backups are not available on the free tier, the limitation must be documented before production use.

---

# 15. Production Data

Production data must never be casually deleted or reset.

Database reset commands must only be used in development/test environments.

Commands that can destroy production data must be treated as restricted operations.

---

# 16. HTTPS

Production must use HTTPS.

Authentication and customer data must never be transmitted over insecure HTTP in production.

---

# 17. QR Code Environment Separation

Development and production QR codes must be clearly separated.

Development QR codes must not accidentally point to production.

Production QR codes must point to the production application.

---

# 18. Restaurant QR Configuration

Each production table must have a unique QR identifier.

The QR must identify the intended restaurant/table without exposing sensitive internal information.

The QR itself must not provide administrative authorization.

---

# 19. Logging

Production logging should provide enough information to investigate:

- Application errors
- Authentication failures
- Authorization failures
- Order failures
- Session failures
- Bill failures
- Database errors

Logs must not contain:

- OTP values
- Authentication tokens
- Secrets
- Database credentials
- Unnecessary sensitive customer information

---

# 20. Monitoring

The production system should monitor, where supported:

- Application availability
- Application errors
- API errors
- Database availability
- Authentication failures
- Deployment failures

The MVP should avoid expensive monitoring infrastructure.

---

# 21. Error Tracking

If a free error-tracking service is available and appropriate, it may be introduced.

It must not be mandatory for the initial development phase.

Error tracking must not capture secrets or unnecessary sensitive data.

---

# 22. Domain

The MVP may initially use the hosting provider's free domain/subdomain if necessary.

A custom domain can be introduced later.

The architecture must not require purchasing a domain during development.

---

# 23. Deployment Process

Recommended deployment flow:

Developer changes code
        ↓
Git commit
        ↓
Automated checks
        ↓
Build
        ↓
Deploy
        ↓
Smoke test
        ↓
Production

The exact CI/CD implementation may vary.

---

# 24. Rollback

The deployment process should provide a way to return to a known-good application version where the hosting platform supports it.

Before major production changes:

- Confirm current version
- Confirm database migration status
- Confirm rollback strategy

---

# 25. Database and Application Compatibility

Database migrations must be designed carefully.

An application rollback does not automatically mean a database rollback is safe.

Destructive schema changes require additional review.

---

# 26. Free-Tier Principle

The MVP should not require paid infrastructure.

If a proposed implementation requires payment:

STOP.

Document the requirement.

Find a free alternative where reasonable.

If no reasonable free alternative exists:

Request human approval before introducing the paid dependency.

---

# 27. External Services

External services may be used only when required.

Examples:

- OTP provider
- File/image storage
- Email/notification provider

Each external dependency must be evaluated for:

- Free-tier availability
- Required credentials
- Rate limits
- Reliability
- Data privacy
- Vendor lock-in

---

# 28. Payment Processing

Payment processing is explicitly outside the MVP deployment architecture.

The production system must NOT require:

- Payment gateway accounts
- Payment provider credentials
- Payment webhooks
- Payment SDKs
- Payment transaction infrastructure

Actual customer payment is handled directly by the restaurant/hotel.

Staff or manager only confirms bill settlement and closes the applicable session.

---

# 29. Production Access

Production administrative access must be limited to authorized users.

Database credentials and hosting credentials must never be shared through source code.

---

# 30. Deployment Documentation

The project must document:

- Required environment variables
- Local setup
- Database setup
- Migration process
- Build process
- Deployment process
- Production configuration
- Rollback process

---

# 31. Deployment Decision Rule

Prefer:

Simple
+
Free
+
Reliable
+
Maintainable

over:

Complex
+
Expensive
+
Premature infrastructure

The MVP should remain easy for one developer to understand and maintain.