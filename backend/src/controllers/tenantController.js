const TenantProfile = require("../models/TenantProfile");
const Compatibility = require("../models/Compatibility");

async function upsertProfile(req, res, next) {
  try {
    const { preferredLocation, budgetMin, budgetMax, moveInDate } = req.body;

    if (!preferredLocation || budgetMin == null || budgetMax == null || !moveInDate) {
      return res.status(400).json({
        message: "preferredLocation, budgetMin, budgetMax and moveInDate are required",
      });
    }
    if (Number(budgetMin) > Number(budgetMax)) {
      return res.status(400).json({ message: "budgetMin cannot be greater than budgetMax" });
    }

    const existing = await TenantProfile.findOne({ userId: req.user.id });

    const changed =
      !existing ||
      existing.preferredLocation !== preferredLocation ||
      existing.budgetMin !== Number(budgetMin) ||
      existing.budgetMax !== Number(budgetMax) ||
      new Date(existing.moveInDate).getTime() !== new Date(moveInDate).getTime();

    const profile = await TenantProfile.findOneAndUpdate(
      { userId: req.user.id },
      { userId: req.user.id, preferredLocation, budgetMin, budgetMax, moveInDate },
      { new: true, upsert: true, runValidators: true }
    );

    // Preferences changed: invalidate this tenant's cached scores so each
    // gets recomputed exactly once on the next browse.
    if (changed) {
      await Compatibility.deleteMany({ tenantId: req.user.id });
    }

    res.json(profile);
  } catch (err) {
    next(err);
  }
}

async function getProfile(req, res, next) {
  try {
    const profile = await TenantProfile.findOne({ userId: req.user.id });
    if (!profile) return res.status(404).json({ message: "Tenant profile not found" });
    res.json(profile);
  } catch (err) {
    next(err);
  }
}

module.exports = { upsertProfile, getProfile };
