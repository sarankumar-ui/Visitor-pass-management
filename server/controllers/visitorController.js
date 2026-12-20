
const Visitor = require("../models/Visitor");

const registerVisitor = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      organization,
      hostName,
      purpose,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !organization ||
      !hostName ||
      !purpose
    ) {
      return res.status(400).json({
        message: "Please fill in all required fields",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a visitor photo",
      });
    }

    const visitor = await Visitor.create({
      name:
        req.user.role === "visitor"
          ? req.user.name
          : name,

      email:
        req.user.role === "visitor"
          ? req.user.email
          : email,

      phone,
      organization: req.user.organization,
      hostName,
      purpose,
      photo: `/uploads/${req.file.filename}`,
    });

    return res.status(201).json({
      message: "Visitor registered successfully",
      visitor,
    });

  } catch (error) {
    console.error("Visitor registration error:", error);

    return res.status(500).json({
      message: "Unable to register visitor",
    });
  }
};






const getVisitors = async (req, res) => {
  try {
    const visitors = await Visitor.find({
      organization: req.user.organization,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: visitors.length,
      visitors,
    });

  } catch (error) {
    console.error("Get visitors error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve visitors",
    });
  }
};


module.exports = { registerVisitor, getVisitors };
