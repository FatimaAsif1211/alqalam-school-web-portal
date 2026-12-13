# Al-Qalam Grammar School Online Web Portal — REST API Backend

A Next.js (App Router, Plain JavaScript) REST API backend for the **Al-Qalam Grammar School Online Web Portal**, adhering to the Software Requirements Specification (SRS) and MongoDB Atlas database schema.

---

## Tech Stack & Architecture
- **Framework:** Next.js (App Router) Route Handlers under `src/app/api`
- **Language:** Plain JavaScript (ES Modules, `jsconfig.json` path aliasing `@/*` -> `src/*`)
- **Database:** MongoDB Atlas via Mongoose
- **Authentication:** JSON Web Tokens (JWT) + bcrypt password hashing
- **Input Validation:** Zod schemas for all request payloads
- **Security:**
  - NoSQL injection protection & recursive operator sanitization (`src/lib/sanitize.js`)
  - Strict role-based authorization (Administrator only for secured management endpoints)
  - Public endpoints return **only** published records (`status: "published"`)
  - Centralized, sanitized error responses with zero stack trace leakage
  - Seed script requires `ADMIN_SEED_PASSWORD` (minimum 12 characters); no hardcoded credentials

---

## Exact Collections Bound
All Mongoose models explicitly bind to the pre-existing collections in database `alqalam_school`:
1. `users`
2. `schoolprofiles`
3. `about`
4. `classes`
5. `faculties`
6. `admissioninformations`
7. `announcements`
8. `events`
9. `galleries`
10. `contactmessages`

---

## Response Structure
All API endpoints follow a consistent JSON response format:
```json
{
  "success": true,
  "message": "Operation successful message",
  "data": { ... },
  "meta": {
    "total": 10,
    "page": 1,
    "limit": 10,
    "totalPages": 1
  }
}
```
Error responses:
```json
{
  "success": false,
  "message": "Validation failed / Invalid credentials / etc.",
  "errors": [
    {
      "field": "email",
      "message": "A valid email address is required"
    }
  ]
}
```

---

## Environment Configuration
Set in `.env.local`:
```env
MONGODB_URI=mongodb://username:password@cluster.../alqalam_school?ssl=true&replicaSet=...
JWT_SECRET=your_jwt_secret_key_minimum_32_characters
JWT_EXPIRES_IN=7d
ADMIN_SEED_PASSWORD=your_seed_password_minimum_12_characters
```

---

## Admin Seed Script
To initialize or synchronize the administrator credentials:
```bash
npm run seed
```
> **Security Note:** The seed script requires the `ADMIN_SEED_PASSWORD` environment variable to be set (minimum 12 characters). It refuses to run if missing or too short, protecting accounts from weak or default passwords.

---

## API Endpoints Reference

### 1. Authentication
| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/login` | Administrator login with email & password | None |
| `GET` | `/api/auth/me` | Current authenticated admin profile | `Bearer <token>` |
| `POST` | `/api/auth/logout` | Discard session / logout instruction | None |

### 2. Public Website APIs (Visitor, Read-Only, Published Content Only)
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/public/home` | Home page summary (profile, announcements, events, gallery preview, admission guidance) |
| `GET` | `/api/public/profile` | School official profile & contact information |
| `GET` | `/api/public/about` | School background, mission, vision, and educational objectives |
| `GET` | `/api/public/classes` | Published academic classes/programmes (supports query `search`) |
| `GET` | `/api/public/faculty` | Faculty directory (supports query `subject`, `search`) |
| `GET` | `/api/public/admissions` | Admission procedure, documents, schedule & in-person instructions |
| `GET` | `/api/public/announcements` | Published announcements (supports `page`, `limit`) |
| `GET` | `/api/public/events` | Published events (supports `type=upcoming` or `type=past`) |
| `GET` | `/api/public/gallery` | Published gallery photos (supports `category`) |
| `POST` | `/api/public/contact` | Public contact inquiry submission |

### 3. Administrator Secured APIs (`Bearer <token>`)
| Module | Method | Endpoint | Description |
|---|---|---|---|
| **Dashboard** | `GET` | `/api/admin/dashboard` | Central metrics, stats & recent items summary |
| **Profile** | `GET` | `/api/admin/profile` | Retrieve school profile for editing |
| | `PUT` | `/api/admin/profile` | Update school profile fields |
| **About** | `GET` | `/api/admin/about` | Retrieve about info for editing |
| | `PUT` | `/api/admin/about` | Update about content |
| **Admissions** | `GET` | `/api/admin/admissions` | Retrieve admission content |
| | `PUT` | `/api/admin/admissions` | Update admission procedures and schedule |
| **Classes** | `GET` | `/api/admin/classes` | List all classes (supports `status=published/draft`) |
| | `POST` | `/api/admin/classes` | Create new academic class |
| | `GET` | `/api/admin/classes/[id]` | Get single class by ID |
| | `PUT` | `/api/admin/classes/[id]` | Update class details & publication status |
| | `DELETE` | `/api/admin/classes/[id]` | Delete class |
| **Faculty** | `GET` | `/api/admin/faculty` | List all faculty profiles |
| | `POST` | `/api/admin/faculty` | Add new faculty profile |
| | `GET` | `/api/admin/faculty/[id]` | Get single faculty member |
| | `PUT` | `/api/admin/faculty/[id]` | Update faculty profile |
| | `DELETE` | `/api/admin/faculty/[id]` | Delete faculty record |
| **Announcements** | `GET` | `/api/admin/announcements` | List all announcements (draft & published) |
| | `POST` | `/api/admin/announcements` | Create announcement (associates `createdBy`) |
| | `GET` | `/api/admin/announcements/[id]` | Get single announcement |
| | `PUT` | `/api/admin/announcements/[id]` | Update announcement & draft/published state |
| | `DELETE` | `/api/admin/announcements/[id]` | Delete announcement |
| **Events** | `GET` | `/api/admin/events` | List all events (draft & published) |
| | `POST` | `/api/admin/events` | Create event (associates `createdBy`) |
| | `GET` | `/api/admin/events/[id]` | Get single event |
| | `PUT` | `/api/admin/events/[id]` | Update event & draft/published state |
| | `DELETE` | `/api/admin/events/[id]` | Delete event |
| **Gallery** | `GET` | `/api/admin/gallery` | List all gallery photos (draft & published) |
| | `POST` | `/api/admin/gallery` | Add gallery image record |
| | `GET` | `/api/admin/gallery/[id]` | Get single gallery item |
| | `PUT` | `/api/admin/gallery/[id]` | Update gallery item & draft/published state |
| | `DELETE` | `/api/admin/gallery/[id]` | Delete gallery item |
| **Messages** | `GET` | `/api/admin/messages` | View visitor inquiries (supports `status=unread/read`) |
| | `GET` | `/api/admin/messages/[id]` | View single message |
| | `PATCH` | `/api/admin/messages/[id]` | Toggle read/unread status |
| | `DELETE` | `/api/admin/messages/[id]` | Delete message |

---

## Build & Lint Verification
- Build: `npm run build`
- Lint: `npm run lint`
