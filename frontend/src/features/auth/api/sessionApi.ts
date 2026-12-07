const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:2000";

const base: RequestInit = { credentials: "include" };

export async function fetchMe(): Promise<AuthUser | null> {
  const res = await fetch(`${API_URL}/auth/me`, { ...base, method: "GET" });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error("me failed");
  return res.json();
}

export async function refreshSession(): Promise<boolean> {
  const res = await fetch(`${API_URL}/auth/refresh`, { ...base, method: "POST" });
  if (res.status === 401) return false;
  if (!res.ok) throw new Error("refresh failed");
  return true;
}

export async function logoutRequest(): Promise<void> {
  try {
    await fetch(`${API_URL}/auth/logout`, { ...base, method: "POST" });
  } catch {}
}