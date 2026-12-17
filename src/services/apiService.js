const AUTH_STORAGE_KEY = "aq_admin_session";

function getStoredSession() {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.token) return null;
    if (parsed.expiresAt && Date.now() >= new Date(parsed.expiresAt).getTime()) {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function setStoredSession(session) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore storage quota issues
  }
}

function clearStoredSession() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch {
    // ignore
  }
}

function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && String(v).trim() !== "") {
      qs.set(k, String(v));
    }
  }
  const str = qs.toString();
  return str ? `?${str}` : "";
}

async function requestJson(url, options = {}, { auth = false } = {}) {
  const headers = {
    ...(options.body instanceof FormData ? {} : { "Content-Type": "application/json" }),
    ...(options.headers || {}),
  };

  if (auth) {
    const session = getStoredSession();
    if (!session?.token) {
      const err = new Error("Your administrator session has expired. Please log in again.");
      err.status = 401;
      throw err;
    }
    headers.Authorization = `Bearer ${session.token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers,
    cache: "no-store",
  });

  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  if (auth && res.status === 401) {
    clearStoredSession();
  }

  if (!res.ok || !json?.success) {
    const err = new Error(
      json?.message || `Request failed with status ${res.status}`
    );
    err.status = res.status;
    err.errors = json?.errors || [];
    throw err;
  }

  return json;
}

export const apiService = {
  // ---------------- PUBLIC READ-ONLY APIs ----------------
  getHomeSummary: async () => {
    const json = await requestJson("/api/public/home");
    return json.data;
  },

  getPublicProfile: async () => {
    const json = await requestJson("/api/public/profile");
    return json.data;
  },

  getPublicAbout: async () => {
    const json = await requestJson("/api/public/about");
    return json.data || [];
  },

  getPublicClasses: async (params = {}) => {
    const json = await requestJson(`/api/public/classes${buildQuery(params)}`);
    return json.data || [];
  },

  getPublicFaculty: async (params = {}) => {
    const json = await requestJson(`/api/public/faculty${buildQuery(params)}`);
    return json.data || [];
  },

  getPublicAdmissions: async () => {
    const json = await requestJson("/api/public/admissions");
    return json.data;
  },

  getPublicAnnouncements: async (params = {}) => {
    const json = await requestJson(`/api/public/announcements${buildQuery(params)}`);
    return { items: json.data || [], meta: json.meta };
  },

  getPublicEvents: async (params = {}) => {
    const json = await requestJson(`/api/public/events${buildQuery(params)}`);
    return { items: json.data || [], meta: json.meta };
  },

  getPublicGallery: async (params = {}) => {
    const json = await requestJson(`/api/public/gallery${buildQuery(params)}`);
    return {
      items: json.data?.items || [],
      categories: json.data?.categories || [],
      meta: json.meta,
    };
  },

  submitContact: async (formData) => {
    const json = await requestJson("/api/public/contact", {
      method: "POST",
      body: JSON.stringify(formData),
    });
    return json;
  },

  // ---------------- AUTHENTICATION ----------------
  loginAdmin: async (email, password) => {
    try {
      const json = await requestJson("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      if (json.data?.requiresPasswordSetup) {
        clearStoredSession();
        return {
          success: true,
          requiresPasswordSetup: true,
          message: json.message,
        };
      }

      const session = {
        token: json.data.token,
        expiresAt:
          json.data.expiresAt ||
          new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(),
        user: json.data.user,
      };
      setStoredSession(session);
      return { success: true, session };
    } catch (error) {
      return {
        success: false,
        message: error.message || "Invalid email or password.",
        errors: error.errors || [],
      };
    }
  },

  forgotPassword: async (email) => {
    const json = await requestJson("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return json;
  },

  verifyResetToken: async (token, purpose) => {
    const qs = buildQuery({ token, purpose });
    const json = await requestJson(`/api/auth/verify-reset-token${qs}`);
    return json.data;
  },

  completePasswordSetup: async ({ token, purpose, newPassword, confirmPassword }) => {
    const json = await requestJson("/api/auth/complete-password-setup", {
      method: "POST",
      body: JSON.stringify({ token, purpose, newPassword, confirmPassword }),
    });
    clearStoredSession();
    return json;
  },

  getAdminSession: () => {
    return getStoredSession();
  },

  verifyAdminSession: async () => {
    const session = getStoredSession();
    if (!session?.token) return { valid: false, user: null };
    try {
      const json = await requestJson("/api/auth/me", { method: "GET" }, { auth: true });
      const updated = { ...session, user: json.data };
      setStoredSession(updated);
      return { valid: true, user: json.data, session: updated };
    } catch {
      clearStoredSession();
      return { valid: false, user: null };
    }
  },

  logoutAdmin: async () => {
    const session = getStoredSession();
    if (session?.token) {
      try {
        await fetch("/api/auth/logout", {
          method: "POST",
          headers: { Authorization: `Bearer ${session.token}` },
        });
      } catch {
        // Ignore network errors on logout; clear client session anyway
      }
    }
    clearStoredSession();
    return true;
  },

  changePassword: async (currentPassword, newPassword, confirmPassword) => {
    const json = await requestJson(
      "/api/auth/change-password",
      {
        method: "PATCH",
        body: JSON.stringify({
          currentPassword,
          newPassword,
          ...(confirmPassword !== undefined ? { confirmPassword } : {}),
        }),
      },
      { auth: true }
    );
    if (json.data?.reauthRequired) {
      clearStoredSession();
    }
    return json;
  },

  // ---------------- ADMIN DASHBOARD & AUDIT ----------------
  getDashboardSummary: async () => {
    const json = await requestJson("/api/admin/dashboard", {}, { auth: true });
    return json.data;
  },

  getAuditLogs: async (params = {}) => {
    const json = await requestJson(`/api/admin/audit-logs${buildQuery(params)}`, {}, { auth: true });
    return { items: json.data || [], meta: json.meta };
  },

  // ---------------- ADMIN SCHOOL PROFILE ----------------
  getAdminProfile: async () => {
    const json = await requestJson("/api/admin/profile", {}, { auth: true });
    return json.data;
  },

  updateAdminProfile: async (updates) => {
    const json = await requestJson(
      "/api/admin/profile",
      {
        method: "PUT",
        body: JSON.stringify(updates),
      },
      { auth: true }
    );
    return json.data;
  },

  // ---------------- ADMIN ABOUT ----------------
  getAdminAbout: async (params = {}) => {
    const json = await requestJson(`/api/admin/about${buildQuery(params)}`, {}, { auth: true });
    return json.data || [];
  },

  createAbout: async (item) => {
    const json = await requestJson(
      "/api/admin/about",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateAbout: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/about/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteAbout: async (id) => {
    const json = await requestJson(`/api/admin/about/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN ADMISSIONS ----------------
  getAdminAdmissions: async (params = {}) => {
    const json = await requestJson(`/api/admin/admissions${buildQuery(params)}`, {}, { auth: true });
    return json.data || [];
  },

  createAdmission: async (item) => {
    const json = await requestJson(
      "/api/admin/admissions",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateAdmission: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/admissions/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteAdmission: async (id) => {
    const json = await requestJson(`/api/admin/admissions/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN CLASSES ----------------
  getAdminClasses: async (params = {}) => {
    const json = await requestJson(`/api/admin/classes${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return json.data || [];
  },

  createClass: async (item) => {
    const json = await requestJson(
      "/api/admin/classes",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateClass: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/classes/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteClass: async (id) => {
    const json = await requestJson(`/api/admin/classes/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN FACULTY ----------------
  getAdminFaculty: async (params = {}) => {
    const json = await requestJson(`/api/admin/faculty${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return json.data || [];
  },

  createFaculty: async (item) => {
    const json = await requestJson(
      "/api/admin/faculty",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateFaculty: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/faculty/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteFaculty: async (id) => {
    const json = await requestJson(`/api/admin/faculty/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN ANNOUNCEMENTS ----------------
  getAdminAnnouncements: async (params = {}) => {
    const json = await requestJson(`/api/admin/announcements${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return json.data || [];
  },

  createAnnouncement: async (item) => {
    const json = await requestJson(
      "/api/admin/announcements",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateAnnouncement: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/announcements/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteAnnouncement: async (id) => {
    const json = await requestJson(`/api/admin/announcements/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  publishAnnouncement: async (id) => {
    const json = await requestJson(`/api/admin/announcements/${id}/publish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  unpublishAnnouncement: async (id) => {
    const json = await requestJson(`/api/admin/announcements/${id}/unpublish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN EVENTS ----------------
  getAdminEvents: async (params = {}) => {
    const json = await requestJson(`/api/admin/events${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return json.data || [];
  },

  createEvent: async (item) => {
    const json = await requestJson(
      "/api/admin/events",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateEvent: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/events/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteEvent: async (id) => {
    const json = await requestJson(`/api/admin/events/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  publishEvent: async (id) => {
    const json = await requestJson(`/api/admin/events/${id}/publish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  unpublishEvent: async (id) => {
    const json = await requestJson(`/api/admin/events/${id}/unpublish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN GALLERY ----------------
  getAdminGallery: async (params = {}) => {
    const json = await requestJson(`/api/admin/gallery${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return {
      items: json.data?.items || [],
      categories: json.data?.categories || [],
    };
  },

  createGalleryItem: async (item) => {
    const json = await requestJson(
      "/api/admin/gallery",
      { method: "POST", body: JSON.stringify(item) },
      { auth: true }
    );
    return json.data;
  },

  updateGalleryItem: async (id, updates) => {
    const json = await requestJson(
      `/api/admin/gallery/${id}`,
      { method: "PUT", body: JSON.stringify(updates) },
      { auth: true }
    );
    return json.data;
  },

  deleteGalleryItem: async (id) => {
    const json = await requestJson(`/api/admin/gallery/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  publishGalleryItem: async (id) => {
    const json = await requestJson(`/api/admin/gallery/${id}/publish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  unpublishGalleryItem: async (id) => {
    const json = await requestJson(`/api/admin/gallery/${id}/unpublish`, { method: "PATCH" }, { auth: true });
    return json.data;
  },

  // ---------------- ADMIN MESSAGES ----------------
  getAdminMessages: async (params = {}) => {
    const json = await requestJson(`/api/admin/messages${buildQuery({ limit: 50, ...params })}`, {}, { auth: true });
    return {
      messages: json.data?.messages || [],
      unreadCount: json.data?.unreadCount || 0,
      meta: json.meta,
    };
  },

  markMessageStatus: async (id, isRead) => {
    const json = await requestJson(
      `/api/admin/messages/${id}`,
      { method: "PATCH", body: JSON.stringify({ isRead }) },
      { auth: true }
    );
    return json.data;
  },

  deleteMessage: async (id) => {
    const json = await requestJson(`/api/admin/messages/${id}`, { method: "DELETE" }, { auth: true });
    return json.data;
  },

  // ---------------- CLOUDINARY MEDIA UPLOAD ----------------
  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    const json = await requestJson(
      "/api/admin/upload",
      { method: "POST", body: formData },
      { auth: true }
    );
    return json.data;
  },

  deleteUploadedImage: async (publicId) => {
    const json = await requestJson(
      `/api/admin/upload?publicId=${encodeURIComponent(publicId)}`,
      { method: "DELETE" },
      { auth: true }
    );
    return json.data;
  },
};
