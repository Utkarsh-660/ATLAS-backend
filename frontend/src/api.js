const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(
  /\/$/,
);
const API_ROOT = `${API_BASE}/api/v1`;

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_ROOT}${path}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers,
    },
  });

  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success === false) {
    const error = new Error(
      result?.message || `Request failed (${response.status})`,
    );
    error.status = response.status;
    throw error;
  }
  return result?.data;
}

export function apiUrl(path) {
  return `${API_ROOT}${path}`;
}

export const BRANCHES = ["AI-ML", "IIOT", "AI-DS", "AR"];
export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];
const LAST_BATCH_START_YEAR = new Date().getFullYear() + 10;
export const BATCHES = Array.from(
  { length: LAST_BATCH_START_YEAR - 2023 + 1 },
  (_, index) => {
    const startYear = 2023 + index;
    return `${startYear}-${startYear + 4}`;
  },
);
