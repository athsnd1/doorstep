# Doorstep — System Design Document

> **Scope:** Based on a full review of the `doorstep` repository (`backend/`, `frontend/`, `backend/drizzle/`, `README.md`, and `PROJECT_GUIDELINES.md`).

---

## 1. Overview & Goals

**Doorstep** is a web-based student accommodation marketplace built for the **University of Uyo** (Akwa Ibom State, Nigeria). It connects students looking for off-campus housing around the **Town / Annex**, **Permanent Site**, and wider Uyo areas with **agents** and **landlords**, supervised by **admins**.

### Core Capabilities
- **Authentication & Role Onboarding:** Email sign-up/sign-in via Clerk, one-time role selection (`student`, `agent`, `landlord`), and admin promotion via Clerk `publicMetadata` / admin panel.
- **Identity Verification:** Agents and landlords submit government IDs and supporting ownership/agency documents to a private storage bucket; admins review applications using short-lived signed URLs with mandatory audit logging. Documents are purged after a review decision is finalized.
- **Property Listings & Moderation:** Verified agents and landlords create, edit, delete, and manage photos (up to 8 images, cover selection) for rental properties across Uyo neighbourhoods. Admins approve, reject, revoke, restore, or delete listings.
- **Discovery, Shortlisting & Reviews:** Students browse, search, and filter available listings (by keyword, property type, campus zone, price range, and amenities), save favourites, and post/update 1–5 star reviews.
- **Support & User Administration:** Users file support tickets; admins triage tickets and manage user accounts (suspend/unsuspend via Clerk ban + DB flag, promote to admin).

### Non-Goals (Not Currently Implemented)
- In-app messaging/chat, viewing scheduling, payments/escrow, roommate matching, agent directory, map pins, property sales, and push/email notifications. Several schema columns and commented navigation entries anticipate these features.

---

## 2. High-Level Architecture

Doorstep follows a **three-tier architecture** with managed third-party services for identity and object storage.

```mermaid
flowchart TB
    subgraph Client["Client Tier (Browser)"]
        SPA["React 19 + Vite SPA\n(TanStack Query, Axios, React Router 8)"]
    end

    subgraph Auth["Identity Provider"]
        Clerk["Clerk Auth & Webhooks\n(Sessions, JWTs, publicMetadata, Svix)"]
    end

    subgraph Backend["Application Tier (Node.js)"]
        API["Express 5 REST API\n(TypeScript, Drizzle ORM, Multer)"]
        Tunnel["ngrok Tunnel\n(Local dev webhooks only)"]
    end

    subgraph Data["Data & Storage Tier"]
        PG[("PostgreSQL\n(9 tables, 9 enums)")]
        SB_Pub["Supabase Storage\nPublic Bucket: listing-images"]
        SB_Priv["Supabase Storage\nPrivate Bucket: verification-documents"]
    end

    SPA -->|"HTTPS / REST + Bearer JWT"| API
    SPA <-->|"Sign-in / Sign-up / Session"| Clerk
    Clerk -->|"Webhook events\n(user.created, user.updated, user.deleted)"| Tunnel
    Tunnel -->|"POST /api/webhooks/clerk"| API
    API <-->|"JWT verification & Admin API\n(updateUserMetadata, banUser)"| Clerk
    API <-->|"SQL via node-postgres"| PG
    API -->|"Upload / Delete listing photos"| SB_Pub
    SPA -.->|"Direct public image CDN fetch"| SB_Pub
    API -->|"Upload / 60s Signed URL / Purge"| SB_Priv
    SPA -.->|"View verification docs via 60s signed URL"| SB_Priv
```

### Key Architectural Characteristics
- **Stateless API Authentication:** The backend validates Clerk JWTs on every protected request via `clerkMiddleware()` and `getAuth(req)` without managing local sessions.
- **Event-Driven User Mirror:** Clerk is the source of truth for identity and authentication; PostgreSQL holds an application mirror (`users`) kept in sync via signed Clerk webhooks.
- **Strict Separation of Public vs. Sensitive Media:** Listing photos are stored in a public Supabase bucket with aggressive caching (`Cache-Control: 31536000`). Verification documents reside in a private bucket, never expose their `storageKey` to clients, are only accessed through 60-second signed URLs, and are deleted upon review completion.
- **Direct Client-to-Landlord Contact:** Rather than an in-app chat system, each listing stores a validated Nigerian `contactPhone` (`+234XXXXXXXXXX`) that students use to reach owners directly.

---

## 3. Technology Stack

