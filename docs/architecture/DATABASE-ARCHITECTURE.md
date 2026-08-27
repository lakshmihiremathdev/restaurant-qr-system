# RESTAURANT QR ORDERING SYSTEM

# DATABASE ARCHITECTURE

Version: 1.0

Status: APPROVED

---

# 1. PURPOSE

This document defines the approved database architecture for the Restaurant QR Ordering System.

The database must support:

- Multiple restaurants
- Restaurant isolation
- Customers
- Staff
- Kitchen users
- Managers
- Tables
- Table QR identifiers
- Customer groups
- Group memberships
- Dining sessions
- Multiple customers in one group
- Multiple tables in one group
- Menu categories
- Menu items
- Orders
- Order items
- Kitchen workflow
- Billing
- External payment confirmation
- Session closure
- Audit history
- Realtime application updates where required

This document defines the logical database architecture.

Framework-specific implementation details will be defined during implementation.

---

# 2. APPROVED DATABASE PROVIDER

The MVP will use:

Database Provider:

Supabase Free

Database Engine:

PostgreSQL

Cost Target:

₹0 / $0 during MVP development and initial usage, while remaining within the provider's free-tier limits.

Supabase is the approved database platform for the MVP.

Do NOT replace Supabase with another database provider without explicit project-owner approval.

---

# 3. WHY SUPABASE

Supabase is selected because it provides the MVP with:

- PostgreSQL
- Relational database capabilities
- Database migrations
- Database security capabilities
- Realtime capabilities
- Authentication capabilities if required
- File storage capabilities if required
- A free tier suitable for development and early MVP usage

The application should use only the Supabase capabilities that are actually required.

Do not introduce unnecessary Supabase services simply because they are available.

---

# 4. FREE-TIER PRINCIPLE

The project is being developed with a zero-budget MVP strategy.

The implementation must prefer:

- Free services
- Free tiers
- Open-source technologies
- Minimal infrastructure
- Minimal paid dependencies

The application must NOT assume paid infrastructure is available.

If a proposed implementation requires payment for a service:

STOP.

Explain the requirement.

Request project-owner approval.

Do not silently introduce paid services.

---

# 5. FREE-TIER LIMITATION

Supabase Free has resource limits.

The application must therefore avoid unnecessary:

- Database storage
- File storage
- Realtime traffic
- API traffic
- Background processing
- Large uploads
- Excessive logging
- Unbounded data retention

The application should be designed efficiently so the MVP can remain within free-tier limits for development and early usage.

If free-tier limits become a concern:

STOP.

Report the limitation.

Do not silently switch to a paid plan.

---

# 6. DATABASE PRINCIPLE

PostgreSQL is the authoritative transactional database.

The database must preserve:

- Referential integrity
- Transaction consistency
- Restaurant isolation
- Historical records
- Business relationships
- Financial accuracy
- Data integrity

The browser must never have unrestricted access to protected business data.

---

# 7. DATABASE ACCESS ARCHITECTURE

The expected architecture is:

Customer Web App
        |
Staff Web App
        |
Kitchen Web App
        |
Manager Web App
        |
        v
Application API / Backend
        |
        v
Business Logic
        |
        v
Supabase PostgreSQL