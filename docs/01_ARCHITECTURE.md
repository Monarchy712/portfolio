# SamyaakOS — System Architecture

**Document:** `01_ARCHITECTURE.md`  
**Status:** Constitutional — single source of truth for all implementation  
**Audience:** Every engineer joining SamyaakOS reads this before writing code  
**Last updated:** 2026-06-29  
**Amendment:** Progressive Architecture — free-tier, single deployable, Postgres-native  

---

## Document Authority

This document is the **constitution** of SamyaakOS. When implementation conflicts with this document, implementation is wrong unless this document is formally amended via pull request.

## Constitutional Design Order

Every feature is designed in this order:

```
1. How is it stored?        (Database — source of truth)
2. How is it edited?        (Admin — operating system)
3. How is it discovered?    (Search — entity index)
4. How is it connected?     (Relations — content graph)
5. How is it displayed?     (Public web — presentation only)
```

**Admin-first · Data-first · Search-first · Relationship-first** — unchanged. What changed is *infrastructure*: we no longer pay operational complexity upfront for scale we do not have.

## Progressive Architecture Philosophy

SamyaakOS adopts **Progressive Architecture**: ship a robust, maintainable product on **free-tier services** with **minimal operational overhead**. Complexity is introduced only when **measurable growth** justifies it.

Every deferred feature must document:

| Field | Meaning |
|---|---|
| **Why deferred** | Cost/complexity vs current scale |
| **When to introduce** | Phase number or milestone |
| **Measurable trigger** | Specific threshold that forces the decision |

**Design target:** Hundreds of records, not millions. One maintainer, not a platform team. A beautifully engineered **indie product**, not an over-engineered enterprise platform.

