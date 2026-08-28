const db = require("../config/db");
const { retryEmailDelivery } = require("../utils/emailSender");
const { recordAuditLog } = require("../utils/auditLogger");

exports.getEmailDeliveries = async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit || 100), 1), 500);
    const status = String(req.query.status || "").trim().toLowerCase();

    try {
        let sql = `SELECT * FROM email_deliveries`;
        const values = [];

        if (status) {
            sql += ` WHERE LOWER(status) = ?`;
            values.push(status);
        }

        sql += ` ORDER BY created_at DESC LIMIT ${limit}`;
        const [rows] = await db.promise().query(sql, values);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Failed to load email deliveries." });
    }
};

exports.retryEmail = async (req, res) => {
    try {
        const [rows] = await db
            .promise()
            .query(`SELECT * FROM email_deliveries WHERE id = ? LIMIT 1`, [
                req.params.id,
            ]);

        if (!rows.length) {
            return res.status(404).json({ message: "Email delivery not found." });
        }

        await retryEmailDelivery(rows[0]);
        await db.promise().query(
            `UPDATE email_deliveries SET status = 'retried', attempts = attempts + 1 WHERE id = ?`,
            [req.params.id]
        );
        await recordAuditLog({
            req,
            action: "email.retried",
            entityType: "email_delivery",
            entityId: req.params.id,
            after: { recipient: rows[0].recipient, template: rows[0].template },
        });

        return res.status(200).json({ message: "Email retry completed." });
    } catch (error) {
        await db.promise().query(
            `UPDATE email_deliveries SET attempts = attempts + 1, last_error = ? WHERE id = ?`,
            [error.message, req.params.id]
        ).catch(() => {});
        return res.status(503).json({
            message: "Email retry failed.",
            error: error.message,
        });
    }
};
