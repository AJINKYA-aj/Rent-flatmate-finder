const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  createListing,
  updateListing,
  markFilled,
  getOwnerListings,
  browseListings,
} = require("../controllers/listingController");

const router = express.Router();

router.post("/", auth, roleCheck("owner"), createListing);
router.put("/:id", auth, roleCheck("owner"), updateListing);
router.patch("/:id/fill", auth, roleCheck("owner"), markFilled);
router.get("/mine", auth, roleCheck("owner"), getOwnerListings);
router.get("/browse", auth, roleCheck("tenant"), browseListings);

module.exports = router;
