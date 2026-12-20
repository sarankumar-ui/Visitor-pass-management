
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/User");


const createToken = (user) => {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured");
  }

  const userId = user._id.toString();

  return jwt.sign(
    {
      id: userId,
      userId: userId,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      subject: userId,
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    }
  );
};


const publicUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  organization: user.organization,
  active: user.active,
});


const signup = async (req, res) => {
  try {
    const { name, email, password, organization } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      !organization ||
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      typeof organization !== "string"
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      organization: organization.trim(),
      role: "visitor",
    });

    const token = createToken(user);

    return res.status(201).json({
      message: "Signup successful",
      token,
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "An account with this email already exists",
      });
    }

    console.error("Signup error:", error);

    return res.status(500).json({
      message: "Unable to signup at this time",
    });
  }
};


const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    }).select("+password");

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.active) {
      return res.status(403).json({
        message: "This account is inactive",
      });
    }

    const token = createToken(user);

    return res.status(200).json({
      message: "Login successful",
      token,
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Unable to log in at this time",
    });
  }
};


const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select(
      "_id name email role organization active"
    );

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json({
      message: "User retrieved successfully",
      user: publicUser(user),
    });
  } catch (error) {
    console.error("Get current user error:", error);

    return res.status(500).json({
      message: "Unable to retrieve user at this time",
    });
  }
};


const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({
      organization: req.user.organization,
    }).select("-password");

    return res.status(200).json({
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      message: "Unable to retrieve users at this time",
    });
  }
};


const createStaff = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!["security", "host"].includes(role)) {
      return res.status(400).json({
        message: "Only security and host accounts can be created here",
      });
    }

    if (
      typeof password !== "string" ||
      password.length < 8 ||
      password.length > 72
    ) {
      return res.status(400).json({
        message: "Password must be between 8 and 72 characters",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        message: "A user with this email already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      organization: req.user.organization,
    });

    return res.status(201).json({
      message: `${role} account created successfully`,
      user: publicUser(user),
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "A user with this email already exists",
      });
    }

    console.error("Create staff error:", error);

    return res.status(500).json({
      message: "Unable to create staff account at this time",
    });
  }
};


const getHosts = async (req, res) => {
  try {
    const hosts = await User.find({
      organization: req.user.organization,
      role: "host",
      active: true,
    }).select("_id name email role organization");

    return res.status(200).json({
      success: true,
      count: hosts.length,
      hosts,
    });
  } catch (error) {
    console.error("Get hosts error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve hosts",
    });
  }
};

module.exports = {
  signup,
  login,
  getCurrentUser,
  getAllUsers,
  createStaff,
  getHosts,
};