| Layer | Technology | Notes |
| --- | --- | --- |
| **Frontend Framework** | React `19.3.1`, TypeScript `6.0.3`, Vite `8.4.3` | Code-split via `React.lazy` in `LazyRoutes.tsx` |
| **Routing** | React Router `8.5.4` (`BrowserRouter`) | Role-gated nested routes via `RequireRole` |
| **State / Data Fetching** | TanStack Query `5.108.7`, Axios `1.22.0` | 5-min default `staleTime`, optimistic toggle for saves |
| **Styling & UI** | Tailwind CSS `4.3.5`, shadcn `4.24.1`, `@base-ui/react`, `lucide-react`, `@hugeicons/react`, `react-hot-toast` | Custom cream/ink/red neo-brutalist theme (`shadow-pop`) |
| **Auth (Client & Server)** | `@clerk/react` `6.22.2`, `@clerk/express` `2.1.110` | Svix signature verification for webhooks |
| **Backend Runtime** | Node.js (ESM), Express `5.3.0`, TypeScript `7.0.2`, `tsx` | Native async error forwarding in Express 5 |
| **File Uploads** | `multer` `2.5.0` (memory storage) | Magic-byte header validation in `storage.service.ts` |
| **Database & ORM** | PostgreSQL (`pg` `8.23.1`), Drizzle ORM `1.0.0-rc.6`, `drizzle-kit` | 6 committed SQL migrations in `backend/drizzle/` |
| **Object Storage** | `@supabase/supabase-js` `2.120.1` | 2 buckets: `listing-images`, `verification-documents` |
| **Validation** | Manual parser functions (`listings.service.ts`), regex phone check (`zod` `4.6.7` installed) | Zod is in both `package.json` files but validation is currently hand-rolled |

---

## 4. Domain & Role Model

Role values are defined in both Clerk `publicMetadata.role` and the PostgreSQL `role` enum: `student`, `agent`, `landlord`, `admin`.

| Capability | Student | Agent | Landlord | Admin |
| --- | :---: | :---: | :---: | :---: |
| Choose initial role (one-time) | Yes | Yes | Yes | No (metadata / admin action) |
| Browse & view visible listings | Yes | Yes | Yes | Yes (plus hidden/rejected) |
| Save / unsave listings | Yes | No (`403`) | No (`403`) | No (`403`) |
| Create / edit / delete own review | Yes | No (`403`) | No (`403`) | No (`403`) |
| View "My Reviews" / Received Reviews | Written | Received | Received | No (`403`) |
| Submit identity verification | No (`403`) | Yes | Yes | No (`403`) |
| Create listing (requires `approved` verification) | No (`403`) | Yes | Yes | No (`403`) |
| Manage own listings & images | No | Own only | Own only | Delete / status override |
| Update own phone number | Yes | Yes | Yes | Yes |
| Create support ticket | Yes | Yes | Yes | Yes |
| Review identity apps & view signed doc URLs | No (`403`) | No (`403`) | No (`403`) | Yes |
| Approve / reject / revoke / restore / delete any listing | No (`403`) | No (`403`) | No (`403`) | Yes |
| List users, suspend/unsuspend, promote to admin | No (`403`) | No (`403`) | No (`403`) | Yes |
| List & update support ticket statuses | No (`403`) | No (`403`) | No (`403`) | Yes |

### Uyo Geographic Configuration
Neighbourhoods are shared between `backend/src/config/areas.ts` and `frontend/src/config/areas.ts` (city fixed to `"Uyo"`):
- **Town / Annex:** Ikpa Road, Urua Ekpa, Itu Road, Udoette Street
- **Permanent Site:** Nwaniba Road, Ekpri Nsukara, Use Offot, Nsukara Offot, Shelter Afrique
- **Wider Uyo:** Ikot Ekpene Road, Ewet Housing, Osongama Estate, Oron Road, Abak Road, Edet Akpan Avenue

---

## 5. Data Model (PostgreSQL + Drizzle ORM)

Defined in [`backend/src/db/schema.ts`](../backend/src/db/schema.ts). The schema contains **9 tables** and **9 enums**.

```mermaid
erDiagram
    users ||--o{ verification_applications : "submits (user_id)"
    users ||--o{ verification_applications : "reviews (reviewed_by)"
    users ||--o{ verification_audit_logs : "performs (admin_id)"
    users ||--o{ properties : "owns (owner_id)"
    users ||--o{ properties : "reviews (reviewed_by)"
    users ||--o{ reviews : "writes (user_id, cascade)"
    users ||--o{ saved_properties : "saves (user_id, cascade)"
    users ||--o{ support_tickets : "files (user_id, cascade)"

    verification_applications ||--o{ verification_documents : "has (cascade)"
    verification_applications ||--o{ verification_audit_logs : "audited_by"
    verification_documents ||--o{ verification_audit_logs : "referenced_by (set null)"

    properties ||--o{ property_images : "has (cascade)"
    properties ||--o{ reviews : "receives (cascade)"
    properties ||--o{ saved_properties : "saved_in (cascade)"

    users {
        uuid id PK
        text clerk_id UK "NOT NULL"
        text email
        text first_name
        text last_name
        text phone "Normalized +234..."
        text image_url
        role role "NULL until chosen"
        text address
        text city
        double latitude "Reserved"
        double longitude "Reserved"
        verification_status verification_status "DEFAULT not_required"
        boolean is_suspended "DEFAULT false"
        timestamp created_at
        timestamp updated_at
    }

    verification_applications {
        uuid id PK
        uuid user_id FK "-> users.id"
        applicant_type applicant_type "agent | landlord"
        application_status status "DEFAULT pending"
        text agency_name
        text agency_address
        text agency_phone
        text property_address
        text authorization_details
        text rejection_reason
        uuid reviewed_by FK "-> users.id"
        timestamp reviewed_at
        timestamp submitted_at
        timestamp created_at
    }

    verification_documents {
        uuid id PK
        uuid application_id FK "-> verification_applications.id"
        verification_document_type document_type
        text file_name
        text storage_key "Never exposed to client"
        text mime_type
        timestamp created_at
    }

    verification_audit_logs {
        uuid id PK
        uuid application_id FK "-> verification_applications.id"
        uuid document_id FK "-> verification_documents.id (SET NULL)"
        uuid admin_id FK "-> users.id"
        verification_audit_action action "document_viewed | approved | rejected"
        timestamp created_at
    }

    properties {
        uuid id PK
        uuid owner_id FK "-> users.id"
        text title
        text description
        property_type type
        listing_purpose purpose "DEFAULT rent (sale unused)"
        numeric price "12,2"
        integer bedrooms
        integer bathrooms
        text address
        text city
        text neighbourhood
        double latitude "Reserved"
        double longitude "Reserved"
        text contact_phone
        text_array amenities "DEFAULT empty"
        property_availability availability "DEFAULT available"
        verification_status verification_status "DEFAULT pending"
        text rejection_reason
        uuid reviewed_by FK "-> users.id"
        timestamp reviewed_at
        timestamp created_at
        timestamp updated_at
    }

    property_images {
        uuid id PK
        uuid property_id FK "-> properties.id"
        text image_url
        text storage_key "Never exposed to client"
        boolean is_primary "DEFAULT false"
        integer sort_order "DEFAULT 0"
        timestamp created_at
    }

    reviews {
        uuid id PK
        uuid user_id FK "-> users.id"
        uuid property_id FK "-> properties.id"
        integer rating "CHECK 1..5"
        text comment
        timestamp created_at
        timestamp updated_at
    }

    saved_properties {
        uuid id PK
        uuid user_id FK "-> users.id"
        uuid property_id FK "-> properties.id"
        timestamp created_at
    }

    support_tickets {
        uuid id PK
        uuid user_id FK "-> users.id"
        text title
        text description
        support_ticket_status status "DEFAULT open"
        timestamp created_at
        timestamp updated_at
    }
```

