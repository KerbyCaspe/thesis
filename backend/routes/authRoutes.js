const express = require("express");
const router = express.Router();

const {
    register,
    login,
    logout,
    googleAuth,
    me,
    forgotPassword,
    resetPassword,
} = require("../controllers/authController");

const { verifyToken } = require("../middleware/authMiddleware");
const {
    authLimiter,
    emailActionLimiter,
} = require("../middleware/requestSecurity");

router.options("/register", (req, res) => res.sendStatus(204));
router.options("/login", (req, res) => res.sendStatus(204));
router.options("/google", (req, res) => res.sendStatus(204));
router.options("/logout", (req, res) => res.sendStatus(204));
router.options("/me", (req, res) => res.sendStatus(204));
router.options("/forgot-password", (req, res) => res.sendStatus(204));
router.options("/reset-password", (req, res) => res.sendStatus(204));

router.post("/register", authLimiter, register);
router.post("/login", authLimiter, login);
router.post("/google", authLimiter, googleAuth);
router.post("/logout", logout);
router.get("/me", verifyToken, me);

router.post("/forgot-password", emailActionLimiter, forgotPassword);
router.post("/reset-password", emailActionLimiter, resetPassword);

module.exports = router;
