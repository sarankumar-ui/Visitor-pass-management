

const express = require("express");

const {
  getCurrentUser,
  getAllUsers,
  createStaff,
  getHosts,
} = require("../controllers/userController");

const { authenticate } = require("../middleware/userMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();


router.use(authenticate);


router.get("/me", getCurrentUser);


router.get(
  "/hosts",
  authorizeRoles(
    "admin", 
    "security", 
    "host",
    "visitor"
  ),
  getHosts
);


router.get("/", authorizeRoles("admin"), getAllUsers);


router.post("/staff", authorizeRoles("admin"), createStaff);

module.exports = router;
