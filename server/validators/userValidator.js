
const { body, validationResult } = require("express-validator");

const handleValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            message: "Validation failed",
            errors: errors.array().map(({ path, msg }) => ({
                field: path,
                message: msg,
            })),
        });
    }

    next();
};

const validateSignup = [
    body("name")
        .isString()
        .withMessage("Name must be a string")
        .trim()
        .notEmpty()
        .withMessage("Name is required")
        .isLength({ max: 100 })
        .withMessage("Name cannot exceed 100 characters"),

    body("email")
        .isString()
        .withMessage("Email must be a string")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .normalizeEmail(),

    body("password")
        .isString()
        .withMessage("Password must be a string")
        .isLength({ min: 8, max: 72 })
        .withMessage("Password must be between 8 and 72 characters"),

    body("organization")
        .isString()
        .withMessage("Organization must be a string")
        .trim()
        .notEmpty()
        .withMessage("Organization is required"),

    handleValidation,
];

const validateLogin = [
    body("email")
        .isString()
        .withMessage("Email must be a string")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address")
        .normalizeEmail(),

    body("password")
        .isString()
        .withMessage("Password must be a string")
        .notEmpty()
        .withMessage("Password is required"),

    handleValidation,
];

module.exports = {
    validateSignup,
    validateLogin,
};
