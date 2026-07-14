const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const { upsertProfile, getProfile } = require("../controllers/tenantController");

const router = express.Router();

router.put("/profile", auth, roleCheck("tenant"), upsertProfile);
router.get("/profile", auth, roleCheck("tenant"), getProfile);

module.exports = router;
