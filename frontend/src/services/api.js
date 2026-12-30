
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8001"
).replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));

    throw new ApiError(
      error.detail || `Request failed: ${response.status}`,
      response.status
    );
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

export const api = {
  // AUTHENTICATION

  signup: (data) =>
    request("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  login: (data) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getMe: () => request("/api/auth/me"),

  logout: () =>
    request("/api/auth/logout", {
      method: "POST",
    }),

  // TRANSACTIONS

  getTransactions: () => request("/api/transactions/"),

  addTransaction: (data) =>
    request("/api/transactions/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  updateTransaction: (id, data) =>
    request(`/api/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  deleteTransaction: (id) =>
    request(`/api/transactions/${id}`, {
      method: "DELETE",
    }),

  // DASHBOARD

  getSummary: () => request("/api/dashboard/summary"),

  getMonthlyAnalytics: () => request("/api/dashboard/monthly"),

  getExpenseCategories: () =>
    request("/api/dashboard/expense-categories"),

  // BUSINESS PROFILE

  getBusinessProfile: () =>
    request("/api/business-profile/"),

  saveBusinessProfile: (data) =>
    request("/api/business-profile/", {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  // GROWTH COACH

  getGrowthAdvice: (preferences = {}) =>
    request("/api/coach/advice", {
      method: "POST",
      body: JSON.stringify({
        language: preferences.language || "en",
        simple_explanations:
          preferences.simple_explanations ?? true,
        growth_suggestions:
          preferences.growth_suggestions ?? true,
      }),
    }),

  askGrowthCoach: (question, preferences = {}) =>
    request("/api/coach/chat", {
      method: "POST",
      body: JSON.stringify({
        question,
        language: preferences.language || "en",
        simple_explanations:
          preferences.simple_explanations ?? true,
        conversation_history:
          preferences.conversation_history || [],
      }),
    }),

  // AI TRANSACTION EXTRACTION

  extractTransactionsWithAI: (text, preferences = {}) =>
    request("/api/ai/extract-transactions", {
      method: "POST",
      body: JSON.stringify({
        text,
        language: preferences.language || "en",
        simple_explanations:
          preferences.simple_explanations ?? true,
      }),
    }),

  // BUSINESS REPORT PDF

  downloadBusinessReadinessReport: async () => {
    const response = await fetch(
      `${API_BASE_URL}/api/reports/business-readiness`,
      {
        credentials: "include",
      }
    );

    if (!response.ok) {
      const error = await response.json().catch(() => ({}));

      throw new ApiError(
        error.detail || "Unable to generate the business report.",
        response.status
      );
    }

    return response.blob();
  },

  // GOVERNMENT SCHEME ASSISTANT

  askSchemeAssistant: (question, preferences = {}) =>
    request("/api/schemes/assistant", {
      method: "POST",
      body: JSON.stringify({
        question,
        language: preferences.language || "en",
        business_type: preferences.business_type || "",
        business_stage: preferences.business_stage || "",
        location: preferences.location || "",
        shg_member: preferences.shg_member || "",
        funding_requirement: preferences.funding_requirement || "",
        conversation_history:
          preferences.conversation_history || [],
      }),
    }),
};