# Aqueous

Easy Apply for any job portal

[![Job Applicants](https://esparkbiz.onrender.com/logo.png)](https://esparkbiz.onrender.com/)


[esparkbiz.onrender.com](https://esparkbiz.onrender.com)

> **Note:** The demo runs on free-tier hosting. Its first request may take up to a minute while the server starts.

### The Idea

Create account in Aqueous.

Then sign in to company-specific job portals using Aqueous. You'll save time not having to register again.

## The App

### User Interface

- Responsive layout
- Light and dark themes
- Accessible form controls and navigation
- Applicant list with pagination, sorting, and filtering
- Applicant detail and editing views
- Reusable UI components

### Deployment

This deployment is configured for direct access to the main application.

Authentication and authorization are not enforced in the demo deployment, allowing the applicant management interface to be explored directly.

## The Code

> [!WARNING]
> **Known Limitations**
>
> - Only Basic Info is currently implemented; infrastructure exists for other applicant sections.
> - Authentication and authorization are not implemented.
> - Applicant profile sections beyond Basic Info are incomplete.
> - The application is intended as a demonstration/project rather than production hiring platform.
> - Currently focused on the recruiter and applicant data-management workflow.
> - The demo runs on free-tier hosting. After a period of inactivity, the first request can take up to a minute while the server wakes up. If data still doesn't load, the database may be powered off, so please contact me.
> - Deep pages are slower, because the database must skip over earlier rows on each request. Keyset pagination would fix this, but it changes the API.

### Repository Structure

The project uses an npm workspaces monorepo, separating applications from shared packages.

```md
job-applicants/
├── apps/
│   ├── api/
│   └── web/
│       └── src/
│           └── modules/
│               ├── applicants/
│               │   └── sections/
│               │       ├── basic-info/
│               │       ├── education/
│               │       ├── experience/
│               │       └── technologies/
│               ├── authentication/
│               └── users/
│
└── packages/
    ├── api-client/
    ├── api-contract/
    ├── schemas/
    ├── server-core/
    ├── shared/
    ├── test-data/
    └── ui/
```

[Explore the repository on GitHub](https://github.com/aqs-devs/eSparkBiz/tree/main/react/job-applicants)



### Code Policy

| Principle | Key Points |
| :--- | :--- |
| **Separation of Concerns** | • Especially separating data and code: contract-first.<br>• Feature-oriented architecture through the directory structure. |
| **Single Source of Truth** | • Reduce management: updating once updates everywhere.<br>• Make code more refactorable. |
| **Automation** | • Prefer automation over manually updating, generating, and synchronizing things.<br>• Reduce human intervention. |
| **Modularity & Abstraction** | • If something is used in many places, create a package for it. |
| **Extraction** | • Extract mechanisms rather than duplicating them.<br>• This forms an opinionated layer. |
| **Readability** | • Use domain/business jargon rather than technology or implementation jargon. Know the customer/stakeholder.<br>• Use self-explanatory function and variable names.<br>• Use comments for “why”, not “what”. |



## Case Study

### Evolution

1. Initial implementation: Vanilla JS + HTML

    - MVC
    - Express backend, EJS frontend, raw SQL queries (`mysql2`)
    - Centralized middleware
        - centralized error handling
        - server-side validation (`express-validator`)
    - REST API
    - Git / GitHub
2. Frontend — EJS → React

    - React SPA
    - React Router
    - Context API
3. Developer Experience (`TypeScript`, `Zod`, `Kysely` ORM)

    - automatic schema generation
    - single source of truth
    - type safety
4. Styling (`CSS` to `Tailwind`)
5. UI components (`shadcn/ui`)

    - responsive
    - dark mode
    - accessibility
6. Data-heavy applicant list

    - data table (`TanStack Table`) — server-side pagination, sorting & filtering
    - URL-based state management (`nuqs`)
7. Architecture — Monolith → Monorepo

    - npm workspaces
    - shared packages
8. API documentation and testing — manual (archived)

    - OpenAPI contracts
    - Postman
9. API architecture — REST → oRPC

    - Contract-First API
    - Automated `OpenAPI` specification and `Swagger` UI
    - `REST` and RPC endpoints
