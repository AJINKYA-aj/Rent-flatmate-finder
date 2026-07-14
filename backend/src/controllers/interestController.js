const InterestRequest = require("../models/InterestRequest");
const Listing = require("../models/Listing");
const TenantProfile = require("../models/TenantProfile");
const Compatibility = require("../models/Compatibility");
const User = require("../models/User");
const { computeCompatibility } = require("../services/compatibilityService");
const {
  notifyOwnerHighCompatibilityInterest,
  notifyTenantInterestDecision,
} = require("../services/emailService");

async function sendInterest(req, res, next) {
  try {
    const { listingId } = req.body;
    if (!listingId) return res.status(400).json({ message: "listingId is required" });

    const listing = await Listing.findById(listingId);
    if (!listing || listing.status !== "open") {
      return res.status(404).json({ message: "Listing not available" });
    }

    const tenantProfile = await TenantProfile.findOne({ userId: req.user.id });
    if (!tenantProfile) {
      return res.status(400).json({ message: "Create your tenant profile before expressing interest" });
    }

    const existing = await InterestRequest.findOne({ tenantId: req.user.id, listingId });
    if (existing) {
      return res.status(409).json({ message: "You have already expressed interest in this listing" });
    }

    const interest = await InterestRequest.create({ tenantId: req.user.id, listingId });

    // Reuse the cached compatibility score if it exists; otherwise compute
    // and cache it once (same rule as the browse endpoint).
    let compat = await Compatibility.findOne({ tenantId: req.user.id, listingId });
    if (!compat) {
      const result = await computeCompatibility(listing, tenantProfile);
      compat = await Compatibility.create({
        tenantId: req.user.id,
        listingId,
        score: result.score,
        explanation: result.explanation,
        source: result.source,
      });
    }

    if (compat.score > 80) {
      const owner = await User.findById(listing.ownerId);
      const tenant = await User.findById(req.user.id);
      if (owner) {
        await notifyOwnerHighCompatibilityInterest({
          ownerEmail: owner.email,
          tenantName: tenant.name,
          listingLocation: listing.location,
          score: compat.score,
        });
      }
    }

    res.status(201).json(interest);
  } catch (err) {
    next(err);
  }
}

async function respondToInterest(req, res, next) {
  try {
    const { decision } = req.body; // "accepted" | "declined"
    if (!["accepted", "declined"].includes(decision)) {
      return res.status(400).json({ message: "decision must be accepted or declined" });
    }

    const interest = await InterestRequest.findById(req.params.id).populate("listingId");
    if (!interest) return res.status(404).json({ message: "Interest request not found" });

    const listing = interest.listingId;
    if (String(listing.ownerId) !== req.user.id) {
      return res.status(403).json({ message: "You do not own this listing" });
    }
    if (interest.status !== "pending") {
      return res.status(409).json({ message: "This request has already been responded to" });
    }

    interest.status = decision;
    await interest.save();

    const tenant = await User.findById(interest.tenantId);
    if (tenant) {
      await notifyTenantInterestDecision({
        tenantEmail: tenant.email,
        listingLocation: listing.location,
        decision,
      });
    }

    res.json(interest);
  } catch (err) {
    next(err);
  }
}

async function getOwnerInterests(req, res, next) {
  try {
    const listings = await Listing.find({ ownerId: req.user.id }).select("_id");
    const listingIds = listings.map((l) => l._id);

    const interests = await InterestRequest.find({ listingId: { $in: listingIds } })
      .populate("tenantId", "name email")
      .populate("listingId", "location rent roomType")
      .sort({ createdAt: -1 });

    res.json(interests);
  } catch (err) {
    next(err);
  }
}

async function getTenantInterests(req, res, next) {
  try {
    const interests = await InterestRequest.find({ tenantId: req.user.id })
      .populate("listingId", "location rent roomType status")
      .sort({ createdAt: -1 });

    res.json(interests);
  } catch (err) {
    next(err);
  }
}

module.exports = { sendInterest, respondToInterest, getOwnerInterests, getTenantInterests };
