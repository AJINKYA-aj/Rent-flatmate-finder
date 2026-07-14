const User = require("../models/User");
const Listing = require("../models/Listing");
const InterestRequest = require("../models/InterestRequest");
const Message = require("../models/Message");

async function getUsers(req, res, next) {
  try {
    const users = await User.find().select("-passwordHash").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json({ message: "User deleted" });
  } catch (err) {
    next(err);
  }
}

async function getListings(req, res, next) {
  try {
    const listings = await Listing.find().populate("ownerId", "name email").sort({ createdAt: -1 });
    res.json(listings);
  } catch (err) {
    next(err);
  }
}

async function deleteListing(req, res, next) {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) return res.status(404).json({ message: "Listing not found" });
    res.json({ message: "Listing deleted" });
  } catch (err) {
    next(err);
  }
}

async function getActivity(req, res, next) {
  try {
    const [userCount, listingCount, openListingCount, interestCount, messageCount] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      Listing.countDocuments({ status: "open" }),
      InterestRequest.countDocuments(),
      Message.countDocuments(),
    ]);

    res.json({
      totalUsers: userCount,
      totalListings: listingCount,
      openListings: openListingCount,
      totalInterestRequests: interestCount,
      totalMessages: messageCount,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getUsers, deleteUser, getListings, deleteListing, getActivity };
