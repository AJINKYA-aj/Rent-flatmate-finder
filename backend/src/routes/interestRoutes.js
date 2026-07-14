const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  sendInterest,
  respondToInterest,
  getOwnerInterests,
  getTenantInterests,
} = require("../controllers/interestController");

const router = express.Router();

router.post("/", auth, roleCheck("tenant"), sendInterest);
router.patch("/:id/respond", auth, roleCheck("owner"), respondToInterest);
router.get("/owner", auth, roleCheck("owner"), getOwnerInterests);
router.get("/tenant", auth, roleCheck("tenant"), getTenantInterests);

module.exports = router;
