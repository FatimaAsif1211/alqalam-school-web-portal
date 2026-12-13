# Requirement Traceability Matrix (RTM)

This matrix maps each functional requirement from the Software Requirements Specification (SRS) for the **Al-Qalam Grammar School Online Web Portal** to its corresponding REST API implementation.

---

## Functional Requirements (FR-01 to FR-34)

| Req ID | Requirement Summary | HTTP Method & Endpoint | Status | Notes |
|:---|:---|:---|:---:|:---|
| **FR-01** | Present home page summarizing school & quick access to sections | `GET /api/public/home` | **Complete** | Aggregates school profile, announcements, events, gallery, and admission summary. |
| **FR-02** | Display school name, intro, featured notices, events, gallery preview, admission link | `GET /api/public/home` | **Complete** | Returns consolidated homepage payload for instant rendering. |
| **FR-03** | Visitors view official profile (name, campus, mission, vision, timings, contact) | `GET /api/public/profile` | **Complete** | Public read-only access to institution profile. |
| **FR-04** | Administrators update all fields of school profile | `GET /api/admin/profile`<br>`PUT /api/admin/profile` | **Complete** | Protected by admin token guard; validates with Zod. |
| **FR-05** | About section describing background, objectives, mission, vision | `GET /api/public/about` | **Complete** | Returns all About sections sorted by `order: 1`. |
| **FR-06** | Administrators manage About content independently | `GET /api/admin/about`<br>`POST /api/admin/about`<br>`GET /api/admin/about/[id]`<br>`PUT /api/admin/about/[id]`<br>`DELETE /api/admin/about/[id]` | **Complete** | Full CRUD with `order` ordering field and pagination. |
| **FR-07** | Visitors view offered academic classes/programmes & eligibility | `GET /api/public/classes` | **Complete** | Returns only published classes; supports search and pagination. |
| **FR-08** | Administrators add, update, remove, and view class records | `GET /api/admin/classes`<br>`POST /api/admin/classes`<br>`GET /api/admin/classes/[id]`<br>`PUT /api/admin/classes/[id]`<br>`DELETE /api/admin/classes/[id]` | **Complete** | Full CRUD with draft/published state control. |
| **FR-09** | Present faculty directory (name, photo, designation, subject, qualification, bio) | `GET /api/public/faculty` | **Complete** | Supports search, pagination, and filtering by subject. |
| **FR-10** | Administrators add, update, remove, and view faculty records | `GET /api/admin/faculty`<br>`POST /api/admin/faculty`<br>`GET /api/admin/faculty/[id]`<br>`PUT /api/admin/faculty/[id]`<br>`DELETE /api/admin/faculty/[id]` | **Complete** | Full CRUD; associates `userId` with current administrator. |
| **FR-11** | Dedicated admission information section (procedure, classes, docs, schedule) | `GET /api/public/admissions` | **Complete** | Returns ordered admission steps and required documents. |
| **FR-12** | Administrators update admission content as cycles and requirements change | `GET /api/admin/admissions`<br>`POST /api/admin/admissions`<br>`GET /api/admin/admissions/[id]`<br>`PUT /api/admin/admissions/[id]`<br>`DELETE /api/admin/admissions/[id]` | **Complete** | Full CRUD supporting multiple admission steps/sections. |
| **FR-13** | Clearly communicate physical-only admission process | `GET /api/public/admissions`<br>`GET /api/public/home` | **Complete** | Guidance note explicitly states admissions are in-person only. |
| **FR-14** | Step-by-step guidance directing parents to visit office & complete documentation | `GET /api/public/admissions` | **Complete** | Returns structured sequential steps for visiting campus. |
| **FR-15** | Present admission content as administrator-managed rather than hard-coded | `GET /api/admin/admissions`<br>`PUT /api/admin/admissions/[id]` | **Complete** | Persisted in database collection `admissioninformations`. |
| **FR-16** | Announcements section (title, description, date, optional image, status) | `GET /api/public/announcements`<br>`GET /api/admin/announcements` | **Complete** | Backed by `announcements` collection with Mongoose timestamps. |
| **FR-17** | Visitors view published announcements only | `GET /api/public/announcements` | **Complete** | Strictly queries `{ status: "published" }`. |
| **FR-18** | Administrators create, edit, delete, publish, and unpublish announcements | `POST /api/admin/announcements`<br>`PUT /api/admin/announcements/[id]`<br>`DELETE /api/admin/announcements/[id]`<br>`PATCH /api/admin/announcements/[id]/publish`<br>`PATCH /api/admin/announcements/[id]/unpublish` | **Complete** | Dedicated publish & unpublish endpoints update status and `publishedAt`. |
| **FR-19** | Information about school events (title, date, description, location, cover image) | `GET /api/public/events` | **Complete** | Strictly queries `{ status: "published" }`; supports upcoming/past filtering. |
| **FR-20** | Administrators create, edit, delete, publish, and unpublish events | `POST /api/admin/events`<br>`PUT /api/admin/events/[id]`<br>`DELETE /api/admin/events/[id]`<br>`PATCH /api/admin/events/[id]/publish`<br>`PATCH /api/admin/events/[id]/unpublish` | **Complete** | Full CRUD and instant status toggle. |
| **FR-21** | Online gallery organized by categories | `GET /api/public/gallery` | **Complete** | Returns categories list and filtered photos. |
| **FR-22** | Administrators upload, organize, associate, and delete gallery images | `POST /api/admin/upload`<br>`DELETE /api/admin/upload`<br>`POST /api/admin/gallery`<br>`PUT /api/admin/gallery/[id]`<br>`DELETE /api/admin/gallery/[id]` | **Complete** | Validates magic bytes, uploads to Cloudinary folder "alqalam", deletes by `publicId`. |
| **FR-23** | Visitors browse published images only | `GET /api/public/gallery` | **Complete** | Strictly queries `{ status: "published" }`. |
| **FR-24** | Official contact info (phone, email, address, timings) and location | `GET /api/public/profile`<br>`GET /api/public/home` | **Complete** | Delivered in profile and homepage endpoints. |
| **FR-25** | Administrators update all contact and location details | `PUT /api/admin/profile` | **Complete** | Validates phone, email, address, and timings fields. |
| **FR-26** | General-purpose contact form capturing name, email, phone, subject, message | `POST /api/public/contact` | **Complete** | Rate-limited (max 3/10 min/IP) to prevent spam; validated with Zod. |
| **FR-27** | Administrators view submitted messages | `GET /api/admin/messages`<br>`GET /api/admin/messages/[id]`<br>`PATCH /api/admin/messages/[id]`<br>`DELETE /api/admin/messages/[id]` | **Complete** | Supports status filtering (read/unread), pagination, and deletion. |
| **FR-28** | Contact form presented as general enquiry channel distinct from admission | `POST /api/public/contact` | **Complete** | Distinct collection `contactmessages`; response confirms receipt as inquiry. |
| **FR-29** | Secure authentication for administrators using email and password | `POST /api/auth/login` | **Complete** | bcrypt password check, rate-limited (max 5/15 min/IP+email), generic error messages. |
| **FR-30** | Only authenticated administrators access admin portal or management functions | `All /api/admin/*` | **Complete** | `requireAdminAuth` middleware verifies Bearer JWT token on every route. |
| **FR-31** | Central dashboard summarizing content with direct access to management | `GET /api/admin/dashboard` | **Complete** | Summarizes counts for faculty, classes, announcements, events, gallery, and messages. |
| **FR-32** | Visibility control of announcements, events, and gallery via draft/published | `PATCH .../publish`<br>`PATCH .../unpublish` | **Complete** | Provides dedicated one-click publish and unpublish operations. |
| **FR-33** | Only published content visible on public website | All `/api/public/*` | **Complete** | Public endpoints enforce `{ status: "published" }` on every query. |
| **FR-34** | Draft content accessible only within administrative portal until published | All `/api/admin/*` | **Complete** | Draft records queryable only through secured admin endpoints. |

