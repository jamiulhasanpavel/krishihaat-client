const localApiOrigin = "http://localhost:5000";
const productionApiOrigin = "https://krishihaat-server-umber.vercel.app";
const configuredApiOrigin = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "");
const isLocalApiOrigin = configuredApiOrigin
  && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(configuredApiOrigin);
const hasProductionApiOrigin = configuredApiOrigin
  && /^https?:\/\//i.test(configuredApiOrigin)
  && !isLocalApiOrigin;

export const API_ORIGIN = typeof window === "undefined"
  ? process.env.NODE_ENV === "development"
    ? configuredApiOrigin || localApiOrigin
    : hasProductionApiOrigin
      ? configuredApiOrigin
      : productionApiOrigin
  : process.env.NODE_ENV === "development"
    ? configuredApiOrigin || localApiOrigin
    : "";

export async function apiFetch(path, options = {}) {
  const { auth = false, ...requestOptions } = options;
  const headers = {
    "Content-Type": "application/json",
    ...requestOptions.headers,
  };

  if (auth) {
    const tokenResponse = await fetch(`${API_ORIGIN}/api/auth/token`, {
      credentials: "include",
      cache: "no-store",
      signal: requestOptions.signal,
    });
    const tokenBody = await tokenResponse.json().catch(() => null);

    if (!tokenResponse.ok || typeof tokenBody?.token !== "string") {
      const error = new Error(tokenResponse.status === 401
        ? "Please sign in to continue."
        : tokenBody?.message || "Could not verify your session.");
      error.status = tokenResponse.status;
      throw error;
    }

    headers.Authorization = `Bearer ${tokenBody.token}`;
  }

  const response = await fetch(`${API_ORIGIN}${path}`, {
    ...requestOptions,
    headers,
  });

  let body;
  try {
    body = await response.json();
  } catch {
    if (response.ok) throw new Error("The server returned an invalid response.");
    body = null;
  }

  if (!response.ok) {
    const message = response.status === 401
      ? "Please sign in to continue."
      : body?.message || "The server request failed.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return body?.data;
}
