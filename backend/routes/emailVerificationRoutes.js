const express = require("express");
const controller = require("../controllers/emailVerificationController");
const {
    emailActionLimiter,
    emailVerificationRequestValidation,
    emailVerificationCodeValidation,
    handleValidationErrors,
} = require("../middleware/requestSecurity");

const router = express.Router();

router.get("/config", controller.getConfig);

router.post(
    "/request",
    emailActionLimiter,
    emailVerificationRequestValidation,
    handleValidationErrors,
    controller.requestCode
);
router.post(
    "/verify",
    emailActionLimiter,
    emailVerificationCodeValidation,
    handleValidationErrors,
    controller.verifyCode
);

module.exports = router;
