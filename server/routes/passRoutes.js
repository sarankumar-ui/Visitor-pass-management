
const express = require("express");

const {
  issuePass,
  getMyPass,
  downloadPass,
} = require("../controllers/passController");

const {
  authenticate,
} = require("../middleware/userMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");

const router = express.Router();


console.log("issuePass:", typeof issuePass);
console.log("getMyPass:", typeof getMyPass);
console.log("downloadPass:", typeof downloadPass);
console.log("authenticate:", typeof authenticate);
console.log("authorizeRoles:", typeof authorizeRoles);


router.use(authenticate);


router.post(
  "/issue/:id",
  authorizeRoles("admin", "security"),
  issuePass
);


router.get(
  "/my",
  authorizeRoles("visitor"),
  getMyPass
);


router.get(
  "/download/:id",
  authorizeRoles("admin", "security", "visitor"),
  downloadPass
);

module.exports = router;
