const mongoose = require("mongoose");

const tenantProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    preferredLocation: { type: String, required: true, trim: true },
    budgetMin: { type: Number, required: true, min: 0 },
    budgetMax: { type: Number, required: true, min: 0 },
    moveInDate: { type: Date, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("TenantProfile", tenantProfileSchema);
