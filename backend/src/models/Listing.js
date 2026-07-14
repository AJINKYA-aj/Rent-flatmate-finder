const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    location: { type: String, required: true, trim: true },
    rent: { type: Number, required: true, min: 0 },
    availableFrom: { type: Date, required: true },
    roomType: {
      type: String,
      enum: ["single", "shared", "1bhk", "2bhk", "3bhk"],
      required: true,
    },
    furnishingStatus: {
      type: String,
      enum: ["unfurnished", "semi-furnished", "fully-furnished"],
      required: true,
    },
    photos: [{ type: String }],
    status: { type: String, enum: ["open", "filled"], default: "open" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Listing", listingSchema);
