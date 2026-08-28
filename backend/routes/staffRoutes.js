const express = require("express");
const router = express.Router();
const staffController = require("../controllers/staffController");

router.get("/", staffController.getAllStaff);
router.get("/role/:role", staffController.getStaffByRole);

module.exports = router;
