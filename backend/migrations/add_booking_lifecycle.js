require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const db = require("../config/db");
const { generateUniqueCode, normalizePaymentRecords, summarizePayments, syncPaymentReceipts } = require("../utils/bookingLifecycle");

async function ensureUniqueIndex(connection, table, indexName, columns) {
    const [rows] = await connection.query(
        `
            SELECT COUNT(*) AS total
            FROM information_schema.statistics
            WHERE table_schema = DATABASE()
              AND table_name = ?
              AND index_name = ?
        `,
        [table, indexName]
    );

    if (Number(rows[0]?.total || 0) === 0) {
        await connection.query(
            `ALTER TABLE \`${table}\` ADD UNIQUE INDEX \`${indexName}\` (${columns})`
        );
    }
}

async function runMigration() {
    const connection = await db.promise().getConnection();

    try {
        await connection.beginTransaction();
        await connection.query(`
            ALTER TABLE bookings
            ADD COLUMN IF NOT EXISTS booking_code VARCHAR(24) NULL,
            ADD COLUMN IF NOT EXISTS approved_at DATETIME NULL,
            ADD COLUMN IF NOT EXISTS payment_completed_at DATETIME NULL,
            ADD COLUMN IF NOT EXISTS receipt_issued_at DATETIME NULL,
            ADD COLUMN IF NOT EXISTS completed_at DATETIME NULL
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS receipts (
                id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
                receipt_code VARCHAR(24) NOT NULL,
                booking_id BIGINT UNSIGNED NULL,
                quotation_id BIGINT UNSIGNED NOT NULL,
                payment_key VARCHAR(120) NOT NULL,
                client_name VARCHAR(255) NULL,
                client_email VARCHAR(255) NULL,
                amount DECIMAL(12,2) NOT NULL DEFAULT 0,
                payment_method VARCHAR(100) NULL,
                reference_number VARCHAR(150) NULL,
                issued_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                voided_at DATETIME NULL,
                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                UNIQUE KEY uq_receipts_code (receipt_code),
                UNIQUE KEY uq_receipts_payment (quotation_id, payment_key),
                KEY idx_receipts_booking (booking_id),
                KEY idx_receipts_client_email (client_email)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        `);

        const [bookings] = await connection.query(
            `SELECT * FROM bookings ORDER BY id FOR UPDATE`
        );

        for (const booking of bookings) {
            let bookingCode = booking.booking_code;
            if (!bookingCode) {
                bookingCode = await generateUniqueCode(connection, {
                    table: "bookings",
                    column: "booking_code",
                    prefix: "BK",
                    digits: 10,
                });
            }

            const normalizedStatus = String(booking.booking_status || "").toLowerCase();
            await connection.query(
                `
                    UPDATE bookings
                    SET
                        booking_code = ?,
                        approved_at = CASE
                            WHEN approved_at IS NULL AND booking_status IS NOT NULL
                                 AND LOWER(booking_status) IN ('approved','confirmed','paid','upcoming','ongoing','completed')
                            THEN COALESCE(created_at, NOW()) ELSE approved_at END,
                        completed_at = CASE
                            WHEN completed_at IS NULL AND ? = 'completed'
                            THEN COALESCE(updated_at, NOW()) ELSE completed_at END
                    WHERE id = ?
                `,
                [bookingCode, normalizedStatus, booking.id]
            );
        }

        await ensureUniqueIndex(
            connection,
            "bookings",
            "uq_bookings_booking_code",
            "booking_code"
        );

        const [quotations] = await connection.query(`SELECT * FROM quotations ORDER BY id`);
        for (const quotation of quotations) {
            let storedPayments = [];
            try {
                const parsed = JSON.parse(quotation.payments || "[]");
                storedPayments = Array.isArray(parsed) ? parsed : [];
            } catch {
                storedPayments = [];
            }
            const payments = normalizePaymentRecords(storedPayments);
            const summary = summarizePayments(payments, quotation.estimated_total);
            const [bookingRows] = await connection.query(
                `SELECT * FROM bookings WHERE quotation_id = ? LIMIT 1`,
                [quotation.id]
            );
            const booking = bookingRows[0] || null;

            if (booking) {
                await connection.query(
                    `
                        UPDATE bookings
                        SET payment_status = ?,
                            payment_completed_at = CASE WHEN ? = 'paid'
                                THEN COALESCE(payment_completed_at, NOW()) ELSE NULL END
                        WHERE id = ?
                    `,
                    [summary.status, summary.status, booking.id]
                );
            }

            const receipts = await syncPaymentReceipts({
                connection,
                quotation,
                booking,
                payments,
            });

            if (booking && receipts.length > 0) {
                await connection.query(
                    `UPDATE bookings SET receipt_issued_at = COALESCE(receipt_issued_at, NOW()) WHERE id = ?`,
                    [booking.id]
                );
            }
        }

        await connection.commit();
        console.log("Booking lifecycle migration completed successfully.");
    } catch (error) {
        await connection.rollback().catch(() => {});
        console.error("Booking lifecycle migration failed:", error);
        process.exitCode = 1;
    } finally {
        connection.release();
        await db.promise().end().catch(() => {});
    }
}

if (require.main === module) {
    runMigration();
}

module.exports = { runMigration };
