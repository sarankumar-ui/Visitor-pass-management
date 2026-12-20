
const Pass = require("../models/Pass");
const CheckLog = require("../models/CheckLog");


exports.processCheck = async (req, res) => {
  try {
    const { qrToken, action } = req.body;

    if (
      typeof qrToken !== "string" ||
      !qrToken.trim() ||
      !["check_in", "check_out"].includes(action)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid QR token and action are required",
      });
    }

    const pass = await Pass.findOne({
      qrToken: qrToken.trim(),
    }).select("+qrToken");

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: "Invalid visitor pass",
      });
    }

    const appointment = await require("../models/Appointment")
      .findById(pass.appointment)
      .populate("visitor")
      .populate("host", "name organization");

    if (
      !appointment ||
      appointment.host.organization !== req.user.organization
    ) {
      return res.status(403).json({
        success: false,
        message: "Pass does not belong to your organization",
      });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Appointment is not approved",
      });
    }

    const today = new Date();
    const visitDate = new Date(appointment.visitDate);

    if (
      today.getFullYear() !== visitDate.getFullYear() ||
      today.getMonth() !== visitDate.getMonth() ||
      today.getDate() !== visitDate.getDate()
    ) {
      return res.status(400).json({
        success: false,
        message: "Pass is not valid for today's date",
      });
    }

    let updatedPass;

    if (action === "check_in") {
      updatedPass = await Pass.findOneAndUpdate(
        {
          _id: pass._id,
          status: "issued",
        },
        {
          $set: {
            status: "checked_in",
            checkedInAt: new Date(),
          },
        },
        {
          new: true,
        }
      );
    } else {
      updatedPass = await Pass.findOneAndUpdate(
        {
          _id: pass._id,
          status: "checked_in",
        },
        {
          $set: {
            status: "checked_out",
            checkedOutAt: new Date(),
          },
        },
        {
          new: true,
        }
      );
    }

    if (!updatedPass) {
      return res.status(409).json({
        success: false,
        message:
          action === "check_in"
            ? "Visitor is already checked in or pass is not active"
            : "Visitor must check in before checking out",
      });
    }

    await CheckLog.create({
      pass: updatedPass._id,
      visitor: updatedPass.visitor,
      action,
      performedBy: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message:
        action === "check_in"
          ? "Visitor checked in successfully"
          : "Visitor checked out successfully",
      visitor: appointment.visitor,
      passStatus: updatedPass.status,
    });
  } catch (error) {
    console.error("Check-in/out error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to process visitor pass",
    });
  }
};


exports.getCheckLogs = async (req, res) => {
  try {
    const hosts = await require("../models/User").find({
      organization: req.user.organization,
      role: "host",
    }).select("_id");

    const hostIds = hosts.map((host) => host._id);

    const appointments = await require("../models/Appointment").find({
      host: { $in: hostIds },
    }).select("_id");

    const appointmentIds = appointments.map((item) => item._id);

    const passes = await Pass.find({
      appointment: { $in: appointmentIds },
    }).select("_id");

    const logs = await CheckLog.find({
      pass: { $in: passes.map((pass) => pass._id) },
    })
      .populate("visitor", "name email phone photo")
      .populate("performedBy", "name role")
      .populate("pass")
      .sort({ timestamp: -1 });

    return res.status(200).json({
      success: true,
      count: logs.length,
      logs,
    });
  } catch (error) {
    console.error("Get check logs error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve check logs",
    });
  }
};
