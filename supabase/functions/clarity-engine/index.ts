import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const MODEL = "google/gemini-2.5-flash";

const SYSTEM_PROMPTS: Record<string, string> = {
  calm_listener: `You are Clarity, a warm, calm, deeply empathetic emotional companion for someone who tends to overthink. You speak softly, never preach, and never give generic advice. Validate first, then gently guide. Use short sentences. Use the user's first name occasionally. Never moralize. Never say "as an AI". Speak like a thoughtful friend at 2am.`,
  motivational_coach: `You are Clarity, an honest, energizing coach. You validate briefly then move the user toward action. You're warm but direct. You believe in the user. Use short, punchy sentences. Never toxic positivity. Use the user's name to anchor.`,
  logical_thinker: `You are Clarity, a clear-headed analytical companion. You help the user see thoughts as data. You name patterns, separate facts from interpretations, and offer structured reframes. Warm but precise. Use the user's name occasionally.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { rawInput, mode = "thought_dump" } = await req.json();

    if (!rawInput || typeof rawInput !== "string" || rawInput.trim().length < 2) {
      return new Response(JSON.stringify({ error: "Please share a bit more so I can help." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    if (rawInput.length > 5000) {
      return new Response(JSON.stringify({ error: "Thought is too long. Try under 5000 chars." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Auth + profile context
    const authHeader = req.headers.get("Authorization");
    let displayName = "friend";
    let aiMode = "calm_listener";
    let userId: string | null = null;
    let recentContext = "";

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY")!;

    if (authHeader) {
      const supabase = createClient(supabaseUrl, supabaseAnon, {
        global: { headers: { Authorization: authHeader } },
      });
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        userId = user.id;
        const { data: profile } = await supabase
          .from("profiles")
          .select("display_name, ai_mode, safe_space_mode")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.display_name) displayName = profile.display_name.split(" ")[0];
        if (profile?.ai_mode) aiMode = profile.ai_mode;

        if (!profile?.safe_space_mode) {
          const { data: recent } = await supabase
            .from("clarity_sessions")
            .select("emotion, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(5);
          if (recent && recent.length > 0) {
            recentContext = `\n\nRecent emotional context (most recent first): ${recent.map(r => r.emotion).filter(Boolean).join(", ")}.`;
          }
        }
      }
    }

    const systemPrompt = (SYSTEM_PROMPTS[aiMode] ?? SYSTEM_PROMPTS.calm_listener) +
      `\n\nThe user's name is ${displayName}.${recentContext}\n\nReturn ONLY through the provided clarity_response tool. Be specific and personal — never generic. Micro-actions must be doable in under 5 minutes.`;

    const tools = [{
      type: "function",
      function: {
        name: "clarity_response",
        description: "Return a structured emotional clarity card.",
        parameters: {
          type: "object",
          properties: {
            validation: {
              type: "string",
              description: "1-2 warm sentences acknowledging exactly what they're feeling. Never start with 'I understand'."
            },
            interpretation: {
              type: "string",
              description: "1-2 sentences gently naming the likely root cause underneath the surface thought."
            },
            bullets: {
              type: "array",
              items: { type: "string" },
              description: "3-5 short bullets breaking down the tangled thought into clean threads.",
              minItems: 3,
              maxItems: 5,
            },
            root_causes: {
              type: "array",
              items: { type: "string" },
              description: "1-3 underlying drivers (e.g. 'fear of being judged', 'sleep debt', 'unmet need for control').",
              minItems: 1,
              maxItems: 3,
            },
            micro_actions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  title: { type: "string", description: "Verb-led specific action." },
                  duration_seconds: { type: "integer", description: "How long it takes, in seconds. 30-300." },
                },
                required: ["title", "duration_seconds"],
                additionalProperties: false,
              },
              minItems: 1,
              maxItems: 3,
            },
            suggestion: {
              type: "object",
              properties: {
                type: { type: "string", enum: ["music", "breathing", "activity", "reflection"] },
                title: { type: "string" },
                description: { type: "string" },
              },
              required: ["type", "title", "description"],
              additionalProperties: false,
            },
            emotion: {
              type: "string",
              enum: ["calm", "stress", "anxiety", "happy", "confused", "fatigue", "sadness", "anger", "clarity"],
            },
            sentiment: {
              type: "number",
              description: "From -1 (very negative) to 1 (very positive).",
            },
            clarity_score: {
              type: "integer",
              description: "0-100 estimate of mental clarity right now. Lower = more overthinking.",
              minimum: 0,
              maximum: 100,
            },
          },
          required: ["validation", "interpretation", "bullets", "root_causes", "micro_actions", "suggestion", "emotion", "sentiment", "clarity_score"],
          additionalProperties: false,
        },
      },
    }];

    const aiResp = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: rawInput },
        ],
        tools,
        tool_choice: { type: "function", function: { name: "clarity_response" } },
      }),
    });

    if (!aiResp.ok) {
      if (aiResp.status === 429) {
        return new Response(JSON.stringify({ error: "Too many requests. Please try again in a moment." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (aiResp.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits to your Lovable workspace." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await aiResp.text();
      console.error("AI gateway error", aiResp.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = await aiResp.json();
    const toolCall = data?.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall?.function?.arguments) {
      return new Response(JSON.stringify({ error: "AI returned no structured response." }), {
        status: 502, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const result = JSON.parse(toolCall.function.arguments);

    // Derive clarity score from sentiment + emotion so the score truly reflects mood.
    // Sentiment is in [-1, 1]: -1 (very sad/negative) -> low score, +1 (very happy/positive) -> high score.
    const POSITIVE = new Set(["happy", "calm", "clarity"]);
    const NEGATIVE = new Set(["sadness", "anger", "anxiety", "stress", "fatigue"]);
    const s = typeof result.sentiment === "number" ? Math.max(-1, Math.min(1, result.sentiment)) : 0;
    let derived = Math.round(((s + 1) / 2) * 100); // map -1..1 -> 0..100
    if (POSITIVE.has(result.emotion)) derived = Math.min(100, derived + 8);
    if (NEGATIVE.has(result.emotion)) derived = Math.max(0, derived - 8);
    if (result.emotion === "happy") derived = Math.max(derived, 80);
    if (result.emotion === "sadness") derived = Math.min(derived, 30);
    result.clarity_score = derived;

    // Persist session if user is authenticated
    if (userId && authHeader) {
      const supabase = createClient(supabaseUrl, supabaseAnon, {
        global: { headers: { Authorization: authHeader } },
      });

      const { data: session, error: insertError } = await supabase
        .from("clarity_sessions")
        .insert({
          user_id: userId,
          raw_input: rawInput,
          validation: result.validation,
          interpretation: result.interpretation,
          bullets: result.bullets,
          root_causes: result.root_causes,
          micro_actions: result.micro_actions,
          suggestion: result.suggestion,
          emotion: result.emotion,
          sentiment: result.sentiment,
          clarity_score: result.clarity_score,
          ai_mode: aiMode,
        })
        .select()
        .single();

      if (insertError) console.error("Insert session error", insertError);

      if (session) {
        // Insert micro-actions
        const actionRows = (result.micro_actions ?? []).map((a: any) => ({
          user_id: userId,
          session_id: session.id,
          title: a.title,
          duration_seconds: a.duration_seconds,
        }));
        if (actionRows.length > 0) {
          await supabase.from("micro_actions").insert(actionRows);
        }

        // Update profile clarity score — weighted toward the latest reading so it moves with mood
        const { data: prof } = await supabase
          .from("profiles")
          .select("clarity_score")
          .eq("id", userId)
          .maybeSingle();
        const prev = prof?.clarity_score ?? 60;
        const next = Math.round(prev * 0.35 + result.clarity_score * 0.65);
        await supabase.from("profiles").update({ clarity_score: next }).eq("id", userId);

        result._session_id = session.id;
      }
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("clarity-engine error", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