### Database Enums & Key Constraints
| Object | Values / Rule |
| --- | --- |
| `role` | `student`, `agent`, `landlord`, `admin` |
| `verification_status` | `not_required`, `pending`, `approved`, `rejected` |
| `applicant_type` | `agent`, `landlord` |
| `application_status` | `pending`, `approved`, `rejected` |
| `verification_audit_action` | `document_viewed`, `approved`, `rejected` |
| `verification_document_type` | `government_id`, `ownership_document`, `authorization_letter`, `business_document`, `other` |
| `property_type` | `self_contain`, `one_bedroom`, `two_bedroom`, `three_bedroom`, `shared_room`, `hostel` |
| `listing_purpose` | `rent`, `sale` (only `rent` used by API today) |
| `property_availability` | `available`, `rented`, `sold`, `unavailable` |
| `support_ticket_status` | `open`, `in_progress`, `resolved` |
| `reviews_user_property_idx` | Unique index on `(user_id, property_id)` — enables upsert via `onConflictDoUpdate` |
| `reviews_rating_check` | `CHECK (rating BETWEEN 1 AND 5)` |
| `saved_properties_user_property_idx` | Unique index on `(user_id, property_id)` — idempotent saves via `onConflictDoNothing` |

### Delete Semantics & Cascades
- Deleting a `property` cascades to `property_images`, `reviews`, and `saved_properties`. Supabase files are cleaned up on a best-effort basis after the DB delete.
- Deleting a `verification_application` cascades to `verification_documents`; `verification_audit_logs.document_id` uses `ON DELETE SET NULL` so audit trails survive document purging.
- `properties.owner_id`, `verification_applications.user_id`, and `verification_audit_logs.admin_id` **do not** specify `ON DELETE CASCADE` or `SET NULL`, which affects Clerk `user.deleted` webhook handling (see Section 11).

---

## 6. Backend Architecture

The Express 5 backend (`backend/src/`) follows a layered **Route → Middleware → Controller → Service → DB / Storage** structure.

```mermaid
flowchart LR
    Req["Incoming HTTP Request"] --> Split{"Path starts with\n/api/webhooks?"}
    Split -->|"Yes"| Raw["express.raw(application/json)\n+ verifyWebhook (Svix)"]
    Raw --> WHCtrl["webhook.controller\n-> webhook.service"]

    Split -->|"No"| JSON["express.json()"]
    JSON --> CORS["cors(FRONTEND_URL)"]
    CORS --> ClerkMW["clerkMiddleware()"]
    ClerkMW --> Route{"Route Group"}

    Route -->|"/api/users"| UsersMW["getAuth()"]
    Route -->|"/api/verification"| VerMW["getAuth() + Multer (5 files, 5MB)\n/ requireAdmin on /admin/*"]
    Route -->|"/api/listings"| ListMW["getAuth() + Multer (8 imgs, 5MB)\n/ requireAdmin on /admin/*"]
    Route -->|"/api/support"| SupMW["getAuth() / requireAdmin on /admin/*"]
    Route -->|"/api/admin/users"| AdmMW["requireAdmin (router-wide)"]

    UsersMW --> Ctrl["Controllers"]
    VerMW --> Ctrl
    ListMW --> Ctrl
    SupMW --> Ctrl
    AdmMW --> Ctrl

    Ctrl --> Svc["Domain Services\n(listings, reviews, verification,\nadmin-*, support, users, storage)"]
    Svc --> DB[("PostgreSQL (Drizzle)")]
    Svc --> SB[("Supabase Storage")]
    Svc --> ClerkAPI["Clerk Backend API"]
```

