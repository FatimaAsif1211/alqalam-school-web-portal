export const openApiSpec = {
  openapi: "3.0.3",
  info: {
    title: "Al-Qalam Grammar School Online Web Portal API",
    version: "1.0.0",
    description:
      "REST API documentation for the Al-Qalam Grammar School public portal, administrator authentication, and content management endpoints.",
  },
  servers: [
    {
      url: "/",
      description: "Current Server",
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "2-hour administrator JWT issued by POST /api/auth/login",
      },
    },
    schemas: {
      ApiSuccess: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string" },
          data: { type: "object" },
        },
      },
      ApiError: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string" },
          errors: { type: "array", items: { type: "object" } },
        },
      },
      LoginRequest: {
        type: "object",
        required: ["email", "password"],
        properties: {
          email: { type: "string", format: "email", example: "admin@alqalam.edu" },
          password: { type: "string", format: "password" },
        },
      },
      ContactRequest: {
        type: "object",
        required: ["name", "email", "message"],
        properties: {
          name: { type: "string", minLength: 2, maxLength: 120, example: "Tariq Mehmood" },
          email: { type: "string", format: "email", example: "tariq@example.com" },
          phone: { type: "string", example: "0300-1234567" },
          subject: { type: "string", example: "General Inquiry" },
          message: { type: "string", minLength: 5, maxLength: 3000 },
        },
      },
      EventInput: {
        type: "object",
        required: ["title", "date"],
        properties: {
          title: { type: "string", example: "Annual Science Exhibition" },
          date: { type: "string", format: "date", example: "2026-12-28" },
          location: { type: "string", example: "Main Campus Hall" },
          description: { type: "string" },
          coverImage: { type: "string", example: "/images/event-assembly.jpg" },
          status: { type: "string", enum: ["draft", "published"], default: "draft" },
        },
      },
    },
  },
  paths: {
    "/api/public/home": {
      get: {
        tags: ["Public"],
        summary: "Get homepage summary data",
        responses: { 200: { description: "Homepage profile, featured announcements, events, and gallery preview" } },
      },
    },
    "/api/public/profile": {
      get: { tags: ["Public"], summary: "Get public school profile & contact details", responses: { 200: { description: "School profile" } } },
    },
    "/api/public/events": {
      get: { tags: ["Public"], summary: "List published school events", responses: { 200: { description: "Published events list" } } },
    },
    "/api/public/gallery": {
      get: { tags: ["Public"], summary: "List published gallery photos", responses: { 200: { description: "Published gallery items and categories" } } },
    },
    "/api/public/faculty": {
      get: { tags: ["Public"], summary: "List school faculty profiles", responses: { 200: { description: "Faculty directory" } } },
    },
    "/api/public/contact": {
      post: {
        tags: ["Public"],
        summary: "Submit a general visitor contact inquiry (rate-limited: 3 per 10m)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/ContactRequest" } } },
        },
        responses: {
          201: { description: "Inquiry saved" },
          422: { description: "Validation error" },
          429: { description: "Rate limit exceeded" },
        },
      },
    },
    "/api/auth/login": {
      post: {
        tags: ["Authentication"],
        summary: "Authenticate administrator and issue 2-hour JWT",
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
        },
        responses: {
          200: { description: "Authenticated or email verification required for temporary password" },
          401: { description: "Invalid email or password" },
          422: { description: "Validation failed" },
          429: { description: "Too many login attempts" },
        },
      },
    },
    "/api/auth/me": {
      get: {
        tags: ["Authentication"],
        summary: "Get current active administrator session",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Active admin profile" }, 401: { description: "Unauthorized" }, 403: { description: "Initial password setup required" } },
      },
    },
    "/api/auth/logout": {
      post: {
        tags: ["Authentication"],
        summary: "Revoke current Bearer JWT",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Logged out" } },
      },
    },
    "/api/admin/dashboard": {
      get: {
        tags: ["Admin"],
        summary: "Get live database summary counts across 6 modules",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Dashboard statistics" }, 401: { description: "Unauthorized" } },
      },
    },
    "/api/admin/events": {
      get: {
        tags: ["Admin Events"],
        summary: "List all events (draft and published)",
        security: [{ bearerAuth: [] }],
        responses: { 200: { description: "Events list" }, 401: { description: "Unauthorized" } },
      },
      post: {
        tags: ["Admin Events"],
        summary: "Create a new event",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: { "application/json": { schema: { $ref: "#/components/schemas/EventInput" } } },
        },
        responses: { 201: { description: "Event created" }, 401: { description: "Unauthorized" }, 422: { description: "Validation error" } },
      },
    },
    "/api/admin/events/{id}": {
      put: {
        tags: ["Admin Events"],
        summary: "Update an existing event",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Event updated" }, 400: { description: "Invalid ObjectId" }, 404: { description: "Not found" } },
      },
      delete: {
        tags: ["Admin Events"],
        summary: "Delete an event",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Event deleted" }, 404: { description: "Not found" } },
      },
    },
    "/api/admin/events/{id}/publish": {
      patch: {
        tags: ["Admin Events"],
        summary: "Publish an event to the public website",
        security: [{ bearerAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Event published" } },
      },
    },
    "/api/admin/gallery": {
      get: { tags: ["Admin Gallery"], summary: "List all gallery items", security: [{ bearerAuth: [] }], responses: { 200: { description: "Gallery list" } } },
      post: { tags: ["Admin Gallery"], summary: "Create gallery item", security: [{ bearerAuth: [] }], responses: { 201: { description: "Gallery item created" } } },
    },
    "/api/admin/faculty": {
      get: { tags: ["Admin Faculty"], summary: "List all faculty members", security: [{ bearerAuth: [] }], responses: { 200: { description: "Faculty list" } } },
      post: { tags: ["Admin Faculty"], summary: "Create faculty member", security: [{ bearerAuth: [] }], responses: { 201: { description: "Faculty created" } } },
    },
    "/api/admin/messages": {
      get: { tags: ["Admin Messages"], summary: "List submitted visitor contact messages", security: [{ bearerAuth: [] }], responses: { 200: { description: "Messages list" } } },
    },
  },
};
