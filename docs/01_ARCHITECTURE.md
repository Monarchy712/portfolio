# SamyaakOS — System Architecture

**Document:** `01_ARCHITECTURE.md`  
**Status:** Constitutional — all implementation must conform to this document  
**Audience:** Engineers joining or contributing to SamyaakOS  
**Last updated:** 2026-06-29  

---

## Table of Contents

1. [Purpose of This Document](#1-purpose-of-this-document)
2. [Product Vision & Non-Negotiables](#2-product-vision--non-negotiables)
3. [Architectural Principles](#3-architectural-principles)
4. [System Context](#4-system-context)
5. [High-Level Architecture](#5-high-level-architecture)
6. [Repository & Module Structure](#6-repository--module-structure)
7. [Domain Model](#7-domain-model)
8. [Data Architecture](#8-data-architecture)
9. [Content Lifecycle & Publishing](#9-content-lifecycle--publishing)
10. [Search Architecture](#10-search-architecture)
11. [Public Frontend Architecture](#11-public-frontend-architecture)
12. [Terminal & Command Palette Architecture](#12-terminal--command-palette-architecture)
13. [Admin Dashboard Architecture](#13-admin-dashboard-architecture)
14. [API & Integration Layer](#14-api--integration-layer)
15. [Authentication & Authorization](#15-authentication--authorization)
16. [Media & Asset Management](#16-media--asset-management)
17. [Activity Feed & Timeline](#17-activity-feed--timeline)
18. [SEO, Metadata & Discoverability](#18-seo-metadata--discoverability)
19. [Performance & Caching Strategy](#19-performance--caching-strategy)
20. [Background Jobs & Event Processing](#20-background-jobs--event-processing)
21. [Testing Strategy](#21-testing-strategy)
22. [Observability & Operations](#22-observability--operations)
23. [Security Architecture](#23-security-architecture)
24. [Deployment & Environments](#24-deployment--environments)
25. [Technology Decisions (ADRs)](#25-technology-decisions-adrs)
26. [Quality Gates](#26-quality-gates)
27. [Evolution Guidelines](#27-evolution-guidelines)
28. [Explicit Non-Goals & Deferred Decisions](#28-explicit-non-goals--deferred-decisions)
29. [Open Questions](#29-open-questions)

---

## 1. Purpose of This Document

SamyaakOS is a **production-grade software product** whose primary purpose is showcasing an engineer's work. It is not a traditional personal portfolio, a marketing landing page, or a demo built to impress with animations.

This document is the **constitutional architecture** for SamyaakOS. It defines:

- What the system is and what it is not
- Boundaries between modules and layers
- How data flows from authoring to public display
- Non-negotiable engineering constraints
- Technology choices and the reasoning behind them
- Patterns that must be followed when adding new features

**If implementation conflicts with this document, the implementation is wrong unless this document is formally amended.**

This document intentionally avoids implementation details such as specific component code, SQL migrations, or API handler bodies. Those belong in subsequent documents and in the codebase. This document defines *what must be true* about the system.

---

## 2. Product Vision & Non-Negotiables

### 2.1 What SamyaakOS Is

SamyaakOS is a **maintainable, database-driven developer portfolio platform** that presents engineering work as first-class content. Visitors should conclude, within the first minute:

- This developer builds consistently
- This developer documents work thoroughly
- This developer thinks in systems and architecture
- This developer values quality and continuous learning

The product should feel **alive** — continuously updated, never static — while remaining professionally restrained.

### 2.2 What SamyaakOS Is Not

| SamyaakOS is NOT | Why this matters architecturally |
|---|---|
| A terminal emulator | Terminal is navigation chrome, not content |
| A animation showcase | Motion budget is capped; content is hero |
| A static site generator with hardcoded content | Database is source of truth |
| A single-page gimmick | Deep, linkable content pages are required |
| An admin-afterthought CMS bolt-on | Admin is the operating system for the product |

### 2.3 The 80/20 Rule (Enforced Architecturally)

| ~80% Engineering surface | ~20% Experience surface |
|---|---|
| Case studies, projects, docs, diagrams | Terminal, boot sequence, branding |
| Activity, timeline, skills, resume | Animations, transitions, polish |
| Articles, videos, achievements | Visual identity |

Architectural implication: **content modules receive first-class domain modeling, admin CRUD, search indexing, versioning, and test coverage.** Experience modules (terminal, boot sequence) are thin presentation layers over CMS-configurable data.

### 2.4 User Journey (Architectural Contract)

The canonical first-visit flow:

```
Landing → Boot Sequence → Command Palette → First Search → Terminal Docks → Portfolio Visible
```

After docking, the terminal **remains available** but never obstructs content. Every destination reachable via terminal must also be reachable via standard navigation (mouse, keyboard, deep links).

### 2.5 Accessibility of Interaction Modes

The system must support, equally:

- **Keyboard-first users** (command palette, shortcuts, focus management)
- **Mouse-first users** (clickable nav, visible affordances)
- **Link sharers** (every entity has a canonical URL)
- **Non-technical visitors** (recruiters, founders, judges — no command memorization)

**Non-negotiable:** Nothing is terminal-only. Nothing is click-only. Search and navigation must be discoverable without documentation.

---

## 3. Architectural Principles

These principles govern all design decisions. When two options are otherwise equal, choose the one that better satisfies these in order of priority for this product:

1. **Maintainability** — Can a new engineer modify this safely in six months?
2. **Extensibility** — Can a new entity type be added without rewriting core systems?
3. **Clarity** — Is behavior explicit and traceable?
4. **Scalability** — Will this work at 100k+ LOC and years of content growth?
5. **Developer Experience** — Is the local dev loop fast and predictable?
6. **Performance** — Is the public site fast for cold visitors?

### 3.1 Layered Separation (Strict)

```
┌─────────────────────────────────────────────┐
│  Presentation (Web, Admin, Terminal UI)     │  ← Renders state only
├─────────────────────────────────────────────┤
│  Application / Use Cases                    │  ← Orchestrates workflows
├─────────────────────────────────────────────┤
│  Domain                                     │  ← Business rules, invariants
├─────────────────────────────────────────────┤
│  Infrastructure                             │  ← DB, search, storage, queues
└─────────────────────────────────────────────┘
```

**Rule:** UI components MUST NOT contain business rules. They receive data and callbacks. Business logic lives in domain services and use-case handlers.

**Rule:** Infrastructure MUST NOT leak into domain. Domain defines interfaces (ports); infrastructure implements them (adapters).

### 3.2 Database as Single Source of Truth

If it appears on the public site, it is stored in the database and editable via admin. This includes:

- All content entities (projects, articles, case studies, etc.)
- Site configuration (hero text, boot sequence, featured items, navigation)
- SEO metadata
- Search aliases and tags
- Social links
- Homepage layout configuration

**Hardcoding public content in frontend source code is prohibited**, except for purely presentational constants (e.g., animation durations, layout breakpoints) that carry no business meaning.

### 3.3 Entity-Based Search, Not Command-Based Search

Search indexes **entities** (projects, skills, articles, …), not terminal commands. The command palette is a **search and navigation UI** over the entity index, not a separate command registry that can drift out of sync.

### 3.4 Explicit Over Magic

Prefer:

- Explicit service methods over implicit decorators
- Typed schemas at system boundaries over runtime surprises
- Composition over inheritance
- Named modules over catch-all utility folders

Avoid:

- Framework magic that hides data flow
- Reflection-heavy patterns
- Premature abstraction layers

Every abstraction must solve a **demonstrated recurring problem**, not a hypothetical one.

### 3.5 Feature Isolation

Each major feature domain (projects, articles, search, admin auth, media) lives in a **bounded module** with:

- Its own domain types
- Its own use cases
- Its own repository interfaces
- Its own test suite

Cross-module communication goes through **published module interfaces**, not direct imports of internal implementation files.

### 3.6 Long-Horizon Design Assumptions

Design for:

- **100,000+ lines of code**
- **Multiple contributors**
- **5+ years of active maintenance**
- **Continuous addition of new entity types and integrations**

Do not optimize for "ship this weekend." Optimize for "maintain this half-decade."

---

## 4. System Context

### 4.1 Actors

| Actor | Goals | Primary Interfaces |
|---|---|---|
| **Public Visitor** | Discover work, read case studies, assess engineering quality | Public web app, search, deep links |
| **Admin (Owner)** | Create, edit, publish, and manage all content | Admin dashboard |
| **Future Contributor** | Extend modules, fix bugs, add entity types | Monorepo, docs, CI |
| **External Integrations** | Supply activity data (GitHub, CI, etc.) | Ingestion webhooks / scheduled jobs |

### 4.2 System Boundary

**Inside SamyaakOS:**

- Public portfolio application
- Admin dashboard
- Core API / server layer
- Domain services
- PostgreSQL database
- Search index (initially DB-backed, pluggable)
- Object storage for media
- Background job processor
- Cache layer

**Outside SamyaakOS (integrations, not core):**

- GitHub (activity ingestion)
- Video platforms (embed URLs, metadata)
- Email provider (contact form delivery)
- Analytics (optional, privacy-respecting)
- CDN / edge network

### 4.3 Deployment Unit Topology

SamyaakOS deploys as a **monorepo with multiple deployable applications** sharing packages:

```
┌──────────────┐     ┌──────────────┐
│  apps/web    │     │  apps/admin  │
│  (public)    │     │  (dashboard) │
└──────┬───────┘     └──────┬───────┘
       │                    │
       └────────┬───────────┘
                │
       ┌────────▼───────────┐
       │  packages/core     │  ← Domain + use cases
       │  packages/db       │  ← Schema, repositories
       │  packages/search   │  ← Search abstraction
       │  packages/shared   │  ← Types, utils, validation
       └────────┬───────────┘
                │
    ┌───────────┼───────────┐
    │           │           │
 PostgreSQL   Redis      Object Storage
```

**Why separate `web` and `admin` apps:** Security isolation, independent deploy cadence, separate bundle sizes, and clear mental model for contributors. The admin surface must never bloat the public visitor bundle.

---

## 5. High-Level Architecture

### 5.1 Architectural Style

SamyaakOS uses **Modular Monolith** architecture within a monorepo.

| Alternative Considered | Why Not Chosen |
|---|---|
| **Microservices** | Operational overhead unjustified for single-tenant portfolio; increases latency and debugging cost |
| **Single Next.js app with route groups only** | Admin and public concerns entangle over time; bundle and auth boundaries blur |
| **Pure SSG / file-based CMS** | Violates database-as-source-of-truth and admin-first philosophy |
| **Headless CMS (Sanity, Contentful)** | External dependency for core product vision; limited control over search, versioning model, and terminal integration |

The modular monolith gives **SaaS-grade boundaries** without distributed systems complexity. If traffic or team scale ever demands it, modules are extraction-ready because ports/adapters are already defined.

### 5.2 Request Flow (Public Read Path)

```
Visitor Request
      │
      ▼
┌─────────────┐
│  CDN / Edge │  ← Static assets, cached pages where safe
└──────┬──────┘
       ▼
┌─────────────┐
│  apps/web   │  ← Server Components fetch via use cases
└──────┬──────┘
       ▼
┌─────────────┐
│  Use Case   │  ← e.g., GetPublishedProjectBySlug
└──────┬──────┘
       ▼
┌─────────────┐
│  Repository │  ← Data access via interface
└──────┬──────┘
       ▼
┌─────────────┐
│  PostgreSQL │  ← Source of truth
└─────────────┘
```

Public reads prioritize **server-side rendering with intelligent caching**. Client-side fetching is used only where interactivity demands it (search-as-you-type, terminal palette, client transitions).

### 5.3 Request Flow (Admin Write Path)

```
Admin Action
      │
      ▼
┌─────────────┐
│  apps/admin │
└──────┬──────┘
       ▼
┌─────────────┐
│  Auth Guard │  ← Session validation, role check
└──────┬──────┘
       ▼
┌─────────────┐
│  Use Case   │  ← e.g., PublishArticle
└──────┬──────┘
       ▼
┌─────────────┐
│  Domain     │  ← Validates invariants, state transitions
└──────┬──────┘
       ▼
┌─────────────┐
│  Repository │  ← Persist + write revision record
└──────┬──────┘
       ▼
┌─────────────┐
│  Job Queue  │  ← Reindex search, invalidate cache, emit activity
└─────────────┘
```

All admin mutations flow through **use cases** that enforce publishing rules, create audit/version records, and enqueue side effects.

---

## 6. Repository & Module Structure

### 6.1 Monorepo Layout

```
samyaakos/
├── apps/
│   ├── web/                  # Public portfolio (Next.js)
│   └── admin/                # Admin dashboard (Next.js)
├── packages/
│   ├── core/                 # Domain models, use cases, ports
│   │   ├── project/
│   │   ├── article/
│   │   ├── case-study/
│   │   ├── skill/
│   │   ├── activity/
│   │   ├── search/
│   │   ├── site-config/
│   │   ├── media/
│   │   └── shared-kernel/    # Shared domain primitives
│   ├── db/                   # Schema, migrations, repository impls
│   ├── search/               # Search engine adapters
│   ├── ui/                   # Shared design system (presentation only)
│   ├── config/               # Shared ESLint, TS, Tailwind configs
│   └── test-utils/           # Factories, test helpers
├── docs/                     # Architecture & operational docs
├── tooling/                  # Scripts, codegen, local dev helpers
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

### 6.2 Module Internal Structure (Mandatory Pattern)

Every domain module in `packages/core` follows:

```
packages/core/<module>/
├── domain/
│   ├── <entity>.ts           # Entity types, invariants
│   ├── <entity>.rules.ts     # Pure business rules
│   └── errors.ts             # Domain-specific errors
├── ports/
│   ├── <entity>.repository.ts    # Interface
│   └── <service>.port.ts         # External service interfaces
├── use-cases/
│   ├── create-<entity>.ts
│   ├── update-<entity>.ts
│   ├── publish-<entity>.ts
│   └── list-<entity>.ts
├── dto/
│   └── <entity>.dto.ts       # Input/output shapes for app layer
└── index.ts                  # Public module API (barrel — curated)
```

**Rule:** Other modules import ONLY from `<module>/index.ts`. Internal files are private.

### 6.3 Dependency Rules

```
apps/web      → packages/core, packages/ui, packages/shared
apps/admin    → packages/core, packages/ui, packages/shared
packages/core → packages/shared ONLY (no db, no framework)
packages/db   → packages/core (implements ports)
packages/search → packages/core (implements ports)
```

**`packages/core` MUST NOT depend on:**

- Next.js
- React
- Database drivers
- HTTP frameworks

This keeps domain logic testable without rendering or database.

### 6.4 Naming Conventions

| Concept | Convention | Example |
|---|---|---|
| Entity (domain) | PascalCase singular | `Project`, `CaseStudy` |
| Repository port | `<Entity>Repository` | `ProjectRepository` |
| Use case | verb-noun kebab file | `publish-project.ts` |
| Database table | snake_case plural | `projects`, `case_studies` |
| API route | RESTful, plural nouns | `/api/projects/:id` |
| Public URL slug | kebab-case | `/projects/some-project-name` |

---

## 7. Domain Model

### 7.1 Core Entity Taxonomy

All public-facing content is modeled as **entities** belonging to a **content type**. Content types share a common publishing lifecycle (see §9) but have type-specific fields.

#### Primary Content Entities

| Entity | Purpose | Key Relationships |
|---|---|---|
| **Project** | Showcase shipped work | Skills, technologies, case study, media, tags |
| **CaseStudy** | Deep engineering narrative | Project(s), architecture diagrams, sections |
| **Article** | Written technical content | Tags, series, related projects |
| **Video** | Talk/demo/tutorial content | Tags, related projects, embed source |
| **Documentation** | Structured technical docs | Parent/child pages, project association |
| **ArchitectureDiagram** | Visual system documentation | Case study, project, source file |
| **Achievement** | Awards, certifications, milestones | Date, issuer, media proof |
| **Experience** | Work history entries | Skills, projects, timeline placement |
| **Skill** | Competency with evidence | Projects, articles, proficiency metadata |
| **Technology** | Tools/languages/platforms | Projects, skills (many-to-many) |
| **Activity** | Feed item representing ongoing work | Source integration, related entities |
| **TimelineEvent** | Chronological life/career event | May link to any entity |
| **Resume** | Structured CV data | Sections, export configuration |
| **ContactConfig** | Contact page content & routing | Social links, form config |

#### Configuration Entities (Still Database-Driven)

| Entity | Purpose |
|---|---|
| **SiteConfig** | Global settings key-value store |
| **HomepageConfig** | Hero, featured sections, ordering |
| **BootSequenceConfig** | Boot animation text, timing, steps |
| **NavigationConfig** | Nav items, ordering, visibility |
| **SearchAlias** | Alternative names for entity discovery |
| **SeoMetadata** | Per-page/entity SEO overrides |
| **SocialLink** | External profile URLs |
| **Tag** | Shared tagging taxonomy |

### 7.2 Shared Kernel Concepts

These primitives appear across multiple modules:

#### `ContentStatus`

```
draft → review → scheduled → published → archived
```

Not all entities use every state. State machines are defined per entity but use shared vocabulary.

#### `Revision`

Every publishable entity maintains an append-only revision history:

- Revision number
- Snapshot of content at point in time
- Author
- Timestamp
- Change summary (optional)
- Diff reference (future enhancement)

#### `Slug`

- Unique within content type
- URL-safe, kebab-case
- Immutable once published (redirects handle changes)
- Auto-generated from title with admin override

#### `PublishSchedule`

- Optional `publishedAt` for future publishing
- Background job promotes scheduled → published

#### `MediaReference`

- Points to object in media storage
- Includes alt text, caption, focal point, variant keys

#### `EntityRelation`

Typed, directional relationships between entities:

```
(Project) ──has_case_study──▶ (CaseStudy)
(Article) ──references──▶ (Project)
(Skill)   ──demonstrated_in──▶ (Project)
```

Relations are first-class rows, not embedded IDs only, enabling graph traversal for "related content" and search boosting.

### 7.3 Entity Registration Pattern (Extensibility Contract)

Adding a new entity type MUST require:

1. Domain module with entity, rules, repository port, use cases
2. Database schema + repository implementation
3. Search document mapper + indexer hook
4. Admin CRUD screens
5. Public rendering route(s)
6. Navigation/search registry entry
7. Tests: domain rules, use case, repository integration, search mapping

This checklist is the **extensibility contract**. Core platform provides shared publishing, versioning, search, and media primitives so new entities compose rather than reinvent.

### 7.4 Identifiers

- **Internal:** UUID v7 (time-sortable) for all primary keys
- **External/public:** Slug for URLs; never expose internal UUIDs in public URLs
- **Admin UI:** May display short ID prefixes for debugging

**Why UUID v7 over serial integers:** Distributed creation without collision, non-enumerable public IDs, time-ordering for debugging. Alternative serial IDs were rejected due to enumeration exposure and poor federation if data merges ever occur.

---

## 8. Data Architecture

### 8.1 Database Selection

**PostgreSQL** is the system of record.

| Requirement | PostgreSQL Capability |
|---|---|
| Relational integrity | FK constraints, transactions |
| Structured + semi-structured | JSONB for flexible entity fields |
| Full-text search (Phase 1) | `tsvector`, GIN indexes |
| Fuzzy matching (Phase 1) | `pg_trgm` extension |
| Mature ops story | Standard tooling, backups, replication |

### 8.2 Schema Design Principles

1. **Normalize relationships; denormalize read models deliberately** — Relation tables are normalized. Search documents and public list views may use materialized views or denormalized columns updated by jobs.

2. **Soft delete by default** — `deleted_at` timestamp. Hard delete only via explicit admin action with confirmation.

3. **Timestamps everywhere** — `created_at`, `updated_at` on all tables. Use database-level defaults.

4. **Optimistic concurrency** — `version` column on mutable entities to prevent lost updates in admin.

5. **JSONB for extensibility, not laziness** — Type-specific fields with stable schema go in columns. JSONB is for admin-defined metadata blocks and infrequent extensions until promoted to columns.

6. **Index deliberately** — Every FK indexed. Slug + status composite indexes for public queries. Search vectors indexed via GIN.

### 8.3 Content Storage Model

Each content type has:

- **Base table** — identity, status, slug, publish timestamps, version
- **Detail table or JSONB document** — type-specific fields
- **Revision table** — append-only snapshots
- **Relation table(s)** — typed edges to other entities
- **Tag join table** — many-to-many with shared tags
- **Search document table** — denormalized index payload (Phase 1)

### 8.4 Site Configuration Storage

Configuration uses a **`site_settings`** table with typed namespaces:

```
namespace: "homepage" | "boot" | "navigation" | "seo" | "terminal" | ...
key: string
value: JSONB
schema_version: integer
```

**Why not environment variables for content:** Environment variables are for deployment configuration, not content. Hero text changing should not require redeployment.

Admin edits settings through dedicated use cases that validate against Zod schemas per namespace.

### 8.5 Migration Strategy

- All schema changes via versioned migrations (Drizzle Kit or equivalent)
- Migrations are forward-only in production
- Destructive changes require multi-phase migration (add → backfill → switch → remove)
- Seed data for local development only; never seed production content

---

## 9. Content Lifecycle & Publishing

### 9.1 State Machine

```
                    ┌──────────┐
                    │  draft   │
                    └────┬─────┘
                         │ submit_for_review (optional)
                         ▼
                    ┌──────────┐
              ┌────│  review  │────┐
              │    └──────────┘    │
         reject│                    │approve
              ▼                    ▼
         ┌──────────┐        ┌───────────┐
         │  draft   │        │ scheduled │ (if future publishedAt)
         └──────────┘        └─────┬─────┘
                                   │ publish / cron
                                   ▼
                              ┌───────────┐
                              │ published │
                              └─────┬─────┘
                                    │ archive
                                    ▼
                              ┌───────────┐
                              │ archived  │
                              └───────────┘
```

For single-owner portfolio, `review` state may be optional initially but the state machine MUST exist for future multi-role admin.

### 9.2 Publish Side Effects (Transactional Outbox Pattern)

Publishing atomically:

1. Validates domain invariants (required fields, slug uniqueness, media completeness)
2. Writes entity state transition
3. Creates revision snapshot
4. Writes outbox event row

Background worker processes outbox:

- Update search index
- Invalidate CDN/cache keys
- Emit activity feed entry
- Regenerate sitemap entry

**Why outbox:** Guarantees at-least-once side effect processing without dual-write inconsistency between DB and search.

### 9.3 Draft Preview

Admin can preview drafts via:

- Authenticated preview route with token or session
- Preview renders through same public templates with `status != published` override

Draft content MUST NOT appear in public search, sitemap, or unauthenticated API responses.

### 9.4 Version History

- Every save creates a revision (configurable: major saves vs. autosave granularity)
- Admin can view revision list, diff (future), and restore
- Restore creates a *new* revision; history is never mutated

---

## 10. Search Architecture

### 10.1 Philosophy

Search is **entity-based**. Users search for *things* (projects, skills, articles), not *commands*. The terminal command palette is a UI shell over the search service.

### 10.2 Search Document Model

Each indexed entity produces a **SearchDocument**:

```
{
  id: string                    // entity type + uuid
  entityType: EntityType
  title: string
  subtitle?: string
  description: string           // plain text, truncated index body
  slug: string
  url: string                   // canonical public path
  tags: string[]
  aliases: string[]
  keywords: string[]            // extracted + manual
  publishedAt?: datetime
  boost: number                 // ranking weight
  relatedIds: string[]          // for "see also"
  payload: object               // type-specific facets
}
```

### 10.3 Search Service Interface (Port)

```
SearchService
├── index(document: SearchDocument): Promise<void>
├── remove(documentId: string): Promise<void>
├── search(query: SearchQuery): Promise<SearchResult[]>
├── suggest(prefix: string): Promise<Suggestion[]>
└── reindexAll(entityType?): Promise<void>
```

All consumers depend on the interface. Implementation is swappable.

### 10.4 Phase 1: PostgreSQL Search

Initial implementation uses PostgreSQL:

- `tsvector` column on `search_documents` table
- `pg_trgm` for fuzzy/typo tolerance on title and aliases
- Ranking: ts_rank + boost + recency decay

**Why start with Postgres:** Zero additional infrastructure for a single-tenant portfolio. Sufficient for thousands of documents. Keeps operational complexity low.

### 10.5 Phase 2: Dedicated Search Engine (Planned Migration Path)

When document count, query volume, or faceting requirements exceed Postgres comfort (~10k+ documents or advanced faceting):

- Migrate to **Meilisearch** (preferred) or Typesense
- Same `SearchService` port; new adapter in `packages/search`
- Reindex job populates external engine from source entities

**Why Meilisearch over Elasticsearch:** Simpler ops, excellent typo tolerance, fast setup, sufficient for this scale. Elasticsearch rejected as over-engineered.

### 10.6 Aliases, Tags, and Discoverability

- **SearchAlias** table: maps alternate strings to entity IDs ("nodejs" → Skill: Node.js)
- Tags are shared vocabulary; admin manages tag taxonomy
- Aliases and tags are included in index and searchable via admin

### 7.7 Ranking Strategy

Default ranking factors (tunable via config):

1. Exact title match
2. Alias match
3. Tag match
4. Fuzzy content match
5. Entity type boost (configurable per context)
6. Recency (for activity, articles)
7. Manual boost field per entity (admin-set prominence)

### 10.7 Terminal Integration

The command palette:

1. Debounces input (150–250ms)
2. Calls `SearchService.suggest()` and `SearchService.search()`
3. Groups results by entity type
4. Shows recent selections (local storage, privacy-safe)
5. Provides keyboard navigation (↑↓, Enter, Esc)
6. Falls back to curated quick actions (e.g., "Contact", "Resume") loaded from NavigationConfig — still database-driven

**No static command list in source code.**

---

## 11. Public Frontend Architecture

### 11.1 Framework

**Next.js (App Router)** in `apps/web`.

| Alternative | Why Not |
|---|---|
| Remix | Viable; Next.js chosen for ecosystem, RSC maturity, static optimization |
| Astro | Insufficient for highly interactive terminal/admin-adjacent patterns without islands complexity |
| SPA (Vite + React) | Poor SEO defaults, slower first contentful paint for content-heavy site |

### 11.2 Rendering Strategy

| Page Type | Strategy |
|---|---|
| Homepage, project list, entity detail | Server Components + ISR/SSR |
| Search palette, terminal | Client Components |
| Activity feed (live feel) | SSR initial + client refresh/polling |
| Architecture diagrams | Server-rendered with lazy-loaded viewer |

**Default to Server Components.** Client Components require explicit justification (interactivity, browser APIs).

### 11.3 Data Fetching in Presentation Layer

Presentation layer calls **use cases** via server-side service facades, never repositories directly.

```
Page (RSC) → getProjectBySlug(slug) → use case → repository
```

No `fetch('/api/...')` from Server Components when direct use-case invocation is available in monorepo.

### 11.4 State Management

- **Server state:** Fetched in RSC, passed as props
- **Client interactive state:** React `useState` / `useReducer` for local UI state only
- **Shared client cache:** TanStack Query for client-side refetch scenarios (search, activity polling)
- **No global client store** unless a proven need emerges (terminal dock state may use lightweight context)

**Prohibited:** Business logic in React components, hooks that encode domain rules, or derived publish-state logic in UI.

### 11.5 Routing & URL Design

Canonical, human-readable URLs:

```
/                                    # Homepage
/projects                            # Project index
/projects/[slug]                     # Project detail
/case-studies/[slug]
/articles/[slug]
/docs/[...slug]                      # Nested documentation
/skills/[slug]
/activity
/timeline
/resume
/contact
/search?q=...                        # Full search results page (shareable)
```

Every published entity MUST be reachable at a stable URL independent of terminal.

### 11.6 Design System (`packages/ui`)

Shared UI package contains:

- Primitive components (Button, Input, Card, Badge, …)
- Layout primitives
- Typography scale
- Theme tokens

**`packages/ui` contains zero business logic.** No entity-specific components here. Entity presentation components live in `apps/web` and receive typed DTOs.

### 11.7 Motion & Animation Budget

Animations serve navigation comprehension, not decoration.

- Boot sequence: once per session (skippable, respects `prefers-reduced-motion`)
- Terminal dock/undock: ≤ 300ms
- Page transitions: subtle, optional
- Content sections: no scroll-jacking, no parallax by default

All animation timing constants are the rare acceptable frontend hardcode.

---

## 12. Terminal & Command Palette Architecture

### 12.1 Role Definition

The terminal is **primary navigation**, not primary content. It behaves like Raycast / Spotlight / VS Code Command Palette:

- Fuzzy search over entities
- Keyboard-driven with full mouse parity
- Always recoverable (persistent dock or hotkey)

It is NOT a Unix shell. There is no `cd`, `ls`, or user-typed command grammar to learn.

### 12.2 Component Architecture

```
TerminalShell (client)
├── TerminalDock          # Collapsed persistent state
├── CommandPalette        # Modal search interface
│   ├── SearchInput
│   ├── ResultList        # Grouped by entity type
│   ├── ResultItem
│   └── QuickActions      # From NavigationConfig
├── BootSequencePlayer    # First-visit only
└── TerminalProvider        # Context: open/close, dock state, recents
```

### 12.3 Behavioral Requirements

| Behavior | Requirement |
|---|---|
| Open | `Ctrl/Cmd+K` globally; visible hint in UI |
| Search | Entity search via SearchService API |
| Select | Navigate to entity URL |
| Dock | After first successful search or explicit dismiss |
| Persist | Dock state survives navigation |
| Discover | Empty state shows suggestions from CMS |
| Accessible | ARIA combobox pattern, focus trap in modal |
| Reduced motion | Boot sequence skipped or instant |

### 12.4 Boot Sequence

Boot sequence content is fully CMS-driven (`BootSequenceConfig`):

- Lines of text, delays, logo reveal
- Skip button always visible
- Stored completion flag in sessionStorage (not a business decision — UX state only)

Boot sequence MUST NOT gate access to content. Skip or timeout proceeds to portfolio.

### 12.5 Anti-Patterns (Prohibited)

- Parsing user input as shell commands
- Requiring specific typed commands for core navigation
- Terminal-only pages with no URL equivalent
- Simulated typing delays that block interaction beyond boot sequence

---

## 13. Admin Dashboard Architecture

### 13.1 Purpose

The admin dashboard is the **operating system** for SamyaakOS. If content cannot be edited here, the architecture has failed the CMS Gate.

### 13.2 Framework

**Next.js (App Router)** in `apps/admin`, separate deployable from public web.

Shared: `packages/core`, `packages/ui`, `packages/db`  
Not shared: routes, layouts, auth middleware, admin-specific components

### 13.3 Admin Feature Requirements

Every content entity supports:

| Capability | Required |
|---|---|
| Create | ✅ |
| Read / List | ✅ |
| Update | ✅ |
| Delete (soft) | ✅ |
| Draft / Publish workflow | ✅ |
| Revision history | ✅ |
| Media attachment | ✅ |
| Tag & alias management | ✅ |
| SEO fields | ✅ |
| Preview | ✅ |
| Relation management | ✅ |

### 13.4 Admin UI Patterns

- **List views:** filterable by status, type, tag; paginated
- **Editor views:** form sections with validation feedback
- **Rich text:** stored as structured content (MDX blocks or TipTap JSON), not raw HTML blobs
- **Media picker:** reusable component backed by media library use cases
- **Relation picker:** search-driven entity selector
- **Autosave:** debounced draft saves with visual indicator
- **Optimistic concurrency:** version conflict surfaced to user

### 13.5 Structured Content Format

Long-form content (case studies, articles, docs) is stored as **structured block content**, not uncontrolled HTML.

**Recommended:** MDX-compatible block JSON or TipTap document JSON with defined block types:

- Paragraph, Heading, CodeBlock, Image, Callout, DiagramEmbed, ProjectEmbed, VideoEmbed

**Why structured content:** Consistent rendering, searchable text extraction, safe sanitization, component-level rendering on public site.

Raw HTML paste is sanitized if allowed at all.

### 13.6 Admin Authorization Roles (Future-Ready)

Initial deployment: single admin role. Architecture supports:

| Role | Permissions |
|---|---|
| `owner` | Full access |
| `editor` | CRUD content, no settings |
| `viewer` | Read-only admin |

Role checks live in use cases, not just UI hiding.

---

## 14. API & Integration Layer

### 14.1 API Surface Areas

| Surface | Consumer | Auth |
|---|---|---|
| Public read API | Web app RSC (internal), future external | Public |
| Search API | Terminal, search page | Public, rate-limited |
| Admin API | Admin app | Session required |
| Webhook ingest | GitHub, etc. | Signed webhook secret |
| Preview API | Admin preview | Session or signed token |

### 14.2 API Design Principles

- RESTful resource routes for CRUD
- Input validation at boundary (Zod)
- Output DTOs — never leak internal entity shapes or DB rows
- Consistent error envelope: `{ error: { code, message, details? } }`
- Pagination: cursor-based for lists
- Idempotency keys for admin create/publish retries

### 14.3 Internal vs External API

Phase 1: Admin and web invoke use cases **in-process** via monorepo imports (server actions or direct function calls).

HTTP API routes exist for:

- Client-side search (terminal)
- Webhooks
- Future external consumers

**Do not** introduce HTTP round-trips between monorepo apps for operations that can be direct function calls.

### 14.4 Webhook Ingestion (Activity Feed)

External events (e.g., GitHub push, PR merge) arrive via webhook:

1. Validate signature
2. Normalize to `ActivityIngestDto`
3. Idempotency check (external event ID)
4. Create or update Activity entity
5. Enqueue search reindex

Ingestion logic lives in `packages/core/activity`, not in route handler bodies.

---

## 15. Authentication & Authorization

### 15.1 Public Site

No authentication required. All published content is public.

Draft preview requires authenticated admin session or time-limited signed preview token.

### 15.2 Admin Authentication

**Session-based authentication** via Auth.js (NextAuth v5).

| Alternative | Why Not |
|---|---|
| JWT in localStorage | XSS exposure; unnecessary for admin-only SPA |
| API keys | Poor fit for browser admin UI |
| OAuth-only | Acceptable as optional; credentials required as baseline for solo admin |

Recommended: **Credentials provider** (email + password) with bcrypt/argon2 hashing for solo operator. Optional GitHub OAuth as convenience.

### 15.3 Session Storage

Sessions stored in **Redis** (or database adapter for simpler initial deploy).

- HttpOnly, Secure, SameSite cookies
- Session rotation on privilege change
- Idle timeout + absolute max lifetime

### 15.4 Authorization Enforcement

- Middleware checks session existence for `/admin/*`
- Use cases enforce role permissions
- Admin API routes reject unauthenticated requests before use case invocation

**Never rely on UI-only access control.**

---

## 16. Media & Asset Management

### 16.1 Storage

Object storage (S3-compatible): AWS S3, Cloudflare R2, or MinIO locally.

### 16.2 Media Entity

```
MediaAsset
├── id, filename, mime_type, size_bytes
├── storage_key
├── alt_text, caption
├── variants: { thumbnail, medium, large }  // generated
├── uploaded_by, created_at
└── usage_references[]                    // prevent orphan deletion
```

### 16.3 Upload Flow

1. Admin requests signed upload URL (direct-to-storage)
2. Client uploads to object storage
3. Client confirms completion → creates MediaAsset record
4. Background job generates image variants

**Why direct upload:** Avoids routing large binaries through app server.

### 16.4 Serving

Public media served via CDN with cache headers. Access-controlled media (draft-only assets) served through authenticated proxy route.

### 16.5 Deletion Policy

- Soft delete MediaAsset
- Hard delete from storage only when no references remain (garbage collection job)

---

## 17. Activity Feed & Timeline

### 17.1 Activity Feed

The activity feed communicates **ongoing engineering work**. Sources:

- Manual admin entries
- Automated ingestion (GitHub, CI, releases)
- Publish events (new article, project update)

Activity items normalize to:

```
Activity
├── type: commit | release | article | project_update | achievement | ...
├── title, summary
├── occurred_at
├── source: manual | github | ...
├── external_url?
└── related_entities[]
```

Feed is paginated, filterable, and searchable as an entity type.

### 17.2 Timeline

Timeline is a **view** over TimelineEvent entities and derived activity, not a separate unconnected system.

TimelineEvents may reference any entity and support grouping by year/period.

**Admin manages timeline entries independently** but is encouraged to link existing entities for consistency.

---

## 18. SEO, Metadata & Discoverability

All SEO data is database-driven (`SeoMetadata` entity or embedded SEO fields per content type).

Each published page exposes:

- `<title>`, meta description, canonical URL
- Open Graph tags
- Twitter card tags
- JSON-LD structured data (Person, Article, Project as appropriate)

**Sitemap** generated dynamically from published entities. Regenerated on publish via background job.

**robots.txt** configurable via SiteConfig.

---

## 19. Performance & Caching Strategy

### 19.1 Performance Targets (Public Site)

| Metric | Target |
|---|---|
| LCP | < 2.5s (p75) |
| INP | < 200ms |
| CLS | < 0.1 |
| TTFB (cached) | < 200ms |

### 19.2 Caching Layers

1. **CDN edge cache** — static assets, ISR pages
2. **Application cache (Redis)** — expensive aggregations, site config, navigation
3. **Database query optimization** — indexes, limited N+1 via batch loaders
4. **Client cache** — TanStack Query with sane stale times for search

### 19.3 Cache Invalidation

Publish outbox events carry cache keys to invalidate. Config changes invalidate namespace-scoped keys.

**Never TTL-only invalidation for content changes.**

### 19.4 Image Optimization

Use Next.js Image component with CDN variants. Store focal points for intelligent cropping.

---

## 20. Background Jobs & Event Processing

### 20.1 Job Queue

**BullMQ + Redis** for:

- Search indexing
- Cache invalidation
- Media variant generation
- Scheduled publishing
- Sitemap regeneration
- Activity ingestion normalization
- Outbox event processing

### 20.2 Outbox Pattern

`outbox_events` table written in same transaction as entity changes. Worker polls or listens and dispatches handlers.

**Why:** Reliable side effects without distributed transactions.

### 20.3 Scheduled Jobs

- Publish scheduled content (every minute or finer)
- Reindex all (manual admin trigger + weekly integrity check)
- Media garbage collection (daily)

---

## 21. Testing Strategy

### 21.1 Test Pyramid

| Layer | Scope | Tools |
|---|---|---|
| Domain unit tests | Business rules, state machines | Vitest |
| Use case tests | Orchestration with mocked ports | Vitest |
| Integration tests | Repository + real Postgres (test container) | Vitest + Testcontainers |
| API/route tests | HTTP contract | Vitest |
| E2E tests | Critical user journeys | Playwright |

### 21.2 Required Test Coverage for New Modules

- Domain rules: 100% of invariants
- Use cases: happy path + primary failure paths
- At least one integration test per repository
- Public journey E2E: boot → search → navigate → view project

### 21.3 CI Requirements

- Lint, typecheck, unit tests on every PR
- Integration tests on merge to main
- E2E smoke on deploy preview

---

## 22. Observability & Operations

### 22.1 Logging

Structured JSON logs with correlation IDs. Log levels: error, warn, info, debug.

Never log secrets, session tokens, or PII beyond admin email.

### 22.2 Metrics

- Request latency, error rates
- Job queue depth and failure rate
- Search query latency
- Publish pipeline duration

### 22.3 Error Tracking

Sentry or equivalent for application errors in web, admin, and workers.

### 22.4 Health Checks

- `/health/live` — process up
- `/health/ready` — DB, Redis, storage reachable

---

## 23. Security Architecture

### 23.1 Threat Model (Primary Concerns)

- Unauthorized admin access
- XSS via user-generated content
- Webhook spoofing
- Rate abuse on search API
- Media upload abuse (type/size)

### 23.2 Controls

| Threat | Control |
|---|---|
| Admin breach | Strong password hashing, session security, optional 2FA (future) |
| XSS | Structured content rendering, CSP headers, sanitization |
| CSRF | SameSite cookies, CSRF tokens on mutations |
| Webhook spoof | HMAC signature verification |
| Search abuse | Rate limiting (Redis sliding window) |
| Upload abuse | MIME validation, size limits, signed URLs with expiry |

### 23.3 Content Security Policy

Strict CSP defined centrally. Inline scripts prohibited except nonces for framework requirements.

---

## 24. Deployment & Environments

### 24.1 Environments

| Environment | Purpose |
|---|---|
| `local` | Developer machines, Docker Compose for Postgres/Redis/MinIO |
| `preview` | Per-PR deploy for review |
| `staging` | Pre-production integration |
| `production` | Live portfolio |

### 24.2 Hosting Recommendation

| Component | Recommendation |
|---|---|
| Web + Admin | Vercel (or similar Next.js-native platform) |
| PostgreSQL | Neon, Supabase, or RDS |
| Redis | Upstash or managed Redis |
| Object Storage | Cloudflare R2 or AWS S3 |
| Workers | Separate Node process (Railway, Fly.io, or same platform background functions) |

**Why Vercel-class hosting:** Optimized Next.js deployment, preview URLs, edge caching. Workers may need separate long-running process for BullMQ.

### 24.3 Infrastructure as Code

Terraform or Pulumi for production resources. Local dev via Docker Compose.

### 24.4 CI/CD Pipeline

```
PR opened → lint + test + preview deploy
Merge to main → staging deploy + integration tests
Manual promote → production deploy + smoke tests
```

Database migrations run as gated deployment step with rollback plan.

---

## 25. Technology Decisions (ADRs)

Each ADR follows: **Context → Decision → Alternatives → Consequences**

### ADR-001: TypeScript Everywhere

**Decision:** Strict TypeScript across monorepo.  
**Alternatives:** Python backend + TS frontend.  
**Why:** Single language reduces context switching for solo/small team; excellent tooling; shared types between layers via packages.  
**Consequence:** Requires disciplined code review to avoid `any` escape hatches.

### ADR-002: pnpm + Turborepo Monorepo

**Decision:** pnpm workspaces with Turborepo build orchestration.  
**Alternatives:** npm/yarn, Nx, separate repos.  
**Why:** Efficient disk usage, strict dependency resolution, fast cached builds. Turborepo is simpler than Nx for this scale.  
**Consequence:** Must enforce package boundary rules via linting (e.g., `@samyaakos/eslint-config` custom rules).

### ADR-003: Next.js App Router (Web + Admin)

**Decision:** Two Next.js applications.  
**Alternatives:** Single app, Remix, Astro.  
**Why:** RSC for content performance, mature ecosystem, straightforward deployment. Separate apps for security and bundle isolation.  
**Consequence:** Some duplication of Next config; mitigated via `packages/config`.

### ADR-004: PostgreSQL as System of Record

**Decision:** PostgreSQL for all structured data.  
**Alternatives:** MongoDB, SQLite, CMS-as-DB.  
**Why:** Relational integrity for entity graph, JSONB flexibility, built-in FTS for Phase 1 search.  
**Consequence:** Requires migration discipline; schema changes need care at scale.

### ADR-005: Drizzle ORM

**Decision:** Drizzle for schema definition and queries.  
**Alternatives:** Prisma, Kysely, raw SQL.  
**Why:** Explicit SQL-like queries align with "explicit over magic" principle; lightweight; strong TypeScript inference; easy to drop to raw SQL. Prisma rejected for hidden query behavior and heavier runtime.  
**Consequence:** More manual relation loading than Prisma; acceptable tradeoff for control.

### ADR-006: Zod at Boundaries

**Decision:** Zod schemas validate all external inputs (API, forms, webhooks, env).  
**Alternatives:** Yup, io-ts, hand validation.  
**Why:** Runtime + static type inference; ecosystem standard; composable schemas.  
**Consequence:** Schema duplication with domain types; mitigate with shared base schemas in `packages/shared`.

### ADR-007: Modular Monolith + Ports/Adapters

**Decision:** Domain modules with repository/search ports implemented in infrastructure packages.  
**Alternatives:** Clean Architecture ceremony, anemic services, microservices.  
**Why:** Testable domain without over-abstraction; extraction path exists.  
**Consequence:** Requires onboarding documentation (this document).

### ADR-008: BullMQ for Background Jobs

**Decision:** BullMQ on Redis.  
**Alternatives:** pg-boss, SQS, in-process cron.  
**Why:** Reliable retries, delayed jobs for scheduled publish, good DX. In-process rejected as unreliable on serverless restarts.  
**Consequence:** Requires always-on worker process.

### ADR-009: Structured Block Content over Raw HTML

**Decision:** Store rich content as structured JSON blocks.  
**Alternatives:** Markdown strings, raw HTML, portable text.  
**Why:** Safe rendering, searchable text extraction, component-level rendering for embeds (diagrams, projects).  
**Consequence:** Editor complexity; mitigated with TipTap and defined block types.

### ADR-010: Entity Search with Pluggable Backend

**Decision:** SearchService port; Postgres first, Meilisearch later.  
**Alternatives:** Client-only search, Elasticsearch, Algolia.  
**Why:** Avoid premature infrastructure; design migration path early. Algolia rejected due to cost and external dependency for core feature.  
**Consequence:** Phase 1 search lacks advanced faceting; acceptable initially.

---

## 26. Quality Gates

Every feature must pass before merge:

### 26.1 UX Gate

> Can a recruiter understand this feature within 10 seconds?

Verification: usability review against persona, no hidden-only interactions, readable without terminal.

### 26.2 Engineering Gate

> Can this feature be expanded one year later without major refactoring?

Verification: follows module structure, uses use cases, has tests, no business logic in UI.

### 26.3 CMS Gate

> Can this feature be modified through admin without source code changes?

Verification: no hardcoded public content, admin CRUD exists, config in database.

**Failure of any gate blocks merge** unless an explicit ADR amendment documents intentional deviation.

---

## 27. Evolution Guidelines

### 27.1 Adding a New Entity Type

Follow the checklist in §7.3. Do not skip search indexing or admin CRUD.

### 27.2 Amending This Document

Architecture changes require:

1. PR updating `docs/01_ARCHITECTURE.md`
2. ADR entry if technology or boundary change
3. Team review (or self-review with documented rationale for solo maintainer)

### 27.3 Deprecation

Mark modules/features deprecated in docs for one release cycle before removal. Provide migration path.

### 27.4 Breaking Changes

Breaking schema changes use expand-contract migration. Breaking API changes version endpoints (`/api/v1` → `/api/v2`).

---

## 28. Explicit Non-Goals & Deferred Decisions

The following are **intentionally out of scope** for initial architecture:

| Non-Goal | Reason |
|---|---|
| Multi-tenant SaaS for other users | SamyaakOS is single-owner; patterns are SaaS-like but not multi-tenant |
| Real-time collaborative editing | Solo admin; autosave sufficient initially |
| Native mobile apps | Web-first responsive design |
| Comment system / public auth | Distraction from portfolio content |
| Built-in analytics dashboard | Defer to external privacy-respecting tools |
| GraphQL API | REST + direct use cases sufficient |
| Microservices split | Modular monolith sufficient for foreseeable scale |
| Custom terminal shell language | Conflicts with discoverability principle |

### Deferred Decisions (To Be Resolved Before Implementation Phase)

| Decision | Notes |
|---|---|
| Exact rich text editor (TipTap vs MDX pipeline) | Both satisfy structured content; prototype in admin design phase |
| Worker hosting model on Vercel | May require external worker service |
| Contact form provider | Email API vs form service |
| Analytics provider | Plausible, Fathom, or none |

---

## 29. Open Questions

The following require owner input before corresponding implementation begins. **Do not assume answers.**

1. **Primary deployment target:** Is Vercel acceptable, or is vendor lock-in a concern requiring containerized self-hosting?

2. **Activity integrations at launch:** Which external sources (GitHub, npm, CI) are day-one requirements vs. later phases?

3. **Custom domain and email:** Production domain and transactional email provider preferences?

4. **Content at launch:** Will existing content be bulk-imported, or built entirely through admin post-deploy?

5. **Authentication method:** Credentials-only acceptable for admin, or is OAuth (GitHub) required at launch?

6. **Resume delivery:** Structured web page only, or PDF generation/download required at launch?

7. **Video hosting:** Self-hosted embeds only (YouTube/Vimeo links), or uploaded video files?

8. **Public API exposure:** Should published content be available via public REST API for third parties, or is on-site rendering sufficient?

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| **Entity** | A first-class content object stored in the database with its own type, slug, and lifecycle |
| **Use Case** | Application service orchestrating a single user intent (e.g., PublishArticle) |
| **Port** | Interface defined by domain/application layer implemented by infrastructure |
| **Adapter** | Infrastructure implementation of a port |
| **SearchDocument** | Denormalized index payload representing an entity in search |
| **Outbox Event** | Reliable async event written atomically with entity mutation |
| **CMS Gate** | Quality gate ensuring admin editability without code changes |

---

## Appendix B: Document Hierarchy (Future Docs)

This document is the root. Future documents must not contradict it.

Planned (not yet authored):

- `02_DOMAIN_MODEL.md` — Detailed entity schemas and invariants
- `03_DATABASE.md` — Table definitions and migration conventions
- `04_API.md` — Route catalog and contracts
- `05_ADMIN.md` — Admin screen map and UX patterns
- `06_FRONTEND.md` — Web app routing, component ownership
- `07_SEARCH.md` — Index mappings and ranking tuning
- `08_OPERATIONS.md` — Runbooks, deployment, monitoring

---

*SamyaakOS architecture is content-first, admin-native, and built for longevity. The terminal helps visitors navigate; the engineering work is always the hero.*
