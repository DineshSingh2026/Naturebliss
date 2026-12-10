"use client";
import { useCallback, useEffect, useState } from "react";

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  const file = body instanceof Blob;
  const res = await fetch(`/api/admin${path}`, {
    method, cache: "no-store",
    headers: { "X-Admin": "1", ...(body !== undefined && { "Content-Type": file ? (body as Blob).type : "application/json" }) },
    body: body === undefined ? undefined : file ? (body as Blob) : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/login") location.assign("/admin/login");
  if (!res.ok) throw new Error(data.error ?? "Request failed. Please try again.");
  return data as T;
}

export function useApi<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const reload = useCallback(() => {
    if (!path) return;
    api<T>(path).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message));
  }, [path]);
  useEffect(reload, [reload]);
  return { data, error, reload };
}

export const label = (s: string) => (s === "COD" ? "Cash on Delivery" : s.startsWith("COD_") ? "COD " + s.slice(4).toLowerCase() : s.charAt(0) + s.slice(1).toLowerCase().replaceAll("_", " "));
export const when = (d: string) => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
