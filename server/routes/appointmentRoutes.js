
const express = require("express");

const {
  createAppointment,
  getAppointments,
  getPendingAppointments,
  getAppointmentById,
  updateAppointmentStatus,
} = require("../controllers/appointmentController");

const {
  authenticate,
} = require("../middleware/userMiddleware");

const {
  authorizeRoles,
} = require("../middleware/roleMiddleware");

const router = express.Router();

router.use(authenticate);


router.post(
  "/",
  authorizeRoles("admin", "security", "host", "visitor"),
  createAppointment
);


router.get(
  "/",
  authorizeRoles("admin", "security", "host"),
  getAppointments
);


router.get(
  "/pending",
  authorizeRoles("admin", "host"),
  getPendingAppointments
);


router.get(
  "/:id",
  authorizeRoles("admin", "host"),
  getAppointmentById
);


router.patch(
  "/:id/status",
  authorizeRoles("admin", "host"),
  updateAppointmentStatus
);

module.exports = router;
