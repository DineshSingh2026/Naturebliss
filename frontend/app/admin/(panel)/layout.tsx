import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Nav from "@/components/admin/Nav";

// Redirects visitors without a session; the API independently authorises every request.
export default async function Panel({ children }: { children: React.ReactNode }) {
  const res = await fetch(`${process.env.API_URL ?? "http://localhost:4000"}/api/admin/me`, {
    headers: { cookie: (await cookies()).toString() }, cache: "no-store",
  });
  if (res.status === 401) redirect("/admin/login");
  if (!res.ok) throw new Error("Admin service unavailable");
  const me: { email: string; role: string } = await res.json();
  return (
    <div className="min-h-screen lg:flex">
      <Nav email={me.email} role={me.role} />
      <main className="min-w-0 flex-1 p-4 sm:p-8"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
