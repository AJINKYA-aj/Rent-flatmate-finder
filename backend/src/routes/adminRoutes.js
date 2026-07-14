const express = require("express");
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const {
  getUsers,
  deleteUser,
  getListings,
  deleteListing,
  getActivity,
} = require("../controllers/adminController");

const router = express.Router();

router.use(auth, roleCheck("admin"));

router.get("/users", getUsers);
router.delete("/users/:id", deleteUser);
router.get("/listings", getListings);
router.delete("/listings/:id", deleteListing);
router.get("/activity", getActivity);

module.exports = router;
