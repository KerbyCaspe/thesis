const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatus = ["Available", "Busy", "Inactive"];

    if (!allowedStatus.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    await db.query(
      "UPDATE employees SET status = ? WHERE id = ?",
      [status, id]
    );

    res.json({
      message: "Employee status updated successfully",
      status,
    });
  } catch (error) {
    console.error("Update employee status error:", error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;