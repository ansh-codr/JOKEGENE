type GeminiGeneratedJoke = {
  setup: string;
  punchline: string;
};

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
};

function getApiKey(): string | null {
  const k = import.meta.env.VITE_GEMINI_API_KEY;
  return k && k.trim().length > 0 ? k.trim() : null;
}

function safeJsonParse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function extractJsonObject(text: string): unknown {
  // Try direct JSON first
  const direct = safeJsonParse(text);
  if (direct) return direct;

  // Fallback: extract first {...} block
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) return null;
  return safeJsonParse(match[0]);
}

export async function generateJokeWithGemini(params: {
  categoryLabel?: string;
  signal?: AbortSignal;
}): Promise<GeminiGeneratedJoke | null> {
  const apiKey = getApiKey();
  if (!apiKey) return null;

  const model = "gemini-1.5-flash";
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const categoryHint = params.categoryLabel ? `Category: ${params.categoryLabel}.` : "";

  const prompt =
    "Generate one short joke for a family-friendly jokes app. " +
    categoryHint +
    " Return ONLY a JSON object with keys: setup, punchline. No markdown, no extra text.";

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    signal: params.signal,
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.9,
        maxOutputTokens: 120,
      },
    }),
  });

  if (!res.ok) return null;

  const data = (await res.json()) as GeminiResponse;
  const text =
    data.candidates?.[0]?.content?.parts
      ?.map((p) => p.text)
      .filter((t): t is string => typeof t === "string" && t.length > 0)
      .join("\n") ?? "";

  const parsed = extractJsonObject(text);
  if (!parsed || typeof parsed !== "object") return null;

  const setup = (parsed as { setup?: unknown }).setup;
  const punchline = (parsed as { punchline?: unknown }).punchline;

  if (typeof setup !== "string" || typeof punchline !== "string") return null;

  const trimmedSetup = setup.trim();
  const trimmedPunchline = punchline.trim();

  if (!trimmedSetup || !trimmedPunchline) return null;

  return { setup: trimmedSetup, punchline: trimmedPunchline };
}
