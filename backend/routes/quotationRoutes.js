const express = require("express");
const router = express.Router();

const quotationController = require("../controllers/quotationController");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");
const {
    quotationSubmissionLimiter,
    quotationTrackingLimiter,
    quotationSubmissionValidation,
    quotationTrackingValidation,
    handleValidationErrors,
} = require("../middleware/requestSecurity");

router.post(
    "/",
    quotationSubmissionLimiter,
    quotationSubmissionValidation,
    handleValidationErrors,
    quotationController.createQuotation
);

router.get(
    "/track",
    quotationTrackingLimiter,
    quotationTrackingValidation,
    handleValidationErrors,
    quotationController.trackQuotation
);

router.get("/", verifyToken, quotationController.getQuotations);
router.get("/:id", verifyToken, quotationController.getQuotationById);
router.put("/:id", verifyToken, quotationController.updateQuotation);
router.put(
    "/:id/status",
    verifyToken,
    verifyAdmin,
    quotationController.updateQuotationStatus
);
router.delete("/:id", verifyToken, quotationController.deleteQuotation);

module.exports = router;