### Middleware Ordering Rationale
1. **`/api/webhooks` is mounted before `express.json()` and `cors()`:** Clerk/Svix webhook verification requires the exact raw JSON byte stream. Mounting `express.json()` first would parse and discard the raw body, breaking signature verification.
2. **`cors({ origin: process.env.FRONTEND_URL! })`:** Restricts browser origins to the configured frontend URL.
3. **`clerkMiddleware()`:** Parses bearer JWTs and populates request auth state consumed by `getAuth(req)`.
4. **`requireAdmin` middleware:** Checks `getAuth(req).userId` (`401`), fetches the local PostgreSQL user record, verifies `user.role === "admin"` (`403`), and passes the internal UUID via `res.locals.adminId`.
5. **Upload middlewares (`upload.middleware.ts`):** Uses `multer.memoryStorage()` so files never touch the container filesystem:
   - Verification docs: JPG, PNG, PDF; max 5 MB each; max 5 files.
   - Listing images: JPG, PNG, WebP; max 5 MB each; max 8 files.
   - `storage.service.ts` additionally inspects binary magic bytes (`FF D8 FF`, `89 50 4E 47`, `%PDF`, `RIFF....WEBP`) and generates random UUID storage paths.

### Shared Backend Modules
- `services/listing-visibility.ts` — Single source of truth (`visibleToStudents`) reused by `browseListings`, `getSavedListings`, `saveListing`, and `reviews.service.ts`.
- `services/users.service.ts` — Exports `normalizeNigerianPhone()`, reused by `verification.service.ts` and `listings.service.ts`.
- `services/admin-verification.service.ts` — Exports `assertUuid()`, reused across listing, review, and admin services.
- `services/reviews.service.ts` — Exports `getRatingSummaries(ids)` for batched `AVG` / `COUNT` aggregation without N+1 queries.

---

## 7. Frontend Architecture

The React SPA (`frontend/src/`) separates concerns across pages, reusable domain components, TanStack Query hooks, and route guards.

```mermaid
flowchart TB
    Root["main.tsx\nQueryClientProvider -> BrowserRouter -> ClerkWithRouter"] --> App["App.tsx / Routes.tsx\n(Suspense + React.lazy)"]
    App --> Public["Public Routes\n/, /login/*, /sign-up/*"]
    App --> Onboard["/choose-role\n(One-time role setup)"]
    App --> Redirect["/dashboard\n(Redirects to /dashboard/:role or /choose-role)"]
    App --> Guard["RequireRole Guard\n(Reads useAuth().user.role)"]

    Guard --> Student["/dashboard/student/*\n(DashboardLayout)"]
    Guard --> Agent["/dashboard/agent/*\n(DashboardLayout)"]
    Guard --> Landlord["/dashboard/landlord/*\n(DashboardLayout)"]
    Guard --> Admin["/dashboard/admin/*\n(DashboardLayout)"]

    Student & Agent & Landlord & Admin --> Hooks["TanStack Query Hooks\n(src/hooks/use*.ts)"]
    Hooks --> Axios["api.ts (Axios)\nRequest interceptor attaches Clerk Bearer token"]
```

### TanStack Query Cache Key Conventions
| Query Key | Source Hook | Invalidated By |
| --- | --- | --- |
| `["profile", "me"]` | `useMyProfile` (retries 404 up to 3×, 1.5 s delay) | `useUpdatePhone`, `useSubmitApplication`, `useReviewApplication` |
| `["verification", "me"]` | `useMyVerification` | `useSubmitApplication` |
| `["verification", "pending"]` | `usePendingApplications` | `useReviewApplication` |
| `["listings", "browse", filters]` | `useBrowseListings` (`keepPreviousData`) | Broad `["listings"]` invalidation on mutations |
| `["listings", "detail", listingId]` | `useListing` (no retry on `404`) | Broad `["listings"]` invalidation |
| `["listings", "mine"]` | `useMyListings` | Broad `["listings"]` invalidation |
| `["listings", "saved"]` | `useSavedListings` | `useToggleSave` (optimistic update + settle refetch) |
| `["listings", "pending"]` | `usePendingListings` | `useReviewListing` / broad `["listings"]` |
| `["listings", "reviews", listingId]` | `useReviews` | `useSaveReview`, `useDeleteReview` |
| `["all-reviews", userId]` | `useAllReviews` | `useSaveReview`, `useDeleteReview` |

*(Note: `useOpenDocument` uses `useMutation` instead of `useQuery` so 60-second signed document URLs are never cached.)*

### Implementation Status of Frontend Pages
| Area | Status | Notes |
| --- | --- | --- |
| Landing, Login, Sign-Up, Choose Role | Implemented | Clerk-hosted auth components styled via `clerkAppearance.ts` |
| Student Home, Browse, Saved, Reviews, View Property, Support, Profile | Implemented | Wired to live backend APIs |
| Agent Home, My Listings, Applications, Create Listing, Verify Identity, Reviews, Support, Profile | Implemented | Wired to live backend APIs |
| Admin Home, Users, Verification, Approvals, All Listings, Reports, View Property, Profile | Implemented | Wired to live backend APIs |
| Landlord My Listings, Applications, Create Listing, Verify Identity, Reviews, Support, Profile | Implemented | Wired to live backend APIs |
| Landlord Home (`LandlordHome.tsx`) | **Static** | Displays placeholder "Add your first property" state; not yet wired to `useMyListings` / `useMyVerification` like `AgentHome.tsx` |
| Notifications (`NotificationsPage.tsx`) | **Empty stub** | Renders an empty fragment |
| Student Nav: Agents, Roommates | **Unimplemented links** | Present in `navigation.ts` without routes in `Routes.tsx` (render `NotFoundPage`) |
| Messages, Viewings, Settings, Inquiries | **Planned** | Commented out in `navigation.ts` |

