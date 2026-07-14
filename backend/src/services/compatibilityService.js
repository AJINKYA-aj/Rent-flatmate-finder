const OpenAI = require("openai");

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const LLM_TIMEOUT_MS = 8000;

function buildPrompt(listing, tenant) {
  const listingSummary = {
    location: listing.location,
    rent: listing.rent,
    availableFrom: listing.availableFrom,
    roomType: listing.roomType,
    furnishingStatus: listing.furnishingStatus,
  };

  const tenantSummary = {
    preferredLocation: tenant.preferredLocation,
    budgetMin: tenant.budgetMin,
    budgetMax: tenant.budgetMax,
    moveInDate: tenant.moveInDate,
  };

  return `Given this room listing:

${JSON.stringify(listingSummary, null, 2)}

and this tenant profile:

${JSON.stringify(tenantSummary, null, 2)}

Return ONLY JSON in exactly this shape, with no extra text, no markdown fences:
{"score": number, "explanation": "..."}

The score must be an integer between 0 and 100. The explanation should be concise (max 2 sentences).`;
}

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("LLM request timed out")), ms)),
  ]);
}

async function callLLM(listing, tenant) {
  const prompt = buildPrompt(listing, tenant);

  const response = await withTimeout(
    openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.2,
    }),
    LLM_TIMEOUT_MS
  );

  const raw = response.choices?.[0]?.message?.content?.trim();
  if (!raw) throw new Error("Empty LLM response");

  const cleaned = raw.replace(/^```json\s*|\s*```$/g, "").trim();
  const parsed = JSON.parse(cleaned);

  if (
    typeof parsed.score !== "number" ||
    parsed.score < 0 ||
    parsed.score > 100 ||
    typeof parsed.explanation !== "string"
  ) {
    throw new Error("Malformed LLM response shape");
  }

  return {
    score: Math.round(parsed.score),
    explanation: parsed.explanation,
    source: "llm",
  };
}

// Rule-based fallback: budget match, location match, move-in compatibility.
function computeFallback(listing, tenant) {
  let score = 0;
  const reasons = [];

  // Budget match (up to 45 points)
  if (listing.rent >= tenant.budgetMin && listing.rent <= tenant.budgetMax) {
    score += 45;
    reasons.push("rent fits within budget");
  } else {
    const nearestBound = listing.rent < tenant.budgetMin ? tenant.budgetMin : tenant.budgetMax;
    const diff = Math.abs(listing.rent - nearestBound);
    const proportion = Math.max(0, 1 - diff / nearestBound);
    const partial = Math.round(proportion * 45);
    score += partial;
    reasons.push(partial > 0 ? "rent is close to budget" : "rent is outside budget");
  }

  // Location match (up to 35 points)
  const listingLoc = listing.location.trim().toLowerCase();
  const tenantLoc = tenant.preferredLocation.trim().toLowerCase();
  if (listingLoc === tenantLoc) {
    score += 35;
    reasons.push("location matches exactly");
  } else if (listingLoc.includes(tenantLoc) || tenantLoc.includes(listingLoc)) {
    score += 20;
    reasons.push("location partially matches");
  } else {
    reasons.push("location does not match preference");
  }

  // Move-in date compatibility (up to 20 points)
  const listingDate = new Date(listing.availableFrom);
  const tenantDate = new Date(tenant.moveInDate);
  const dayDiff = Math.abs((listingDate - tenantDate) / (1000 * 60 * 60 * 24));
  if (dayDiff <= 7) {
    score += 20;
    reasons.push("move-in dates align closely");
  } else if (dayDiff <= 30) {
    score += 10;
    reasons.push("move-in dates are reasonably close");
  } else {
    reasons.push("move-in dates are far apart");
  }

  score = Math.max(0, Math.min(100, Math.round(score)));

  return {
    score,
    explanation: `Rule-based estimate: ${reasons.join(", ")}.`,
    source: "fallback",
  };
}

// Attempts the LLM call; on ANY failure (timeout, quota, network, invalid
// response), falls back to rule-based scoring so the app never crashes.
async function computeCompatibility(listing, tenant) {
  try {
    return await callLLM(listing, tenant);
  } catch (err) {
    console.error("LLM compatibility scoring failed, using fallback:", err.message);
    return computeFallback(listing, tenant);
  }
}

module.exports = { computeCompatibility };
