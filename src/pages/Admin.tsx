import { useEffect, useMemo, useState } from "react";
import Shell from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useApp } from "@/context/AppContext";
import { toast } from "sonner";

type Tab = "overview" | "users" | "modules" | "practice" | "assignments" | "monitoring" | "ai";

type AuthUser = {
  id: string; email: string | null; phone: string | null;
  created_at: string; last_sign_in_at: string | null;
  email_confirmed_at: string | null; provider?: string; banned_until?: string | null;
};

export default function Admin() {
  const { authUser } = useApp();
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pass, setPass] = useState("");
  const [key, setKey] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");

  const [users, setUsers] = useState<AuthUser[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [progress, setProgress] = useState<any[]>([]);
  const [practice, setPractice] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [monitor, setMonitor] = useState<any[]>([]);
  const [convos, setConvos] = useState<any[]>([]);
  const [streaks, setStreaks] = useState<any[]>([]);

  // Check role on mount + when authUser changes
  useEffect(() => {
    if (!authUser) { setChecking(false); setIsAdmin(false); return; }
    setChecking(true);
    (async () => {
      const { data } = await supabase.from("user_roles").select("role")
        .eq("user_id", authUser.id).eq("role", "admin").maybeSingle();
      setIsAdmin(!!data);
      setChecking(false);
    })();
  }, [authUser]);

  // Load all data once admin
  useEffect(() => {
    if (!isAdmin) return;
    (async () => {
      const [{ data: us }, mp, pa, asg, me, cv, st, pf] = await Promise.all([
        supabase.functions.invoke("admin-users"),
        supabase.from("module_progress").select("*").order("updated_at", { ascending: false }).limit(1000),
        supabase.from("practice_attempts").select("*").order("created_at", { ascending: false }).limit(1000),
        supabase.from("assignment_submissions").select("*").order("created_at", { ascending: false }).limit(1000),
        supabase.from("monitor_events").select("*").order("created_at", { ascending: false }).limit(500),
        supabase.from("conversations").select("*").order("last_message_at", { ascending: false }).limit(500),
        supabase.from("user_streaks").select("*"),
        supabase.from("profiles").select("*"),
      ]);
      setUsers((us as any)?.users ?? []);
      setProgress(mp.data ?? []);
      setPractice(pa.data ?? []);
      setAssignments(asg.data ?? []);
      setMonitor(me.data ?? []);
      setConvos(cv.data ?? []);
      setStreaks(st.data ?? []);
      setProfiles(pf.data ?? []);
    })();
  }, [isAdmin]);

  const emailByUid = useMemo(() => {
    const m = new Map<string, string>();
    users.forEach((u) => u.email && m.set(u.id, u.email));
    profiles.forEach((p: any) => { if (p.email && !m.has(p.user_id)) m.set(p.user_id, p.email); });
    return m;
  }, [users, profiles]);

  const tryUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    try {
      const { data, error } = await supabase.functions.invoke("grant-admin", { body: { pass, key } });
      if (error || (data as any)?.error) {
        toast.error((data as any)?.error || error?.message || "Invalid credentials");
        return;
      }
      toast.success("Admin role granted");
      setIsAdmin(true);
    } finally { setUnlocking(false); }
  };

  const adminPasswordReset = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) toast.error(error.message); else toast.success(`Reset link sent to ${email}`);
  };

  if (checking) {
    return <Shell><div className="pt-24 text-center text-sm text-muted-foreground animate-pulse">Checking access…</div></Shell>;
  }

  if (!isAdmin) {
    return (
      <Shell>
        <div className="max-w-md mx-auto pt-16">
          <div className="glass rounded-3xl p-8 animate-pop">
            <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Restricted</div>
            <h1 className="font-display text-3xl text-glow-white">Admin Panel</h1>
            <p className="text-sm text-muted-foreground mt-2">Enter the team pass and key. Credentials are verified server-side.</p>
            <form className="mt-6 space-y-4" onSubmit={tryUnlock}>
              <Field label="Pass">
                <Input type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••••" autoComplete="off" />
              </Field>
              <Field label="Key">
                <Input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="••••••" autoComplete="off" />
              </Field>
              <Button type="submit" className="w-full rounded-full" disabled={unlocking}>
                {unlocking ? "Verifying…" : "Unlock"}
              </Button>
            </form>
          </div>
        </div>
      </Shell>
    );
  }

  const fmt = (s?: string | null) => (s ? new Date(s).toLocaleString() : "—");
  const filter = (rows: any[], fields: string[]) => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((r) => fields.some((f) => String(r[f] ?? "").toLowerCase().includes(q)));
  };

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "overview", label: "Overview", count: 0 },
    { id: "users", label: "Users", count: users.length },
    { id: "modules", label: "Modules", count: progress.length },
    { id: "practice", label: "Practice", count: practice.length },
    { id: "assignments", label: "Assignments", count: assignments.length },
    { id: "monitoring", label: "Monitoring", count: monitor.length },
    { id: "ai", label: "AI Convos", count: convos.length },
  ];

  return (
    <Shell>
      <div className="pt-6 pb-10">
        <div className="flex items-start justify-between gap-4 flex-wrap mb-6">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Admin · live</div>
            <h1 className="font-display text-4xl text-glow-white">Operations panel</h1>
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
              Full read access across every user. Password reset triggers an email; plaintext passwords are
              never accessible (one-way hashed, by design).
            </p>
          </div>
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search…" className="max-w-xs" />
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`text-xs px-4 py-2 rounded-full border transition ${
                tab === t.id ? "bg-primary text-primary-foreground border-primary" : "glass-soft border-border hover:border-primary/40"
              }`}>
              {t.label} {t.count ? <span className="opacity-70">({t.count})</span> : null}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Stat label="Total users" value={users.length} />
            <Stat label="Confirmed" value={users.filter((u) => u.email_confirmed_at).length} />
            <Stat label="Module rows" value={progress.length} />
            <Stat label="Practice attempts" value={practice.length} />
            <Stat label="Assignments" value={assignments.length} />
            <Stat label="Monitor events" value={monitor.length} />
            <Stat label="Conversations" value={convos.length} />
            <Stat label="Active streaks" value={streaks.filter((s) => (s.current_streak ?? 0) > 0).length} />
          </div>
        )}

        {tab === "users" && (
          <Table headers={["Email", "Provider", "Created", "Last sign-in", "Confirmed", "Actions"]}
            rows={filter(users, ["email", "id"]).map((u) => [
              u.email ?? u.id, u.provider ?? "email", fmt(u.created_at), fmt(u.last_sign_in_at),
              u.email_confirmed_at ? "Yes" : "No",
              u.email ? (
                <Button key="r" size="sm" variant="ghost" className="h-7 text-xs"
                  onClick={() => adminPasswordReset(u.email!)}>Send reset</Button>
              ) : "—",
            ])} />
        )}

        {tab === "modules" && (
          <Table headers={["User", "Module", "Status", "%", "Updated"]} rows={filter(progress, ["module_id", "user_id"]).map((r) => [
            emailByUid.get(r.user_id) ?? r.user_id.slice(0, 8), r.module_id, r.status, `${r.percent}%`, fmt(r.updated_at),
          ])} />
        )}
        {tab === "practice" && (
          <Table headers={["User", "Module", "Score", "Viol.", "Term.", "When"]} rows={filter(practice, ["module_id", "user_id"]).map((r) => [
            emailByUid.get(r.user_id) ?? r.user_id.slice(0, 8), r.module_id, `${r.score}/${r.total}`,
            r.violations, r.terminated ? "Yes" : "No", fmt(r.created_at),
          ])} />
        )}
        {tab === "assignments" && (
          <Table headers={["User", "Module", "Problem", "Lang", "Status", "When"]} rows={filter(assignments, ["module_id", "problem_id", "user_id"]).map((r) => [
            emailByUid.get(r.user_id) ?? r.user_id.slice(0, 8), r.module_id, r.problem_id, r.language, r.status, fmt(r.created_at),
          ])} />
        )}
        {tab === "monitoring" && (
          <Table headers={["User", "Kind", "Session", "Module", "Detail", "When"]} rows={filter(monitor, ["kind", "session_kind", "module_id", "user_id"]).map((r) => [
            emailByUid.get(r.user_id) ?? r.user_id.slice(0, 8), r.kind, r.session_kind, r.module_id ?? "—", r.detail ?? "—", fmt(r.created_at),
          ])} />
        )}
        {tab === "ai" && (
          <Table headers={["User", "Title", "Pinned", "Last message"]} rows={filter(convos, ["title", "user_id"]).map((r) => [
            emailByUid.get(r.user_id) ?? r.user_id.slice(0, 8), r.title, r.pinned ? "★" : "—", fmt(r.last_message_at),
          ])} />
        )}
      </div>
    </Shell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs uppercase tracking-wider text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: any }) {
  return (
    <div className="glass rounded-2xl p-5 hover-glow-white">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="font-display text-2xl text-glow-white mt-1 truncate">{String(value)}</div>
    </div>
  );
}

function Table({ headers, rows }: { headers: string[]; rows: any[][] }) {
  return (
    <div className="glass rounded-2xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="text-[10px] uppercase tracking-widest text-muted-foreground">
            <tr>{headers.map((h) => <th key={h} className="text-left px-4 py-3">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={headers.length} className="px-4 py-6 text-center text-muted-foreground italic">No data yet.</td></tr>
            )}
            {rows.map((r, i) => (
              <tr key={i} className="border-t border-border/40 hover:bg-foreground/5">
                {r.map((c, j) => <td key={j} className="px-4 py-2.5 align-top">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
