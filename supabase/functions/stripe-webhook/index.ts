import Stripe from "https://esm.sh/stripe@17.5.0?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

// Webhook must NOT require JWT and must read raw body for signature verification
Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!stripeKey || !webhookSecret) {
    console.error("Missing STRIPE_SECRET_KEY or STRIPE_WEBHOOK_SECRET");
    return new Response("Server not configured", { status: 500 });
  }

  const stripe = new Stripe(stripeKey, { apiVersion: "2024-11-20.acacia" });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  const rawBody = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(rawBody, signature, webhookSecret);
  } catch (err) {
    console.error("Signature verification failed:", err);
    return new Response("Invalid signature", { status: 400 });
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const md = session.metadata ?? {};
        const builder_application_id = md.builder_application_id;
        const funder_user_id = md.funder_user_id;
        const funding_path = md.funding_path;
        const principal = Number(md.principal_cents ?? 0);
        const fee = Number(md.platform_fee_cents ?? 0);
        const paymentIntentId = typeof session.payment_intent === "string"
          ? session.payment_intent
          : session.payment_intent?.id;

        if (!builder_application_id || !funder_user_id || !funding_path) {
          console.error("Missing metadata on checkout session", session.id);
          break;
        }

        // Insert commitment as 'authorized' (card was authorized, awaiting capture)
        const { error } = await admin.from("funding_commitments").insert({
          funder_user_id,
          builder_application_id,
          funding_path,
          amount: Math.round(principal / 100),
          platform_fee: Math.round(fee / 100),
          currency: (session.currency ?? "usd").toLowerCase(),
          status: "authorized",
          stripe_checkout_session_id: session.id,
          stripe_payment_intent_id: paymentIntentId ?? null,
        });
        if (error) console.error("Insert commitment failed:", error);

        // Notify the builder
        const { data: builder } = await admin
          .from("builder_applications")
          .select("email, name")
          .eq("id", builder_application_id)
          .maybeSingle();
        if (builder?.email) {
          await admin.from("notifications").insert({
            user_email: builder.email,
            title: "🎉 New funding commitment authorized!",
            message: `A funder has authorized $${Math.round(principal / 100).toLocaleString()} to back you via ${funding_path}.`,
          });
        }
        break;
      }

      case "payment_intent.amount_capturable_updated": {
        const pi = event.data.object as Stripe.PaymentIntent;
        await admin
          .from("funding_commitments")
          .update({ status: "authorized" })
          .eq("stripe_payment_intent_id", pi.id);
        break;
      }

      case "payment_intent.succeeded": {
        const pi = event.data.object as Stripe.PaymentIntent;
        await admin
          .from("funding_commitments")
          .update({ status: "captured" })
          .eq("stripe_payment_intent_id", pi.id);
        break;
      }

      case "payment_intent.canceled": {
        const pi = event.data.object as Stripe.PaymentIntent;
        await admin
          .from("funding_commitments")
          .update({ status: "canceled" })
          .eq("stripe_payment_intent_id", pi.id);
        break;
      }

      case "payment_intent.payment_failed": {
        const pi = event.data.object as Stripe.PaymentIntent;
        await admin
          .from("funding_commitments")
          .update({ status: "failed" })
          .eq("stripe_payment_intent_id", pi.id);
        break;
      }

      default:
        // ignore others
        break;
    }
  } catch (err) {
    console.error("Webhook handler error:", err);
    return new Response("Handler error", { status: 500 });
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { "Content-Type": "application/json" },
    status: 200,
  });
});
