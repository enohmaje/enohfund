import Stripe from "https://esm.sh/stripe@17.5.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not configured");

    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing authorization header");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { global: { headers: { Authorization: authHeader } } }
    );
    const { data: userData, error: userErr } = await supabase.auth.getUser();
    if (userErr || !userData.user) throw new Error("Not authenticated");
    const user = userData.user;

    const body = await req.json();
    const { builder_application_id, funding_path, amount } = body ?? {};

    if (!builder_application_id || typeof builder_application_id !== "string") {
      throw new Error("builder_application_id required");
    }
    if (!funding_path || typeof funding_path !== "string") {
      throw new Error("funding_path required");
    }
    const amt = Number(amount);
    if (!Number.isFinite(amt) || amt < 1000) {
      throw new Error("Amount must be at least $1,000");
    }
    const principalCents = Math.round(amt * 100);
    const feeCents = Math.round(principalCents * 0.1);

    // Look up the builder for context / receipt naming
    const admin = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );
    const { data: builder } = await admin
      .from("builder_applications")
      .select("id, name")
      .eq("id", builder_application_id)
      .maybeSingle();
    if (!builder) throw new Error("Builder not found");

    const stripe = new Stripe(stripeKey, { apiVersion: "2024-11-20.acacia" });

    const origin = req.headers.get("origin") ?? "https://enohfuund.lovable.app";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: user.email ?? undefined,
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `Funding commitment — ${builder.name}`,
              description: `Funding path: ${funding_path}`,
            },
            unit_amount: principalCents,
          },
          quantity: 1,
        },
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Enoh Fund platform fee (10%)",
            },
            unit_amount: feeCents,
          },
          quantity: 1,
        },
      ],
      payment_intent_data: {
        capture_method: "manual", // Authorize now, capture later
        metadata: {
          builder_application_id,
          funder_user_id: user.id,
          funding_path,
          principal_cents: String(principalCents),
          platform_fee_cents: String(feeCents),
        },
      },
      metadata: {
        builder_application_id,
        funder_user_id: user.id,
        funding_path,
        principal_cents: String(principalCents),
        platform_fee_cents: String(feeCents),
      },
      success_url: `${origin}/m/portfolio?funded=1&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/m/builders/${builder_application_id}?canceled=1`,
    });

    return new Response(JSON.stringify({ url: session.url, id: session.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("create-funding-checkout error:", err);
    const message = err instanceof Error ? err.message : "Unknown error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 400,
    });
  }
});
