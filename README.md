# B2B Service Management Platform — Technical Assessment

A full-stack B2B Service Management Platform built with **Next.js (App Router, TypeScript)** on the frontend and **ASP.NET Core Web API (.NET 10, C#)** with **Entity Framework Core** on the backend, supported by a relational database, CMS, admin dashboard, RBAC, automated tests, and a Production Readiness Report.

---

## Scope Overview

* **Public Website:**
  * **Home:** CMS-managed sections (Hero, Featured Services, Latest Blog Articles, and CTA to the service request form).
  * **Services:** Service catalog (`/services`) and dynamic detail pages (`/services/[slug]`) with a preselected service request trigger.
  * **Blog:** Article listing (`/blog`) with category filtering and pagination, plus article detail pages (`/blog/[slug]`).
  * **Service Request Form:** Dedicated route (`/request`) with client (Zod) and server (FluentValidation / RFC 9457 Problem Details) validation, reference ID generation, and duplicate submission protection.
  * **SEO:** Dynamic metadata via Next.js Metadata API, `sitemap.xml`, `robots.txt`, and Open Graph tags.
* **CMS & Admin Dashboard:**
  * Manage Home/listing page content, Services, Blog articles & categories, Media Library, Navigation, SEO fields, Enquiries (service requests with status transitions and audit history), Users, and Settings.
  * Dashboard metrics and activity feeds sourced directly from the database.
* **Authentication & RBAC:**
  * ASP.NET Core Identity with `HttpOnly`, `Secure`, and `SameSite` cookies/tokens (never stored in `localStorage`).
  * Policy-based authorization for **Admin** (full access) and **Viewer** (read-only).

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend & CMS / Dashboard** | Next.js (App Router), TypeScript, React Server Components & Client Components, Zod |
| **Backend API** | ASP.NET Core Web API (.NET 10 LTS), C#, FluentValidation, RFC 9457 Problem Details, OpenAPI (Swagger UI / Scalar) |
| **ORM & Database** | Entity Framework Core (Code-First Migrations), PostgreSQL or SQL Server |
| **Auth & Security** | ASP.NET Core Identity, `HttpOnly`/`Secure`/`SameSite` cookies, Policy-based RBAC, rich-text sanitization |
| **Logging & Testing** | Structured logging with correlation IDs (e.g., Serilog), xUnit + `WebApplicationFactory` (Testcontainers), Playwright |

---

## Project Structure

```text
├── frontend/               # Next.js (App Router) public site, CMS, and Admin Dashboard
├── backend/                # .NET 10 solution
│   ├── Api/                # Controllers / endpoints, auth, OpenAPI, middleware
│   ├── Application/        # Use cases, DTOs, validators, business workflows
│   ├── Domain/             # Entities, status transition rules, domain invariants
│   └── Infrastructure/     # EF Core DbContext, migrations, repositories, external services
├── tests/                  # xUnit integration tests & Playwright E2E tests
└── docs/                   # Rendering strategy table, API docs, and Production Readiness Report