// Promotes the calling user to 'admin' if they present the correct pass + key.
// Keeps the secret OUT of the client bundle.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Set ADMIN_PASS and ADMIN_KEY as Supabase Edge Function secrets.
// Never hard-code them: this repo is public.
const ADMIN_PASS = Deno.env.get("ADMIN_PASS") ?? "";
const ADMIN_KEY = Deno.env.get("ADMIN_KEY") ?? "";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { pass, key } = await req.json().catch(() => ({}));
    if (typeof pass !== "string" || typeof key !== "string") {
      return json({ error: "Invalid payload" }, 400);
    }
    if (!ADMIN_PASS || !ADMIN_KEY) {
      // Not configured: admin promotion stays off rather than open.
      return json({ error: "Admin promotion is not configured" }, 503);
    }
    if (pass !== ADMIN_PASS || key !== ADMIN_KEY) {
      // Constant-ish delay to slow brute force
      await new Promise((r) => setTimeout(r, 400));
      return json({ error: "Invalid credentials" }, 401);
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const userClient = createClient(url, anon, { global: { headers: { Authorization: authHeader } } });
    const { data: { user } } = await userClient.auth.getUser();
    if (!user) return json({ error: "Not signed in" }, 401);

    const admin = createClient(url, service);
    const { error } = await admin
      .from("user_roles")
      .upsert({ user_id: user.id, role: "admin" }, { onConflict: "user_id,role" });
    if (error) {
      console.error("grant-admin upsert error", error);
      return json({ error: "Failed to grant role" }, 500);
    }
    return json({ ok: true });
  } catch (e) {
    console.error("grant-admin error", e);
    return json({ error: "Server error" }, 500);
  }
});

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
