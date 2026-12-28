async function apiRequest(path, options = {}) {
  const { method = "GET", body, headers = {} } = options;

  const config = {
    method,
    credentials: "include",
    headers: {
      ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  };

  const response = await fetch(path, config);
  const contentType = response.headers.get("content-type") || "";
  const isJson = contentType.includes("application/json");
  const data = isJson ? await response.json().catch(() => null) : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (data && typeof data === "object" && data.message) ||
      (typeof data === "string" && data) ||
      `Request failed (${response.status})`;
    const err = new Error(message);
    err.status = response.status;
    err.code = data && typeof data === "object" ? data.code : undefined;
    throw err;
  }

  return data;
}

export const api = {
  // Auth & Users
  getAuthStatus: () => apiRequest("/api/auth/status"),
  getCurrentUser: () => apiRequest("/api/auth/me"),
  login: (email, password) => apiRequest("/api/auth/login", { method: "POST", body: { email, password } }),
  logout: () => apiRequest("/api/auth/logout", { method: "POST" }),
  sendOtp: (email) => apiRequest("/api/otp/send", { method: "POST", body: { email } }),
  verifyOtp: (email, otp) => apiRequest("/api/otp/verify", { method: "POST", body: { email, otp } }),
  register: (user) => apiRequest("/api/users/register", { method: "POST", body: user }),
  getProfile: () => apiRequest("/api/users/me"),
  updateProfile: (payload) => apiRequest("/api/users/me", { method: "PUT", body: payload }),
  changePassword: (currentPassword, newPassword) =>
    apiRequest("/api/users/change-password", { method: "POST", body: { currentPassword, newPassword } }),
  getSubscriptionUsage: () => apiRequest("/api/users/subscription/usage"),

  // Notifications
  listNotifications: () => apiRequest("/api/notifications"),
  markNotificationRead: (id) => apiRequest(`/api/notifications/${id}/read`, { method: "PATCH" }),
  markAllNotificationsRead: () => apiRequest("/api/notifications/read-all", { method: "PATCH" }),

  // Feedback & Support (emails both support inbox & user)
  submitFeedback: (payload) => apiRequest("/api/feedback", { method: "POST", body: payload }),
  listMyFeedback: () => apiRequest("/api/feedback/my"),
  getMyFeedbackTicket: (ticketId) => apiRequest(`/api/feedback/${encodeURIComponent(ticketId)}`),
  replyFeedbackTicket: (ticketId, message) =>
    apiRequest(`/api/feedback/${encodeURIComponent(ticketId)}/reply`, { method: "POST", body: { message } }),

  // Dashboard & Analytics
  getDashboardSummary: () => apiRequest("/api/dashboard/summary"),
  getAnalyticsSummary: () => apiRequest("/api/analytics/summary"),

  // Startup Ideas
  listIdeas: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    if (params.status) qs.set("status", params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/api/ideas${suffix}`);
  },
  createIdea: (payload) => apiRequest("/api/ideas", { method: "POST", body: payload }),
  updateIdea: (id, payload) => apiRequest(`/api/ideas/${id}`, { method: "PUT", body: payload }),
  deleteIdea: (id) => apiRequest(`/api/ideas/${id}`, { method: "DELETE" }),

  // Location & Real-time 2km Offline + Online Competitors
  reverseGeocode: (lat, lon, radiusKm = 2) =>
    apiRequest(`/api/market/location/reverse?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}&radiusKm=${encodeURIComponent(radiusKm)}`),
  lookupPinCode: (pinCode) => apiRequest(`/api/market/location/pincode/${encodeURIComponent(pinCode)}`),
  resolveLocation: (payload) => apiRequest("/api/market/location/resolve", { method: "POST", body: payload }),
  listBusinessCategories: () => apiRequest("/api/market/businesses/categories"),
  searchLiveCompetitors: (payload) =>
    apiRequest("/api/market/competitors/live", { method: "POST", body: payload }),

  // Market Research & Reports
  searchMarketResearch: (payload) =>
    apiRequest("/api/market/research/search", { method: "POST", body: payload }),
  getIndiaMacro: () => apiRequest("/api/market/research/macro/india"),
  listReports: (params = {}) => {
    const qs = new URLSearchParams();
    if (params.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return apiRequest(`/api/reports${suffix}`);
  },
  getReport: (id) => apiRequest(`/api/reports/${id}`),
  generateReport: (payload) => apiRequest("/api/reports/generate", { method: "POST", body: payload }),
  createReportShareLink: (id) => apiRequest(`/api/reports/${id}/share`, { method: "POST" }),
  deleteReport: (id) => apiRequest(`/api/reports/${id}`, { method: "DELETE" }),

  // Admin
  getAdminDashboard: () => apiRequest("/api/admin/dashboard"),
  getAdminUsers: () => apiRequest("/api/admin/users"),
  getAdminIdeas: () => apiRequest("/api/admin/ideas"),

  // Multi-language translation
  getSupportedLanguages: () => apiRequest("/api/translate/languages"),
  translateTexts: (targetLang, texts) =>
    apiRequest("/api/translate", { method: "POST", body: { targetLang, texts } }),
};
