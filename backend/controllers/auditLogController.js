const db = require("../config/db");

exports.getAuditLogs = async (req, res) => {
    const limit = Math.min(Math.max(Number(req.query.limit || 100), 1), 500);
    const entityType = String(req.query.entityType || "").trim();

    try {
        let sql = `SELECT * FROM audit_logs`;
        const values = [];

        if (entityType) {
            sql += ` WHERE entity_type = ?`;
            values.push(entityType);
        }

        sql += ` ORDER BY created_at DESC LIMIT ${limit}`;
        const [rows] = await db.promise().query(sql, values);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ message: "Failed to load audit logs." });
    }
};