**What we optimize for now:** Vercel-native capabilities, PostgreSQL-native search, single deployment, zero background infrastructure.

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
16. [Progressive Roadmap & Deferred Complexity](#16-progressive-roadmap--deferred-complexity)
17. [Non-Functional Requirements](#17-non-functional-requirements)
18. [Engineering Principles](#18-engineering-principles)
19. [Definition of Done](#19-definition-of-done)
20. [Architectural Decision Records](#20-architectural-decision-records)
21. [Implementation Standards](#21-implementation-standards)

---

# 1. Project Vision

## 1.1 What SamyaakOS Is

SamyaakOS is a **database-driven engineering portfolio** deployed as a single Next.js application on Vercel, backed by Neon PostgreSQL. It showcases projects, case studies, documentation, activity, and evidence of craft — all editable through an admin dashboard without code changes.

Visitors should leave thinking: *"This developer constantly builds quality software."*

## 1.2 What SamyaakOS Is Not

| SamyaakOS is NOT | Implication |
|---|---|
| An enterprise SaaS platform | No Redis, workers, queues, or multi-deploy topology at launch |
| A static site with hardcoded content | Database is source of truth |
| A terminal emulator | Terminal is a search palette, not a shell |
| A microservices system | Single Next.js app, modular packages internally |

## 1.3 Long-Term Vision (Progressive)

| Phase | Focus |
|---|---|
| **Phase 1** | Single Vercel deploy, Neon, Prisma, Postgres search, admin CMS, content graph |
| **Phase 2** | GitHub ingest, public API, analytics in admin — still single deploy unless metrics force split |
| **Phase 3** | Optional Meilisearch, optional job queue, optional app split — **triggered by metrics only** |

Architecture preserves **module boundaries** so Phase 3 is extraction, not rewrite.

## 1.4 Success Metrics (Phase 1)

| Metric | Target |
|---|---|
| Recruiter time to meaningful content | < 60 seconds |
| Public LCP (p75) | < 2.5s |
| CMS coverage | 100% public content editable via admin |
| Monthly infra cost | **$0** on free tiers |
| Deploy units | **1** (Vercel) |
| Search latency (p95, hundreds of docs) | < 150ms |

---

# 2. Core Product Philosophy

## 2.1 The 80/20 Principle

~80% engineering content (projects, case studies, docs, activity). ~20% experience (terminal, boot, polish). Unchanged.

## 2.2 The Content Graph

Content is a **directed graph** via `entity_relations`. Viewing Project Satya surfaces Ethereum, related activities, articles, videos, skills — through typed edges, not hardcoded page sections.

Relation types use a **controlled vocabulary** (`uses_technology`, `related_activity`, `has_case_study`, etc.). Graph query contract:

```
getRelationBundle(entityId, { depth: 1, limitPerType: 5 })
```

One use case, batch-loaded — no N+1 in UI.

## 2.3 Evidence Over Claims

Skills and technologies link to projects and articles via relations. Tags alone are insufficient.

## 2.4 Audience Experience

Recruiters reach resume and projects without terminal. Engineers deep-link and search. Terminal accelerates discovery for all — entity search, not memorized commands.

---

# 3. User Journey

```
Landing → Boot (skippable) → Command Palette → First Search → Docked Terminal → Exploration → Project → Activity → Contact
```

Every stage is CMS-driven. Boot sequence from `BootSequenceConfig`. Palette from `SearchService` (Postgres). Traditional nav always available. Deep links never require terminal.

Project pages assemble **relation bundles** server-side via use case — not client fetches.

---

# 4. High-Level System Architecture

## 4.1 System Topology (Phase 1)

```mermaid
flowchart TB
    subgraph Vercel["Vercel (single deployment)"]
        APP[apps/app — Next.js]
        APP --> RSC[Server Components]
        APP --> SA[Server Actions]
        APP --> RH[Route Handlers /api]
        APP --> CRON[Vercel Cron Routes]
    end

    subgraph Packages
        CORE[packages/core]
        DBPKG[packages/db — Prisma]
        UI[packages/ui]
    end

    subgraph ExternalFreeTier
        NEON[(Neon PostgreSQL)]
        CLD[Cloudinary Free Tier]
    end

    APP --> CORE
    CORE --> DBPKG
    DBPKG --> NEON
    SA --> CLD
    RH --> CORE
```

**One deployment. One platform bill. Zero always-on workers.**

## 4.2 Production Stack (Binding)

| Layer | Technology | Why |
|---|---|---|
| **Hosting** | Vercel (free tier) | Native Next.js, preview URLs, cron, edge |
| **Application** | Single Next.js 15 App Router | Route groups separate public/admin; one bundle strategy with middleware |
| **Backend** | Server Actions + Route Handlers | No separate API server |
| **Database** | Neon PostgreSQL (free tier) | Serverless Postgres, branching for preview |
| **ORM** | Prisma | Mature DX, migrations, Neon-compatible |
| **Auth** | Better Auth | Modern Next.js auth, DB sessions without Redis |
| **Storage** | Cloudinary free tier | Transforms on CDN; no Sharp worker needed |
| **Search** | Postgres FTS + pg_trgm | No dedicated search server |
| **Cache** | Next.js `unstable_cache` + `revalidateTag` | No Redis |

**UploadThing** is an acceptable alternative to Cloudinary if direct Next.js integration proves simpler — same architectural role (external media, no self-hosted object storage).

## 4.3 What We Explicitly Do Not Build (Phase 1)

| Excluded | Why deferred | Trigger to reconsider |
|---|---|---|
| **Redis** | Neon + Next cache sufficient at hundreds of records | p95 read latency > 200ms after DB tuning; OR need distributed rate limit at scale |
| **BullMQ / queues** | No worker process on Vercel free tier | GitHub ingest > 50 events/day causing publish timeouts |
| **Outbox pattern** | Synchronous side effects acceptable at this scale | Publish p95 > 3s or failed side effects > 0.1% |
| **Dedicated workers** | Vercel Cron + sync processing | Job runtime exceeds serverless limits consistently |
| **Meilisearch** | Postgres FTS sufficient for hundreds of docs | Search p95 > 150ms OR doc count > 2,000 OR relevance complaints |
| **Separate admin app** | Route groups + middleware simpler for one maintainer | Admin JS > 500kb bloating public pages despite code-splitting |
| **Microservices** | Never for this product | N/A |
| **S3/R2 self-hosted** | Cloudinary free tier covers media + transforms | Storage > Cloudinary free quota |

## 4.4 Modular Monolith (In-Process)

Logical modules in `packages/core` with strict dependency rules. Physical deployment is **monolithic** — one Next.js process. Modules remain extraction-ready without being extracted prematurely.

## 4.5 Publish Flow (Phase 1 — Synchronous)

```mermaid
sequenceDiagram
    participant A as Admin
    participant SA as Server Action
    participant UC as Use Case
    participant DB as Neon Postgres

    A->>SA: Publish Project
    SA->>UC: publishProject(id)
    UC->>DB: BEGIN — update status, revision, search_document
    DB-->>UC: COMMIT
    UC->>UC: revalidateTag('project:slug')
    UC-->>A: success
```

Search index update happens **in the same transaction** as publish (upsert `search_documents` row). Cache invalidation via Next.js tags. No outbox. No worker.

**Trade-off accepted:** Publish request may take 200–800ms. Acceptable for single-admin, low-frequency publishes.

**When outbox returns:** Publish p95 > 3s consistently, or side effect failures require retry infrastructure.

## 4.6 Scheduled Publish

**Phase 1:** Vercel Cron hits `/api/cron/publish-scheduled` daily (or hourly). Route validates `CRON_SECRET`, promotes `scheduled` → `published`, reindexes, revalidates tags.

**Deferred:** Sub-minute scheduling precision, high-volume scheduled jobs.

---

# 5. Monorepo Architecture

## 5.1 Repository Layout

```
samyaakos/
├── apps/
│   └── app/                      # Single Next.js application
│       ├── app/
│       │   ├── (site)/           # Public portfolio routes
│       │   ├── (admin)/          # Admin dashboard routes
│       │   └── api/              # Route handlers (search, cron, webhooks)
│       ├── features/             # Feature modules (terminal, projects, …)
│       └── middleware.ts         # Auth guard for (admin)
├── packages/
│   ├── core/                     # Domain, use cases, ports
│   ├── db/                       # Prisma client re-export, repository impls
│   ├── ui/                       # Design system
│   └── shared/                   # Zod schemas, types, errors
├── prisma/
│   ├── schema.prisma
│   └── migrations/
├── scripts/                      # Codegen, dev helpers
└── docs/
```

## 5.2 Why Single App

| Alternative | Verdict |
|---|---|
| Two Next.js apps (web + admin) | Rejected for Phase 1 — two Vercel projects, duplicated config, ops overhead |
| Single app with route groups | **Selected** — one deploy, shared packages, middleware isolates admin |

**Trigger to split apps:** Measured admin bundle impact on public LCP despite dynamic imports AND code-splitting fails to isolate.

## 5.3 Dependency Rules

```
apps/app     → packages/core, packages/ui, packages/shared, packages/db
packages/core → packages/shared ONLY
packages/db   → packages/core, packages/shared, @prisma/client
packages/ui   → packages/shared ONLY
```

## 5.4 Route Group Strategy

| Group | Path prefix | Auth | Rendering |
|---|---|---|---|
| `(site)` | `/`, `/projects`, … | Public | RSC, aggressive cache |
| `(admin)` | `/admin/*` | Better Auth session required | RSC + client editors |
| `api` | `/api/*` | Per-route | Route handlers |

Admin lives at `/admin` — not a separate subdomain required for Phase 1.

---

# 6. Technology Stack

## 6.1 Next.js 15 (App Router) — Single Application

Server Components, Server Actions, Route Handlers, `revalidateTag`, Vercel Cron. **Favor native Next.js capabilities before external infrastructure.**

## 6.2 TypeScript (Strict)

No `any`. No disabled lint rules. No ignored compiler warnings.

## 6.3 Neon PostgreSQL

Free tier serverless Postgres. Connection pooling via Neon's pooler (required for serverless). SSL enforced.

**Why Neon over self-hosted:** Free tier, branching for preview DBs, zero ops.

## 6.4 Prisma

**Selected over Drizzle** per stack amendment. Prisma provides migrations, typed client, good Neon serverless adapter support.

**Trade-off:** Less explicit SQL than Drizzle. Mitigate with `$queryRaw` for graph batch queries and search ranking. Review generated queries in performance work.

Repositories implement ports defined in `packages/core`. Prisma types do not leak into domain — map to domain entities in repository layer.

## 6.5 Better Auth

Database-backed sessions in Neon — **no Redis required**.

- Credentials provider (email + password, Argon2id)
- Optional GitHub OAuth
- HttpOnly cookies, session table in Postgres
- Middleware protects `/admin/*`

**Why Better Auth over Auth.js:** Modern API, strong Next.js App Router integration, active development, DB sessions without extra infrastructure.

## 6.6 Tailwind CSS 4 + CSS Variables

Design tokens in `packages/ui`. Future theming via CSS custom properties.

## 6.7 Framer Motion (Constrained)

Boot sequence, terminal dock only. `prefers-reduced-motion` respected.

## 6.8 React Hook Form + Zod

Shared Zod schemas in `packages/shared` — single validation source for forms and Server Actions.

## 6.9 Cloudinary (Free Tier)

Media upload via Cloudinary unsigned/signed upload from admin. Transformations via URL parameters — **no Sharp worker**.

Store `cloudinary_public_id`, `url`, `alt_text`, dimensions on `MediaAsset` in Postgres.

**UploadThing alternative:** If Cloudinary quota or DX is limiting, swap via `MediaStoragePort` — same use case interface.

## 6.10 State Management

- **Default:** Server Components + props
- **Client refetch:** TanStack Query for search-as-you-type, admin lists
- **UI state:** Local `useState` / terminal Context only

No global client store. No Redis cache.

## 6.11 Caching — Next.js Only

| Mechanism | Use |
|---|---|
| `unstable_cache` | SiteConfig, navigation, entity by slug |
| `revalidateTag` | Invalidate on publish/update |
| ISR / `revalidate` | Static-ish pages where safe |
| CDN | Vercel edge for assets and pages |

**Deferred:** Redis, external cache. **Trigger:** p95 TTFB > 500ms after DB index tuning and Next cache optimization.

## 6.12 Rich Text — TipTap JSON

Structured block content for case studies. Typed block renderer on public site. `content_schema_version` on JSON columns.

**Phase 1 scope:** TipTap for project/case study bodies. Markdown acceptable for articles until editor unified.

## 6.13 Search — PostgreSQL Only (Phase 1)

`tsvector` + GIN index + `pg_trgm` for fuzzy matching. Lightweight client-side re-ranking for palette UX (boost exact matches, recency).

**No Meilisearch. No Elasticsearch. No Algolia** until measurable trigger (§16).

## 6.14 Deployment — Vercel Only

Single project. Preview deploys per PR. Environment variables in Vercel dashboard. Neon branch per preview (optional).

## 6.15 Monitoring & Analytics (Free Tier)

| Tool | Tier |
|---|---|
| Vercel Analytics | Free — Web Vitals |
| Vercel Logs | Free — request errors |
| Sentry | Free tier optional — error tracking |
| Plausible | Optional self-host or defer |

No paid observability required for Phase 1.

---

# 7. System Design Principles

Unchanged in intent, simplified in infrastructure:

- **Single Responsibility** — one use case per user intent
- **Separation of Concerns** — UI renders; core decides
- **Feature isolation** — entity modules in `packages/core`
- **Dependency boundaries** — core does not import Prisma or Next.js
- **Progressive complexity** — simplest solution until metrics say otherwise

**Ports/adapters only at real boundaries:** `SearchService`, `MediaStoragePort`, `EmailPort` — not every module.

---

# 8. Data Flow

## 8.1 Write Path (Admin via Server Action)

```
Admin Form → Zod validation → Server Action → Use Case → Domain rules
  → Prisma transaction (entity + revision + search_document upsert)
  → revalidateTag → response
```

All in one serverless invocation. Target < 1s p95.

## 8.2 Read Path (Public RSC)

```
Request → Server Component → unstable_cache wrapped use case → Prisma → DTO → render
```

On cache miss, Postgres serves indexed queries. No Redis hop.

## 8.3 Search Path

```
Terminal input → GET /api/search?q= → SearchService → Postgres FTS/trgm → JSON results
```

Optional client-side re-rank of top 20 results for palette responsiveness.

## 8.4 Logic Placement

| Logic | Location |
|---|---|
| Business rules | `packages/core/domain` |
| Orchestration | `packages/core/use-cases` |
| Persistence | `packages/db` (Prisma) |
| Validation shape | Zod in `packages/shared` |
| Presentation | `apps/app/features` |

---

# 9. Backend Architecture

## 9.1 Layers

Presentation (`apps/app`) → Server Actions / Route Handlers → Use Cases (`packages/core`) → Repositories (`packages/db`/Prisma) → Neon.

## 9.2 Server Actions vs Route Handlers

| Use | Mechanism |
|---|---|
| Admin mutations (CRUD, publish) | Server Actions |
| Search API (terminal client fetch) | Route Handler `GET /api/search` |
| Vercel Cron (scheduled publish) | Route Handler `GET /api/cron/*` |
| Future webhooks (GitHub) | Route Handler `POST /api/webhooks/*` |
| Contact form | Server Action or Route Handler |

## 9.3 Repositories

Implement core ports. Map Prisma models ↔ domain entities. Transactions via `prisma.$transaction()`.

## 9.4 Use Cases

All admin mutations and public reads go through use cases. Route handlers and Server Actions are **thin** — validate, call use case, map errors.

## 9.5 Error Handling

`AppError` hierarchy. Public: safe messages. Admin: detailed validation errors. Log server-side via `console.error` structured JSON (Vercel logs) — Sentry optional.

## 9.6 No Background Worker (Phase 1)

| Task | Phase 1 approach |
|---|---|
| Search reindex on publish | Sync in publish transaction |
| Scheduled publish | Vercel Cron route |
| Media transforms | Cloudinary on-the-fly URLs |
| Sitemap regen | On publish + daily cron |
| GitHub ingest | **Deferred** — manual Activity entry |

---

# 10. Frontend Architecture

## 10.1 Single App, Two Route Groups

`(site)` — public portfolio. `(admin)` — dashboard. Shared `packages/ui` and `packages/core`.

## 10.2 Server Components Default

All content pages are RSC. Client Components for terminal, search input, TipTap editor, media upload widget.

## 10.3 Feature Organization

```
apps/app/features/
├── terminal/
├── projects/
├── admin-project-editor/
├── search/
└── ...
```

## 10.4 Admin Bundle Isolation

- Dynamic `import()` for TipTap editor, admin-only charts
- `(admin)` layout loads admin chrome — never imported from `(site)` routes
- Middleware enforces auth before admin layout renders

## 10.5 No Business Logic in Components

Components receive DTOs. Server Actions call use cases. See §21.

---

# 11. Database Philosophy

## 11.1 Single Source of Truth

Neon Postgres is the heart. Everything public is editable via admin. See no-hardcoding inventory (unchanged from prior doc):

Homepage, hero, boot, nav, footer, SEO, suggestions, social links, contact, featured content — all database rows.

## 11.2 Content Graph

`entity_relations` table with typed edges. Relation type registry (enum or lookup table). Batch load via `getRelationBundle`.

## 11.3 Prisma Schema Conventions

- UUID v7 or cuid for IDs
- `deleted_at` soft delete
- `version` for optimistic concurrency in admin
- `status` enum: `draft | published | archived` (Phase 1 — defer `review`, `scheduled` optional)
- JSON columns for TipTap blocks with `contentSchemaVersion`

## 11.4 Revisions (Phase 1)

**Revision on publish only** — not every autosave.

**Deferred:** Per-save revision history, diff view. **Trigger:** Need to recover from bad edits more than once per month.

## 11.5 Search Documents Table

Denormalized `search_documents` with `tsvector` column, updated synchronously on publish. Drafts never indexed.

## 11.6 Migrations

Prisma migrate. Forward-only in production. Neon branch for testing migrations on preview.

---

# 12. Search Architecture

## 12.1 Entity-Driven Search

No command registry. Palette calls `/api/search`. Commands are `SearchAlias` rows or `NavigationAction` entities in the index.

## 12.2 Indexing (Synchronous)

On publish/update/archive:

1. Use case calls `toSearchDocument(entity, relations, aliases)`
2. Upsert `search_documents` in same transaction
3. Include relation target titles in document payload for cross-discovery

## 12.3 Postgres Implementation

```sql
-- Conceptual (actual in Prisma migration)
-- tsvector column on search_documents
-- GIN index on search_vector
-- pg_trgm index on title for fuzzy
```

Ranking (server-side SQL + optional client tweak):

1. Exact title match
2. Alias match
3. Tag match
4. trigram similarity on title
5. ts_rank on body
6. Manual boost field (admin)
7. Recency for activities/articles

## 12.4 Scale Expectations

Designed for **hundreds** of documents. Sub-150ms p95 at 500 documents with proper indexes.

## 12.5 Deferred: Meilisearch

| | |
|---|---|
| **Why deferred** | Extra service, cost, ops; Postgres sufficient at target scale |
| **When** | Phase 3 |
| **Trigger** | `search_documents` > 2,000 OR search p95 > 150ms after index tuning OR advanced faceting required |

`SearchService` port retained in core — Postgres adapter now, swap later without UI changes.

---

# 13. Admin Dashboard Philosophy

## 13.1 Operating System

Every public surface has an admin editor. "Where is this edited?" must always have an answer.

## 13.2 Admin-First Workflow

```
Schema → Admin CRUD → Search indexer → Public read view
```

## 13.3 Relations Panel

Every entity editor includes relation picker (uses same search API as terminal).

## 13.4 Content Classes

| Class | Source |
|---|---|
| **Content** | Database + admin (projects, hero, nav, SEO) |
| **Product copy** | `packages/shared/copy/en.json` (button labels, validation messages) |
| **Presentation** | Code constants (animation ms, layout breakpoints) |

Only **Content** is CMS Gate. Product copy is centralized but not admin-editable — avoids building CRUD for "Save" button text.

## 13.5 Phase 1 Publish Workflow

`draft → published → archived`. Optional `scheduled` with Vercel Cron promotion.

**Deferred:** `review` state, multi-role RBAC. **Trigger:** Second contributor joins.

---

# 14. Security Philosophy

- Better Auth with DB sessions — no Redis
- Middleware on `/admin/*`
- Authorization in use cases, not UI-only
- Zod validation on all Server Actions and Route Handlers
- Rate limit search and contact via **Postgres-backed sliding window** or Vercel WAF — no Redis required (simple `rate_limits` table with cleanup cron)
- Cloudinary signed uploads; validate MIME on confirm
- `CRON_SECRET` for cron routes
- Secrets in Vercel env only
- Neon SSL, least-privilege DB user for app

**Deferred:** 2FA, admin IP allowlist. **Trigger:** Security incident or public admin URL discovery.

---

# 15. Performance Philosophy

- RSC for content pages
- `unstable_cache` + tags — not Redis
- Cloudinary CDN URLs with transforms
- Dynamic import for terminal and admin editor
- Image dimensions to prevent CLS
- Batch relation loads in use cases
- Index all FKs and `(slug, status)` composites

**Vercel serverless limits:** Keep publish transaction lean. If approaching 10s timeout, split search upsert optimization — not queue infrastructure yet.

---

# 16. Progressive Roadmap & Deferred Complexity

## 16.1 Phase 1 — Ship (Current Architecture)

- Single Next.js app on Vercel free tier
- Neon + Prisma + Better Auth + Cloudinary
- Postgres search, content graph, admin CMS, terminal palette
- Sync publish + reindex, Vercel Cron for scheduled content
- Entity types (launch set): **Project, Article, Activity, Skill, MediaAsset, SiteConfig** (+ relations, aliases, navigation actions)
- Revision on publish

## 16.2 Deferred Features Registry

| Feature | Why deferred | Trigger to add |
|---|---|---|
| **Redis** | Next cache + Neon sufficient | p95 read > 200ms post-tuning; or rate limit table too hot |
| **BullMQ / job queue** | No worker on Vercel free | Webhook ingest or async jobs timeout serverless |
| **Outbox pattern** | Sync publish works at low volume | Publish failures or p95 > 3s |
| **Dedicated worker** | Cron + sync handles Phase 1 | Job processing exceeds serverless limits |
| **Meilisearch** | Postgres FTS enough for hundreds | 2k+ docs or p95 search > 150ms |
| **Split web/admin apps** | Route groups sufficient | Admin bundle measurably harms public LCP |
| **GitHub sync** | Manual activity works | > 5 activities/week to log manually |
| **Public API** | On-site sufficient | External consumer exists |
| **Per-save revisions** | Publish snapshots enough | Data loss incident from autosave |
| **RBAC** | Single maintainer | Second admin user |
| **AI assistant** | No RAG need at launch | Search + content volume justifies it |
| **Plugin system** | YAGNI | Open-source community emerges |
| **i18n** | English only | Non-English content exists |
| **Newsletter** | No audience yet | Subscriber count > 0 |
| **Self-hosted S3/R2** | Cloudinary free tier | Exceed Cloudinary quota |

## 16.3 Future Features (Architecture-Ready)

Each composes existing modules — no rewrite required:

- **GitHub sync:** Webhook Route Handler → normalize → Activity use case (same as manual create)
- **Public API:** Route Handlers under `/api/v1/public` calling existing use cases
- **CLI:** `packages/cli` invoking use cases — no HTTP
- **AI assistant:** RAG over `search_documents` table
- **Meilisearch:** New `SearchService` adapter in `packages/search`

## 16.4 Extension Principle

New features must answer: stored how? edited where? indexed how? related to what? If any answer is missing, design is incomplete.

---

# 17. Non-Functional Requirements

## 17.1 Scale Targets (Realistic)

| Content | Target |
|---|---|
| Projects | 100+ |
| Activities | 1,000+ |
| Articles | 100+ |
| Media | 1,000+ (Cloudinary quota aware) |
| Relations | 5,000+ |

## 17.2 Cost

**$0/month** on free tiers for Phase 1. Document quota limits (Neon storage, Vercel bandwidth, Cloudinary credits) in ops notes.

## 17.3 Availability

Best-effort on free tiers. Neon and Vercel provide reasonable uptime. No SLA requirement Phase 1.

## 17.4 Backup

Neon point-in-time recovery (free tier limits apply). Export script (`pnpm export:content`) for JSON dump — **build in Phase 1**.

## 17.5 Developer Experience

- `pnpm dev` — single Next.js dev server + local Neon or Docker Postgres
- Prisma migrate dev
- No Docker Compose required if using Neon dev branch

---

# 18. Engineering Principles

- Readable, self-documenting code
- Minimal comments — why not what
- Strict TypeScript — no `any`
- No duplicated logic or validation
- No hardcoded **content**
- Modular packages with clear boundaries
- Progressive complexity — do not build for 100k LOC day one
- Indie craftsmanship — every file has a purpose

---

# 19. Definition of Done

## 19.1 UX Gate
Recruiter understands feature in 10 seconds. No terminal-only paths.

## 19.2 Engineering Gate
Use cases, domain rules, tests. Expandable in one year without refactor.

## 19.3 CMS Gate
All content in database. Admin editor exists.

## 19.4 Search Gate
New publishable entity has `toSearchDocument` + sync index on publish.

## 19.5 Implementation Gate
See Appendix E. No `any`. No hardcoded content. Staff Engineer would approve.

## 19.6 Progressive Gate
If PR adds infrastructure (Redis, queue, worker, paid service), it must cite deferred registry trigger from §16.2 or be rejected.

---

# 20. Architectural Decision Records

### ADR-001: Progressive Architecture on Free Tier

**Problem:** Prior architecture required Redis, BullMQ, worker, multiple Vercel projects — ops overhead disproportionate to a single-maintainer portfolio.

**Selected:** Single Vercel deploy, Neon, Postgres-native search, sync side effects, Vercel Cron.

**Trade-offs:** Publish is synchronous; search less fuzzy than Meilisearch; cron granularity limited.

**Trigger to evolve:** Documented in §16.2 per feature.

---

### ADR-002: Single Next.js Application

**Problem:** Two apps doubled config, deploys, and free-tier project usage.

**Selected:** One app, `(site)` and `(admin)` route groups, middleware auth.

**Trigger to split:** Admin bundle harms public LCP despite code-splitting.

---

### ADR-003: Prisma ORM

**Problem:** Need typed data access with migrations on Neon serverless.

**Selected:** Prisma.

**Alternatives:** Drizzle (more explicit SQL), raw SQL (no DX).

**Trade-offs:** Query transparency. Use `$queryRaw` for search ranking and graph batches.

---

### ADR-004: Better Auth

**Problem:** Admin auth without Redis sessions.

**Selected:** Better Auth with Postgres session table.

**Trigger to change:** Never unless auth requirements exceed Better Auth capabilities.

---

### ADR-005: Cloudinary Free Tier

**Problem:** Media storage and transforms without S3, Sharp worker, or egress costs.

**Selected:** Cloudinary. UploadThing acceptable alternative via `MediaStoragePort`.

**Trigger to change:** Exceed free quota — evaluate paid Cloudinary or R2 + Cloudflare Images.

---

### ADR-006: Postgres Search Only (Phase 1)

**Problem:** Terminal palette needs search; dedicated search server violates simplicity constraint.

**Selected:** `search_documents` + FTS + pg_trgm. `SearchService` port for future swap.

**Trigger:** §16.2 Meilisearch row.

---

### ADR-007: Synchronous Publish (No Outbox)

**Problem:** Prior outbox + worker ensured reliable side effects but required infrastructure absent on free tier.

**Selected:** Transactional publish including search upsert + `revalidateTag` in Server Action.

**Trigger:** Publish p95 > 3s or side effect failure rate unacceptable.

---

### ADR-008: Entity Graph via entity_relations

**Unchanged.** Core product differentiator. Batch-loaded relation bundles.

---

### ADR-009: Entity Search — Commands Are Aliases

**Unchanged.** No command parser. NavigationAction + SearchAlias indexed in Postgres.

---

### ADR-010: Content Graph + Data-First + Admin-First

**Unchanged.** Constitutional design order preserved. Infrastructure simplified, product architecture preserved.

---

# 21. Implementation Standards

## 21.1 Philosophy

Maintainable in one year. Indie craftsmanship, not enterprise ceremony. Never add Redis, queues, or workers without §16.2 trigger.

## 21.2 Code Quality

- SaaS-quality readability, indie-scale scope
- Files ≤300 lines (guideline)
- No god components/hooks
- No unnecessary wrappers
- Abstractions at rule of three

## 21.3 Hard Rules

- Strict TS, no `any`, no disabled lint
- No hardcoded content in `(site)` routes
- Business logic in `packages/core` only
- Single Zod schema per boundary
- Prisma confined to `packages/db`

## 21.4 Components & Hooks

UI renders DTOs. Hooks for UI behavior only — not business workflows.

## 21.5 Server Actions

Thin: parse → validate → use case → revalidateTag → return. No Prisma in components.

## 21.6 Testing

- Domain rules: unit tests
- Use cases: mocked repos
- Repositories: integration tests against Postgres (Neon branch or Testcontainers)
- E2E: Playwright — search + project page (skip boot in CI)

## 21.7 Pre-Merge Checklist

See Appendix E.

---

## Appendix A: Glossary

| Term | Definition |
|---|---|
| **Progressive Architecture** | Start simple; add complexity only on measurable triggers |
| **Content Graph** | Typed entity relations enabling automatic related content |
| **SearchDocument** | Denormalized row in `search_documents` for FTS |
| **Relation Bundle** | Pre-resolved related entities in a PublicDTO |
| **CMS Gate** | Public content editable via admin without code changes |
| **Progressive Gate** | No new infrastructure without §16.2 trigger |

---

## Appendix B: Entity Registration Checklist

1. [ ] Domain module in `packages/core`
2. [ ] Prisma model + repository
3. [ ] Use cases (CRUD, publish, public read)
4. [ ] `toSearchDocument` + sync index on publish
5. [ ] Admin editor under `(admin)`
6. [ ] Public route under `(site)` if applicable
7. [ ] Relations panel support
8. [ ] Tests: domain + use case
9. [ ] No hardcoded content

---

## Appendix C: Document Hierarchy

| Document | Relationship |
|---|---|
| `01_ARCHITECTURE.md` | **Authoritative** |
| Future docs | Must conform; must not re-introduce deferred infra without amendment |

---

## Appendix D: Architecture Self-Review (Post-Amendment)

**Verdict:** Architecture is now **appropriate for a single-maintainer, free-tier, indie engineering portfolio** while preserving the product differentiators (CMS, graph, entity search, terminal palette).

**Removed weight:** Redis, BullMQ, outbox, workers, dual apps, Meilisearch Phase 1, S3/Sharp pipeline.

**Preserved:** Data-first, admin-first, search-first, graph relations, modular packages, strict layering, implementation standards.

**Remaining risks:**
- Vercel serverless timeout on heavy publish — monitor; optimize SQL before adding queue
- Cloudinary free quota — track usage; export script for portability
- Single-app admin/public bundle — measure; split only on data
- Prisma query N+1 — use explicit includes and batch queries in repositories

**Principal Engineer approval:** Conditional **yes for Phase 1** — ship this, measure, evolve per §16.2.

---

## Appendix E: Implementation Pre-Merge Checklist

### Architecture
- [ ] No Redis, BullMQ, worker, outbox, or paid service without §16.2 justification
- [ ] Business logic in `packages/core`
- [ ] Prisma only in `packages/db`
- [ ] Server Actions thin; use cases tested

### Content
- [ ] No hardcoded content in `(site)`
- [ ] Admin editor for every new public field
- [ ] Search index updated on publish (sync)

### Quality
- [ ] Strict TS, no `any`
- [ ] Empty/loading/error states
- [ ] Keyboard accessible
- [ ] UX, Engineering, CMS, Search Gates (§19)

---

*SamyaakOS: beautifully engineered indie product. The database is the heart. The admin is the operating system. Complexity earns its place.*
