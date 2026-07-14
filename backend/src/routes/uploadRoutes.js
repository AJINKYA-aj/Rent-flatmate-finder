const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const upload = require("../middleware/upload");
const { uploadPhotos } = require("../controllers/uploadController");

const router = express.Router();

router.post("/photos", auth, roleCheck("owner"), upload.array("photos", 10), uploadPhotos);

module.exports = router;