---

## Security & Supporting Endpoints

| Capability | HTTP Method & Endpoint | Description | Status |
|:---|:---|:---|:---:|
| **Password Change** | `PATCH /api/auth/change-password` | Authenticated admin changes password (min 12 chars, bcrypt cost 12). | **Complete** |
| **Session Profile** | `GET /api/auth/me` | Returns current admin profile (strips `passwordHash`). | **Complete** |
| **Logout** | `POST /api/auth/logout` | Client session termination guidance. | **Complete** |
| **Media Upload** | `POST /api/admin/upload` | Validates magic bytes (JPEG/PNG/WebP, max 5 MB), uploads to Cloudinary folder "alqalam". Returns 503 if unconfigured. | **Complete** |
| **Media Delete** | `DELETE /api/admin/upload` | Removes media from Cloudinary by `publicId`. Returns 503 if unconfigured. | **Complete** |
| **Rate Limiting** | In-Memory Sliding Window | Protects login (`5 / 15m / IP+email`) and contact form (`3 / 10m / IP`). Returns 429. | **Complete** |
| **Security Headers** | `next.config.mjs` | Configures `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and `Permissions-Policy`. | **Complete** |

---

## Missing Items / Out of Scope Summary

- **None missing from SRS.** All 34 functional requirements are fully mapped and implemented.
- **Explicitly Out of Scope (SRS Section 6.3):**
  - Online student/parent registration & accounts
  - Online fee processing and payment gateways
  - Online admission application submission and document upload workflows
  - SMS/WhatsApp messaging and real-time live chat
