require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const db = require("../config/db");

const statements = [
    `
        CREATE TABLE IF NOT EXISTS notifications (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            user_email VARCHAR(255) NOT NULL,
            message TEXT NOT NULL,
            type VARCHAR(80) NOT NULL DEFAULT 'general',
            is_read TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_notifications_user (user_email, is_read, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
    `
        CREATE TABLE IF NOT EXISTS email_deliveries (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            recipient VARCHAR(255) NOT NULL,
            subject VARCHAR(255) NOT NULL,
            template VARCHAR(100) NOT NULL,
            reference_type VARCHAR(80) NULL,
            reference_id VARCHAR(120) NULL,
            status VARCHAR(30) NOT NULL,
            attempts INT NOT NULL DEFAULT 1,
            last_error TEXT NULL,
            payload LONGTEXT NULL,
            sent_at TIMESTAMP NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            INDEX idx_email_delivery_status (status, created_at),
            INDEX idx_email_delivery_reference (reference_type, reference_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
    `
        CREATE TABLE IF NOT EXISTS audit_logs (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            actor_id BIGINT UNSIGNED NULL,
            actor_email VARCHAR(255) NULL,
            actor_role VARCHAR(80) NULL,
            action VARCHAR(120) NOT NULL,
            entity_type VARCHAR(80) NOT NULL,
            entity_id VARCHAR(120) NULL,
            before_data LONGTEXT NULL,
            after_data LONGTEXT NULL,
            ip_address VARCHAR(80) NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_audit_entity (entity_type, entity_id, created_at),
            INDEX idx_audit_actor (actor_email, created_at)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
    `
        CREATE TABLE IF NOT EXISTS email_verifications (
            id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
            email VARCHAR(255) NOT NULL,
            code_hash CHAR(64) NOT NULL,
            verification_token_hash CHAR(64) NULL,
            attempts INT NOT NULL DEFAULT 0,
            expires_at DATETIME NOT NULL,
            verified_at DATETIME NULL,
            token_expires_at DATETIME NULL,
            consumed_at DATETIME NULL,
            created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_email_verification_lookup (email, created_at),
            INDEX idx_email_verification_token (verification_token_hash)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `,
];

async function runMigration() {
    try {
        for (const statement of statements) {
            await db.promise().query(statement);
        }
        console.log("Operational tables are ready.");
    } catch (error) {
        console.error("Operational tables migration failed:", error);
        process.exitCode = 1;
    } finally {
        await db.promise().end().catch(() => {});
    }
}

if (require.main === module) runMigration();

module.exports = { runMigration };
