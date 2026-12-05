import { serve } from 'https://deno.land';
import { createClient } from 'https://esm.sh';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const VOICE_CREDIT_COST = 1;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const falKey = Deno.env.get('FAL_KEY') ?? '';

    if (!falKey) {
      throw new Error('Server FAL_KEY secret is not configured.');
    }

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Missing Authorization header' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const {
      data: { user },
      error: authError,
    } = await userClient.auth.getUser();

    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized user' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.json();
    const text = String(body.text ?? '').trim();
    const voiceId = String(body.voiceId ?? 'af_heart');
    const modelId = 'fal-ai/kokoro/american-english';

    if (!text) {
      return new Response(JSON.stringify({ error: 'Narration text is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: deductData, error: deductError } = await adminClient.rpc(
      'deduct_user_credits',
      {
        p_user_id: user.id,
        p_amount: VOICE_CREDIT_COST,
        p_action: 'pro_voice_generation',
        p_model_used: modelId,
      }
    );

    if (deductError || !deductData?.success) {
      return new Response(
        JSON.stringify({
          error: deductData?.error_message || deductError?.message || 'Credit deduction failed',
        }),
        {
          status: 402,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    try {
      const falResponse = await fetch(`https://fal.run{modelId}`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${falKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: text,
          voice: voiceId,
        }),
      });

      if (!falResponse.ok) {
        const errText = await falResponse.text();
        throw new Error(`fal.ai voice error (${falResponse.status}): ${errText}`);
      }

      const falResult = await falResponse.json();
      const audioUrl = falResult?.audio?.url ?? falResult?.data?.audio?.url;

      if (!audioUrl) {
        throw new Error('fal.ai did not return an audio URL.');
      }

      return new Response(
        JSON.stringify({
          audioUrl,
          remainingCredits: deductData.remaining_credits,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (falErr) {
      await adminClient.rpc('refund_user_credits', {
        p_user_id: user.id,
        p_amount: VOICE_CREDIT_COST,
        p_reason: `refund_${modelId}`,
      });
      throw falErr;
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Internal server error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
