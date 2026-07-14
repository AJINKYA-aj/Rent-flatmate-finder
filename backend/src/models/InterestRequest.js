const mongoose = require("mongoose");

const interestRequestSchema = new mongoose.Schema(
  {
    tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: "Listing", required: true },
    status: { type: String, enum: ["pending", "accepted", "declined"], default: "pending" },
  },
  { timestamps: true }
);

interestRequestSchema.index({ tenantId: 1, listingId: 1 }, { unique: true });

module.exports = mongoose.model("InterestRequest", interestRequestSchema);
