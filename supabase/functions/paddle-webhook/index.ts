import { createClient } from 'npm:@supabase/supabase-js@2';

const PRO_MONTHLY_CREDITS = 300;


const PRO_MONTHLY_CREDITS = 300;

async function verifyPaddleSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): Promise<boolean> {
  if (!signatureHeader || !secret) return false;

  // Paddle-Signature format: "ts=1671552777;h1=eb4d0dc8853..."
  const parts = Object.fromEntries(
    signatureHeader.split(';').map((part) => {
      const [k, v] = part.split('=');
      return [k?.trim(), v?.trim()];
    })
  );

  const ts = parts['ts'];
  const h1 = parts['h1'];
  if (!ts || !h1) return false;

  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signedPayload = `${ts}:${rawBody}`;
  const signatureBuffer = await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload));
  const expectedHex = Array.from(new Uint8Array(signatureBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return expectedHex === h1;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const paddleSecret = Deno.env.get('PADDLE_WEBHOOK_SECRET') ?? '';

    const rawBody = await req.text();
    const signatureHeader = req.headers.get('Paddle-Signature');

    const isValid = await verifyPaddleSignature(rawBody, signatureHeader, paddleSecret);
    if (!isValid) {
      return new Response(JSON.stringify({ error: 'Invalid Paddle signature' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const event = JSON.parse(rawBody);
    const eventType: string = event.event_type ?? '';
    const data = event.data ?? {};

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);

    // Resolve user either via custom_data.user_id or matching email in profiles
    const customUserId: string | undefined = data.custom_data?.user_id;
    const customerEmail: string | undefined =
      data.customer?.email ?? data.billing_details?.email;

    let targetUserId = customUserId;
    if (!targetUserId && customerEmail) {
      const { data: profileRow } = await adminClient
        .from('profiles')
        .select('id')
        .ilike('email', customerEmail)
        .single();
      targetUserId = profileRow?.id;
    }

    if (!targetUserId) {
      return new Response(JSON.stringify({ received: true, note: 'No matching user found' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // 1. Activate Pro & Grant 300 Monthly Credits on Payment / Renewal
    if (
      eventType === 'subscription.activated' ||
      eventType === 'transaction.completed'
    ) {
      const periodEnd =
        data.current_billing_period?.ends_at ??
        new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

      await adminClient
        .from('profiles')
        .update({
          is_pro: true,
          credits: PRO_MONTHLY_CREDITS,
          monthly_credit_allowance: PRO_MONTHLY_CREDITS,
          subscription_status: 'active',
          subscription_provider: 'paddle',
          customer_id: data.customer_id ?? null,
          subscription_id: data.subscription_id ?? data.id ?? null,
          current_period_end: periodEnd,
          updated_at: new Date().toISOString(),
        })
        .eq('id', targetUserId);

      await adminClient.from('credit_transactions').insert({
        user_id: targetUserId,
        amount: PRO_MONTHLY_CREDITS,
        action: 'monthly_reset',
        model_used: 'paddle_pro_plan',
      });
    }

    // 2. Downgrade when subscription is canceled
    if (eventType === 'subscription.canceled') {
      await adminClient
        .from('profiles')
        .update({
          is_pro: false,
          subscription_status: 'canceled',
          updated_at: new Date().toISOString(),
        })
        .eq('id', targetUserId);
    }

    return new Response(JSON.stringify({ received: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Webhook processing error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
});
