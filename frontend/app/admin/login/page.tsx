"use client";
import { useSave } from "@/components/admin/ui";
import { api } from "@/lib/admin";

export default function Login() {
  const { saving, run, note } = useSave();
  return (
    <main className="flex min-h-screen items-center justify-center bg-sand p-5">
      <form className="w-full max-w-sm space-y-4 border border-line bg-ivory p-7" onSubmit={async (e) => {
        e.preventDefault();
        const body = Object.fromEntries(new FormData(e.currentTarget));
        if (await run(() => api("/login", "POST", body), "Signing in…")) location.assign("/admin");
      }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/logo/badge.webp" alt="Naturebliss" width={176} height={176} className="mx-auto size-44" />
        <h1 className="text-3xl">Admin sign in</h1>
        <label className="block text-sm">Email<input name="email" type="email" required autoComplete="username" className="field mt-1" /></label>
        <label className="block text-sm">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1" /></label>
        {note}
        <button className="btn w-full" disabled={saving}>Sign in</button>
      </form>
    </main>
  );
}
