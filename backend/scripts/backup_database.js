require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const backupDirectory = path.resolve(__dirname, "../backups");
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const outputPath = path.join(backupDirectory, `${process.env.DB_NAME}-${stamp}.sql`);
const executable =
    process.env.MYSQLDUMP_PATH || "C:\\xampp\\mysql\\bin\\mysqldump.exe";

fs.mkdirSync(backupDirectory, { recursive: true });

const child = spawn(
    executable,
    [
        `--host=${process.env.DB_HOST || "127.0.0.1"}`,
        `--port=${process.env.DB_PORT || "3306"}`,
        `--user=${process.env.DB_USER || "root"}`,
        "--single-transaction",
        "--routines",
        "--events",
        process.env.DB_NAME,
    ],
    {
        env: { ...process.env, MYSQL_PWD: process.env.DB_PASSWORD || "" },
        stdio: ["ignore", "pipe", "pipe"],
    }
);

child.stdout.pipe(fs.createWriteStream(outputPath));
child.stderr.on("data", (chunk) => process.stderr.write(chunk));
child.on("error", (error) => {
    console.error("Database backup failed:", error.message);
    process.exitCode = 1;
});
child.on("close", (code) => {
    if (code === 0) {
        console.log(`Database backup created: ${outputPath}`);
    } else {
        console.error(`Database backup failed with exit code ${code}.`);
        process.exitCode = code || 1;
    }
});
