const { rateLimit } = require("express-rate-limit");
const { body, query, validationResult } = require("express-validator");

function createLimiter({ windowMs, limit, message }) {
    return rateLimit({
        windowMs,
        limit,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        handler: (_req, res) =>
            res.status(429).json({
                message,
            }),
    });
}

const quotationSubmissionLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: "Too many quotation requests. Please try again later.",
});

const quotationTrackingLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 30,
    message: "Too many tracking attempts. Please try again later.",
});

const authLimiter = createLimiter({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    message: "Too many authentication attempts. Please try again later.",
});

const emailActionLimiter = createLimiter({
    windowMs: 30 * 60 * 1000,
    limit: 5,
    message: "Too many email requests. Please try again later.",
});

const quotationSubmissionValidation = [
    body("full_name").trim().isLength({ min: 2, max: 120 }),
    body("email").trim().isEmail().normalizeEmail(),
    body("contact_number")
        .optional({ checkFalsy: true })
        .trim()
        .matches(/^[+0-9()\-\s]{7,25}$/),
    body("event_type").trim().isLength({ min: 2, max: 100 }),
    body("preferred_date").isISO8601({ strict: true }),
    body("venue").trim().isLength({ min: 2, max: 255 }),
    body("guests").isInt({ min: 1, max: 10000 }).toInt(),
    body("package_type").trim().isLength({ min: 2, max: 255 }),
    body("add_ons").optional().isArray({ max: 20 }),
    body("add_ons.*").optional().isString().trim().isLength({ min: 1, max: 100 }),
    body("package_inclusions").optional().isArray({ max: 100 }),
    body("package_inclusions.*")
        .optional()
        .isString()
        .trim()
        .isLength({ min: 1, max: 255 }),
    body("theme_preference").optional({ checkFalsy: true }).trim().isLength({ max: 255 }),
    body("special_requests").optional({ checkFalsy: true }).trim().isLength({ max: 3000 }),
];

const quotationTrackingValidation = [
    query("email").trim().isEmail().normalizeEmail(),
    query("id")
        .trim()
        .toUpperCase()
        .matches(/^(?:QT-\d{10}|Q\d+)$/),
];

const emailVerificationRequestValidation = [
    body("email").trim().isEmail().normalizeEmail(),
];

const emailVerificationCodeValidation = [
    body("email").trim().isEmail().normalizeEmail(),
    body("code").trim().matches(/^\d{6}$/),
];

function handleValidationErrors(req, res, next) {
    const errors = validationResult(req);

    if (errors.isEmpty()) return next();

    return res.status(400).json({
        message: "Please correct the submitted information.",
        errors: errors.array().map((error) => ({
            field: error.path,
            message: error.msg,
        })),
    });
}

module.exports = {
    authLimiter,
    emailActionLimiter,
    quotationSubmissionLimiter,
    quotationTrackingLimiter,
    quotationSubmissionValidation,
    quotationTrackingValidation,
    emailVerificationRequestValidation,
    emailVerificationCodeValidation,
    handleValidationErrors,
};
