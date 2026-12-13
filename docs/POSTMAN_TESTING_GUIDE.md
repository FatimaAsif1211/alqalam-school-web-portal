# Postman Testing Guide — Al-Qalam Grammar School Portal REST API

This guide provides a comprehensive step-by-step walkthrough for testing all endpoints of the **Al-Qalam Grammar School Online Web Portal** using Postman.

A pre-built Postman Collection is included in the project at:
[`docs/Al-Qalam-School-API.postman_collection.json`](file:///c:/Users/ahmad/Desktop/Semester%206/Advance%20Web%20Technologies/Project/Implementation/alqalam-school/docs/Al-Qalam-School-API.postman_collection.json)

---

## 1. Quick Setup & Starting the Server

### Step 1.1: Ensure Database Whitelist
In **MongoDB Atlas**:
- Go to **Network Access** > **IP Access List**.
- Ensure your current IP (or `0.0.0.0/0` during development) is allowed.

### Step 1.2: Seed Admin Password
Open `.env.local` and set a password of at least 12 characters:
```env
ADMIN_SEED_PASSWORD=ChangeThisPasswordToAtLeast12Characters!
```
Run the seed script in your terminal:
```bash
npm run seed
```
This hashes the password with bcrypt and synchronizes administrator credentials for `admin1@alqalam.edu`.

### Step 1.3: Start the Next.js API Server
In your project root, run:
```bash
npm run dev
```
The server will start listening at `http://localhost:3000`.

---

## 2. Importing the Postman Collection

1. Open **Postman**.
2. Click the **Import** button in the top-left corner.
3. Drag and drop or browse to select:
   `docs/Al-Qalam-School-API.postman_collection.json`
4. Click **Import**.
5. You will see a folder structure categorized into 7 modules:
   - `1. Authentication`
   - `2. Public Endpoints (Visitor)`
   - `3. Admin - Dashboard & Profile`
   - `4. Admin - About & Admissions CRUD`
   - `5. Admin - Classes & Faculty CRUD`
   - `6. Admin - Announcements, Events & Gallery`
   - `7. Admin - Contact Messages & Upload`

> **Automatic Token Handling:**
> When you execute the **Admin Login** request, Postman automatically captures the returned JWT token from `response.data.token` and stores it into the collection variable `{{admin_token}}`. All secured admin requests automatically use `Bearer {{admin_token}}`.

---

## 3. Step-by-Step Test Scenarios

### Scenario 1: Public Visitor Endpoints (No Authentication Required)
1. **Home Page Summary:**
   - Execute: `GET {{base_url}}/api/public/home`
   - **Expect:** `200 OK` with JSON containing `{ school, featuredAnnouncements, upcomingEvents, galleryPreview, admissionOverview }`.
2. **School Profile:**
   - Execute: `GET {{base_url}}/api/public/profile`
   - **Expect:** `200 OK` returning official school profile fields.
3. **About Section:**
   - Execute: `GET {{base_url}}/api/public/about`
   - **Expect:** `200 OK` returning all About sections ordered by `order: 1`.
4. **Classes & Faculty:**
   - Execute: `GET {{base_url}}/api/public/classes`
   - Execute: `GET {{base_url}}/api/public/faculty?subject=Physics`
   - **Expect:** `200 OK` returning published classes and filtered faculty profiles.
5. **Admission Information:**
   - Execute: `GET {{base_url}}/api/public/admissions`
   - **Expect:** `200 OK` with sequential steps and the physical-only admission guidance notice (FR-13, FR-14).

---

### Scenario 2: Public Contact Form & Rate Limiting
1. **Successful Inquiry Submission:**
   - Open `POST {{base_url}}/api/public/contact`.
   - Send the request with name, email, phone, subject, and message.
   - **Expect:** `201 Created` with confirmation message and inquiry ID.
2. **Rate Limit Test (Max 3 requests / 10 min):**
   - Click **Send** 4 times rapidly.
   - On the 4th request, **Expect:** `429 Too Many Requests`:
     ```json
     {
       "success": false,
       "message": "Too many contact submissions from your IP. Please try again later."
     }
     ```

---

### Scenario 3: Administrator Authentication
1. **Invalid Credentials Check:**
   - Send `POST {{base_url}}/api/auth/login` with an incorrect password.
   - **Expect:** `401 Unauthorized` with generic message `"Invalid email or password"`.
2. **Successful Login:**
   - Send `POST {{base_url}}/api/auth/login` with correct credentials (`admin1@alqalam.edu`).
   - **Expect:** `200 OK` returning `{ token, user: { id, name, email, role: "admin" } }`. Notice that `passwordHash` is never exposed.
   - Postman's test script automatically sets `{{admin_token}}`.
3. **Verify Authenticated Profile:**
   - Execute: `GET {{base_url}}/api/auth/me`
   - **Expect:** `200 OK` with current administrator details.
4. **Admin Logout & Session Termination:**
   - Execute: `POST {{base_url}}/api/auth/logout`
   - **Expect:** `200 OK` with message `"Logged out successfully. Your access token has been revoked."`.
   - Postman's test script automatically clears `{{admin_token}}` from collection variables.
   - The server blacklists the revoked token.
5. **Verify Access Denied After Logout (401 Unauthorized):**
   - Execute: `GET {{base_url}}/api/admin/dashboard` or `GET {{base_url}}/api/auth/me`
   - **Expect:** `401 Unauthorized`:
     ```json
     {
       "success": false,
       "message": "Authentication required. Please provide a valid Bearer token."
     }
     ```
   - If someone manually provides the old revoked token in the `Authorization` header:
   - **Expect:** `401 Unauthorized`:
     ```json
     {
       "success": false,
       "message": "Token has been revoked. Please log in again."
     }
     ```
6. **Login Rate Limit Test (Max 5 attempts / 15 min):**
   - Send 6 rapid invalid login requests.
   - **Expect:** `429 Too Many Requests` on the 6th attempt.

---

### Scenario 4: Admin Content Management & Dashboard
1. **Dashboard Metrics:**
   - Execute: `GET {{base_url}}/api/admin/dashboard`
   - **Expect:** `200 OK` summarizing total counts for faculty, classes, announcements, events, gallery items, unread messages, and recent records (FR-31).
2. **Update School Profile:**
   - Execute: `PUT {{base_url}}/api/admin/profile` with updated timings or phone.
   - **Expect:** `200 OK` returning updated profile.

---

### Scenario 5: Publication Control (Drafts vs. Published)
1. **Create Draft Announcement:**
   - Open `POST {{base_url}}/api/admin/announcements`.
   - Send body with `"status": "draft"`.
   - Copy the generated `_id` from the response.
2. **Verify Draft is Hidden from Public:**
   - Execute: `GET {{base_url}}/api/public/announcements`
   - Confirm the newly created draft does **not** appear in public results (FR-17, FR-33).
3. **Publish Announcement:**
   - Open `PATCH {{base_url}}/api/admin/announcements/:id/publish`.
   - Set `:id` to your announcement ID and click **Send**.
   - **Expect:** `200 OK` with `"status": "published"` and `publishedAt` timestamp.
4. **Verify Public Visibility:**
   - Re-run `GET {{base_url}}/api/public/announcements`.
   - Confirm the announcement now appears immediately.
5. **Unpublish Announcement:**
   - Execute: `PATCH {{base_url}}/api/admin/announcements/:id/unpublish`.
   - **Expect:** `200 OK` setting status back to `"draft"`. Public endpoint will now exclude it.

---

### Scenario 6: Password Change & Security Verification
1. **Change Password:**
   - Open `PATCH {{base_url}}/api/auth/change-password`.
   - Provide `currentPassword` and `newPassword` (must be at least 12 characters).
   - **Expect:** `200 OK` confirming password updated.
2. **Verify Old Password Fails:**
   - Try logging in with the old password.
   - **Expect:** `401 Unauthorized`.
3. **Verify New Password Succeeds:**
   - Login with the new password.
   - **Expect:** `200 OK` with fresh JWT token.

---

### Scenario 7: Cloudinary Media Upload & Service Guard
1. **Upload Without Cloudinary Config:**
   - Open `POST {{base_url}}/api/admin/upload` with body form-data `file`.
   - When Cloudinary environment variables are not set in `.env.local`:
   - **Expect:** `503 Service Unavailable`:
     ```json
     {
       "success": false,
       "message": "Cloudinary storage service is not configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in your environment."
     }
     ```
2. **Upload With Cloudinary Config:**
   - If credentials are provided in `.env.local`, upload a JPEG/PNG/WebP image (< 5 MB).
   - **Expect:** `201 Created` returning `{ url, publicId, format, width, height, bytes }`.
   - Delete via `DELETE {{base_url}}/api/admin/upload?publicId=...`.

---

### Scenario 8: Authorization Enforcement
1. Remove or corrupt the `Authorization` header on any `/api/admin/*` request.
2. Click **Send**.
3. **Expect:** `401 Unauthorized`:
   ```json
   {
     "success": false,
     "message": "Authentication required. Please provide a valid Bearer token."
   }
   ```
