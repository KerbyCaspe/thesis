const crypto = require("crypto");
const db = require("../config/db");
const { sendEmailVerificationCode } = require("../utils/emailSender");

function hash(value) {
    return crypto.createHash("sha256").update(String(value)).digest("hex");
}

exports.getConfig = (_req, res) => {
    return res.status(200).json({
        required:
            String(process.env.REQUIRE_EMAIL_VERIFICATION).toLowerCase() === "true",
    });
};

exports.requestCode = async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");

    try {
        const [result] = await db.promise().query(
            `
                INSERT INTO email_verifications (email, code_hash, expires_at)
                VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 10 MINUTE))
            `,
            [email, hash(code)]
        );

        try {
            await sendEmailVerificationCode({ email, code });
        } catch (error) {
            await db
                .promise()
                .query(`DELETE FROM email_verifications WHERE id = ?`, [result.insertId]);
            throw error;
        }

        return res.status(200).json({
            message: "Verification code sent. It expires in 10 minutes.",
        });
    } catch (error) {
        return res.status(503).json({
            message: "Unable to send the verification code.",
            error: error.message,
        });
    }
};

exports.verifyCode = async (req, res) => {
    const email = String(req.body.email || "").trim().toLowerCase();
    const codeHash = hash(req.body.code);

    try {
        const [rows] = await db.promise().query(
            `
                SELECT *
                FROM email_verifications
                WHERE email = ?
                  AND verified_at IS NULL
                  AND expires_at > NOW()
                  AND attempts < 5
                ORDER BY id DESC
                LIMIT 1
            `,
            [email]
        );

        const record = rows[0];
        const matches =
            record &&
            crypto.timingSafeEqual(
                Buffer.from(record.code_hash, "hex"),
                Buffer.from(codeHash, "hex")
            );

        if (!matches) {
            if (record) {
                await db
                    .promise()
                    .query(
                        `UPDATE email_verifications SET attempts = attempts + 1 WHERE id = ?`,
                        [record.id]
                    );
            }
            return res.status(400).json({ message: "Invalid or expired code." });
        }

        const token = crypto.randomBytes(32).toString("hex");
        await db.promise().query(
            `
                UPDATE email_verifications
                SET verified_at = NOW(), verification_token_hash = ?,
                    token_expires_at = DATE_ADD(NOW(), INTERVAL 30 MINUTE)
                WHERE id = ?
            `,
            [hash(token), record.id]
        );

        return res.status(200).json({
            message: "Email verified successfully.",
            verificationToken: token,
        });
    } catch (error) {
        return res.status(500).json({ message: "Email verification failed." });
    }
};
