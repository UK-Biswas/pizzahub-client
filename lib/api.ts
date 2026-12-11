export class ApiError extends Error {
  status: number;
  details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

type TokenCache = { token: string | null; expiresAt: number };
let tokenCache: TokenCache = { token: null, expiresAt: 0 };

function jwtExpiry(token: string) {
  try {
    const payload = token.split(".")[1];
    if (!payload) return 0;
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
    const decoded = JSON.parse(atob(padded)) as { exp?: number };
    return (decoded.exp ?? 0) * 1000;
  } catch {
    return 0;
  }
}

export function resetAuthToken() {
  tokenCache = { token: null, expiresAt: 0 };
}

export async function getAuthToken(force = false) {
  if (!force && tokenCache.token && Date.now() < tokenCache.expiresAt - 60_000) {
    return tokenCache.token;
  }

  try {
    const response = await fetch("/api/auth/token", {
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) {
      tokenCache = { token: null, expiresAt: 0 };
      return null;
    }

    const data = (await response.json()) as { token?: string };
    if (!data.token) {
      tokenCache = { token: null, expiresAt: 0 };
      return null;
    }

    tokenCache = { token: data.token, expiresAt: jwtExpiry(data.token) };
    return data.token;
  } catch {
    tokenCache = { token: null, expiresAt: 0 };
    return null;
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
  auth?: boolean;
};

async function parseResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;

  const contentType = response.headers.get("content-type") ?? "";
  const payload = contentType.includes("application/json")
    ? await response.json().catch(() => null)
    : await response.text().catch(() => "");

  if (!response.ok) {
    const message =
      (payload && typeof payload === "object" && "message" in payload
        ? String(payload.message)
        : typeof payload === "string" && payload
          ? payload
          : "Something went wrong. Please try again.") || "Request failed.";
    throw new ApiError(response.status, message, payload);
  }

  return payload as T;
}

export async function apiFetch<T>(path: string, options: ApiOptions = {}): Promise<T> {
  const request = async (token: string | null) => {
    const headers = new Headers();
    if (options.body !== undefined && !options.formData) {
      headers.set("Content-Type", "application/json");
    }
    if (token) headers.set("Authorization", `Bearer ${token}`);

    return fetch(path, {
      method: options.method ?? "GET",
      headers,
      credentials: "include",
      cache: "no-store",
      signal: options.signal,
      body: options.formData ?? (options.body !== undefined ? JSON.stringify(options.body) : undefined),
    });
  };

  const token = options.auth === false ? null : await getAuthToken();
  let response = await request(token);

  if (response.status === 401 && options.auth !== false) {
    const refreshed = await getAuthToken(true);
    if (refreshed) {
      response = await request(refreshed);
    }
  }

  return parseResponse<T>(response);
}

export async function uploadImage(file: File) {
  const formData = new FormData();
  formData.append("image", file);
  return apiFetch<{ url: string }>("/api/upload", {
    method: "POST",
    formData,
  });
}