---

## 8. Core System Flows

### 8.1 Authentication, Role Selection & Webhook Sync

Because role selection updates Clerk metadata rather than writing directly to PostgreSQL, role synchronization is **eventually consistent** via Clerk's `user.updated` webhook.

```mermaid
sequenceDiagram
    actor User
    participant SPA as React SPA
    participant Clerk as Clerk Auth
    participant API as Express API
    participant DB as PostgreSQL

    User->>SPA: Sign up with email
    SPA->>Clerk: Create account
    Clerk-->>SPA: Active session (role = null)
    Clerk->>API: POST /api/webhooks/clerk (user.created)
    API->>API: verifyWebhook(req) via Svix secret
    API->>DB: INSERT users ON CONFLICT DO NOTHING

    SPA->>SPA: RequireRole sees role === null -> /choose-role
    User->>SPA: Select role (student | agent | landlord)
    SPA->>API: POST /api/users/role { role }
    API->>Clerk: clerkClient.users.getUser(userId)
    Note over API: Rejects with 409 if publicMetadata.role already set
    API->>Clerk: updateUserMetadata(publicMetadata: { role })
    API-->>SPA: 200 { role }

    par Async Webhook Sync
        Clerk->>API: POST /api/webhooks/clerk (user.updated)
        API->>DB: UPSERT users (role, email, name, imageUrl)
    and Client Reload
        SPA->>Clerk: user.reload()
        SPA->>SPA: Navigate to /dashboard/:role
        SPA->>API: GET /api/users/me (retries 404 up to 3x @ 1.5s)
        API->>DB: SELECT user + latest verification status
        API-->>SPA: 200 Profile
    end
```

---

### 8.2 Agent / Landlord Identity Verification & Audit Logging

Sensitive identity documents are stored privately, accessed only through audited 60-second signed URLs, and purged once reviewed.

```mermaid
sequenceDiagram
    actor Applicant as Agent / Landlord
    actor Admin
    participant SPA as React SPA
    participant API as Express API
    participant Priv as Supabase Private Bucket
    participant DB as PostgreSQL

    Applicant->>SPA: Submit form + docs (gov ID required, max 5 files)
    SPA->>API: POST /api/verification (multipart/form-data)
    API->>API: Check role, block if pending/approved, validate phone & docTypes
    API->>API: Verify magic bytes for each file
    API->>Priv: Upload {userId}/{uuid}.{ext}
    alt Upload succeeds
        API->>DB: TX: insert application, insert documents, set user.verification_status = pending, save phone
        API-->>SPA: 201 { id, status: pending }
    else TX or later upload fails
        API->>Priv: Compensating delete of uploaded keys
        API-->>SPA: 500 Error
    end

    Admin->>SPA: Open Verification Queue
    SPA->>API: GET /api/verification/admin/pending
    API->>DB: Query pending apps + docs (omits storageKey)
    API-->>SPA: 200 Pending applications

    Admin->>SPA: Click "View Document"
    SPA->>API: GET /api/verification/admin/documents/:docId/url
    API->>DB: INSERT verification_audit_logs (action = document_viewed)
    Note over API,DB: Fail-closed: if audit insert fails, no signed URL is issued
    API->>Priv: createSignedUrl(storageKey, 60s)
    Priv-->>API: Signed URL (TTL 60s)
    API-->>SPA: 200 { url, mimeType, fileName }
    SPA->>Priv: Render document inline

    Admin->>SPA: Approve or Reject (reason required for reject)
    SPA->>API: PATCH /api/verification/admin/:appId/review
    API->>DB: TX: update application, update user.verification_status, log audit (approved|rejected)
    API->>Priv: Delete document files from bucket
    opt Bucket delete succeeded
        API->>DB: DELETE verification_documents rows
        Note over DB: audit_logs.document_id becomes NULL (audit record retained)
    end
    API-->>SPA: 200 { id, status }
```

---

### 8.3 Listing Lifecycle & Visibility State Machine

Doorstep uses a **hybrid moderation model** enforced by `visibleToStudents` in [`backend/src/services/listing-visibility.ts`](../backend/src/services/listing-visibility.ts):

> A listing is visible to students when:
> 1. `(verification_status = 'approved' OR (verification_status = 'pending' AND rejection_reason IS NULL))`
> 2. **AND** the listing owner is **not** suspended (`is_suspended = false`)
> 3. **AND** for browse feeds, `availability = 'available'`.

This means **first-time submissions are immediately visible** (with pending status, ranked below approved listings), while **rejected or revoked listings remain hidden** — even after the owner edits them — until an admin explicitly approves them (which clears `rejection_reason`).

