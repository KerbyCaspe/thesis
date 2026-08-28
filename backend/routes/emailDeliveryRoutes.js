const express = require("express");
const controller = require("../controllers/emailDeliveryController");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, verifyAdmin, controller.getEmailDeliveries);
router.post("/:id/retry", verifyToken, verifyAdmin, controller.retryEmail);

module.exports = router;
