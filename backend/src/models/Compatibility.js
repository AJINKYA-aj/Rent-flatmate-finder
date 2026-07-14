const mongoose = require("mongoose");

const compatibilitySchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    explanation: { type: String, required: true },
    source: { type: String, enum: ["llm", "fallback"], required: true },
  },
  { timestamps: true }
);

// One cached score per (tenant, listing) pair. Recomputation happens by
// deleting the stale record (see invalidation logic in controllers) and
// letting the next browse request regenerate it exactly once.
compatibilitySchema.index({ tenantId: 1, listingId: 1 }, { unique: true });

module.exports = mongoose.model("Compatibility", compatibilitySchema);