```mermaid
stateDiagram-v2
    [*] --> PendingNew: Owner creates listing\n(rejectionReason = NULL)\n[Visible in feed, ranked after approved]

    PendingNew --> Approved: Admin approves\n(reviewListing)\n[Visible, ranked first]
    PendingNew --> Rejected: Admin rejects + reason\n(reviewListing)\n[Hidden from students]

    Approved --> Rejected: Admin revokes + reason\n(changeListingStatus)\n[Hidden from students]
    Rejected --> Approved: Admin restores\n(changeListingStatus, clears reason)\n[Visible, ranked first]

    Approved --> PendingNew: Owner edits content or adds photos\n(rejectionReason stays NULL)\n[Stays visible during re-review]
    Rejected --> PendingAfterEdit: Owner edits content or adds photos\n(rejectionReason preserved)\n[Stays hidden until approved]

    PendingAfterEdit --> Approved: Admin approves\n(clears rejectionReason)
    PendingAfterEdit --> Rejected: Admin rejects + new reason

    Approved --> [*]: Owner or Admin deletes\n(cascade DB + best-effort storage cleanup)
    Rejected --> [*]: Owner or Admin deletes
    PendingNew --> [*]: Owner or Admin deletes
    PendingAfterEdit --> [*]: Owner or Admin deletes
```

*Note on ordering in `browseListings`:* Results are sorted with `approved` listings first (`CASE WHEN verification_status = 'approved' THEN 0 ELSE 1 END`), then newest first (`created_at DESC`).

---

### 8.4 Student Browse, Save & Review Flow

```mermaid
flowchart TD
    UI["StudentListingsPage\n(debounced search, filters, page)"] --> Hook["useBrowseListings(filters)"]
    Hook --> API["GET /api/listings?q&type&campus&minPrice&maxPrice&amenities&page&pageSize"]
    API --> Filter["Build WHERE clause:\n1. visibleToStudents\n2. availability = available\n3. Escaped ILIKE across title/area/city/address/desc\n4. type / campus -> AREA_NAMES / price range\n5. arrayContains(amenities)"]
    Filter --> Count["SELECT count(*) for pagination total"]
    Filter --> Rows["SELECT page rows (default 12, max 24)\nORDER BY approved first, created_at DESC"]
    Rows --> Batch["Batched enrichment queries (no N+1):\n1. Cover photos (is_primary = true)\n2. Viewer's saved_properties\n3. getRatingSummaries(ids)"]
    Batch --> Res["Return { items, total, page, pageSize }"]

    Res --> Heart["Student toggles Save heart"]
    Heart --> Opt["useToggleSave: Optimistic cache flip\nacross browse, detail & saved queries"]
    Opt --> SaveAPI["POST / DELETE /api/listings/:id/save\n(ON CONFLICT DO NOTHING)"]
    SaveAPI --> Refetch["onSettled: invalidate ['listings']"]
```

---

## 9. API Surface Reference

All endpoints except `/health` and `/api/webhooks/clerk` require a valid Clerk Bearer token (`401` if missing/invalid). Admin endpoints enforce `requireAdmin` (`403` if role ≠ `admin`).

### Health & Webhooks
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | Returns `{ message: "Server healthy" }` |
| `POST` | `/api/webhooks/clerk` | Svix signature | Syncs `user.created`, `user.updated`, `user.deleted` into `users` |

### Users & Role Onboarding (`/api/users`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/users/role` | Authenticated | One-time role selection (`student` \| `agent` \| `landlord`) in Clerk metadata (`409` if already set) |
| `GET` | `/api/users/me` | Authenticated | Returns profile + latest verification status (for agents/landlords) |
| `PATCH` | `/api/users/me` | Authenticated | Validates, normalizes (`+234...`), and updates phone number |

### Verification (`/api/verification`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/verification` | Agent / Landlord | Submit verification application + up to 5 docs (requires `government_id`) |
| `GET` | `/api/verification/me` | Authenticated | Fetch caller's latest verification application status |
| `GET` | `/api/verification/admin/pending` | Admin | List pending applications with document metadata (no `storageKey`) |
| `GET` | `/api/verification/admin/documents/:documentId/url` | Admin | Writes `document_viewed` audit log, returns 60s signed URL |
| `PATCH` | `/api/verification/admin/:applicationId/review` | Admin | Approve/reject application in TX, audit log, then purge documents |

