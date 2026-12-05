import { serve } from 'https://deno.land';
import { createClient } from 'https://esm.sh';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MODEL_COSTS: Record<string, number> = {
  'fal-ai/wan-pro/text-to-video': 10,
  'fal-ai/kling-video/v1.6/pro/text-to-video': 15,
};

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

    // 1. Verify caller JWT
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

    // 2. Parse and validate request body
    const body = await req.json();
    const prompt = String(body.prompt ?? '').trim();
    const aspectRatio = String(body.aspectRatio ?? '16:9');
    const modelId =
      body.modelId && MODEL_COSTS[body.modelId]
        ? String(body.modelId)
        : 'fal-ai/wan-pro/text-to-video';
    const creditCost = MODEL_COSTS[modelId] ?? 10;

    if (!prompt) {
      return new Response(JSON.stringify({ error: 'Prompt is required.' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // 3. Atomically deduct credits via service role RPC
    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const { data: deductData, error: deductError } = await adminClient.rpc(
      'deduct_user_credits',
      {
        p_user_id: user.id,
        p_amount: creditCost,
        p_action: 'pro_video_generation',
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

    // 4. Call fal.ai model endpoint (refund credits automatically if fal.ai fails)
    try {
      const falResponse = await fetch(`https://fal.run{modelId}`, {
        method: 'POST',
        headers: {
          Authorization: `Key ${falKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt,
          aspect_ratio: aspectRatio,
        }),
      });

      if (!falResponse.ok) {
        const errText = await falResponse.text();
        throw new Error(`fal.ai error (${falResponse.status}): ${errText}`);
      }

      const falResult = await falResponse.json();
      const videoUrl =
        falResult?.video?.url ?? falResult?.data?.video?.url ?? falResult?.url;

      if (!videoUrl) {
        throw new Error('fal.ai did not return a video URL.');
      }

      return new Response(
        JSON.stringify({
          videoUrl,
          remainingCredits: deductData.remaining_credits,
          modelUsed: modelId,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } catch (falErr) {
      // Refund deducted credits on upstream API failure
      await adminClient.rpc('refund_user_credits', {
        p_user_id: user.id,
        p_amount: creditCost,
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
