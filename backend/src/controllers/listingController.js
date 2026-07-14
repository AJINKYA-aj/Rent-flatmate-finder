const Listing = require("../models/Listing");
const TenantProfile = require("../models/TenantProfile");
const Compatibility = require("../models/Compatibility");
const { computeCompatibility } = require("../services/compatibilityService");

const ROOM_TYPES = ["single", "shared", "1bhk", "2bhk", "3bhk"];
const FURNISHING = ["unfurnished", "semi-furnished", "fully-furnished"];

async function createListing(req, res, next) {
  try {
    const { location, rent, availableFrom, roomType, furnishingStatus, photos } = req.body;

    if (!location || rent == null || !availableFrom || !roomType || !furnishingStatus) {
      return res.status(400).json({
        message: "location, rent, availableFrom, roomType and furnishingStatus are required",
      });
    }
    if (!ROOM_TYPES.includes(roomType)) {
      return res.status(400).json({ message: `roomType must be one of ${ROOM_TYPES.join(", ")}` });
    }
    if (!FURNISHING.includes(furnishingStatus)) {
      return res.status(400).json({ message: `furnishingStatus must be one of ${FURNISHING.join(", ")}` });
    }

    const listing = await Listing.create({
      ownerId: req.user.id,
      location,
      rent,
      availableFrom,
      roomType,
      furnishingStatus,
      photos: Array.isArray(photos) ? photos : [],
    });

    res.status(201).json(listing);
  } catch (err) {
    next(err);
  }
}

async function updateListing(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (String(listing.ownerId) !== req.user.id) {
      return res.status(403).json({ message: "You do not own this listing" });
    }

    const fieldsAffectingCompatibility = ["location", "rent", "availableFrom", "roomType", "furnishingStatus"];
    const changedRelevantField = fieldsAffectingCompatibility.some(
      (field) => req.body[field] !== undefined && String(req.body[field]) !== String(listing[field])
    );

    Object.assign(listing, req.body);
    await listing.save();

    // Invalidate cached compatibility scores so they are recomputed once,
    // the next time each tenant browses, instead of recomputing eagerly here.
    if (changedRelevantField) {
      await Compatibility.deleteMany({ listingId: listing._id });
    }

    res.json(listing);
  } catch (err) {
    next(err);
  }
}

async function markFilled(req, res, next) {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    if (String(listing.ownerId) !== req.user.id) {
      return res.status(403).json({ message: "You do not own this listing" });
    }

    listing.status = "filled";
    await listing.save();

    res.json(listing);
  } catch (err) {
    next(err);
  }
}

async function getOwnerListings(req, res, next) {
  try {
    const listings = await Listing.find({ ownerId: req.user.id }).sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    next(err);
  }
}

// Tenant browse: filter by location/budget, attach cached (or freshly
// computed) compatibility score per listing, sort descending by score.
async function browseListings(req, res, next) {
  try {
    const tenantProfile = await TenantProfile.findOne({ userId: req.user.id });
    if (!tenantProfile) {
      return res.status(400).json({ message: "Create your tenant profile before browsing listings" });
    }

    const { location, budgetMin, budgetMax } = req.query;
    const filter = { status: "open" };
    if (location) filter.location = new RegExp(location, "i");
    if (budgetMin || budgetMax) {
      filter.rent = {};
      if (budgetMin) filter.rent.$gte = Number(budgetMin);
      if (budgetMax) filter.rent.$lte = Number(budgetMax);
    }

    const listings = await Listing.find(filter).sort({ createdAt: -1 });

    const results = await Promise.all(
      listings.map(async (listing) => {
        let compat = await Compatibility.findOne({ tenantId: req.user.id, listingId: listing._id });

        if (!compat) {
          const result = await computeCompatibility(listing, tenantProfile);
          try {
            compat = await Compatibility.create({
              tenantId: req.user.id,
              listingId: listing._id,
              score: result.score,
              explanation: result.explanation,
              source: result.source,
            });
          } catch (err) {
            // Handles a rare race condition where two requests computed the
            // same pair concurrently; the unique index rejects the duplicate,
            // so just read back the one that won.
            compat = await Compatibility.findOne({ tenantId: req.user.id, listingId: listing._id });
          }
        }

        return {
          ...listing.toObject(),
          compatibility: {
            score: compat.score,
            explanation: compat.explanation,
            source: compat.source,
          },
        };
      })
    );

    results.sort((a, b) => b.compatibility.score - a.compatibility.score);

    res.json(results);
  } catch (err) {
    next(err);
  }
}

module.exports = { createListing, updateListing, markFilled, getOwnerListings, browseListings };