### Listings & Reviews (`/api/listings`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/listings` | Verified Agent / Landlord | Create listing + 1–8 images (first image becomes cover) |
| `GET` | `/api/listings` | Authenticated | Browse paginated available listings visible to students |
| `GET` | `/api/listings/mine` | Agent / Landlord | List caller's own properties with cover image & rating summary |
| `GET` | `/api/listings/saved` | Student | List caller's saved properties (max 100, filtered by `visibleToStudents`) |
| `GET` | `/api/listings/reviews/all` | Student / Agent / Landlord | Reviews written (student) or received (owner) |
| `GET` | `/api/listings/:listingId` | Authenticated | Property detail; hidden/rejected only visible to owner & admin |
| `PATCH` | `/api/listings/:listingId` | Owner | Update fields/availability; content edits reset status to `pending` |
| `DELETE` | `/api/listings/:listingId` | Owner | Delete property (DB cascade + best-effort storage cleanup) |
| `POST` | `/api/listings/:listingId/images` | Owner | Add images (total ≤ 8); resets status to `pending` |
| `DELETE` | `/api/listings/:listingId/images/:imageId` | Owner | Remove image (≥ 1 must remain); promotes next image if cover removed |
| `PATCH` | `/api/listings/:listingId/images/:imageId/cover` | Owner | Reorders images and marks chosen image `isPrimary = true` |
| `POST` | `/api/listings/:listingId/save` | Student | Bookmark visible listing (idempotent) |
| `DELETE` | `/api/listings/:listingId/save` | Student | Remove bookmark |
| `GET` | `/api/listings/:listingId/reviews` | Authenticated | Rating summary + up to 50 latest reviews (reviewer last name initialed) |
| `PUT` | `/api/listings/:listingId/reviews` | Student | Create or update caller's review (upsert, rating 1–5) |
| `DELETE` | `/api/listings/:listingId/reviews` | Student | Delete caller's review |
| `GET` | `/api/listings/admin/pending` | Admin | List pending listings with owner info and images |
| `GET` | `/api/listings/admin/all` | Admin | List all properties with owner name and cover image |
| `PATCH` | `/api/listings/admin/:listingId/review` | Admin | Atomic pending-only approve/reject (`409` if already reviewed) |
| `PATCH` | `/api/listings/admin/:listingId/status` | Admin | Revoke (`approved → rejected`) or restore (`rejected → approved`) |
| `DELETE` | `/api/listings/admin/:listingId` | Admin | Delete any listing + best-effort image cleanup |

### Support (`/api/support`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/api/support` | Authenticated | Create support ticket (`open`) |
| `GET` | `/api/support/admin` | Admin | List all tickets joined with submitter details |
| `PATCH` | `/api/support/admin/:ticketId` | Admin | Update ticket status (`open` \| `in_progress` \| `resolved`) |

### Admin Users (`/api/admin/users`)
| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/admin/users` | Admin | List all users (omitting `clerkId`) with listing count |
| `PATCH` | `/api/admin/users/:userId/suspension` | Admin | Ban/unban in Clerk and toggle `is_suspended` (blocks self-suspension) |
| `PATCH` | `/api/admin/users/:userId/admin` | Admin | Set Clerk `publicMetadata.role = "admin"` and update DB role |

---

## 10. Security & Privacy Controls

| Control | Implementation |
| --- | --- |
| **Webhook Integrity** | Raw body preserved before `express.json()`; verified via `@clerk/express/webhooks` `verifyWebhook()` using `CLERK_WEBHOOK_SIGNING_SECRET`. |
| **File Upload Hardening** | Memory-only Multer, explicit MIME allow-lists, size & file-count limits, binary magic-byte header verification, and random UUID object keys (original filenames are never used in storage paths). |
| **Document Privacy & Data Minimization** | Verification docs sit in a private bucket; `storageKey` is excluded from API projections; admin reads write an audit log *before* minting a 60s signed URL; documents are purged from storage and DB after a decision. |
| **Authorization & IDOR Prevention** | `getOwnedListing()` scopes updates/deletes/image actions to `(id, ownerId)` and returns `404` for non-owners to avoid resource enumeration. `requireAdmin` verifies the role against PostgreSQL on every admin call. |
| **Input & Query Safety** | Parameterized Drizzle queries, `assertUuid()` checks before most UUID queries, `escapeLike()` prevents `%` / `_` wildcard abuse in `ILIKE`, Nigerian phone normalization (`+234[789][01]\d{8}`), and length caps on text inputs. |
| **Concurrency Safety** | `reviewListing()` and `changeListingStatus()` include the expected previous `verification_status` in the `WHERE` clause so double-clicks produce `409 Conflict` instead of overwriting decisions. |
| **Reviewer Privacy** | Public review listings display first name + last initial only (e.g., `Ada O.`). |

---

## 11. Code Review Findings & Technical Debt

Issues discovered directly in the codebase during review, ordered by severity:

### High Priority
1. **Webhook `user.deleted` fails on users with related records:** In [`backend/src/services/webhook.service.ts`](../backend/src/services/webhook.service.ts), `deleteUserByClerkId` executes `DELETE FROM users WHERE clerk_id = ...`. Because `properties.owner_id`, `properties.reviewed_by`, `verification_applications.user_id`, `verification_applications.reviewed_by`, and `verification_audit_logs.admin_id` lack `ON DELETE CASCADE` / `SET NULL`, deleting any user with listings, verification applications, or admin audit logs throws a foreign-key error (`500`), causing Clerk to retry indefinitely. **Recommendation:** Soft-delete/anonymize users or define explicit FK policies + preserve audit logs.
2. **Clerk ↔ DB split-brain on admin user mutations:** In [`backend/src/services/admin-users.service.ts`](../backend/src/services/admin-users.service.ts), `setSuspended()` and `makeAdmin()` mutate Clerk *first* and then PostgreSQL with no rollback/compensation if the DB write fails. **Recommendation:** Catch DB failure and revert Clerk state, or rely on Clerk webhooks as the single DB writer with idempotent retry.
3. **Missing global Express error handler:** Only [`backend/src/routes/admin-users.routes.ts`](../backend/src/routes/admin-users.routes.ts) registers an error-handling middleware. Unhandled rejections in `role.route.ts` or middleware fall through to Express 5's default HTML error handler instead of returning structured JSON.

### Medium Priority
4. **Missing UUID validation on support ticket updates:** [`backend/src/services/support.service.ts`](../backend/src/services/support.service.ts) (`updateTicketStatus`) does not call `assertUuid(ticketId)`. Passing a malformed ID hits PostgreSQL and returns `500` instead of `400`.
5. **Suspension only hides listings & bans Clerk login:** `isSuspended` is checked inside `visibleToStudents`, not inside authenticated write endpoints (`createListing`, `updateListing`, `saveReview`, etc.). An existing valid JWT before expiry could still mutate data until Clerk invalidates the session.
6. **Inconsistent re-review triggers on image mutations:** `addListingImages()` sends an approved listing back to `pending` (and always returns `verificationStatus: "pending"` even if unchanged), whereas `removeListingImage()` does **not** trigger re-review. Also, removing the cover image works cleanly, but owners can reorder/change the cover photo without review.
7. **Incomplete / dead frontend routes & dashboards:**
   - [`frontend/src/pages/landlord_pages/LandlordHome.tsx`](../frontend/src/pages/landlord_pages/LandlordHome.tsx) is static, unlike `AgentHome.tsx` which fetches live listings and verification status.
   - [`frontend/src/pages/NotificationsPage.tsx`](../frontend/src/pages/NotificationsPage.tsx) is an empty component.
   - [`frontend/src/config/navigation.ts`](../frontend/src/config/navigation.ts) links students to `/dashboard/student/agents` and `/dashboard/student/roommates`, which are not routed in `Routes.tsx` (leading to `404`).
   - [`frontend/src/routes/Routes.tsx`](../frontend/src/routes/Routes.tsx) exposes a stray test route `/dashboard/landlord/std` pointing to `StudentListingsPage`.
8. **Silent unexpected errors in `createListingHandler`:** In [`backend/src/controllers/listings.controller.ts`](../backend/src/controllers/listings.controller.ts), `createListingHandler` catches errors inline instead of calling `handleError(res, err)`, so `500` errors are not logged with `console.error`.
9. **Verification `/me` route placement & missing Zod schemas:** `GET /api/verification/me` sits below the `// Admins only` comment in `verification.routes.ts` (it does not use `requireAdmin`, which is functionally fine but misleading). Additionally, `zod` is installed in both packages but unused; replacing ad-hoc parsers will improve type safety and maintainability.

