# SamyaakOS — System Architecture

**Document:** `01_ARCHITECTURE.md`  
**Status:** Constitutional — single source of truth for all implementation  
**Audience:** Every engineer joining SamyaakOS reads this before writing code  
**Last updated:** 2026-06-29  
**Implementation binding:** §21 governs all code written against this document.

---

## Document Authority

This document is the **constitution** of SamyaakOS. When implementation conflicts with this document, implementation is wrong unless this document is formally amended via pull request.

This document defines *what must be true* about the system. It does not contain implementation code, SQL schemas, or component bodies. Those belong in the codebase and subsequent docs.

## Constitutional Design Order

Every feature is designed in this order. Reversing the order produces frontend-first portfolios that rot.

```
1. How is it stored?        (Database — source of truth)
2. How is it edited?        (Admin — operating system)
3. How is it discovered?    (Search — entity index)
4. How is it connected?     (Relations — content graph)
5. How is it displayed?     (Public web — presentation only)
```

**Admin-first:** Before designing a project detail page, design the project editor — fields, relations, publish rules, and preview. The public page is a read-only projection of admin-managed data.

**Data-first:** No UI mockups drive schema. Schema drives UI. If a field appears on the public site, it exists in the database and admin first.

**Search-first:** Every new entity type registers an indexer on creation. Commands in the terminal are not a separate system — they are aliases and navigation entries indexed alongside entities.

**Relationship-first:** Content is a graph, not a folder tree. A project links to skills, technologies, activities, articles, videos, achievements, and timeline events. Discovery along edges is automatic on detail pages and in search ranking.

---

## Table of Contents

