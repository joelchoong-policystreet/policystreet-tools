import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

// Activate or deactivate a user (admins only).
// Deactivate = profile status "deactivated" + login banned, so they can't sign in
// or refresh an existing session. Data access is also blocked straight away by
// the is_active_staff() access rules.
// Activate = profile status "active" + ban lifted.

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

// Long enough to mean "until reactivated"
const BAN_DURATION = "876000h";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) return json({ error: "Missing authorization" }, 401);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;

    const callerClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: { user: caller }, error: callerError } = await callerClient.auth.getUser();
    if (callerError || !caller) return json({ error: "Unauthorized" }, 401);

    const adminClient = createClient(supabaseUrl, serviceRoleKey);
    const { data: roleData } = await adminClient
      .from("user_roles")
      .select("role")
      .eq("user_id", caller.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleData) return json({ error: "Forbidden: admin role required" }, 403);

    const { userId, status } = await req.json();
    if (!userId || (status !== "active" && status !== "deactivated")) {
      return json({ error: "userId and status ('active' or 'deactivated') are required" }, 400);
    }
    if (userId === caller.id && status === "deactivated") {
      return json({ error: "You can't deactivate your own account" }, 400);
    }

    const { error: banError } = await adminClient.auth.admin.updateUserById(userId, {
      ban_duration: status === "deactivated" ? BAN_DURATION : "none",
    });
    if (banError) return json({ error: banError.message }, 400);

    const { error: profileError } = await adminClient
      .from("profiles")
      .update({ status })
      .eq("id", userId);
    if (profileError) return json({ error: profileError.message }, 500);

    return json({ id: userId, status });
  } catch (err) {
    return json({ error: (err as Error).message }, 500);
  }
});
