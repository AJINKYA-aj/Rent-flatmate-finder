const InterestRequest = require("../models/InterestRequest");
const Message = require("../models/Message");
const Listing = require("../models/Listing");

async function getMessages(req, res, next) {
  try {
    const { interestRequestId } = req.params;

    const interest = await InterestRequest.findById(interestRequestId).populate("listingId");
    if (!interest) return res.status(404).json({ message: "Interest request not found" });
    if (interest.status !== "accepted") {
      return res.status(403).json({ message: "Chat is only available after the owner accepts" });
    }

    const listing = interest.listingId;
    const isTenant = String(interest.tenantId) === req.user.id;
    const isOwner = String(listing.ownerId) === req.user.id;
    if (!isTenant && !isOwner) {
      return res.status(403).json({ message: "You are not part of this conversation" });
    }

    const messages = await Message.find({ interestRequestId }).sort({ createdAt: 1 });
    res.json(messages);
  } catch (err) {
    next(err);
  }
}

module.exports = { getMessages };
