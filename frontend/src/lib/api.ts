// src/lib/api.ts

export const backendUrl = (
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:8080"
).replace(/\/$/, "");

/** JWT token helpers (stored in localStorage) */
export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("scoutio_token");
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (!token) localStorage.removeItem("scoutio_token");
  else localStorage.setItem("scoutio_token", token);
}

/** Standard JSON fetch to backend (auto-adds Authorization if token exists) */
export async function backendFetch(path: string, init: RequestInit = {}) {
  const token = getToken();

  const headers = new Headers(init.headers ?? {});

  // Only set Content-Type automatically if caller didn't set it and body is not FormData
  const isFormData =
    typeof FormData !== "undefined" && init.body instanceof FormData;

  if (!headers.has("Content-Type") && !isFormData && init.body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${backendUrl}${path}`, {
    ...init,
    headers,
    // keep include; harmless with JWT and helps if you later add cookies
    credentials: "include",
  });
}

/** Multipart/form-data fetch (for file uploads) */
export async function backendFetchMultipart(
  path: string,
  formData: FormData,
  init: RequestInit = {}
) {
  const token = getToken();
  const headers = new Headers(init.headers ?? {});

  // IMPORTANT: do NOT set Content-Type for FormData; browser sets boundary
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  return fetch(`${backendUrl}${path}`, {
    ...init,
    method: init.method ?? "POST",
    body: formData,
    headers,
    credentials: "include",
  });
}
