const express = require("express");
const auth = require("../middleware/auth");
const { getMessages } = require("../controllers/chatController");

const router = express.Router();

router.get("/:interestRequestId", auth, getMessages);

module.exports = router;
