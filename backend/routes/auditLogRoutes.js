const express = require("express");
const controller = require("../controllers/auditLogController");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", verifyToken, verifyAdmin, controller.getAuditLogs);

module.exports = router;
