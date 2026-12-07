let refreshPromise: Promise<boolean> | null = null;

export function refreshSessionOnce(): Promise<boolean> {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = refreshWithLock();

  refreshPromise.finally(() => {
    refreshPromise = null;
  });

  return refreshPromise;
}

async function refreshWithLock(): Promise<boolean> {
  if (typeof navigator !== "undefined" && "locks" in navigator) {
    return navigator.locks.request("auth-refresh", async () => {
      return refreshRequest();
    });
  }

  return refreshRequest();
}

async function refreshRequest(): Promise<boolean> {
  const response = await fetch("http://localhost:2000/auth/refresh", {
    method: "POST",
    credentials: "include",
  });

  return response.ok;
}
