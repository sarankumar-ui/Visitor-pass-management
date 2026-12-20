
const Appointment = require("../models/Appointment");
const Visitor = require("../models/Visitor");
const User = require("../models/User");


exports.createAppointment = async (req, res) => {
  try {
    const {
      visitor,
      host,
      visitDate,
      visitTime,
      purpose,
    } = req.body;

    if (
      !visitor ||
      !host ||
      !visitDate ||
      !visitTime ||
      !purpose ||
      !purpose.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const hostUser = await User.findOne({
      _id: host,
      organization: req.user.organization,
      active: true,
      role: "host",
    });

    if (!hostUser) {
      return res.status(404).json({
        success: false,
        message: "Host not found in your organization",
      });
    }

    if (
      req.user.role === "host" &&
      req.user.id !== hostUser._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only invite visitors to yourself",
      });
    }

    const visitorData = await Visitor.findOne({
      _id: visitor,
      organization: req.user.organization,
    });

    if (!visitorData) {
      return res.status(404).json({
        success: false,
        message: "Visitor not found in your organization",
      });
    }

    if (
      req.user.role === "visitor" &&
      visitorData.email !== req.user.email
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only request your own appointment",
      });
    }

    const appointmentDate = new Date(visitDate);

    if (Number.isNaN(appointmentDate.getTime())) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit date",
      });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      return res.status(400).json({
        success: false,
        message: "Visit date cannot be in the past",
      });
    }

    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(visitTime)) {
      return res.status(400).json({
        success: false,
        message: "Invalid visit time",
      });
    }

    const appointment = await Appointment.create({
      visitor,
      host,
      visitDate: appointmentDate,
      visitTime,
      purpose: purpose.trim(),
      status: "pending",
    });

    const populatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate("visitor")
      .populate("host", "name email role organization");

    return res.status(201).json({
      success: true,
      message: "Visitor invitation created successfully",
      appointment: populatedAppointment,
    });

  } catch (error) {
    console.error("Create appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create appointment",
    });
  }
};



exports.getAppointments = async (req, res) => {
  try {
    const filter = {};

    if (req.user.role === "host") {
      filter.host = req.user.id;
    } else {
      const hosts = await User.find({
        organization: req.user.organization,
        role: "host",
      }).select("_id");

      filter.host = {
        $in: hosts.map((host) => host._id),
      };
    }

    const appointments = await Appointment.find(filter)
      .populate("visitor")
      .populate("host", "name email role organization")
      .populate(
        "statusHistory.changedBy",
        "name email role"
      )
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });

  } catch (error) {
    console.error("Get appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch appointments",
    });
  }
};



exports.getPendingAppointments = async (req, res) => {
  try {
    const filter = {
      status: "pending",
    };

    if (req.user.role === "host") {
      
      filter.host = req.user.id;
    } else {
      
      const hosts = await User.find({
        organization: req.user.organization,
        role: "host",
      }).select("_id");

      filter.host = {
        $in: hosts.map((host) => host._id),
      };
    }

    const appointments = await Appointment.find(filter)
      .populate("visitor")
      .populate("host", "name email role organization")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });

  } catch (error) {
    console.error("Get pending appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve pending appointments",
    });
  }
};




exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("visitor")
      .populate("host", "name email role organization")
      .populate(
        "statusHistory.changedBy",
        "name email role"
      );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isAssignedHost =
      req.user.role === "host" &&
      appointment.host._id.toString() === req.user.id;

    const belongsToOrganization =
      appointment.host.organization === req.user.organization;

    if (!belongsToOrganization || (!isAdmin && !isAssignedHost)) {
      return res.status(403).json({
        success: false,
        message: "You cannot access this appointment",
      });
    }

    return res.status(200).json({
      success: true,
      appointment,
    });

  } catch (error) {
    console.error("Get appointment details error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve appointment details",
    });
  }
};




exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;

    
    if (!["approved", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be approved or rejected",
      });
    }

    
    if (status === "rejected") {
      if (
        typeof rejectionReason !== "string" ||
        !rejectionReason.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Rejection reason is required",
        });
      }

      if (rejectionReason.trim().length > 500) {
        return res.status(400).json({
          success: false,
          message: "Rejection reason cannot exceed 500 characters",
        });
      }
    }

    
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    
    const host = await User.findOne({
      _id: appointment.host,
      organization: req.user.organization,
      role: "host",
    });

    if (!host) {
      return res.status(403).json({
        success: false,
        message: "Appointment does not belong to your organization",
      });
    }

    
    const isAdmin = req.user.role === "admin";

    const isAssignedHost =
      req.user.role === "host" &&
      appointment.host.toString() === req.user.id;

    if (!isAdmin && !isAssignedHost) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this appointment",
      });
    }

    
    if (appointment.status !== "pending") {
      return res.status(409).json({
        success: false,
        message: `Appointment is already ${appointment.status}`,
      });
    }

    const previousStatus = appointment.status;

    const reason =
      status === "rejected"
        ? rejectionReason.trim()
        : "";

    
    const updatedAppointment =
      await Appointment.findOneAndUpdate(
        {
          _id: appointment._id,
          status: "pending",
        },
        {
          $set: {
            status: status,
            rejectionReason: reason,
          },

          $push: {
            statusHistory: {
              previousStatus: previousStatus,
              newStatus: status,
              changedBy: req.user.id,
              changedAt: new Date(),
              reason: reason,
            },
          },
        },
        {
          new: true,
          runValidators: true,
        }
      )
        .populate("visitor")
        .populate("host", "name email role organization")
        .populate(
          "statusHistory.changedBy",
          "name email role"
        );

    if (!updatedAppointment) {
      return res.status(409).json({
        success: false,
        message: "Appointment has already been processed",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Appointment ${status} successfully`,
      appointment: updatedAppointment,
    });

  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update appointment status",
    });
  }
};

