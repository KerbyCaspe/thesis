const db = require("../config/db");

async function recordAuditLog({
    connection = null,
    req,
    action,
    entityType,
    entityId = null,
    before = null,
    after = null,
}) {
    const executor = connection || db.promise();
    const values = [
        req?.user?.id || null,
        req?.user?.email || null,
        req?.user?.role || null,
        action,
        entityType,
        entityId != null ? String(entityId) : null,
        before == null ? null : JSON.stringify(before),
        after == null ? null : JSON.stringify(after),
        req?.ip || req?.socket?.remoteAddress || null,
    ];

    try {
        await executor.query(
            `
                INSERT INTO audit_logs
                (
                    actor_id, actor_email, actor_role, action, entity_type,
                    entity_id, before_data, after_data, ip_address
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            values
        );
    } catch (error) {
        console.warn("Audit log was not recorded:", error.message);
    }
}

module.exports = { recordAuditLog };