1. [Project Vision](#1-project-vision)
2. [Core Product Philosophy](#2-core-product-philosophy)
3. [User Journey](#3-user-journey)
4. [High-Level System Architecture](#4-high-level-system-architecture)
5. [Monorepo Architecture](#5-monorepo-architecture)
6. [Technology Stack](#6-technology-stack)
7. [System Design Principles](#7-system-design-principles)
8. [Data Flow](#8-data-flow)
9. [Backend Architecture](#9-backend-architecture)
10. [Frontend Architecture](#10-frontend-architecture)
11. [Database Philosophy](#11-database-philosophy)
12. [Search Architecture](#12-search-architecture)
13. [Admin Dashboard Philosophy](#13-admin-dashboard-philosophy)
14. [Security Philosophy](#14-security-philosophy)
15. [Performance Philosophy](#15-performance-philosophy)
16. [Future Roadmap](#16-future-roadmap)
17. [Non-Functional Requirements](#17-non-functional-requirements)
18. [Engineering Principles](#18-engineering-principles)
19. [Definition of Done](#19-definition-of-done)
20. [Architectural Decision Records](#20-architectural-decision-records)
21. [Implementation Standards](#21-implementation-standards)

---

# 1. Project Vision

## 1.1 What SamyaakOS Is

SamyaakOS is a **production-grade software product** whose primary purpose is showcasing an engineer's work. It is a database-driven portfolio platform that presents engineering output — projects, case studies, documentation, activity, and evidence of craft — as first-class content.

The product is designed to feel like a **premium developer tool**: precise, fast, well-documented, and professionally restrained. Visitors should leave thinking:

> "This developer constantly builds quality software."

SamyaakOS is architected as if it will exceed **100,000 lines of code**, support **multiple contributors**, and remain actively maintained for **five or more years**. Every decision in this document assumes that horizon.

## 1.2 What SamyaakOS Is Not

| SamyaakOS is NOT | Architectural implication |
|---|---|
| A traditional personal portfolio | Content is structured, versioned, searchable, and CMS-managed |
| An animation showcase | Motion is capped at ~20% of product surface; content is hero |
| A terminal emulator | Terminal is navigation chrome, not content or a shell |
| A static site with hardcoded data | Database is the single source of truth for all public content |
| A weekend demo | Modular monolith, strict layering, tests, observability required |
| A headless CMS consumer | Core platform is owned; no external CMS dependency for primary content |

## 1.3 Why It Exists

Most portfolios optimize for visual novelty. They communicate *style* but rarely *engineering maturity*. SamyaakOS exists to close that gap.

The product must communicate, within the first minute:

- This developer **builds consistently**
- This developer **documents work**
- This developer **thinks in systems and architecture**
- This developer **values quality and continuous learning**

SamyaakOS is therefore built as a **living documentation system** for a career in software — not a brochure.

## 1.4 Primary Audience

SamyaakOS serves four overlapping audiences with equal architectural priority:

| Audience | What they need | What architecture must guarantee |
|---|---|---|
| **Recruiters & hiring managers** | Fast comprehension, credibility, evidence | Clear UX, readable case studies, resume, no hidden navigation |
| **Engineers & peers** | Depth, architecture, code quality signals | Case studies, docs, diagrams, technical articles |
| **Founders & judges** | Proof of shipping, impact, consistency | Projects, activity feed, achievements, timeline |
| **Repeat visitors** | What's new, ongoing work | Activity feed, publish dates, non-static homepage |

No audience gets a degraded experience. Recruiter clarity does not come at the expense of engineering depth.

## 1.5 Long-Term Vision

SamyaakOS evolves from a personal portfolio into a **maintainable personal engineering platform**:

- **Year 1:** Core content types, admin CMS, entity search, terminal navigation, activity feed
- **Year 2:** External integrations (GitHub sync), public API, advanced search, analytics in admin
- **Year 3+:** AI assistant over indexed content, CLI tooling, optional open-source modules, localization, theming

The architecture must not require rewrites to reach any of these phases. Extension points (entity registration, search port, integration ingest pipeline) are first-class from day one.

## 1.6 Product Philosophy

- **Engineering is the hero.** Projects, case studies, and documentation dominate attention.
- **The terminal is navigation, not content.** It behaves like Raycast or VS Code Command Palette — searchable, discoverable, optional.
- **Everything is editable without code changes.** If it appears publicly, it is in the database and manageable via admin.
- **The site feels alive.** Activity feed, publish events, and evolving featured content prevent staleness.
- **Professionalism over novelty.** Craftsmanship in typography, speed, and clarity — not gimmicks.

## 1.7 Engineering Philosophy

- **Frontend is presentation only.** Business logic never lives in UI components.
- **Database is source of truth.** No hardcoded public content in source.
- **Explicit over magic.** Named modules, typed boundaries, traceable data flow.
- **Modular monolith.** SaaS-grade boundaries without microservices overhead.
- **Composition over inheritance.** Small, composable units with clear responsibilities.
- **Long-term thinking.** Optimize for maintainability, not line count or speed of first commit.

## 1.8 Success Metrics

Success is measured by product outcomes, not vanity metrics:

| Metric | Target | Why it matters |
|---|---|---|
| Time to first meaningful content (recruiter) | < 60 seconds | Validates UX Gate |
| Public LCP (p75) | < 2.5s | Performance credibility |
| CMS coverage | 100% of public content editable via admin | CMS Gate |
| Search discoverability | Every entity reachable without memorizing commands | Terminal philosophy |
| Admin publish-to-live latency | < 30 seconds (incl. reindex) | Operational credibility |
| Test coverage on domain rules | 100% of invariants | Engineering Gate |
| Zero hardcoded public content in `apps/web` | Enforced by review | Constitutional rule |

---

# 2. Core Product Philosophy

## 2.1 The 80/20 Principle

SamyaakOS enforces an **80% engineering / 20% experience** split at the architectural level:

| ~80% — Engineering surface | ~20% — Experience surface |
|---|---|
| Case studies, projects, documentation | Terminal, boot sequence |
| Activity feed, timeline, skills | Branding, transitions |
| Articles, videos, achievements | Animations, polish |
| Architecture diagrams, resume | Visual identity |

**Architectural enforcement:** Content modules receive domain modeling, admin CRUD, search indexing, versioning, and integration tests as first-class concerns. Experience modules (terminal shell, boot player) are thin presentation layers over CMS-configurable data with strict motion budgets.

Adding a flashy animation without corresponding engineering content fails the product philosophy regardless of code quality.

## 2.2 Engineering-First Design

Every feature is evaluated by whether it **surfaces engineering evidence**:

- A project page must expose problem, approach, architecture, trade-offs, and outcomes — not just screenshots.
- Case studies are the deepest content type and receive the richest content model.
- Architecture diagrams are first-class entities with relationships to projects and case studies.
- Documentation is nested, linkable, and versioned — not a flat list of links.

UI chrome exists to **reduce friction to engineering content**, never to replace it.

## 2.3 Portfolio as Documentation

SamyaakOS treats the portfolio itself as a **documented system**:

- Content is structured (block-based rich text, typed fields, relations).
- Revisions are preserved.
- Publishing is explicit.
- Activity demonstrates ongoing maintenance.

The product dogfoods the values it communicates: the portfolio is maintained the way the owner maintains software.

## 2.4 Projects Over Animations

Animations serve **orientation** (boot → palette → dock → content), not entertainment.

| Allowed | Prohibited |
|---|---|
| Boot sequence (skippable, once per session) | Scroll-jacking |
| Terminal dock/undock (≤ 300ms) | Parallax-heavy sections |
| Subtle page transitions | Animation blocking content access |
| `prefers-reduced-motion` respect | Simulated typing delays after boot |

Motion constants (durations, easings) are among the few acceptable frontend hardcodes because they carry no business meaning.

## 2.5 Evidence Over Claims

Skills, technologies, and competencies must be **linked to evidence**:

- Skills relate to projects, articles, and experience entries.
- Achievements have dates, issuers, and optional proof media.
- Activity feed shows ongoing work, not just static lists.

The data model encodes evidence through **typed entity relations**, not prose alone. Search and admin must support traversing these relationships.

## 2.6 The Content Graph

SamyaakOS content is a **directed graph**, not isolated pages. Relationships are first-class data stored in `entity_relations`, indexed in search documents, editable via admin relation pickers, and rendered automatically on detail pages.

### Example: Viewing Project "Satya"

When a visitor opens `/projects/satya`, the page is assembled from the project record **and its graph edges**:

| Relation type | Target entities surfaced |
|---|---|
| `uses_technology` | Ethereum, Solidity, Hardhat |
| `demonstrates_skill` | Smart Contract Development, Security Auditing |
| `has_case_study` | Satya Engineering Case Study |
| `referenced_in` | Article: "Building on Ethereum L2" |
| `related_activity` | Activity: "Won ETHGlobal Hackathon" |
| `related_video` | Video: "Satya Demo Walkthrough" |
| `related_achievement` | Achievement: "ETHGlobal Finalist" |
| `timeline_event` | Timeline: "Satya shipped Q2 2025" |

The visitor did not search for each piece manually. The architecture **materializes the graph** on the project detail page via `GetProjectWithRelations` use case. Search ranking boosts entities that share edges with the currently viewed entity (Phase 2 enhancement).

**Why a graph, not tags alone:** Tags describe categories. Relations describe **evidence and narrative structure**. "Solidity" as a tag is weak. "Project Satya → uses_technology → Solidity → demonstrated_in → 4 other projects" is proof.

### Graph Invariants

- Relations are typed and directional (`source → relation_type → target`)
- Admin creates relations via search-driven entity picker, not raw ID entry
- Deleting an entity soft-deletes its relations from public queries; relations preserved in revision history
- Circular relations are allowed (Project A references Article B references Project A) but UI deduplicates display

## 2.7 Professionalism Over Gimmicks

The interface communicates **competence through restraint**:

- Consistent typography and spacing
- Fast interactions
- Predictable navigation
- No novelty for novelty's sake

Architectural implication: no custom shell language, no command memorization, no easter eggs that obscure primary content.

## 2.8 Audience Experience Design

### Recruiters

- Land on homepage → immediately see who this person is, what they build, and featured work.
- Reach resume, contact, and top projects without using the terminal.
- Understand any page within 10 seconds (UX Gate).
- Terminal is optional accelerant, not a gate.

### Engineers

- Deep-link into case studies, architecture diagrams, and documentation.
- Search by technology, project name, or concept.
- Read structured technical content with code blocks, diagrams, and cross-links.
- Assess codebase quality signals: speed, accessibility, structured data, SEO.

### Founders

- Scan projects and activity for shipping velocity and scope.
- Timeline and achievements provide quick credibility scan.
- Case studies demonstrate problem-solving, not just implementation.

### Repeat Visitors

- Activity feed and publish dates show what's new.
- Homepage featured sections are CMS-configurable and change over time.
- Search and navigation remain consistent — no relearning required.

---

# 3. User Journey

## 3.1 Journey Overview

```
Landing → Boot Sequence → Terminal (Command Palette) → First Interaction
    → Docked Terminal → Exploration → Project Pages → Activity → Contact
```

Each stage has a defined purpose, exit condition, and architectural backing.

## 3.2 Stage 1: Landing

**Purpose:** Immediate orientation — identity, credibility, and path to content.

**What renders:** Server-rendered homepage from `HomepageConfig` and published entities. Hero text, featured projects, and primary navigation are database-driven.

**Why SSR here:** Recruiters and search engines receive full content on first byte. No blank shell waiting for client JavaScript.

**Exit:** Boot sequence begins (first visit) or user interacts with visible navigation/search trigger.

**Architectural sources:** `SiteConfig`, `HomepageConfig`, `NavigationConfig`, featured entity relations.

## 3.3 Stage 2: Boot Sequence

**Purpose:** Memorable brand moment without blocking access to content.

**Behavior:**
- Plays once per session (completion flag in `sessionStorage` — UX state only, not business data).
- Content fully driven by `BootSequenceConfig` (lines, timing, logo).
- Skip button always visible from first frame.
- Respects `prefers-reduced-motion` — skip or instant transition.

**Why it exists:** Creates distinct identity within the 20% experience budget. It is not a loading screen — content may prefetch in parallel.

**Exit:** Sequence completes, user skips, or timeout → Command palette opens or homepage is fully interactive.

**Anti-pattern prohibited:** Boot sequence gating content behind unskippable waits.

## 3.4 Stage 3: Terminal (Command Palette)

**Purpose:** Primary navigation system — fast, searchable, memorable.

**Behavior:**
- Opens via `Cmd/Ctrl+K` or visible UI affordance.
- Modal overlay with search input (ARIA combobox pattern).
- Empty state shows CMS-driven suggestions (featured entities, quick destinations).
- Results grouped by entity type.
- Keyboard (↑↓ Enter Esc) and mouse fully supported.

**Why palette model, not shell:** Shell models require memorization and exclude non-engineers. Palette models match Raycast/Spotlight mental models — discoverable, forgiving, zero learning curve.

**Data source:** `SearchService` over indexed entities. No static command registry in source code.

## 3.5 Stage 4: First Interaction

**Purpose:** Prove that navigation is searchable and clickable before user commits to exploration.

**Typical first interaction:**
- Type partial project name → select result → navigate to project page, OR
- Click suggested destination → navigate, OR
- Click traditional nav link → navigate (terminal never required).

**Why this stage matters:** If first interaction fails or feels cryptic, the terminal becomes a liability. Architecture requires search index completeness and suggestion quality from CMS config.

**Side effect:** On first successful palette navigation or explicit dismiss, terminal transitions to docked state.

## 3.6 Stage 5: Docked Terminal

**Purpose:** Persistent access to navigation without obscuring content.

**Behavior:**
- Collapsed dock (edge bar or minimal trigger) remains visible across routes.
- `Cmd/Ctrl+K` reopens full palette from any page.
- Dock position and behavior configurable via `SiteConfig` namespace `terminal`.

**Why dock, not persistent modal:** Content is hero. Terminal must remain available at zero cost to reading flow.

## 3.7 Stage 6: Exploration

**Purpose:** User browses entity types — projects, articles, skills, docs, timeline.

**Paths:**
- Terminal search
- Traditional navigation (header, footer, homepage sections)
- Direct URLs / search engine entry
- Related entity links on detail pages

**Architectural requirement:** Every entity type has an index route and detail route with canonical URLs. NavigationConfig drives visible nav items; hidden items remain searchable and deep-linkable.

## 3.8 Stage 7: Project Pages

**Purpose:** Primary evidence surface — the core of the 80%. Projects are **engineering case studies**, not screenshot galleries.

**Content assembled from graph:**

- Project metadata and structured narrative (problem, approach, outcome)
- Related case study (via `has_case_study` edge)
- Technologies and skills (via `uses_technology`, `demonstrates_skill` edges)
- Related activities, articles, videos, achievements (via typed edges)
- Architecture diagrams (linked entities)
- Media gallery (MediaAsset references)

**Rendering:** Server Component calls `GetPublishedProjectBySlug` use case, which returns `PublicProjectDTO` including a **pre-resolved relation bundle** — not a bare project record that the UI enriches with ad hoc fetches.

**Why pre-resolved relations in use case, not component-level fetching:** Prevents N+1 queries at 100+ projects. Ensures relation rendering is consistent everywhere (detail page, search preview, homepage cards). UI never decides what is related — the graph does.

**Why dedicated project route:** Projects are the highest-signal entity for all audiences. They anchor the content graph.

## 3.9 Stage 8: Activity

**Purpose:** Demonstrate ongoing work — the site feels alive.

**Content:** Manual entries and ingested events (GitHub, releases, publishes) normalized to Activity entities.

**UX:** Paginated feed, filterable by type, searchable as entity type. Linked to related projects and articles.

**Why not static "what I'm doing" text:** Static text rots. Activity feed with timestamps proves continuous engagement.

## 3.10 Stage 9: Contact

**Purpose:** Low-friction conversion — recruiter or collaborator reaches out.

**Content:** ContactConfig drives copy, social links, and form behavior. Form submission via validated API route with rate limiting.

**Why CMS-driven:** Contact page copy and links change without deployment.

---

# 4. High-Level System Architecture

## 4.1 System Topology

SamyaakOS is a **modular monolith** deployed as multiple applications sharing core packages:

```mermaid
flowchart TB
    subgraph Clients
        PV[Public Visitor Browser]
        AD[Admin Browser]
    end

    subgraph Applications
        WEB[apps/web<br/>Public Next.js App]
        ADMIN[apps/admin<br/>Admin Next.js App]
        WORKER[Worker Process<br/>BullMQ Jobs]
    end

    subgraph CorePackages
        CORE[packages/core<br/>Domain + Use Cases]
        DBPKG[packages/db<br/>Repositories]
        SEARCHPKG[packages/search<br/>Search Adapters]
        UI[packages/ui<br/>Design System]
    end

    subgraph Infrastructure
        PG[(PostgreSQL<br/>Source of Truth)]
        REDIS[(Redis<br/>Cache + Sessions + Queue)]
        S3[(Object Storage<br/>Media Assets)]
        CDN[CDN / Edge]
    end

    subgraph FutureIntegrations
        GH[GitHub Webhooks]
        EMAIL[Email Provider]
        ANALYTICS[Analytics]
    end

    PV --> CDN --> WEB
    AD --> ADMIN
    WEB --> CORE
    ADMIN --> CORE
    WORKER --> CORE
    CORE --> DBPKG
    CORE --> SEARCHPKG
    DBPKG --> PG
    SEARCHPKG --> PG
    CORE --> REDIS
    WORKER --> REDIS
    ADMIN --> S3
    WEB --> CDN
    GH --> WORKER
    ADMIN --> EMAIL
    WEB --> ANALYTICS
```

## 4.2 Component Responsibilities

| System | Responsibility | Communicates with |
|---|---|---|
| **Public Website** | Render published content, terminal UI, search consumption | Core use cases, Search API, CDN |
| **Backend (Core + DB)** | Business rules, use cases, persistence, validation | PostgreSQL, Redis, Search, Storage |
| **Database** | Single source of truth for all content and config | Repositories only (never from UI directly) |
| **Admin Dashboard** | CRUD, publish, media, config management | Core use cases (authenticated) |
| **Storage** | Media binaries and generated variants | Signed upload URLs, CDN serve |
| **Authentication** | Admin session management | Redis/database sessions, Auth.js |
| **Search** | Entity indexing, fuzzy query, ranking | PostgreSQL Phase 1; Meilisearch Phase 2 |
| **Future Integrations** | Ingest external events, sync data | Webhooks → Worker → Core |

## 4.3 Communication Patterns

### Public Read Path

```mermaid
sequenceDiagram
    participant B as Browser
    participant W as apps/web
    participant UC as Use Case
    participant R as Repository
    participant DB as PostgreSQL
    participant C as Redis Cache

    B->>W: GET /projects/slug
    W->>UC: getPublishedProject(slug)
    UC->>C: check cache
    alt cache hit
        C-->>UC: cached DTO
    else cache miss
        UC->>R: findBySlug(slug, published)
        R->>DB: SELECT
        DB-->>R: row
        R-->>UC: domain entity
        UC->>C: set cache
    end
    UC-->>W: PublicProjectDTO
    W-->>B: HTML (RSC)
```

### Admin Write Path

```mermaid
sequenceDiagram
    participant A as Admin Browser
    participant AD as apps/admin
    participant UC as Use Case
    participant D as Domain Rules
    participant R as Repository
    participant DB as PostgreSQL
    participant Q as Job Queue

    A->>AD: Publish Project
    AD->>UC: publishProject(id)
    UC->>D: validate transition
    D-->>UC: ok / error
    UC->>R: transaction: update + revision + outbox
    R->>DB: COMMIT
    UC->>Q: enqueue side effects
    Q-->>AD: ack
    AD-->>A: success
```

## 4.4 What We Explicitly Did Not Build

Simplicity is a feature. The following patterns were considered and **rejected** because they add complexity without solving a SamyaakOS-specific problem at current scale:

| Pattern | Why rejected |
|---|---|
| **Microservices** | Single-tenant portfolio; ops cost exceeds benefit |
| **Event sourcing** | Audit trail satisfied by revision tables + outbox |
| **CQRS with separate read DB** | Materialized search index + Redis cache sufficient |
| **GraphQL API** | REST + in-process use cases sufficient for two apps |
| **Custom shell / command parser** | Violates search-first; aliases cover the use case |
| **External headless CMS** | Loses graph, search, and versioning control |
| **Client-side search index** | Stale at 500+ entities; cannot index drafts securely |

If scale proves any rejection wrong, the modular monolith allows extraction without rewrite.

## 4.5 Why Modular Monolith

| Approach | Verdict | Reason |
|---|---|---|
| **Microservices** | Rejected | Ops complexity unjustified for single-tenant portfolio |
| **Single Next.js app** | Rejected | Admin/public bundle and auth boundaries blur over time |
| **External headless CMS** | Rejected | Loses control of search, versioning, terminal integration |
| **Modular monolith** | **Selected** | SaaS-grade module boundaries, single deploy unit, extraction-ready |

---

# 5. Monorepo Architecture

## 5.1 Repository Layout

```
samyaakos/
├── apps/
│   ├── web/                      # Public portfolio (Next.js)
│   └── admin/                    # Admin dashboard (Next.js)
├── packages/
│   ├── core/                     # Domain models, use cases, ports
│   ├── db/                       # Schema, migrations, repository implementations
│   ├── search/                   # SearchService adapters
│   ├── ui/                       # Design system (presentation only)
│   ├── shared/                   # Shared types, constants, Zod schemas
│   └── config/                   # ESLint, TypeScript, Tailwind presets
├── database/
│   ├── migrations/               # Versioned SQL migrations
│   ├── seeds/                    # Local dev seed data only
│   └── scripts/                  # Migration runners, integrity checks
├── config/
│   ├── env/                      # Environment schema definitions
│   └── deployment/               # IaC, deploy configs
├── scripts/
│   ├── dev/                      # Local dev orchestration
│   ├── ci/                       # CI helper scripts
│   └── codegen/                  # Entity scaffolding generators
└── docs/
    └── 01_ARCHITECTURE.md        # This document
```

## 5.2 Folder Purposes

### `apps/`

Deployable applications. Each app is a thin **composition root** — routes, layouts, app-specific components, middleware. No business logic.

| App | Why separate |
|---|---|
| `web` | Minimal bundle, public-only routes, aggressive caching, no admin auth code |
| `admin` | Authenticated, editor-heavy, no public SEO concerns, independent deploy cadence |

**Future scalability:** A third app (e.g., `apps/api` for public REST API) composes the same `packages/core` without refactoring domain logic.

### `packages/core/`

The heart of the system. Domain entities, business rules, use cases, and port interfaces. **Zero dependencies on Next.js, React, or database drivers.**

```
packages/core/
├── project/
├── case-study/
├── article/
├── video/
├── documentation/
├── skill/
├── technology/
├── activity/
├── timeline/
├── achievement/
├── experience/
├── resume/
├── media/
├── search/
├── site-config/
└── shared-kernel/
```

Each module exports a curated public API via `index.ts`. Internal files are not imported cross-module.

### `packages/db/`

Implements repository ports defined in `core`. Owns Drizzle schema, query implementations, and transaction boundaries.

**Why separate from core:** Domain stays persistence-agnostic. Integration tests run repositories against real Postgres without loading Next.js.

### `packages/search/`

Implements `SearchService` port. Phase 1: PostgreSQL adapter. Phase 2: Meilisearch adapter. Consumers never know which backend is active.

### `packages/ui/`

Design system primitives: Button, Input, Card, Typography, Layout. **Zero business logic. Zero entity-specific components.**

Entity presentation components live in `apps/web/components/` and `apps/admin/components/`, receiving typed DTOs from use cases.

### `packages/shared/`

Cross-cutting types, error codes, validation schemas used at system boundaries. No domain rules.

### `packages/config/`

Shared tooling configuration consumed by all apps and packages. Single source for lint rules, TS compiler options, Tailwind theme tokens.

### `database/`

Migration files and database operational scripts live outside application code to emphasize that **schema evolution is a first-class engineering activity**, not an implementation detail buried in an ORM folder.

### `config/`

Environment variable schemas (Zod), deployment configuration, infrastructure-as-code. Separated from `packages/config` (tooling) vs `config/` (runtime/deployment).

### `scripts/`

Automation for local dev (`docker compose up`, seed), CI pipelines, and codegen (scaffolding new entity modules from template).

### `docs/`

Architecture and operational documentation. `01_ARCHITECTURE.md` is root; future docs must not contradict it.

## 5.3 Dependency Rules (Enforced)

```
apps/*        → packages/core, packages/ui, packages/shared
packages/core → packages/shared ONLY
packages/db   → packages/core, packages/shared
packages/search → packages/core, packages/shared
packages/ui   → packages/shared ONLY
```

**Violations are merge-blocking.** Enforced via ESLint boundary rules in `packages/config`.

## 5.4 Future Scalability

| Growth scenario | How monorepo supports it |
|---|---|
| New entity type | Add `core/<module>`, `db` repo, admin screens, web routes, search mapper — checklist-driven |
| New deployable app | New folder under `apps/`, compose existing packages |
| Extract microservice | Move module port adapter to HTTP with unchanged core interface |
| Multiple contributors | Module ownership boundaries, independent test suites per module |
| 100k+ LOC | Feature isolation prevents spaghetti; strict dependency DAG |

---

# 6. Technology Stack

Every technology choice includes rationale and rejected alternatives.

## 6.1 Framework — Next.js 15 (App Router)

**Selected:** Next.js 15 with App Router for both `apps/web` and `apps/admin`.

**Why:**
- React Server Components for content-heavy pages — HTML arrives with content, not after JS hydration
- Built-in routing, layouts, and streaming
- Strong deployment story on Vercel and compatible platforms
- Incremental Static Regeneration and caching primitives for performance

**Alternatives considered:**

| Alternative | Why not |
|---|---|
| Remix | Strong choice; less mature RSC integration and ecosystem for this use case |
| Astro | Better for static content; interactive terminal/admin patterns become fragmented |
| Vite SPA | Poor default SEO and first-contentful paint for content portfolio |

## 6.2 Language — TypeScript (Strict)

**Selected:** TypeScript with `strict: true` across entire monorepo.

**Why:** Shared types between domain, DTOs, and UI boundaries. Refactoring safety at 100k+ LOC. Industry standard for maintainable frontend-backend unification in monorepos.

**Alternative:** Go or Python backend — rejected due to type duplication across boundary and higher context-switch cost for small team.

## 6.3 Database — PostgreSQL 16+

**Selected:** PostgreSQL as sole system of record.

**Why:**
- Relational integrity for entity graph (projects ↔ skills ↔ case studies)
- JSONB for semi-structured fields without schemaless chaos
- Built-in full-text search (`tsvector`) and fuzzy matching (`pg_trgm`) for Phase 1 search
- Mature backup, replication, and operational tooling

**Alternatives:**

| Alternative | Why not |
|---|---|
| MongoDB | Weaker relational integrity; entity graph is inherently relational |
| SQLite | Insufficient for concurrent admin + worker + web in production |
| MySQL | Viable but PostgreSQL JSONB and FTS are superior for this design |

## 6.4 ORM — Drizzle ORM

**Selected:** Drizzle for schema definition, typed queries, and migration generation.

**Why:**
- Explicit SQL-like query API — aligns with "explicit over magic" principle
- Lightweight runtime; no query engine surprise N+1 behavior hidden from developers
- Strong TypeScript inference
- Easy escape hatch to raw SQL for complex queries

**Alternatives:**

| Alternative | Why not |
|---|---|
| Prisma | Heavier runtime; query behavior less transparent; magic migrations |
| Kysely | Viable; less integrated migration story than Drizzle Kit |
| Raw SQL only | No compile-time type safety at scale |

## 6.5 Authentication — Auth.js (NextAuth v5)

**Selected:** Auth.js with session-based auth for admin.

**Why:**
- First-class Next.js integration
- Pluggable providers (credentials at launch, GitHub OAuth optional)
- Database or Redis session adapter

**Alternatives:**

| Alternative | Why not |
|---|---|
| JWT in localStorage | XSS exposure surface |
| Clerk/Auth0 | External dependency for single-admin use case; cost and vendor lock-in |
| Roll-your-own sessions | Reinventing secure session management |

## 6.6 Styling — Tailwind CSS 4 + CSS Variables

**Selected:** Tailwind CSS with design tokens via CSS custom properties in `packages/ui`.

**Why:**
- Utility-first consistency across web and admin
- Token-based theming supports future multi-theme roadmap
- No runtime CSS-in-JS performance penalty

**Alternative:** CSS Modules only — viable but slower iteration for design system consistency across two apps.

## 6.7 Animation — Framer Motion (Constrained)

**Selected:** Framer Motion for boot sequence, terminal dock, and page transitions only.

**Why:** Declarative API, `prefers-reduced-motion` support, layout animations for dock. Used in ≤ 5 experience components — not spread across content pages.

**Alternative:** GSAP — more powerful but heavier; overkill for constrained motion budget. CSS-only — insufficient for coordinated boot sequence choreography.

## 6.8 Forms — React Hook Form

**Selected:** React Hook Form in admin for all entity editors.

**Why:** Minimal re-renders on large forms. Strong integration with Zod resolver. Standard in React admin UIs.

## 6.9 Validation — Zod

**Selected:** Zod at every system boundary — API input, form submission, webhook payloads, environment variables.

**Why:** Runtime validation + static type inference. Composable schemas. Single validation library across monorepo.

## 6.10 Storage — S3-Compatible Object Storage

**Selected:** Cloudflare R2 (production) / MinIO (local).

**Why:** Standard S3 API, CDN-friendly, no egress fees on R2, direct upload via signed URLs.

**Alternative:** Database bytea — rejected; wrong tool for media at scale.

## 6.11 Image Uploads — Direct Signed Upload + Sharp Worker

**Selected:** Admin requests signed URL → browser uploads direct to storage → confirm endpoint creates MediaAsset record → BullMQ worker generates variants via Sharp.

**Why:** App server never proxies large binaries. Variants (thumbnail, medium, large) generated asynchronously.

## 6.12 State Management — Server State First; TanStack Query for Client

**Selected:**
- Server Components + props for public content (default)
- TanStack Query for client-side search, activity polling, admin list refetch
- React Context only for terminal UI state (open/dock/recents)

**Why:** No global client store needed. Business state lives in database, not client memory.

**Alternative:** Redux/Zustand for global state — rejected; encourages business logic leakage into client.

## 6.13 Caching — Redis + Next.js Cache + CDN

**Selected:** Three-tier caching (see §15). Redis for application cache, sessions, and rate limiting. Next.js `unstable_cache` / ISR for page-level caching. CDN for static assets and media.

## 6.14 Rich Text — TipTap (Editor) + Structured JSON (Storage)

**Selected:** TipTap editor in admin producing structured ProseMirror JSON documents.

**Why:** Extensible block types (code, callout, diagram embed, project embed). Safe rendering on public site via typed block registry. Text extractable for search indexing.

**Alternative:** Raw Markdown strings — insufficient for embedded entity blocks. Raw HTML — XSS risk and poor search extraction.

## 6.15 Markdown — MDX (Rendering Pipeline)

**Selected:** MDX for documentation pages and markdown import/export. Stored as structured blocks internally; MDX used at render boundary where appropriate.

**Why:** Engineers expect markdown in docs. MDX allows component embedding in documentation entity type.

## 6.16 Icons — Lucide React

**Selected:** Lucide for consistent icon set across web and admin.

**Why:** Tree-shakeable, maintained, neutral professional aesthetic. No custom icon font loading.

## 6.17 Charts — Recharts

**Selected:** Recharts for admin analytics dashboards (future) and any public skill/timeline visualizations.

**Why:** React-native API, composable, sufficient for portfolio-scale data visualization.

**Alternative:** D3 directly — more powerful but overkill for standard charts.

## 6.18 Deployment — Vercel (Apps) + Railway/Fly.io (Worker)

**Selected:**
- `apps/web` and `apps/admin` on Vercel
- BullMQ worker as long-running Node process on Railway or Fly.io
- PostgreSQL on Neon
- Redis on Upstash

**Why:** Vercel optimizes Next.js deployment with preview URLs per PR. Workers cannot reliably run on serverless — separate long-running process required.

**Alternative:** Self-hosted Docker on VPS — viable if vendor lock-in is a concern; more ops burden.

## 6.19 Monitoring — Sentry

**Selected:** Sentry for error tracking across web, admin, and worker.

**Why:** Source map support, release tracking, alert routing. Industry standard.

## 6.20 Analytics — Plausible (Privacy-Respecting)

**Selected:** Plausible Analytics via script tag configured in SiteConfig.

**Why:** No cookie banner requirement, lightweight script, respects visitor privacy. Admin analytics dashboard deferred to Phase 2 using aggregated data.

**Alternative:** Google Analytics — heavier, privacy concerns, cookie consent complexity.

## 6.21 Search — PostgreSQL FTS (Phase 1) → Meilisearch (Phase 2)

**Selected:** Abstract `SearchService` port. Phase 1 implemented with PostgreSQL `tsvector` + `pg_trgm`. Phase 2 migrates to Meilisearch without consumer changes.

**Why Phase 1 Postgres:** Zero additional infrastructure at launch. Sufficient for hundreds to low thousands of documents.

**Why Phase 2 Meilisearch:** When faceting, typo tolerance at scale, or sub-50ms search latency requires dedicated engine. Meilisearch over Elasticsearch — simpler ops, faster setup, no cluster management.

---

# 7. System Design Principles

## 7.1 Single Responsibility

Every module, use case, and component has **one reason to change**:

- `PublishProjectUseCase` — orchestrates publish workflow only
- `ProjectRepository` — persistence only
- `ProjectCard` — renders a project DTO only

**Application to SamyaakOS:** Entity modules in `packages/core` each own one content domain. Cross-cutting concerns (auth, logging, caching) are infrastructure adapters, not mixed into domain.

## 7.2 Separation of Concerns

| Layer | Concern |
|---|---|
| Domain | Business rules, invariants, state machines |
| Application (Use Cases) | Orchestration, transaction boundaries |
| Infrastructure | DB, search, storage, email, queues |
| Presentation | Rendering, input collection, animation |

**Rule:** UI never decides whether content is published. Domain decides. UI renders the result.

## 7.3 Composition

Prefer composing small units over deep inheritance hierarchies:

- Block renderer composes block type components
- Search result list composes entity type renderers
- Admin editor composes field sections

**Application:** Entity types share publishing primitives via composition (shared kernel), not by inheriting from a monolithic `ContentBase` class.

## 7.4 Dependency Boundaries

Dependencies flow **inward**:

```
Presentation → Use Cases → Domain ← Infrastructure implements Ports
```

`packages/core` defines `ProjectRepository` interface. `packages/db` implements it. Core never imports db.

## 7.5 Feature Isolation

Each feature module is self-contained:

```
core/project/
├── domain/
├── ports/
├── use-cases/
├── dto/
└── index.ts
```

Modules communicate through **published interfaces** and **entity relations**, not by reaching into each other's internals.

## 7.6 Scalability

Scalability means **organizational and data scale**, not just traffic:

- New entity types register via checklist without core rewrites
- Search backend swappable via port
- Read replicas can be added to PostgreSQL without application rearchitecture
- Worker processes can scale horizontally for job throughput

## 7.7 Reusability

Shared primitives are extracted only when **third use case appears**:

- `MediaPicker` — reused across all entity editors
- `EntityRelationPicker` — reused for any relation type
- `PublishStatusBadge` — reused across admin lists

Premature abstraction is as harmful as duplication. The threshold is demonstrated repetition.

## 7.8 Consistency

- One validation library (Zod)
- One ORM (Drizzle)
- One error envelope format
- One publishing state machine vocabulary
- One search document schema

Consistency reduces cognitive load for contributors reviewing code across modules.

## 7.9 Maintainability

Maintainability is the **primary optimization target**:

- Explicit module boundaries over clever indirection
- Typed DTOs at every layer crossing
- Revision history for content rollback
- Migration discipline for schema evolution
- Documentation updates required when architecture changes

---

# 8. Data Flow

## 8.1 End-to-End Data Flow

```
Database → Repository → Use Case → DTO → API/Server Facade → Cache → Frontend → Rendering
```

Every read and write follows this path. No shortcuts.

## 8.2 Write Flow (Admin)

```mermaid
flowchart LR
    A[Admin Form] --> B[Zod Validation]
    B --> C[Use Case]
    C --> D[Domain Rules]
    D --> E[Repository]
    E --> F[(PostgreSQL)]
    E --> G[Outbox Event]
    G --> H[Job Queue]
    H --> I[Search Reindex]
    H --> J[Cache Invalidation]
    H --> K[Activity Emit]
```

1. Admin submits form data
2. Presentation layer validates shape via Zod (boundary validation)
3. Use case invokes domain rules (invariants, state transitions)
4. Repository persists within transaction (entity + revision + outbox)
5. Worker processes outbox asynchronously
6. Search index, cache, and activity feed update

**Business logic lives in:** Domain rules + Use cases (steps 3–4).  
**Presentation logic lives in:** Form layout, field UX, validation display (step 1–2 input collection only).

## 8.3 Read Flow (Public)

```mermaid
flowchart LR
    A[Browser Request] --> B[Next.js Route / RSC]
    B --> C[Server Facade]
    C --> D{Redis Cache?}
    D -->|hit| E[Cached DTO]
    D -->|miss| F[Use Case]
    F --> G[Repository]
    G --> H[(PostgreSQL)]
    H --> G
    G --> F
    F --> D
    E --> I[Render Server Component]
    F --> I
    I --> J[HTML Response]
```

Public reads never bypass use cases. Server Components call server facades directly (monorepo in-process), not HTTP round-trips to self.

## 8.4 Search Flow

```mermaid
flowchart LR
    A[Terminal Input] --> B[Search API Route]
    B --> C[SearchService.search]
    C --> D{Backend}
    D -->|Phase 1| E[(PostgreSQL search_documents)]
    D -->|Phase 2| F[(Meilisearch)]
    E --> G[Ranked Results]
    F --> G
    G --> H[Client Result List]
    H --> I[Navigate to Entity URL]
```

Search reads do not mutate state. Rate limited per IP via Redis.

## 8.5 Where Logic Lives — Definitive Rules

| Logic type | Location | Example |
|---|---|---|
| **Business rules** | `packages/core/<module>/domain/` | "Cannot publish project without slug" |
| **Workflow orchestration** | `packages/core/<module>/use-cases/` | "Publish project, write revision, emit outbox" |
| **Persistence** | `packages/db/` | "SELECT project by slug WHERE status = published" |
| **Input validation (shape)** | Zod schemas at boundary | "Title max 200 chars" |
| **Presentation formatting** | `apps/web` components | "Format date for display" |
| **Animation behavior** | Client components (terminal) | "Dock transition 250ms" |
| **SEO assembly** | Server facade or dedicated use case | "Build JSON-LD from entity" |

**Prohibited:** `if (project.status === 'published')` in React components. Status checks belong in use cases returning appropriate DTOs for the caller's context (public vs admin).

---

# 9. Backend Architecture

The "backend" is not a separate deployable in Phase 1. It is **`packages/core` + `packages/db` + `packages/search`**, invoked by apps and workers.

## 9.1 Layer Model

```
┌─────────────────────────────────────┐
│  Presentation (apps/admin routes)   │
├─────────────────────────────────────┤
│  Use Cases (packages/core)          │
├─────────────────────────────────────┤
│  Domain (packages/core)             │
├─────────────────────────────────────┤
│  Repositories (packages/db)         │
├─────────────────────────────────────┤
│  Infrastructure Adapters            │
│  (search, storage, email, queue)    │
└─────────────────────────────────────┘
```

## 9.2 Repositories

Repositories implement port interfaces defined in core:

```
ProjectRepository
├── findById(id): Promise<Project | null>
├── findBySlug(slug): Promise<Project | null>
├── findPublished(filters): Promise<Paginated<Project>>
├── save(project): Promise<void>
└── softDelete(id): Promise<void>
```

**Rules:**
- One repository per aggregate root
- Return domain entities, not raw DB rows
- All queries parameterized — no string concatenation
- Transactions managed at use case level, not in route handlers

## 9.3 Services (Use Cases)

Use cases are the **application service layer**. Each represents one user intent:

- `CreateProject`
- `UpdateProjectDraft`
- `PublishProject`
- `ListPublishedProjects`
- `SearchEntities`
- `UploadMediaConfirm`

Use cases:
- Accept validated input DTOs
- Invoke domain rules
- Coordinate repositories and ports
- Return output DTOs (never raw entities to presentation)
- Handle transaction boundaries

## 9.4 Validation

Two validation layers:

| Layer | Tool | Purpose |
|---|---|---|
| **Boundary validation** | Zod | Shape, types, lengths, formats at API/form edge |
| **Domain validation** | Domain rules | Invariants requiring business context |

Example: Zod validates slug format. Domain validates slug uniqueness among published entities.

## 9.5 Authentication

Admin authentication via Auth.js:

- Session stored in Redis (preferred) or PostgreSQL adapter
- HttpOnly, Secure, SameSite=Lax cookies
- Session rotation on login
- Idle timeout: 24 hours; absolute max: 30 days

Public site has no authentication. Draft preview requires admin session or signed preview token with expiry.

## 9.6 Authorization

Authorization enforced in **use cases**, not only middleware:

```
PublishProjectUseCase:
  1. Verify session exists
  2. Verify role has publish permission
  3. Proceed or throw ForbiddenError
```

Role model (future-ready):

| Role | Permissions |
|---|---|
| `owner` | Full access including site config |
| `editor` | CRUD content, no destructive config |
| `viewer` | Read-only admin |

Phase 1 ships with single `owner` role. Role checks exist in use cases from day one.

## 9.7 Media

Media flow:

1. `RequestUploadUrl` use case → signed PUT URL + upload token
2. Client uploads to object storage
3. `ConfirmMediaUpload` use case → creates `MediaAsset` record
4. Worker generates variants (Sharp)
5. Public serve via CDN URL stored on asset record

Media deletion is soft delete with reference counting. Garbage collection job hard-deletes unreferenced storage objects.

## 9.8 Search

Search implemented as port:

```
SearchService (port in core)
├── index(document)
├── remove(id)
├── search(query)
├── suggest(prefix)
└── reindexAll(entityType?)
```

Adapters in `packages/search/`. Indexing triggered by outbox worker on publish/update/archive.

## 9.9 Caching

Cache strategy:

| Data | TTL | Invalidation |
|---|---|---|
| SiteConfig, NavigationConfig | 5 min | On admin config save |
| Published entity by slug | 10 min | On publish/archive |
| Search results | No cache (always fresh) | N/A |
| Media URLs | Long (CDN) | On asset delete |

Cache keys namespaced: `samyaakos:web:project:{slug}`.

## 9.10 Error Handling

Standard error hierarchy:

```
AppError (base)
├── ValidationError (400)
├── NotFoundError (404)
├── ForbiddenError (403)
├── ConflictError (409) — optimistic concurrency
└── InternalError (500)
```

Public API returns consistent envelope:

```json
{ "error": { "code": "PROJECT_NOT_FOUND", "message": "..." } }
```

Never expose stack traces or internal IDs to public consumers.

## 9.11 Logging

Structured JSON logs via pino:

- `requestId` correlation across route → use case → repository
- Log level: error, warn, info, debug
- Never log passwords, session tokens, or webhook secrets

---

# 10. Frontend Architecture

Frontend exists in two apps: `apps/web` (public) and `apps/admin` (dashboard).

## 10.1 Server Components (Default)

**Use when:** Content is read-only on page load, SEO matters, data comes from database.

Examples: Project detail, article page, homepage sections, resume, timeline.

Server Components:
- Call use cases via server facades directly
- Pass serializable DTOs to child components
- Never use browser APIs or hooks

## 10.2 Client Components (Explicit)

**Use when:** Interactivity, browser APIs, or local UI state required.

Examples: Terminal shell, command palette, search input, admin form editors, media upload progress.

Every Client Component file must begin with `'use client'`. Client Components are leaf nodes where possible — push `'use client'` boundary down to minimize JS bundle.

## 10.3 Layouts

```
apps/web/app/
├── layout.tsx          # Root: fonts, metadata, terminal provider shell
├── page.tsx            # Homepage
├── (content)/
│   ├── projects/
│   ├── articles/
│   ├── case-studies/
│   └── ...
└── api/
    └── search/         # Client-side search endpoint

apps/admin/app/
├── layout.tsx          # Admin shell, auth check
├── (dashboard)/
│   ├── projects/
│   └── ...
└── login/
```

Route groups organize without affecting URLs. Layouts own shared chrome; pages own content.

## 10.4 Feature Modules (App-Level)

Within each app, components group by feature:

```
apps/web/features/
├── terminal/
├── projects/
├── articles/
├── search/
└── homepage/

apps/admin/features/
├── projects/
├── media-library/
├── site-config/
└── shared/
    ├── entity-editor/
    └── relation-picker/
```

Feature folders contain app-specific presentation. They import from `packages/ui` for primitives and receive DTOs from server facades.

## 10.5 UI Primitives (`packages/ui`)

Stateless, business-agnostic components:

- Button, Input, Textarea, Select
- Card, Badge, Dialog, Dropdown
- Typography (Heading, Text, Code)
- Layout (Container, Stack, Grid)

No entity names in `packages/ui`. No imports from `packages/core`.

## 10.6 Reusable Components (App-Level)

Cross-feature app components that are still presentation-only:

- `ProjectCard` (web) — receives `PublicProjectDTO`
- `EntityStatusBadge` (admin) — receives status enum
- `MediaPicker` (admin) — calls media use cases via server actions
- `BlockRenderer` (web) — maps block JSON to typed components

## 10.7 Hooks

Hooks are **UI concerns only**:

| Hook | Purpose |
|---|---|
| `useCommandPalette` | Open/close, keyboard shortcuts |
| `useTerminalDock` | Dock state persistence |
| `useDebouncedSearch` | Search input debouncing |
| `useMediaQuery` | Responsive layout |

**Prohibited:** Hooks that encode publish rules, permission checks, or data transformations belonging in use cases.

## 10.8 Providers

Minimal provider usage:

| Provider | App | Purpose |
|---|---|---|
| `TerminalProvider` | web | Palette open state, dock state, recents |
| `QueryClientProvider` | web, admin | TanStack Query |
| `SessionProvider` | admin | Auth.js session |

No global Redux store. No business state in Context.

## 10.9 Routing

- **File-system routing** via Next.js App Router
- **Canonical URLs** for every published entity: `/projects/[slug]`
- **Trailing slash policy:** No trailing slashes (consistent redirect)
- **Draft preview:** `/preview/[type]/[token]` — authenticated route
- **Admin:** Prefixed `/admin` path or separate subdomain (deploy config decision)

Deep links from search, external sites, and shared URLs must always resolve without requiring terminal interaction.

## 10.10 Frontend Implementation Constraints

Frontend code in `apps/web` and `apps/admin` must conform to §21. Summary of non-negotiables:

- **Server Components default** — Client Components require PR justification
- **No business logic in components or hooks** — see §21.6, §21.7
- **No hardcoded content** — all copy and config from use cases
- **Feature folders** — `apps/*/features/<feature>/` not flat `components/` dump
- **Terminal feature isolated** — `features/terminal/` owns palette, dock, boot player; lazy loaded
- **Block renderer registry** — structured content rendered via typed map, not switch in every page
- **Accessible by default** — see §21.13

---

# 11. Database Philosophy

The database is **not storage**. It is the **heart of SamyaakOS**. Every feature originates here. The frontend owns no content. The backend owns no permanent content. All durable state lives in PostgreSQL.

This section defines **how we think about data**. Table definitions belong in `03_DATABASE.md` (future doc) and migration files.

## 11.0 Data-First Design Mandate

**Problem:** Frontend-first portfolios hardcode hero text, featured projects, and nav links in React components. At 100 projects, every homepage change requires a deploy, a developer, and a PR.

**Selected approach:** Data-first. Admin writes to database. Public site reads from database. Frontend is a renderer.

**Rejected approach:** File-based content (MDX in repo) — familiar to developers but fails CMS Gate and admin-first design at scale.

**Trade-off acknowledged:** Database-driven sites require building admin tooling upfront. This is intentional. The admin dashboard is not a feature — it is the product's operating system.

## 11.1 Single Source of Truth

PostgreSQL is the **authoritative store** for all content, configuration, relationships, and revision history.

Rules:

- If it appears on the public site, it has a database row
- If it is editable via admin, it has a database row
- Frontend source code contains **zero** public content strings (hero text, nav labels, featured items, SEO titles)
- Environment variables hold **deployment config only** (DB URL, secrets, feature flags for infrastructure)

### The No-Hardcoding Inventory

Everything below is database-backed and admin-editable. **Zero exceptions** in `apps/web`:

| Surface | Config source |
|---|---|
| Homepage sections & ordering | `HomepageConfig` |
| Featured projects | Entity relations from `HomepageConfig` |
| Hero text & tagline | `HomepageConfig` |
| Boot sequence lines & timing | `BootSequenceConfig` |
| Activity feed entries | `Activity` entities |
| Search empty-state suggestions | `SearchSuggestionConfig` |
| Navigation header/footer | `NavigationConfig` |
| Social links | `SiteConfig.social_links` |
| SEO titles/descriptions | `SeoMetadata` per entity + global |
| Terminal dock behavior | `SiteConfig.terminal` |
| Contact page copy & form | `ContactConfig` |
| Command palette quick actions | `NavigationAction` entities (indexed) |
| Resume content | `Resume` entity |
| 404/empty page copy | `SiteConfig.error_pages` |

CI enforcement: lint rule or grep check fails PR if `apps/web` contains known content anti-patterns (string arrays for nav, hardcoded hero strings).

## 11.2 Relationships — The Content Graph

Entity relationships are **first-class rows**, not embedded ID arrays:

```
entity_relations
├── source_type, source_id
├── relation_type (e.g., has_case_study, demonstrates, references)
├── target_type, target_id
└── metadata (JSONB, optional)
```

**Why:** Graph traversal for related content, search boosting, admin relation picker, and referential integrity. Embedded arrays prevent FK constraints and complicate cascading behavior at 500+ activities and 100+ projects.

### Relation Types (Canonical Vocabulary)

| Relation type | Example |
|---|---|
| `uses_technology` | Project Satya → Ethereum |
| `demonstrates_skill` | Project Satya → Smart Contract Development |
| `has_case_study` | Project Satya → Satya Case Study |
| `referenced_in` | Project Satya → Article "Building on L2" |
| `related_activity` | Project Satya → ETHGlobal Hackathon Win |
| `related_video` | Project Satya → Demo Walkthrough |
| `related_achievement` | Project Satya → ETHGlobal Finalist |
| `timeline_event` | Project Satya → Shipped Q2 2025 |
| `part_of_experience` | Project Satya → Company X Role |
| `featured_on` | Project Satya → Homepage Featured Section |

New relation types require ADR if they introduce a new semantic category. Relation types are **not** free-form strings — they are an enum extended deliberately.

### Graph Query Pattern

Public detail pages call one use case that batch-loads relations:

```
GetPublishedProjectBySlug(slug)
  → project record
  → relations grouped by type
  → resolved target entities (published only)
  → PublicProjectDTO with relationBundle
```

At 100 projects × 10 relations each, this remains performant via indexed `(source_type, source_id)` and batched IN queries — not 100 sequential round trips.

## 11.3 Normalization

**Normalize:** Identity, relationships, tags, slugs, publish state, auth, media references.  
**Denormalize deliberately:** Search documents, optional materialized views for homepage aggregations.

Denormalization happens in **derived stores** (search index, cache) updated by workers — never as the only copy of data.

## 11.4 Referential Integrity

- Foreign keys enforced at database level
- Cascading behavior explicit per relation (RESTRICT for published content references, SET NULL for optional relations)
- Soft-deleted entities remain referencable in revision history but excluded from public queries

## 11.5 Scalability

- UUID v7 primary keys (time-sortable, non-enumerable)
- Indexes on all FKs, slug+status composites, search vectors
- Pagination via cursor (keyset), not OFFSET at scale
- Connection pooling via PgBouncer or Neon pooler
- Read replica support without application rearchitecture (repository accepts read/write connection config)

## 11.6 Future Migrations

- All schema changes via versioned forward migrations in `database/migrations/`
- Destructive changes use expand-contract pattern: add column → backfill → switch reads → remove old
- Migrations are reviewed in PR like application code
- No manual production schema edits

## 11.7 Search Indexing

Search index is a **derived projection** of published entities:

- `search_documents` table in Phase 1 (denormalized payload + tsvector)
- Updated asynchronously via outbox worker on publish/update/archive
- Index payload includes: title, description, tags, aliases, url, entity type, boost, related IDs
- Draft entities never indexed

## 11.8 Soft Deletes

- `deleted_at` timestamp on all content entities
- Soft-deleted records excluded from public queries and search
- Admin can view and restore soft-deleted items
- Hard delete only via explicit admin action after confirmation, with reference checks

## 11.9 Versioning

- Append-only `revisions` table per publishable entity type
- Each save (or significant save) creates revision snapshot
- Restore creates new revision — history is immutable
- Revision includes: content snapshot, author, timestamp, optional change summary

## 11.10 Drafts

- Default state for new content: `draft`
- Drafts visible only in admin and authenticated preview
- Draft autosave in admin (debounced) writes to entity without state transition
- Domain rules validate completeness before allowing transition to `published`

## 11.11 Publishing

Publishing state machine:

```
draft → review (optional) → scheduled → published → archived
```

- `scheduled` promoted to `published` by cron worker when `published_at <= now()`
- Publish triggers outbox: reindex, cache invalidation, activity entry, sitemap update
- Unpublish (→ archived) removes from public index but preserves URL with 410 or redirect policy (configurable)

---

# 12. Search Architecture

Search is a **core pillar** of SamyaakOS — equal in importance to the database and admin. The command palette is the primary navigation surface. Search is how users experience the content graph without browsing hierarchies.

## 12.0 Search-First Design Mandate

**Problem:** Terminal-style portfolios implement a command registry in code (`commands.ts`). Commands drift from content. New projects require code changes to be discoverable. Non-engineers cannot navigate.

**Possible solutions:**

| Approach | Pros | Cons |
|---|---|---|
| Hardcoded command registry | Simple, fast to ship | Fails CMS Gate; drifts from content |
| Unix shell emulation | Appealing aesthetic | Requires memorization; excludes recruiters |
| Entity search index (selected) | Always in sync; auto-updates on publish | Requires indexer pipeline |
| Algolia hosted search | Excellent relevance | Cost; external dependency for core feature |

**Selected:** Entity search index with `SearchService` port. Commands are **aliases** — either `SearchAlias` rows pointing to entities, or `NavigationAction` entities indexed like any other.

**Future impact:** At 500+ indexed documents, migrate backend to Meilisearch without changing terminal UI or use cases.

## 12.1 Core Philosophy

Search is **entity-based**, not command-based. Users search for things — projects, skills, articles — not memorized terminal commands.

The command palette is a **search UI**. When a user types "contact", they match a `NavigationAction` entity or alias — not a parsed command. When they type "satya", they match Project Satya, related activities, and articles that reference it (via indexed relation metadata).

There is no `commands.ts`. There is no command parser. There is only `SearchService.search(query)`.

## 12.2 Searchable Entity Types

Every entity type automatically registers with the search indexer:

| Entity | Indexed fields (minimum) |
|---|---|
| **Projects** | title, description, tags, technologies, slug |
| **Skills** | name, description, aliases, related projects |
| **Activities** | title, summary, type, date |
| **Articles** | title, excerpt, body text, tags |
| **Videos** | title, description, tags |
| **Achievements** | title, issuer, description |
| **Experience** | role, company, description |
| **Technologies** | name, aliases, category |
| **Case Studies** | title, sections text, related project |
| **Documentation** | page title, content text, path |
| **Timeline Events** | title, description, period |
| **Navigation Actions** | label, description, target URL |
| **Resume** | section headings, role titles, skill names, employers |

## 12.2.1 Automatic Search Registration

**Problem:** Manual search registration per entity type does not scale to 100k LOC and multiple contributors. Engineers forget to wire indexing.

**Selected:** Entity registration checklist (Appendix B) includes search mapper. Codegen scaffold (`pnpm generate:entity`) generates indexer stub. Publish outbox **always** calls indexer for the entity type — no opt-in.

**Indexer contract:** Every publishable module exports:

```
toSearchDocument(entity, relations, aliases): SearchDocument
```

If a module lacks this export, CI fails. Search is not optional infrastructure — it is part of the entity definition.

## 12.3 Commands Are Aliases, Not a Separate System

"Commands" in SamyaakOS do not exist as a software concept. They are **search aliases** — human-friendly strings that resolve to entities or navigation targets.

Two mechanisms:

1. **NavigationAction entities** — "Contact Me", "Open Resume", "View Activity" — indexed with `entityType: navigation_action`
2. **SearchAlias rows** — "contact" → NavigationAction ID, "eth" → Technology Ethereum, "satya" → Project Satya

When the palette renders results for query `contact`, the search engine returns the NavigationAction entity. No command interpreter runs. No grammar is parsed.

**Why this matters architecturally:** One system (search index) powers terminal palette, full search page, and future AI retrieval. Three features, one pipeline.

## 12.4 Aliases

`SearchAlias` table maps alternative strings to entity IDs:

- "nodejs" → Technology: Node.js
- "k8s" → Technology: Kubernetes
- "ML" → Skill: Machine Learning

Aliases are admin-managed, included in search index, and boost exact alias matches in ranking.

## 12.5 Tags

Shared tag taxonomy across entities. Tags are many-to-many via join table. Admin manages tag creation and merging (duplicate tag consolidation).

## 12.6 Related Entities

Search results include **related entities** derived from `entity_relations`:

- Viewing a project may surface related case study and skills
- Search ranking boosts entities related to recently viewed (future enhancement)

Related entity IDs stored in search document payload for fast retrieval without join at query time.

## 12.7 Search Ranking

Default ranking formula (tunable via admin config weights):

1. **Exact title match** — highest weight
2. **Alias exact match**
3. **Tag match**
4. **Fuzzy title match** (pg_trgm / Meilisearch typo tolerance)
5. **Body/description match**
6. **Entity type boost** (configurable: e.g., projects > skills in default context)
7. **Manual boost field** — admin-set per entity prominence (0–100)
8. **Recency decay** — for activities and articles

## 12.8 Fuzzy Search

Phase 1: PostgreSQL `pg_trgm` similarity on title and aliases.  
Phase 2: Meilisearch built-in typo tolerance.

Minimum query length: 2 characters. Empty query returns CMS-configured suggestions, not all entities.

## 12.9 SearchService Port

All search consumers depend on the port interface, never on PostgreSQL or Meilisearch directly:

```
packages/core/search/ports/search.service.ts  — interface
packages/search/adapters/postgres/            — Phase 1
packages/search/adapters/meilisearch/         — Phase 2
```

Migration procedure: deploy Meilisearch adapter → run `reindexAll()` → switch env config → deprecate Postgres adapter.

## 12.10 Future Dedicated Search Engine

**Trigger conditions for Phase 2 migration:**

- Document count exceeds ~5,000
- p95 search latency exceeds 100ms
- Advanced faceting required (filter by entity type + tag + date simultaneously)
- Admin analytics on search queries needed

**Selected Phase 2 engine:** Meilisearch — simpler than Elasticsearch, excellent typo tolerance, single-binary deployment.

---

# 13. Admin Dashboard Philosophy

## 13.0 Admin-First Design Mandate

**Problem:** Portfolios built public-first treat admin as an afterthought. Content gets hardcoded when CMS is missing. Technical debt accumulates with every content change.

**Selected approach:** Design every feature admin-first. Ask **"How will this be edited?"** before **"How will this be displayed?"**

**Workflow for new features:**

```
1. Define entity schema and relations
2. Build admin CRUD + validation + preview
3. Wire publish → search index → cache invalidation
4. Build public read view from PublicDTO
5. Verify CMS Gate, Engineering Gate, UX Gate
```

Public presentation is step 4, not step 1.

## 13.1 Why the Dashboard Exists

The admin dashboard is the **operating system for SamyaakOS**. It is not an afterthought bolted onto a static site. It is the primary interface through which the portfolio is maintained for the next five years.

If the owner must edit source code to update visible content, the architecture has failed.

## 13.2 Everything Editable

100% of public content and configuration is editable:

| Category | Admin section |
|---|---|
| Content entities | Per-type CRUD editors |
| Homepage | HomepageConfig editor |
| Boot sequence | BootSequenceConfig editor |
| Navigation | NavigationConfig editor |
| SEO | Per-entity + global SEO editor |
| Search aliases | SearchAlias manager |
| Social links | SiteConfig editor |
| Featured content | Relation picker on homepage config |
| Contact page | ContactConfig editor |
| Search suggestions (empty palette) | SearchSuggestionConfig editor |
| Entity relations | Relations panel on every entity editor |

### Relation Editing (First-Class)

Every entity editor includes a **Relations panel**:

- View existing outgoing and incoming edges grouped by type
- Add relation via searchable entity picker (same SearchService as terminal)
- Remove relation with confirmation if it affects public graph display
- No manual UUID entry

This is how Project Satya gets linked to Ethereum, the ETHGlobal activity, and the demo video — through admin, without code.

## 13.3 No Frontend Hardcoding

Enforced by code review and CI grep checks for known anti-patterns (hero strings, nav item arrays in `apps/web`). Public app reads config at render time from database via use cases.

## 13.4 Publishing Workflow

Admin publish flow:

1. Author edits draft
2. Validation errors shown inline
3. Preview available at any time (authenticated preview route)
4. Publish action triggers state transition with confirmation modal
5. Side effects processed asynchronously with status feedback
6. Published content appears on public site within seconds

Scheduled publish: set `published_at` future date → entity transitions to `scheduled` → worker promotes at scheduled time.

## 13.5 Draft Workflow

- New entities start as drafts
- Autosave every 30 seconds (configurable) with visual "Saved" indicator
- Draft list filterable in admin index views
- Bulk actions: archive, delete, publish (with validation)

## 13.6 Media Management

Dedicated media library:

- Grid view with filters (type, date, usage)
- Upload via drag-drop (direct to storage)
- Edit alt text, caption (required alt text before publish if media used in content)
- Usage tracking — shows which entities reference each asset
- Prevent deletion of in-use assets without confirmation

## 13.7 Future Analytics

Architecture reserves admin dashboard section for analytics (Phase 2):

- Page views per entity
- Search query logs (privacy-safe, aggregated)
- Publish activity over time
- Referrer breakdown

Data stored in PostgreSQL analytics tables or ingested from Plausible API. Not required at launch but admin nav slot and route structure planned.

## 13.8 Version History

Every publishable entity has revision panel in admin:

- List of revisions with timestamp and author
- View snapshot of any revision
- Restore revision (creates new revision from historical snapshot)
- Diff view (Phase 2 enhancement)

## 13.9 Role Permissions

Phase 1: single owner. Architecture supports RBAC:

| Action | owner | editor | viewer |
|---|---|---|---|
| Publish | ✅ | ✅ | ❌ |
| Edit drafts | ✅ | ✅ | ❌ |
| Site config | ✅ | ❌ | ❌ |
| View admin | ✅ | ✅ | ✅ |
| Delete | ✅ | ❌ | ❌ |

Permissions checked in use cases. UI hides unauthorized actions but server enforces regardless.

---

# 14. Security Philosophy

## 14.1 Authentication

- Admin-only authentication; public site is fully public for published content
- Auth.js with credentials provider (email + password, Argon2id hashing)
- Optional GitHub OAuth for convenience login
- Session cookies: HttpOnly, Secure, SameSite=Lax
- Brute force protection: rate limit login attempts per IP + email

## 14.2 Authorization

- Middleware rejects unauthenticated requests to admin routes
- Use cases enforce role permissions on every mutation
- Preview tokens: HMAC-signed, time-limited, scoped to single entity

## 14.3 Rate Limiting

Redis sliding window rate limits:

| Endpoint | Limit |
|---|---|
| Public search API | 60 req/min per IP |
| Contact form | 5 req/hour per IP |
| Admin login | 10 attempts/15 min per IP |
| Webhook ingest | 100 req/min per source |

## 14.4 Validation

- Zod validation on every external input boundary
- Domain validation for business invariants
- Reject unknown fields (strict schemas) on API routes

## 14.5 Sanitization

- Structured block content rendered via typed components — no `dangerouslySetInnerHTML` except in audited code blocks with syntax highlighting
- User-provided URLs validated against allowlist schemes (https, mailto)
- CSV/export outputs escaped

## 14.6 Secure Uploads

- Signed upload URLs expire in 15 minutes
- MIME type validated server-side on confirm (magic bytes, not just extension)
- Max file size enforced: 10MB images, 50MB documents (configurable)
- Uploaded files stored with Content-Disposition: attachment for non-image types
- No SVG uploads (XSS vector) unless sanitized server-side

## 14.7 Environment Variables

- Validated at startup via Zod schema in `config/env/`
- App fails fast on missing required secrets
- `.env` never committed; `.env.example` documents required keys without values
- Separate env files per environment (local, staging, production)

## 14.8 Secrets

- Production secrets in platform secret manager (Vercel env, Railway secrets)
- Rotation procedure documented in ops runbook
- Webhook HMAC secrets per integration source
- Database credentials use least-privilege roles (app role vs migration role)

## 14.9 Database Protection

- SSL required for production database connections
- Migration role separate from application role (app role: SELECT, INSERT, UPDATE; no DDL)
- Automated backups with 30-day retention
- No direct production database access except via break-glass procedure

---

# 15. Performance Philosophy

Performance is a **credibility signal**. A slow portfolio contradicts the message of engineering quality.

## 15.1 Server Rendering

- Default to React Server Components for all content pages
- HTML must contain meaningful content on first response (not empty shell)
- Streaming for long pages (case studies) with Suspense boundaries
- Parallel data fetching in RSC where entities are independent

**Why SSR over client fetch:** Recruiters on slow networks see content immediately. Search engines index full content without JavaScript execution.

## 15.2 Caching

Three-tier cache strategy:

| Tier | Technology | Content |
|---|---|---|
| **CDN / Edge** | Vercel Edge / Cloudflare | Static assets, ISR pages, media |
| **Application** | Redis | SiteConfig, navigation, entity by slug |
| **Database** | PostgreSQL query cache / indexes | Query plan optimization |

**Invalidation rule:** Content changes invalidate specific keys via outbox worker. Never rely on TTL alone for content freshness.

## 15.3 Image Optimization

- Next.js `Image` component with width/height to prevent CLS
- CDN-served variants: thumbnail (400px), medium (800px), large (1600px)
- WebP/AVIF format negotiation via CDN
- Focal point metadata for intelligent cropping (stored on MediaAsset)
- Lazy load below-fold images; priority load hero/above-fold

## 15.4 Code Splitting

- Automatic route-based splitting via Next.js
- `'use client'` boundary pushed to leaf components
- Terminal feature loaded as separate chunk — not in critical path for direct deep links
- Admin editor components dynamically imported per entity type

## 15.5 Lazy Loading

- Terminal shell: lazy loaded after initial homepage paint (intersection or idle callback)
- Architecture diagram viewer: lazy loaded on scroll into viewport
- Recharts admin analytics: dynamic import
- TipTap editor: admin-only bundle, never in public web bundle

## 15.6 Streaming

- Homepage streams featured sections as data resolves
- Case study pages stream sidebar relations after main content
- Loading skeletons match final layout dimensions (prevent CLS)

## 15.7 Edge Compatibility

- Public pages compatible with edge runtime where possible (no Node-only APIs in RSC data fetching)
- Search API and auth routes run on Node runtime (Redis, full Auth.js)
- Static assets served from edge CDN regardless

## 15.8 SEO

- Server-rendered metadata from SeoMetadata entity
- Canonical URLs on every page
- Open Graph and Twitter Card tags
- JSON-LD structured data (Person, Article, CreativeWork)
- Dynamic sitemap.xml generated from published entities
- robots.txt from SiteConfig

## 15.9 Accessibility

- WCAG 2.1 AA compliance target
- Terminal palette: ARIA combobox pattern, focus trap, keyboard navigation
- Skip to content link on every page
- Color contrast meets AA for all text
- `prefers-reduced-motion` disables non-essential animation
- All images require alt text before publish (enforced in domain rules when media referenced)
- Form fields have associated labels and error announcements

---

# 16. Future Roadmap

Architecture is designed so each future feature **composes existing primitives** without rewrites.

## 16.1 AI Assistant

**Vision:** Conversational interface over indexed content — "What projects used React?" → answers with links.

**Architecture support:**
- SearchService already indexes all entity text
- Public API route for chat (Phase 3) calls LLM with retrieved search documents as context (RAG)
- New module: `packages/core/assistant/` with port for LLM provider
- Terminal palette can host AI input mode as additional tab

**No architectural changes required to core content model.**

## 16.2 GitHub Sync

**Vision:** Automatic activity feed entries from commits, PRs, releases.

**Architecture support:**
- Webhook ingest pipeline exists (Worker → normalize → Activity entity)
- Idempotency via external event ID
- New adapter: `packages/core/activity/adapters/github/`

## 16.3 Blog

**Vision:** Article entity type already defined. Blog is a **view/filter** over published articles, not a new system.

**Architecture support:**
- `/articles` index with tag/date filters
- RSS feed generated from published articles (worker job)
- Optional `series` relation between articles

## 16.4 CLI

**Vision:** Command-line tool for admin operations — publish, reindex, seed, export.

**Architecture support:**
- Use cases callable from Node CLI without HTTP — same `packages/core`
- New package: `packages/cli/` composing core use cases
- Auth via API token (new token entity in database)

## 16.5 Mobile App

**Vision:** Native or React Native app for admin content management on mobile.

**Architecture support:**
- Public REST API (Phase 2) exposes same DTOs as web
- Admin API already structured as use case backed routes — extract to `apps/api`
- Mobile app consumes API; no separate business logic

## 16.6 Public API

**Vision:** Read-only REST API for published entities.

**Architecture support:**
- New app: `apps/api` or route namespace `/api/v1/public/`
- Rate limited, API key optional, returns same PublicDTOs as web
- OpenAPI spec generated from Zod schemas

## 16.7 Documentation Site

**Vision:** Full documentation tree with nested pages, sidebar nav, full-text search.

**Architecture support:**
- Documentation entity type with parent/child relations (adjacency list or materialized path)
- Rendered via MDX block pipeline
- Search indexes all doc pages
- Admin tree editor for doc hierarchy

## 16.8 Open Source

**Vision:** Open-source the platform for other engineers to self-host.

**Architecture support:**
- Modular monolith already isolates domain from deployment
- Environment-based config for all external services
- Seed scripts for demo content
- License and contribution docs (separate from architecture)

## 16.9 Multiple Themes

**Vision:** Admin-configurable color themes (dark/light/custom brand).

**Architecture support:**
- CSS custom properties in `packages/ui` theme tokens
- ThemeConfig in SiteConfig namespace
- No hardcoded colors in components — token references only

## 16.10 Localization (i18n)

**Vision:** Multi-language content for international recruiters.

**Architecture support:**
- Entity translation table: `(entity_type, entity_id, locale, field, value)`
- Public routes: `/en/projects/slug`, `/fr/projects/slug`
- Search indexes per-locale documents
- Admin editor shows locale tabs

**Deferred:** English-only at launch. Translation schema designed but not implemented until content exists in multiple languages.

## 16.11 YouTube Sync

**Vision:** Video entities auto-populated from YouTube channel uploads.

**Architecture support:** Ingest adapter pattern (same as GitHub). Webhook or scheduled poll → normalize to `Video` entity → publish → reindex. External ID idempotency prevents duplicates.

## 16.12 Newsletter

**Vision:** Email digest of recent activity and publishes.

**Architecture support:** Subscriber entity in database. Worker job composes digest from Activity + publish events. Email provider port in `packages/core/notifications/`. No newsletter content hardcoded — template strings in SiteConfig.

## 16.13 Open Source Showcase

**Vision:** Dedicated surface for open-source repositories with stats, README excerpts, and relation to projects.

**Architecture support:** `OpenSourceRepo` entity (or Project subtype) with relations to technologies and activities. Graph edges link OSS repos to portfolio projects that use them.

## 16.14 Interactive Documentation

**Vision:** Runnable code snippets, embedded diagrams, and collapsible sections in documentation.

**Architecture support:** TipTap block types extended (`RunnableCodeBlock`, `InteractiveDiagram`). Block renderer registry in `apps/web` — new block types add renderer + editor extension without schema migration for block JSON envelope.

## 16.15 Plugin System

**Vision:** Third-party extensions (custom block types, ingest sources, search rankers).

**Architecture support:** Port interfaces already define extension points (SearchService, ingest adapters, block renderer registry). Phase 3: plugin manifest loaded at worker startup. **Not built at launch** — ports exist so plugins do not require core rewrite.

## 16.16 Extension Principle

Every future feature must answer:

1. Which existing entity type does it use or extend?
2. Where is it edited in admin?
3. How does it enter the search index?
4. Which relations does it participate in?

If any answer is "new hardcoded UI" or "not searchable," the feature design is incomplete.

---

# 17. Non-Functional Requirements

## 17.1 Maintainability

- Modular monolith with enforced dependency boundaries
- Every entity type follows identical module checklist
- Code review required for all changes
- Architecture amendments via PR to this document
- Onboarding: read this doc, run local dev script, run test suite

**Target:** New contributor ships first PR within 2 days of onboarding.

## 17.2 Availability

- **Target:** 99.9% uptime for public site (~8.7 hours downtime/year)
- Health checks on web, admin, worker, database, Redis
- Automated restart on worker crash
- Database managed service with automatic failover (Neon)

## 17.3 Scalability

### Growth Stress Tests

Architecture must survive these concrete scenarios without redesign:

| Scenario | Expected behavior | Architectural mechanism |
|---|---|---|
| **100 projects** | Project index and search remain < 100ms p95 | Cursor pagination, indexed slug+status, search denormalization |
| **500 activities** | Activity feed paginates smoothly; no homepage slowdown | Feed is separate query, not embedded in homepage aggregate |
| **100 articles** | Full-text search returns relevant results < 100ms | Phase 1 Postgres FTS; Phase 2 Meilisearch at ~1000 docs |
| **1000+ media assets** | Media library usable; uploads don't block admin | Direct-to-storage upload, async variant generation, paginated grid |
| **5000+ entity relations** | Project detail loads related content < 500ms | Batch relation load, indexed `(source_type, source_id)`, pre-resolved DTO |
| **Multiple contributors** | No merge conflicts in content; role separation | Optimistic concurrency (`version` column), RBAC in use cases |
| **Thousands of search aliases** | Alias lookup does not degrade search | Aliases denormalized into search document at index time, not joined at query time |

If any scenario fails, the architecture is revised — not patched with frontend hacks.

| Dimension | Phase 1 capacity | Scale path |
|---|---|---|
| Content entities | 1,000 | Postgres indexing, search migration |
| Concurrent visitors | 1,000 | CDN caching, ISR |
| Admin users | 1–3 | RBAC ready |
| Media storage | 10 GB | Object storage scales horizontally |
| Search queries | 100 req/s | Redis rate limit + Meilisearch |

## 17.4 Reliability

- Outbox pattern ensures search/cache eventually consistent with database
- Job retries with exponential backoff (3 attempts)
- Dead letter queue for failed jobs with admin alert
- Database transactions for all multi-table mutations

## 17.5 Performance

| Metric | Target |
|---|---|
| LCP (p75) | < 2.5s |
| INP (p75) | < 200ms |
| CLS | < 0.1 |
| TTFB cached (p75) | < 200ms |
| Search latency (p95) | < 100ms |
| Admin save latency | < 500ms |

## 17.6 Security

See §14. Additional NFR: zero known critical vulnerabilities in dependencies (Dependabot/Renovate automated PRs).

## 17.7 Accessibility

WCAG 2.1 AA. Automated axe checks in CI on key routes. Manual keyboard audit before major releases.

## 17.8 Developer Experience

- Single command local dev: `pnpm dev` starts web, admin, worker, Postgres, Redis, MinIO via Docker Compose
- Hot reload on all apps
- Typed environment variables with startup validation
- Entity scaffolding generator: `pnpm generate:entity Project`
- CI feedback within 10 minutes

## 17.9 Observability

- Structured logging (pino) with request correlation
- Sentry error tracking with release tags
- Basic metrics: request latency, error rate, queue depth, search latency
- Uptime monitoring on production URLs (external ping)

---

# 18. Engineering Principles

This is the **engineering manifesto** for SamyaakOS. Every contributor follows these principles.

## 18.1 Readable Code

- Code is read 10× more than written
- Prefer clear names over comments explaining unclear names
- Functions do one thing; files stay under 300 lines (guideline, not dogma)
- Module structure is identical across entity types — predictability reduces read time

## 18.2 Self-Documenting Code

- Types document shape; domain methods document behavior
- `PublishProjectUseCase` is self-explanatory — no need for a comment saying "this publishes a project"
- Enums and union types over magic strings

## 18.3 Minimal Comments

- Comment **why**, not **what**
- Comments explain non-obvious business rules, regulatory constraints, or performance trade-offs
- No commented-out code in main branch
- No JSDoc on every function — only on public package APIs

## 18.4 Explicit Architecture

- No hidden magic: no auto-discovery decorators, no implicit ORM cascades without documentation
- Data flow traceable from route → use case → repository → database
- Dependencies flow inward; enforced by lint rules

## 18.5 Strong Typing

- TypeScript `strict: true` everywhere — no exceptions across apps and packages
- **`any` is prohibited.** Use `unknown` with narrowing, generics, or typed DTOs. No `eslint-disable` for `@typescript-eslint/no-explicit-any`
- Never disable lint rules to ship faster
- Never bypass the type system with unchecked casts (`as Foo`) unless at a validated boundary with immediate narrowing
- Never ignore compiler warnings — warnings are merge-blocking in CI
- DTOs at every layer boundary
- Domain entities are typed classes or branded types, not raw records
- Zod schemas at boundaries; infer types from schemas — do not duplicate type definitions manually

## 18.6 No Duplicated Logic

- Business rule appears exactly once: in domain rules
- Validation schema reused between API route and admin form via shared Zod schema in `packages/shared`
- If duplication appears three times, extract to shared primitive (rule of three)

## 18.7 No Hardcoded Content

The following are **prohibited in application source** (`apps/*`, and public-facing `packages/ui`):

- Content strings (hero text, taglines, bios)
- Project information, featured item lists, homepage sections
- Navigation items, footer links, social URLs
- Entity IDs, slugs used as constants, hardcoded URLs to content pages
- Search commands, suggestion lists, alias maps
- SEO titles and descriptions

All of the above originate from the database via use cases. See §11.1 No-Hardcoding Inventory.

## 18.8 Modularity

- One entity type = one core module
- Cross-module imports only through published index
- New features add modules; they do not modify unrelated modules

## 18.9 Reusability

- Shared UI in `packages/ui`
- Shared validation in `packages/shared`
- Shared domain primitives in `shared-kernel`
- App-specific presentation stays in apps

## 18.10 Consistency

- One way to publish content (state machine)
- One way to validate input (Zod)
- One way to handle errors (AppError hierarchy)
- One way to index search (SearchDocument mapper per entity)
- Deviations require ADR

## 18.11 Long-Term Thinking

- Write code for the maintainer five years from now
- Prefer boring, proven technology over trendy alternatives
- Design for extension: new entity types, new search backend, new integrations
- Avoid "temporary" hacks without a tracked issue to remove them

---

# 19. Definition of Done

A feature is **production-ready** only when all criteria below are satisfied.

## 19.1 UX Gate

> Can a recruiter understand this feature within 10 seconds?

Checklist:

- [ ] Primary action/outcome is visible without terminal
- [ ] No hidden-only interactions
- [ ] Readable typography and clear hierarchy
- [ ] Works with keyboard and mouse
- [ ] Loading and error states are user-friendly

## 19.2 Engineering Gate

> Can this feature be expanded one year later without major refactoring?

Checklist:

- [ ] Follows module structure (domain, use cases, repository, dto)
- [ ] Business logic in core, not in UI
- [ ] Typed DTOs at boundaries
- [ ] Domain rules have unit tests
- [ ] Use case has happy path + primary failure path tests
- [ ] No new dependency boundary violations

## 19.3 CMS Gate

> Can this feature be modified through admin without source code changes?

Checklist:

- [ ] All visible content stored in database
- [ ] Admin CRUD exists for all editable fields
- [ ] Publish/draft workflow supported (if public-facing)
- [ ] No new hardcoded strings in `apps/web`
- [ ] Relations editable via admin relation picker (if entity participates in graph)
- [ ] Search indexer registered and tested

## 19.4 Testing Readiness

- [ ] Domain unit tests pass
- [ ] Use case tests pass
- [ ] Repository integration test (if new queries)
- [ ] E2E test for critical path (if user-facing flow)
- [ ] No decrease in overall test coverage

## 19.5 Documentation

- [ ] This architecture doc amended if architectural boundaries changed
- [ ] ADR added if significant technology decision made
- [ ] Admin help text or field descriptions for new entity fields

## 19.6 Performance

- [ ] No measurable LCP regression on affected pages
- [ ] Client JS bundle size reviewed (no admin code in web bundle)
- [ ] Images use optimized variants
- [ ] N+1 queries eliminated (batch loading where needed)

## 19.7 Accessibility

- [ ] Keyboard navigable
- [ ] Screen reader tested on primary flow
- [ ] Color contrast verified
- [ ] `prefers-reduced-motion` respected (if motion added)

## 19.8 Maintainability

- [ ] Code reviewed by at least one other engineer (or self-review checklist for solo maintainer)
- [ ] No TODO without linked issue
- [ ] Entity scaffolding updated if new entity type added

## 19.9 Implementation Review Gate

> Would a Staff Engineer approve this code in a production SaaS codebase?

Complete [Appendix E](#appendix-e-implementation-pre-merge-checklist) before merge. Minimum bar:

- [ ] No `any`, no disabled lint rules, no ignored compiler warnings
- [ ] No hardcoded content, IDs, URLs, or navigation (§21.3)
- [ ] Business logic in use cases/domain — not in components or hooks
- [ ] Single validation schema per boundary — not duplicated
- [ ] Files under ~300 lines; split if larger unless justified
- [ ] Empty, loading, error, and permission states handled
- [ ] Admin edit path exists for every new public surface (CMS Gate)
- [ ] Search indexer wired if new entity type (Search Gate)
- [ ] Implementation self-review completed (§21.14)

---

# 20. Architectural Decision Records

Each ADR follows: **Problem → Possible Solutions → Selected → Reasoning → Trade-offs → Future Impact**.

Full expanded ADRs live in `docs/adr/` as the project grows. Summaries below are binding.

---

### ADR-001: Data-First Platform Identity

**Problem:** Personal portfolios decay when content lives in source code. At 100 projects, every homepage update requires a developer.

**Possible solutions:**
- Static site (MDX in repo) — simple, git-versioned, developer-friendly
- Webflow/Squarespace — fast, no engineering, no graph/search control
- External headless CMS — managed editing, generic content model
- Owned database + admin (selected) — full control of graph, search, versioning

**Selected:** Owned PostgreSQL + admin dashboard as the product's operating system.

**Reasoning:** SamyaakOS must dogfood engineering values: structured data, relations, search, versioning, activity. External tools cannot model the content graph or terminal search integration without heavy customization — at which point we are building a CMS anyway.

**Trade-offs:** 3–6 months additional upfront work vs static site. Pays back on first content change without deploy.

**Future impact:** Same database supports public API, GitHub sync, AI retrieval, and multi-contributor editing without migration.

---

### ADR-002: Modular Monolith

**Problem:** Architecture must support 100k+ LOC and multiple contributors without ops burden of distributed systems.

**Possible solutions:**
- Microservices — independent scaling, team autonomy
- Single unstructured codebase — fast start, becomes unmaintainable
- Modular monolith (selected) — bounded modules, single deploy, extraction-ready ports

**Selected:** Modular monolith with `packages/core` domain modules and strict dependency DAG.

**Reasoning:** Single-tenant portfolio will never need independent service scaling. Module boundaries provide 80% of microservices' organizational benefits at 20% of operational cost.

**Trade-offs:** Cannot scale search worker independently of web without later extraction. Acceptable — worker is already separate process.

**Future impact:** `SearchService`, repositories, and ingest adapters can become HTTP services if needed — ports already defined.

---

### ADR-003: Separate Web and Admin Apps

**Problem:** Admin editors, auth, and TipTap bundles bloat public visitor JS. Auth code in public app increases attack surface.

**Possible solutions:**
- Single Next.js app with `/admin` route group — one deploy, shared config
- Separate apps (selected) — isolated bundles, separate domains possible
- Admin as entirely separate framework — inconsistent UX

**Selected:** `apps/web` and `apps/admin` as separate Next.js deployables sharing `packages/core`.

**Reasoning:** Public LCP is a credibility signal. Shipping TipTap, auth, and admin form logic to recruiters is unacceptable. Separate deploy also allows admin on private subdomain/VPN later.

**Trade-offs:** Duplicated Next.js config (mitigated by `packages/config`). Two preview URLs per PR. Worth it.

**Future impact:** `apps/api` adds a third deployable without touching existing apps.

---

### ADR-004: PostgreSQL as Heart of System

**Problem:** Content is a relational graph (projects → skills → activities → articles). Need integrity, query flexibility, and search at launch without extra infrastructure.

**Possible solutions:**
- MongoDB — flexible schema, weak relational integrity for graph
- SQLite — simple, insufficient for concurrent admin + worker + web production
- PostgreSQL (selected) — relational graph, JSONB, FTS, pg_trgm

**Selected:** PostgreSQL 16+ as sole system of record.

**Reasoning:** `entity_relations` with FK constraints is the content graph. JSONB handles block content flexibility. Built-in FTS eliminates Meilisearch dependency at launch.

**Trade-offs:** Schema migrations on every structural change. PostgreSQL FTS relevance inferior to Meilisearch at scale — mitigated by SearchService port migration path.

**Future impact:** Read replicas, partitioning, and materialized views available without changing application architecture.

---

### ADR-005: Entity Search — Commands Are Aliases

**Problem:** Terminal navigation must stay in sync with hundreds of content items. Command registries in code always drift.

**Possible solutions:**
- Hardcoded `commands.ts` — simple, always drifts
- Shell parser (`open projects/satya`) — aesthetic, excludes recruiters
- Unified entity search index (selected) — palette is search UI
- Algolia — excellent, external cost and dependency

**Selected:** All discoverable items — projects, skills, activities, navigation actions, resume sections — indexed as `SearchDocument`. Commands are `SearchAlias` or `NavigationAction` rows.

**Reasoning:** Terminal is the primary navigation surface. One search pipeline powers palette, search page, relation picker in admin, and future AI context retrieval.

**Trade-offs:** Indexer must run on every publish. Eventual consistency (1–5s) via outbox. Acceptable.

**Future impact:** Meilisearch adapter swap at ~1000 documents. Terminal UI unchanged.

---

### ADR-006: Content Graph via entity_relations

**Problem:** Visitors viewing Project Satya should discover Ethereum, hackathon activity, related articles, and demo video without manual curation on each page template.

**Possible solutions:**
- Tags only — weak evidence, no typed semantics
- Embedded ID arrays on project row — no FK integrity, N+1 queries
- Join table with typed relations (selected) — graph queries, admin picker, search denormalization

**Selected:** `entity_relations` table with typed, directional edges. Canonical relation vocabulary (§11.2).

**Reasoning:** Relations encode **evidence**, not just categorization. Admin relation picker and `GetProjectWithRelations` use case make graph maintenance scalable at 100 projects × 10 edges each.

**Trade-offs:** More admin UX complexity than tags alone. Relation type enum requires ADR to extend. Correct trade for engineering portfolio.

**Future impact:** Graph powers related-content recommendations, search boosting, and API graph endpoints.

---

### ADR-007: Transactional Outbox (Not Event Sourcing)

**Problem:** Publish must update database AND search index AND cache AND activity feed atomically from user's perspective.

**Possible solutions:**
- Dual write in use case — simple, inconsistent on partial failure
- Event sourcing — full audit, massive complexity
- Transactional outbox (selected) — DB commit + async worker
- Synchronous index update in request — slow publish, timeout risk

**Selected:** Outbox table written in same transaction as entity update. Worker processes side effects.

**Reasoning:** Guarantees at-least-once side effect delivery. Simpler than event sourcing — revision tables already provide content audit.

**Trade-offs:** 1–5 second delay before search reflects publish. Second deployable (worker). We accept both — simpler than event sourcing, more reliable than dual write.

**Future impact:** Outbox handlers add new side effects (sitemap, RSS, webhooks) without changing publish use case.

---

### ADR-008: Drizzle ORM

**Problem:** Need typed data access without hidden query behavior at 100k LOC.

**Possible solutions:** Prisma (magic queries), Kysely (SQL-first, less migration tooling), Drizzle (selected), raw SQL.

**Selected:** Drizzle ORM + Drizzle Kit migrations.

**Reasoning:** Explicit queries match team readability standards. Lightweight. Easy raw SQL escape for graph batch queries.

**Trade-offs:** Manual relation loading. More boilerplate than Prisma. Better debuggability.

**Future impact:** Stable — ORM choice rarely changes mid-project; Drizzle sufficient at scale.

---

### ADR-009: Terminal as Palette, Not Shell

**Problem:** Terminal aesthetic must not sacrifice recruiter usability or CMS Gate.

**Selected:** Raycast/Spotlight combobox over `SearchService`. No grammar. No `ls`, `cd`, `open`.

**Trade-offs:** Less hacker roleplay. Correct for stated audience priorities.

**Future impact:** Optional "power user" keyboard shortcuts (g p → projects index) may be added as NavigationActions, still not a shell.

---

### ADR-010: BullMQ Worker (Not Vercel Cron Only)

**Problem:** Publish side effects, scheduled publishing, media variants, and GitHub ingest need reliable background processing.

**Possible solutions:** Vercel cron (limited, no persistent consumer), pg-boss (Postgres-only, simpler ops), BullMQ + Redis (selected).

**Selected:** BullMQ on Redis, separate worker process.

**Reasoning:** Retry with backoff, delayed jobs for scheduled publish, dead letter queue. pg-boss viable alternative if Redis removed — BullMQ chosen for job visibility tooling.

**Trade-offs:** Redis dependency + second deployable. Required for reliability on serverless-hosted apps.

**Future impact:** Worker scales horizontally by adding consumer instances.

---

### ADR-011: Structured Block Content (TipTap JSON)

**Problem:** Case studies embed code, diagrams, project cards, and callouts. Plain markdown cannot express typed embeds safely.

**Selected:** TipTap editor → ProseMirror JSON → typed block renderer on public site.

**Trade-offs:** Editor development cost. Rich embed model justifies it for engineering case studies.

**Future impact:** Block types extend via registry — new embed types without schema migration for block JSON.

---

### ADR-012: Auth.js Session Cookies (Admin Only)

**Problem:** Single admin user needs secure, simple authentication without external vendor.

**Selected:** Auth.js, HttpOnly session cookie, Argon2id password hashing, Redis session store.

**Trade-offs:** Auth.js edge-case complexity. No 2FA at launch — add via Auth.js provider later.

**Future impact:** RBAC extends via session role claim without architecture change.

---

# 21. Implementation Standards

This section is **binding on all code** written for SamyaakOS. Architecture (§1–§20) defines *what the system is*. This section defines *how code must behave*.

From this point forward, every implementer acts as the **Lead Engineer responsible for maintaining this project for five years**. Do not optimize for finishing quickly. Optimize for a codebase experienced engineers enjoy working on.

## 21.1 Implementation Philosophy

When multiple implementations are possible, choose the one that is **easiest to maintain one year from now** — not fastest to write today.

Evaluate every implementation against:

| Criterion | Question |
|---|---|
| **Maintainability** | Can a new engineer modify this safely in six months? |
| **Scalability** | Does this work at 100 projects, 1000 activities, thousands of media assets? |
| **Readability** | Is intent obvious without comments? |
| **Developer Experience** | Does local dev and testing remain straightforward? |
| **Performance** | Does this avoid N+1, bundle bloat, and unnecessary client JS? |
| **Extensibility** | Does adding a new entity type follow the same pattern? |

**Never implement the fastest solution.** Implement the solution that best balances the above.

The finished project must feel **handcrafted** — like a professionally maintained SaaS application, not generated output. Every file has a clear purpose. Every abstraction solves a demonstrated problem.

## 21.2 Code Quality

### Required characteristics

- Resembles a **professionally maintained SaaS codebase** — consistent patterns, predictable structure, no surprises
- **Explicit architecture** over hidden complexity — traceable data flow, no magic
- **Readability over cleverness** — boring code is good code

### Prohibited patterns

| Anti-pattern | Why |
|---|---|
| Repetitive boilerplate across entity types | Use codegen scaffold + shared primitives |
| Giant files (>300 lines) | Split by responsibility; one reason to change per file |
| Deeply nested components (>3 levels without extraction) | Extract named subcomponents |
| Unnecessary wrappers that pass props through unchanged | Delete the wrapper |
| Abstractions used once | Inline until rule of three applies |
| "God" hooks that fetch, validate, and transform | Hooks are UI behavior only; use cases own logic |
| "God" components that fetch and render and handle errors | Split: server facade → presentational component |

## 21.3 General Rules (Non-Negotiable)

**TypeScript & lint**

- Strict TypeScript everywhere
- Never use `any`
- Never disable lint rules
- Never bypass the type system
- Never ignore compiler warnings

**Duplication**

- Never duplicate business logic — domain rules are single source
- Never duplicate validation — one Zod schema per boundary, shared from `packages/shared`
- Never duplicate configuration — env schema once in `config/env/`

**Hardcoding — prohibited in `apps/*`**

- Never hardcode content, IDs, URLs, project information
- Never hardcode homepage content, navigation, footer, social links
- Never hardcode search commands, suggestions, or aliases

Everything public originates from the database via use cases. See §11.1.

## 21.4 Comments

- Code must be **self-documenting** via naming and types
- Do not generate unnecessary comments
- Only comment where **business intent** cannot be understood from implementation
- Comment **why**, never **what**
- No commented-out code on main branch
- JSDoc only on **public package exports** in `packages/*/index.ts`

## 21.5 File Organization

Every file has **one responsibility**.

```
✓  publish-project.ts          — one use case
✓  project.repository.ts      — one repository
✓  ProjectCard.tsx              — renders one DTO shape
✗  project-utils.ts             — catch-all helpers
✗  misc.ts                      — undefined ownership
```

**Rules:**

- Feature-based organization under `apps/*/features/` and `packages/core/<entity>/`
- Business logic in `packages/core` — never in `apps/*/components/`
- API/route handlers delegate to use cases in ≤15 lines — no business logic in routes
- Database logic only in `packages/db` — never in apps or core
- Reusable utilities in `packages/shared` — only when used by 2+ modules
- No circular dependencies — enforced by ESLint boundary rules
- Avoid tight coupling — modules import published `index.ts` only

**File size:** Target ≤300 lines. Exceed only with justification in PR description (e.g., generated schema file, exhaustive test fixture).

## 21.6 Components

Components must be: **reusable, composable, predictable, accessible, small, well-named.**

| Rule | Detail |
|---|---|
| No business logic | Components receive DTOs and callbacks — they do not call repositories or encode publish rules |
| Presentation vs behavior | Visual components pure; behavior in hooks or server facades |
| Server Components default | Client Components only when interactivity or browser APIs required |
| Props explicit | Typed props interface; no sprawling `data: any` or anonymous object blobs |
| Accessibility built-in | Semantic HTML, ARIA where needed, keyboard support |
| Depth limit | If JSX nesting exceeds 3 levels, extract a named child component |

**Example separation:**

```
ProjectPage (RSC)           → calls getPublishedProject(slug) server facade
ProjectDetailView (RSC)     → receives PublicProjectDTO, renders layout
ProjectRelationSection      → receives relationBundle, renders grouped links
RelationGroup               → receives typed relation list, renders list
```

Business rules never appear in `ProjectDetailView`. Publish status never checked in UI — use case returns `null` for unpublished slugs.

## 21.7 Hooks

Hooks encapsulate **reusable UI behavior only**.

| Appropriate | Inappropriate |
|---|---|
| `useDebouncedValue` | `usePublishProject` (business workflow) |
| `useCommandPalette` (open/close/keyboard) | `useProjectWithRelations` (data fetching — use RSC or TanStack Query + API) |
| `useMediaQuery` | `useValidateProjectForm` (validation — Zod + form library) |

**Rules:**

- Hooks never become miniature services
- One hook, one concern — no unrelated responsibilities bundled
- Data fetching hooks only on client where RSC is impossible; prefer server facades

## 21.8 State Management

Use the **smallest amount of state necessary**.

| State type | Where |
|---|---|
| Server/durable state | PostgreSQL — single source of truth |
| Server-fetched view state | RSC props (default) or TanStack Query (client refetch) |
| URL state | Search params for filters, pagination |
| Ephemeral UI state | `useState` local to component (modal open, input value) |
| Cross-route UI state | Context sparingly — terminal dock state only at launch |

**Prohibited:**

- Duplicated state (same data in Context and TanStack Query)
- Global client store for business entities
- Persisting content in localStorage/sessionStorage (except UX flags like boot-sequence seen)

## 21.9 Database (Implementation Rules)

- Every public display field maps to a database column or JSONB path — traceable in admin
- Repositories return domain entities — not UI shapes, not raw `Record<string, unknown>`
- Migrations forward-only; never edit applied migrations
- Queries parameterized — no string interpolation
- Soft delete by default; hard delete only via explicit admin action with reference check
- Optimistic concurrency via `version` column on admin saves

**Admin pairing rule:** If a migration adds a public field, the same PR adds admin editor field. No exceptions.

## 21.10 Search (Implementation Rules)

- Search never depends on hardcoded commands or static suggestion arrays
- Every publishable entity type exports `toSearchDocument()` — CI enforced
- Publish outbox triggers reindex — never manual "remember to reindex" in route handler
- Draft entities never indexed
- Aliases and tags included in index payload at index time — not joined at query time
- Search API rate-limited; errors return user-safe messages

**Search Gate (merge-blocking):** New entity type without indexer = incomplete feature.

## 21.11 Admin Dashboard (Implementation Rules)

For every public feature, PR author must answer **"Where is this edited?"**

| Public surface | Required admin surface |
|---|---|
| Project detail page | Project editor + relations panel + preview |
| Homepage hero | HomepageConfig editor |
| Boot sequence | BootSequenceConfig editor |
| Terminal suggestions | SearchSuggestionConfig editor |
| Navigation link | NavigationConfig or NavigationAction editor |

If no admin surface exists, **redesign the feature** — do not merge.

Admin and public share use cases — admin never bypasses domain rules with direct repository access from components.

## 21.12 Error Handling

Handle every failure mode explicitly:

| Failure | Required behavior |
|---|---|
| **Validation** | Inline field errors in admin; structured 400 from API |
| **Not found** | Public 404 page from SiteConfig copy; no stack trace |
| **Permission** | 403 with safe message; redirect to login in admin |
| **Network** | Retry affordance in client; graceful degradation |
| **Empty state** | CMS-driven empty copy — never blank screen |
| **Loading** | Skeleton matching final layout dimensions (prevent CLS) |
| **Internal error** | Log full detail server-side; expose generic message client-side |

Never expose stack traces, SQL errors, internal IDs, or file paths to public users.

Use `AppError` hierarchy (§9.10) — do not throw raw `Error` from use cases.

## 21.13 Accessibility (Implementation)

Every interaction **keyboard accessible**. Non-negotiable requirements:

- Semantic HTML (`nav`, `main`, `article`, `button` — not div-onClick for actions)
- Terminal palette: ARIA combobox pattern, focus trap, arrow key navigation
- Visible focus states on all interactive elements
- Color contrast WCAG 2.1 AA minimum
- All images require `alt` text — enforced in domain rules when media attached
- Animations respect `prefers-reduced-motion`
- Skip-to-content link in root layout
- Form errors announced to screen readers

Automated axe checks in CI on homepage, project detail, search palette, and admin login.

## 21.14 Performance (Implementation)

- **Server Components** for all content pages unless interactivity requires client
- **Lazy load** terminal shell, diagram viewers, admin TipTap editor — not critical path
- **Images:** Next.js `Image`, CDN variants, explicit dimensions
- **Minimize client JS:** push `'use client'` boundary to leaves
- **No unnecessary re-renders:** stable callbacks, avoid inline object literals in deps
- **No unnecessary requests:** batch relation loads in use case; no component-level fetch cascades
- **Perceived performance:** skeletons, optimistic UI only in admin saves — not on public publish path

## 21.15 Security (Implementation)

- Validate all input with Zod at boundary — never trust client
- Sanitize structured content through typed block renderers — no raw HTML injection
- Admin routes protected by middleware + use case authorization
- Upload: signed URLs, MIME validation on confirm, size limits
- Secrets in env only — never in source, never in client bundle
- Rate limit public search and contact endpoints
- CSRF protection on admin mutations
- Dependabot/Renovate enabled — critical CVEs patched within 7 days

## 21.16 Testability

Architect every module for **independent testing**:

| Layer | Test type | Isolation |
|---|---|---|
| Domain rules | Unit | Pure functions, no I/O |
| Use cases | Unit | Mocked repository ports |
| Repositories | Integration | Testcontainers Postgres |
| API routes | Contract | HTTP against test app |
| Critical journeys | E2E | Playwright |

**Rules:**

- Dependencies explicit via constructor injection or factory — no hidden globals
- Deterministic behavior — no `Date.now()` in domain without injectable clock
- No tight coupling — mock ports, not concrete repositories, in use case tests
- New domain invariant = new unit test in same PR

## 21.17 Scalability (Implementation)

Assume eventual scale:

| Content | Scale target | Implementation constraint |
|---|---|---|
| Projects | 100+ | Cursor pagination; batch relation load |
| Activities | 1000+ | Feed paginated; not loaded on homepage wholesale |
| Articles | 100+ | FTS index; ISR on detail pages |
| Videos | 100+ | Embed metadata only; no video bytes in DB |
| Media assets | 1000+ | Direct upload; paginated library; async variants |

If an implementation loads unbounded lists into memory or renders unbounded arrays without pagination, it will be rejected in review.

## 21.18 Prohibited AI-Generated Code Smells

Reviewers reject code that exhibits:

- Identical CRUD copy-paste across entity types without scaffold generation
- Over-generic `BaseEntityEditor`, `BaseRepository`, `BaseService` inheritance hierarchies
- Utility files with unrelated functions (`formatDate` next to `validateSlug` next to `fetchAPI`)
- Comments describing obvious code (`// increment counter`)
- Empty catch blocks or swallowed errors
- `@ts-ignore` or `@ts-expect-error` without linked issue
- Placeholder implementations merged to main (`TODO: implement later` in production path)

## 21.19 Implementation Self-Review

Before marking any PR ready, author completes Appendix E and answers:

1. **Would a Staff Engineer approve this?**
2. **Is there unnecessary complexity?** Can it be simplified?
3. **Is every abstraction justified?** Rule of three met?
4. **Can another engineer understand this immediately?**
5. **Is the codebase consistent** with adjacent modules?
6. **Is anything duplicated?** Validation, types, fetch logic?
7. **Could this become a maintenance burden** at 100 projects?

If any answer is unsatisfactory, revise before requesting review.

## 21.20 Craftsmanship Standard

The final codebase should be **indistinguishable from one built by an experienced engineering team** — capable of becoming a widely admired open-source project.

Every feature integrates naturally with: database → admin → search → relations → public display.

Every decision makes future development **easier**, not harder.

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| **Entity** | First-class content object with type, slug, lifecycle, and database row |
| **Use Case** | Application service orchestrating one user intent |
| **Port** | Interface defined by core; implemented by infrastructure adapter |
| **DTO** | Data Transfer Object — serializable shape crossing layer boundaries |
| **SearchDocument** | Denormalized index payload representing an entity in search |
| **Outbox Event** | Reliable async event written atomically with entity mutation |
| **Content Graph** | Network of typed entity relations enabling automatic related-content discovery |
| **Relation Bundle** | Pre-resolved set of related entities returned in a PublicDTO |
| **Search Alias** | Alternative string mapped to an entity for discovery ("eth" → Ethereum) |
| **NavigationAction** | CMS-driven quick destination indexed as a searchable entity |
| **UX Gate** | Feature understandable by recruiter in 10 seconds |
| **CMS Gate** | Feature editable via admin without source code changes |
| **Engineering Gate** | Feature expandable in one year without major refactoring |

---

## Appendix B: Entity Registration Checklist

Adding a new entity type requires completing ALL items:

1. [ ] Domain module: entity, rules, errors
2. [ ] Repository port and database implementation
3. [ ] Use cases: CRUD, publish, list (public + admin)
4. [ ] Search document mapper and indexer hook
5. [ ] Admin: list view, editor, validation
6. [ ] Public: index route (if applicable), detail route
7. [ ] NavigationConfig registration
8. [ ] Tests: domain, use case, repository integration
9. [ ] SEO metadata support
10. [ ] Documentation update if architectural boundaries affected

---

## Appendix C: Document Hierarchy

| Document | Status | Relationship |
|---|---|---|
| `01_ARCHITECTURE.md` | **This document — authoritative** | Root constitution |
| `02_DOMAIN_MODEL.md` | Planned | Must conform to §7, §11 |
| `03_DATABASE.md` | Planned | Must conform to §11 |
| `04_API.md` | Planned | Must conform to §8, §9 |
| `05_ADMIN.md` | Planned | Must conform to §13 |
| `06_FRONTEND.md` | Planned | Must conform to §10 |
| `07_SEARCH.md` | Planned | Must conform to §12 |
| `08_OPERATIONS.md` | Planned | Must conform to §14, §17 |
| Implementation code | All PRs | Must conform to §21; checklist in Appendix E |

---

## Appendix D: Architecture Self-Review

This review was performed against the document as if by a Staff Engineer joining cold. Findings and resolutions are recorded here.

### Can this architecture survive five years?

**Yes**, with stated migration paths: Meilisearch at ~1000 docs, read replicas if needed, worker horizontal scaling. Modular monolith avoids distributed systems rot. Revision history and migrations support content archaeology.

**Risk acknowledged:** TipTap block content may require migration tooling if editor changes. Mitigation: block JSON is versioned; renderer supports multiple schema versions.

### Can another engineer understand it?

**Yes**, if they read this document first. Constitutional design order (admin → data → search → relations → display) gives a clear mental model. Entity registration checklist makes extension predictable.

**Improvement applied:** Content graph example (Project Satya) grounds abstract relation talk in concrete product behavior.

### Is every major decision justified?

**Yes.** ADRs now include rejected alternatives and trade-offs. §4.4 lists patterns explicitly not built and why.

### Hidden bottlenecks identified

| Bottleneck | Mitigation in doc |
|---|---|
| N+1 relation loading on project pages | Pre-resolved DTO in use case, batch IN queries |
| Search degradation at scale | Phase 2 Meilisearch, aliases denormalized at index time |
| Admin bundle size | Separate `apps/admin` deployable |
| Publish request timeout | Outbox — side effects async |
| Media library at 1000+ assets | Direct upload, paginated grid, async variants |

### Unnecessary abstractions removed or avoided

- No event sourcing (revision tables sufficient)
- No CQRS split (search index is the read model)
- No GraphQL layer
- No command parser
- `SearchService` port retained — **justified** because backend swap is planned and terminal/admin/public all consume search

### Duplicated responsibility check

| Concern | Single owner |
|---|---|
| Business rules | `packages/core/domain` |
| Publish side effects | Outbox worker only |
| Search indexing | Indexer via outbox only — not inline in use case AND worker |
| Validation shape | Zod at boundary once, shared schema |
| Relation resolution | Use case — not UI hooks, not repository returning UI shapes |

### Simplifications applied in this revision

1. Commands demoted from software concept to search aliases — one system instead of two
2. Explicit "did not build" list prevents pattern creep
3. Growth stress tests (§17.3) replace vague scalability claims with concrete numbers
4. Admin-first workflow order documented as mandatory sequence

### Verdict

Architecture is **appropriate for SamyaakOS** — not generic startup boilerplate. It is heavier than a static portfolio and deliberately so. Complexity budget spent on: content graph, search index, admin CMS, and outbox — the four pillars that differentiate this product.

Implementation standards (§21) extend this review to every pull request via Appendix E.

---

## Appendix E: Implementation Pre-Merge Checklist

Complete before every pull request. Copy into PR description.

### Type Safety & Lint

- [ ] Strict TypeScript — zero `any`, zero `@ts-ignore`, zero disabled lint rules
- [ ] Zero compiler warnings
- [ ] Types inferred from Zod schemas where applicable — not duplicated manually

### Architecture & Layering

- [ ] Business logic in `packages/core` (domain + use cases) — not in components, hooks, or route handlers
- [ ] UI components receive DTOs — do not call repositories or encode publish/status rules
- [ ] Route handlers delegate to use cases in ≤15 lines
- [ ] No circular dependencies; imports from module `index.ts` only

### Content & CMS

- [ ] No hardcoded content, IDs, URLs, navigation, or search suggestions in `apps/web`
- [ ] Admin editor exists for every new public field or surface
- [ ] Relations editable via relation picker (if entity participates in graph)

### Search

- [ ] New entity types export `toSearchDocument()` and have indexer tests
- [ ] Publish triggers reindex via outbox — not ad hoc in route handler

### Validation & Errors

- [ ] Single shared Zod schema per boundary — not duplicated in form and API
- [ ] Empty, loading, error, and permission states implemented
- [ ] Public errors are safe — no stack traces or internal details

### Quality & Craft

- [ ] Files ≤300 lines (or justified in PR)
- [ ] No unnecessary wrappers, abstractions, or deeply nested JSX
- [ ] No repetitive copy-paste — uses shared primitives or codegen
- [ ] Comments only where business intent is non-obvious
- [ ] Naming is self-documenting

### Accessibility & Performance

- [ ] Keyboard accessible; semantic HTML; visible focus states
- [ ] `prefers-reduced-motion` respected for any new animation
- [ ] Server Components used unless client interactivity required
- [ ] No N+1 queries; relations batch-loaded in use case
- [ ] Images use optimized variants with dimensions

### Security

- [ ] All input validated server-side — client validation is UX only
- [ ] Admin mutations authorized in use case, not UI-only
- [ ] No secrets in source or client bundle

### Tests

- [ ] Domain rules unit tested
- [ ] Use case happy + failure path tested
- [ ] Repository integration test if new queries added

### Gates

- [ ] UX Gate (§19.1)
- [ ] Engineering Gate (§19.2)
- [ ] CMS Gate (§19.3)
- [ ] Search Gate (§21.10) — if applicable
- [ ] Implementation Review Gate (§19.9)

---

*SamyaakOS: the engineering work is always the hero. The terminal helps visitors navigate; the database ensures everything stays maintainable.*

