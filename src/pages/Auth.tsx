import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Shell from "@/components/Shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useApp } from "@/context/AppContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { z } from "zod";
import AvatarPicker from "@/components/AvatarPicker";

const signupSchema = z.object({
  name: z.string().trim().min(2, "Name too short").max(80),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(6, "Min 6 characters").max(100),
  linkedin: z.string().trim().url("Invalid URL").max(255).optional().or(z.literal("")),
  leetcode: z.string().trim().max(255).optional().or(z.literal("")),
});

export default function Auth() {
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "", linkedin: "", leetcode: "" });
  const [avatar, setAvatar] = useState<File | null>(null);
  const { authUser } = useApp();
  const nav = useNavigate();

  useEffect(() => { if (authUser) nav("/intro", { replace: true }); }, [authUser, nav]);

  const update = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const uploadAvatar = async (uid: string, file: File) => {
    const ext = (file.name.split(".").pop() || "png").toLowerCase();
    const path = `${uid}/avatar.${ext}`;
    const { error } = await supabase.storage.from("avatars").upload(path, file, {
      upsert: true, contentType: file.type,
    });
    if (error) { console.warn(error); return null; }
    const { data } = supabase.storage.from("avatars").getPublicUrl(path);
    return data.publicUrl;
  };

  const friendly = (msg: string) => {
    const m = msg.toLowerCase();
    if (m.includes("invalid login")) return "Wrong email or password.";
    if (m.includes("user already registered")) return "That email already has an account — sign in instead.";
    if (m.includes("weak") || m.includes("pwned")) return "That password appears in known breaches. Please pick a stronger one.";
    if (m.includes("email not confirmed")) return "Please confirm your email, then sign in.";
    if (m.includes("rate") || m.includes("too many")) return "Too many attempts. Wait a minute and try again.";
    if (m.includes("failed to fetch") || m.includes("network")) return "Network hiccup — check your connection and retry.";
    if (m.includes("database error") || m.includes("unexpected_failure")) return "Server was busy. We retried — please try once more.";
    return msg;
  };

  // Retries transient backend/network failures (500s, dropped fetches) up to 3x.
  const withRetry = async <T,>(fn: () => Promise<T>): Promise<T> => {
    let lastErr: unknown;
    for (let i = 0; i < 3; i++) {
      try {
        const res: any = await fn();
        const em = res?.error?.message?.toLowerCase?.() ?? "";
        const transient = em.includes("database error") || em.includes("unexpected") || em.includes("failed to fetch");
        if (!transient) return res;
        lastErr = res;
      } catch (e) {
        lastErr = e;
      }
      await new Promise((r) => setTimeout(r, 600 * (i + 1)));
    }
    if (lastErr && typeof lastErr === "object" && "error" in (lastErr as any)) return lastErr as T;
    throw lastErr;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      if (mode === "signup") {
        const parsed = signupSchema.safeParse(form);
        if (!parsed.success) { toast.error(parsed.error.issues[0].message); return; }
        const redirectUrl = `${window.location.origin}/intro`;
        const { data, error } = await withRetry(() => supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            emailRedirectTo: redirectUrl,
            data: { display_name: form.name.trim() },
          },
        }));
        if (error) { toast.error(friendly(error.message)); return; }
        if (data.user) {
          let avatarUrl: string | null = null;
          if (avatar) avatarUrl = await uploadAvatar(data.user.id, avatar);
          await supabase.from("profiles").update({
            display_name: form.name.trim(),
            linkedin: form.linkedin || null,
            leetcode: form.leetcode || null,
            ...(avatarUrl ? { avatar_url: avatarUrl } : {}),
          }).eq("user_id", data.user.id);
        }
        // If email confirmation is required, no session is returned.
        if (!data.session) {
          toast.success("Account created — please check your email to confirm, then sign in.");
          setMode("login");
          return;
        }
        toast.success("Account created — welcome!");
        setTimeout(() => nav("/intro"), 50);
      } else {
        if (!form.email || !form.password) { toast.error("Email and password required"); return; }
        const { data, error } = await withRetry(() => supabase.auth.signInWithPassword({
          email: form.email.trim(), password: form.password,
        }));
        if (error) { toast.error(friendly(error.message)); return; }
        if (avatar && data.user) {
          const url = await uploadAvatar(data.user.id, avatar);
          if (url) await supabase.from("profiles").update({ avatar_url: url }).eq("user_id", data.user.id);
        }
        toast.success("Welcome back");
        setTimeout(() => nav("/intro"), 50);
      }
    } catch (err: any) {
      toast.error(friendly(err?.message ?? "Something went wrong. Please try again."));
    } finally { setLoading(false); }
  };

  return (
    <Shell hideNav>
      <div className="min-h-screen grid place-items-center py-16">
        <div className="w-full max-w-md glass rounded-3xl p-8 animate-rise">
          <div className="text-center mb-7">
            <div className="font-display text-3xl text-gradient">Dev·Assistant</div>
            <p className="text-sm text-muted-foreground mt-2">
              {mode === "login" ? "Welcome back. Sign in to continue." : "Create your account to begin."}
            </p>
          </div>

          <div className="grid grid-cols-2 mb-6 p-1 glass-soft rounded-full text-sm">
            {(["login", "signup"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)}
                className={`py-2 rounded-full transition-all ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                {m === "login" ? "Sign in" : "Sign up"}
              </button>
            ))}
          </div>

          <div className="flex justify-center mb-5">
            <AvatarPicker value={avatar} onChange={setAvatar} label={mode === "signup" ? "Add passport photo" : "Update photo"} />
          </div>

          <form onSubmit={submit} className="space-y-4">
            {mode === "signup" && (
              <Field label="Name"><Input value={form.name} onChange={(e) => update("name", e.target.value)} placeholder="Ada Lovelace" /></Field>
            )}
            <Field label="Email"><Input type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="you@studio.dev" /></Field>
            <Field label="Password"><Input type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="••••••••" /></Field>
            {mode === "signup" && (
              <>
                <Field label="LinkedIn"><Input value={form.linkedin} onChange={(e) => update("linkedin", e.target.value)} placeholder="https://linkedin.com/in/…" /></Field>
                <Field label="LeetCode"><Input value={form.leetcode} onChange={(e) => update("leetcode", e.target.value)} placeholder="username" /></Field>
              </>
            )}
            <Button type="submit" className="w-full rounded-full mt-2" disabled={loading}>
              {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>
        </div>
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
