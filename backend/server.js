require("dotenv").config();

const app = require("./app");
const { getJwtSecret } = require("./config/security");

getJwtSecret();

const PORT = process.env.PORT || 8080;
const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});

process.on("unhandledRejection", (error) => {
    console.error("Unhandled Rejection:", error);
});
process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
});
process.on("SIGTERM", () => {
    server.close(() => process.exit(0));
});
process.on("SIGINT", () => {
    server.close(() => process.exit(0));
});

module.exports = server;
