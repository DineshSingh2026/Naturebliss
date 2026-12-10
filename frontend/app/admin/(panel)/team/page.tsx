"use client";
import { card, State, Title, useSave } from "@/components/admin/ui";
import { api, useApi, when } from "@/lib/admin";

type User = { id: string; email: string; role: "OWNER" | "STAFF" };
type Log = { id: string; action: string; entity: string; createdAt: string; admin: { email: string } | null };

function Form({ title, path, button, children, onDone }: { title: string; path: string; button: string; children: React.ReactNode; onDone?: () => void }) {
  const { saving, run, note } = useSave();
  return (
    <form className={`${card} space-y-3 text-sm`} onSubmit={async (e) => {
      e.preventDefault();
      const form = e.currentTarget;
      if (await run(() => api(path, "POST", Object.fromEntries(new FormData(form))))) { form.reset(); onDone?.(); }
    }}>
      <h2 className="text-xl">{title}</h2>
      {children}
      {note}
      <button className="btn !py-2" disabled={saving}>{button}</button>
    </form>
  );
}

const pass = (name: string, text: string, min = 10) => (
  <label className="block">{text}<input name={name} type="password" required minLength={min} autoComplete={min ? "new-password" : "current-password"} className="field mt-1" /></label>
);

function OwnerPanel() {
  const users = useApi<User[]>("/users");
  const log = useApi<Log[]>("/audit");
  return (
    <>
      <div className={card}>
        <h2 className="mb-2 text-xl">Team</h2>
        <State error={users.error} loading={!users.data} />
        {users.data?.map((u) => (
          <p key={u.id} className="flex justify-between gap-3 border-b border-line py-2 text-sm">
            <span className="break-all">{u.email} · {u.role === "OWNER" ? "Owner" : "Staff"}</span>
            <button className="underline" onClick={() => confirm(`Remove ${u.email}?`) && api(`/users/${u.id}`, "DELETE").then(users.reload).catch((e) => alert(e.message))}>Remove</button>
          </p>
        ))}
      </div>
      <Form title="Add a team member" path="/users" button="Add" onDone={users.reload}>
        <label className="block">Email<input name="email" type="email" required className="field mt-1" /></label>
        {pass("password", "Temporary password (10+ characters)")}
        <label className="block">Role
          <select name="role" className="field mt-1" defaultValue="STAFF">
            <option value="STAFF">Staff – orders only</option>
            <option value="OWNER">Owner – everything</option>
          </select>
        </label>
      </Form>
      <div className={`${card} md:col-span-2`}>
        <h2 className="mb-2 text-xl">Recent activity</h2>
        <State error={log.error} loading={!log.data} />
        <ul className="max-h-96 overflow-y-auto text-xs">
          {log.data?.map((l) => <li key={l.id} className="border-b border-line py-1.5">{when(l.createdAt)} · {l.admin?.email ?? "removed user"} · {l.action} {l.entity}</li>)}
        </ul>
      </div>
    </>
  );
}

export default function Team() {
  const me = useApi<User>("/me");
  return (
    <>
      <Title>{me.data?.role === "OWNER" ? "Team & activity" : "My account"}</Title>
      <div className="grid items-start gap-4 md:grid-cols-2">
        <Form title="Change your password" path="/password" button="Change password">
          {pass("current", "Current password", 0)}
          {pass("next", "New password (10+ characters)")}
        </Form>
        {me.data?.role === "OWNER" && <OwnerPanel />}
      </div>
    </>
  );
}
