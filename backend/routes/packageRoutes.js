const express = require("express");
const router = express.Router();

const packageController = require("../controllers/packageController");
const { verifyToken, verifyAdmin } = require("../middleware/authMiddleware");

router.get("/", verifyToken, verifyAdmin, packageController.getPackages);
router.get("/public", packageController.getPublicPackages);

router.post("/", verifyToken, verifyAdmin, packageController.createPackage);
router.put("/:id", verifyToken, verifyAdmin, packageController.updatePackage);
router.patch("/:id/status", verifyToken, verifyAdmin, packageController.updatePackageStatus);
router.delete("/:id", verifyToken, verifyAdmin, packageController.archivePackage);

module.exports = router;
