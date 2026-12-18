import {
  token,
  clearSession,
} from "app-state/authentication/authentication.storage";
const base = import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";
export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function api<T = void>(
  path: string,
  method = "GET",
  data?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const headers = new Headers();
  const session = token();
  if (session) headers.set("Authorization", "Bearer " + session);
  let body: BodyInit | undefined;
  if (data instanceof FormData) body = data;
  else if (data !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(data);
  }
  const response = await fetch(base + "/" + path, {
    method,
    headers,
    body,
    credentials: "include",
    signal,
  });
  if (session !== token())
    throw new Error("Session changed. Reload the workspace.");
  if (!response.ok) {
    if (response.status === 401 && session && session === token()) {
      clearSession();
      location.replace("/login");
    }
    const error = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      String(error?.message ?? "Request failed (" + response.status + ")"),
    );
  }
  if (path.endsWith("/file")) return (await response.blob()) as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}
export const records = new Map<string, string>();
export function cache(key: string, data: unknown) {
  records.set(key, JSON.stringify(data));
}
