require("dotenv").config();

const express = require("express");
const cors = require("cors");
const compression = require("compression");
const cookieParser = require("cookie-parser");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { httpLogger } = require("./utils/logger");

const app = express();
const configuredOrigins = String(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
const allowedOrigins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    process.env.FRONTEND_URL,
    ...configuredOrigins,
].filter(Boolean);

app.set("trust proxy", 1);
app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error("Not allowed by CORS"));
        },
        credentials: true,
    })
);
app.use((req, res, next) => {
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    next();
});
app.use(compression());
app.use(cookieParser());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(httpLogger);

app.get("/", (_req, res) => {
    res.status(200).json({ success: true, message: "Backend is running" });
});
app.get("/api", (_req, res) => {
    res.status(200).json({ success: true, message: "API is running" });
});
app.get("/api/health", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "API is healthy",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
    });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/payments", require("./routes/paymentRoutes"));
app.use("/api/quotations", require("./routes/quotationRoutes"));
app.use("/api/inquiries", require("./routes/inquiryRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/packages", require("./routes/packageRoutes"));
app.use("/api/inventory", require("./routes/inventoryRoutes"));
app.use("/api/employees", require("./routes/employeeRoutes"));
app.use("/api/staff", require("./routes/staffRoutes"));
app.use("/api/email-deliveries", require("./routes/emailDeliveryRoutes"));
app.use("/api/audit-logs", require("./routes/auditLogRoutes"));
app.use("/api/email-verification", require("./routes/emailVerificationRoutes"));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