### Low Priority
10. **Import extension inconsistency:** `README.md` instructs using `.js` extensions for relative backend imports, but `webhook.routes.ts`, `webhook.controller.ts`, and `webhook.service.ts` use `.ts` (currently allowed only because `tsconfig.json` enables `rewriteRelativeImportExtensions: true`).
11. **Stale documentation & config comments:** [`backend/.env.example`](../backend/.env.example) comments `DATABASE_URL` as `"used by Prisma"`, though the repo uses Drizzle ORM.
12. **Redundant auth header logic:** [`frontend/src/hooks/useAllReviews.ts`](../frontend/src/hooks/useAllReviews.ts) manually fetches a Clerk token and attaches `Authorization`, duplicating the Axios request interceptor in `frontend/src/config/api.ts`.
13. **Duplicated area list:** `CAMPUS_AREAS` / `AREA_NAMES` are maintained separately in `backend/src/config/areas.ts` and `frontend/src/config/areas.ts` — drift risk as neighbourhoods evolve.
14. **Hardcoded ngrok dev host:** `frontend/vite.config.ts` includes a developer-specific ngrok hostname in `server.allowedHosts`.
15. **Unpaginated admin endpoints & public listing endpoints:** `GET /api/admin/users`, `GET /api/listings/admin/all`, and `GET /api/support/admin` return full table scans without pagination. Also `GET /api/listings` requires authentication; allowing public read-only browsing may improve SEO and student onboarding later.

---

## 12. Future Enhancements & Scaling Considerations

- **Database Indexing:** Add explicit indexes on `properties(verification_status, availability, created_at DESC)`, `properties(neighbourhood)`, `properties(price)`, `properties(owner_id)`, `property_images(property_id, is_primary)`, `verification_applications(status, submitted_at)`, and a PostgreSQL GIN index on `properties(amenities)` plus trigram (`pg_trgm`) indexes for fast `ILIKE` search.
- **Pagination Everywhere:** Add cursor or offset pagination to admin list endpoints (`users`, `all listings`, `pending approvals`, `verification queue`, `support tickets`) and `listAllReviews`.
- **Geospatial Search:** Activate the existing `latitude`/`longitude` columns on `properties` and `users` with map pins and proximity filtering around Town/Annex and Permanent Site.
- **Notifications Pipeline:** Implement a `notifications` table (and optional email/push worker) triggered by verification decisions, listing approvals/rejections, new reviews, and support ticket updates.
- **Sales & Expanded Marketplace:** Utilize `listing_purpose = 'sale'` and build out the planned student Agents directory, Roommates finder, Messaging, and Viewing scheduling modules.
- **Shared Package / Contract Generation:** Extract shared constants (`areas.ts`, `amenities`, enums) and API DTO types (or Zod schemas) into a workspace package or OpenAPI spec so frontend and backend stay in sync automatically.
- **Automated Testing & CI:** Add unit tests for pure services (`normalizeNigerianPhone`, listing parsers, visibility rules), integration tests against a disposable Postgres instance, and GitHub Actions running `typecheck`, `lint`, and `build` on every PR.
