
const express = require("express");

const {
  processCheck,
  getCheckLogs,
} = require("../controllers/checkController");

const { authenticate } = require("../middleware/userMiddleware");
const { authorizeRoles } = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate);

router.post(
  "/process",
  authorizeRoles("security", "admin"),
  processCheck
);

router.get(
  "/logs",
  authorizeRoles("security", "admin"),
  getCheckLogs
);

module.exports = router;
