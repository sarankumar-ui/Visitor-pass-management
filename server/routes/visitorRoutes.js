
const express = require("express");

const Visitor = require("../models/Visitor");

const {
  registerVisitor,
  getVisitors,
} = require("../controllers/visitorController");

const upload = require("../middleware/uploadMulter");

const {
  authenticate,
} = require("../middleware/userMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate);

router.post(
  "/register",
  authorizeRoles("visitor", "security", "admin"),
  upload.single("photo"),
  registerVisitor
);


router.get(
  "/me",
  authorizeRoles("visitor"),
  async (req, res) => {
    try {
      const visitor = await Visitor.findOne({
        email: req.user.email,
        organization: req.user.organization,
      }).sort({ createdAt: -1 });

      if (!visitor) {
        return res.status(404).json({
          success: false,
          message: "Please complete visitor registration first",
        });
      }

      return res.json({
        success: true,
        visitor,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: "Unable to retrieve visitor",
      });
    }
  }
);

router.get(
  "/",
  authorizeRoles("admin", "security", "host"),
  getVisitors
);

module.exports = router;
