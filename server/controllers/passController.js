
const crypto = require("crypto");
const QRCode = require("qrcode");
const PDFDocument = require("pdfkit");

const Pass = require("../models/Pass");
const Appointment = require("../models/Appointment");
const Visitor = require("../models/Visitor");


exports.issuePass = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate("visitor")
      .populate("host", "name organization");

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (
      !appointment.host ||
      !appointment.visitor ||
      appointment.host.organization !== req.user.organization ||
      appointment.visitor.organization !== req.user.organization
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized appointment",
      });
    }

    if (appointment.status !== "approved") {
      return res.status(400).json({
        success: false,
        message: "Only approved appointments can receive passes",
      });
    }

    const existingPass = await Pass.findOne({
      appointment: appointment._id,
    });

    if (existingPass) {
      return res.status(409).json({
        success: false,
        message: "Pass has already been issued",
      });
    }

    const qrToken = crypto.randomBytes(32).toString("hex");

    const pass = await Pass.create({
      appointment: appointment._id,
      visitor: appointment.visitor._id,
      qrToken,
    });

    return res.status(201).json({
      success: true,
      message: "Visitor pass issued successfully",
      pass: {
        id: pass._id,
        status: pass.status,
        issuedAt: pass.issuedAt,
      },
    });
  } catch (error) {
    console.error("Issue pass error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to issue visitor pass",
    });
  }
};


exports.getMyPass = async (req, res) => {
  try {
    const visitors = await Visitor.find({
      email: req.user.email,
      organization: req.user.organization,
    });

    if (visitors.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Visitor record not found",
      });
    }

    const visitorIds = visitors.map(
      (visitor) => visitor._id
    );

    const passes = await Pass.find({
      visitor: {
        $in: visitorIds,
      },
    })
      .populate({
        path: "appointment",
        populate: {
          path: "host",
          select: "name email",
        },
      })
      .select("+qrToken")
      .sort({ issuedAt: -1 });

    const result = await Promise.all(
      passes.map(async (pass) => ({
        id: pass._id,
        status: pass.status,
        issuedAt: pass.issuedAt,
        qrCode: await QRCode.toDataURL(pass.qrToken),
        appointment: pass.appointment,
      }))
    );

    return res.status(200).json({
      success: true,
      passes: result,
    });
  } catch (error) {
    console.error("Get pass error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve visitor passes",
    });
  }
};


exports.downloadPass = async (req, res) => {
  try {
    const pass = await Pass.findById(req.params.id)
      .select("+qrToken")
      .populate("visitor")
      .populate({
        path: "appointment",
        populate: {
          path: "host",
          select: "name organization",
        },
      });

    if (!pass) {
      return res.status(404).json({
        success: false,
        message: "Pass not found",
      });
    }

    if (
      !pass.appointment?.host ||
      !pass.visitor ||
      pass.appointment.host.organization !==
        req.user.organization ||
      pass.visitor.organization !== req.user.organization
    ) {
      return res.status(403).json({
        success: false,
        message: "Unauthorized pass access",
      });
    }

    if (
      req.user.role === "visitor" &&
      pass.visitor.email !== req.user.email
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot download another visitor's pass",
      });
    }

    const qrBuffer = await QRCode.toBuffer(pass.qrToken);

    res.setHeader("Content-Type", "application/pdf");

    res.setHeader(
      "Content-Disposition",
      `attachment; filename=visitor-pass-${pass._id}.pdf`
    );

    const doc = new PDFDocument({
      size: "A6",
      margin: 25,
    });

    doc.pipe(res);

    doc.fontSize(20).text("VISITOR PASS", {
      align: "center",
    });

    doc.moveDown();

    doc.fontSize(12).text(
      `Name: ${pass.visitor.name}`
    );

    doc.text(`Email: ${pass.visitor.email}`);

    doc.text(`Host: ${pass.appointment.host.name}`);

    doc.text(
      `Date: ${new Date(
        pass.appointment.visitDate
      ).toLocaleDateString()}`
    );

    doc.text(`Time: ${pass.appointment.visitTime}`);

    doc.text(`Purpose: ${pass.appointment.purpose}`);

    doc.moveDown();

    doc.image(qrBuffer, {
      fit: [150, 150],
      align: "center",
    });

    doc.moveDown();

    doc.fontSize(10).text(`Pass ID: ${pass._id}`, {
      align: "center",
    });

    doc.text(`Status: ${pass.status}`, {
      align: "center",
    });

    doc.end();
  } catch (error) {
    console.error("Download pass error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        success: false,
        message: "Unable to download visitor pass",
      });
    }

    res.end();
  }
};

