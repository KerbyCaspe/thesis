require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const db = require("../config/db");
const crypto = require("crypto");

// Add all necessary columns to quotations table
const addQuotationsColumns = `
    ALTER TABLE quotations
    ADD COLUMN IF NOT EXISTS tracking_code VARCHAR(20) NULL,
    ADD COLUMN IF NOT EXISTS owner_email VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS owner_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS full_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS email VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS contact_number VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS event_type VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS preferred_date DATE NULL,
    ADD COLUMN IF NOT EXISTS event_time TIME NULL,
    ADD COLUMN IF NOT EXISTS event_start_time TIME NULL,
    ADD COLUMN IF NOT EXISTS event_end_time TIME NULL,
    ADD COLUMN IF NOT EXISTS venue VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS guests INT NULL,
    ADD COLUMN IF NOT EXISTS package_type VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS classic_menu VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS add_ons TEXT NULL,
    ADD COLUMN IF NOT EXISTS theme_preference VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS special_requests TEXT NULL,
    ADD COLUMN IF NOT EXISTS package_price DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS add_ons_total DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS estimated_total DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS included_pax INT NULL,
    ADD COLUMN IF NOT EXISTS pricing_type VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS rate_per_pax DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS excess_guests INT NULL,
    ADD COLUMN IF NOT EXISTS excess_cost DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS package_inclusions TEXT NULL,
    ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'Pending',
    ADD COLUMN IF NOT EXISTS payments TEXT NULL,
    ADD COLUMN IF NOT EXISTS expenses TEXT NULL,
    ADD COLUMN IF NOT EXISTS inquiries TEXT NULL,
    ADD COLUMN IF NOT EXISTS event_outcome VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS evaluation_notes TEXT NULL,
    ADD COLUMN IF NOT EXISTS client_satisfaction VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS staff_performance TEXT NULL,
    ADD COLUMN IF NOT EXISTS assigned_staff TEXT NULL
`;

function query(sql, values = []) {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, result) => {
            if (error) reject(error);
            else resolve(result);
        });
    });
}

function createTrackingCode(usedCodes) {
    let code;

    do {
        code = `QT-${String(crypto.randomInt(0, 10_000_000_000)).padStart(10, '0')}`;
    } while (usedCodes.has(code));

    usedCodes.add(code);
    return code;
}

async function runMigration() {
    try {
        console.log('Adding columns to quotations table...');

        await query(addQuotationsColumns);
        await query(`
            UPDATE quotations
            SET
                owner_email = COALESCE(NULLIF(owner_email, ''), email),
                owner_name = COALESCE(NULLIF(owner_name, ''), full_name)
        `);

        const rows = await query(`SELECT id, tracking_code FROM quotations ORDER BY id`);
        const usedCodes = new Set(
            rows.map((row) => row.tracking_code).filter(Boolean)
        );

        for (const row of rows) {
            if (row.tracking_code) continue;

            await query(`UPDATE quotations SET tracking_code = ? WHERE id = ?`, [
                createTrackingCode(usedCodes),
                row.id,
            ]);
        }

        const indexRows = await query(`
            SELECT COUNT(*) AS total
            FROM information_schema.statistics
            WHERE table_schema = DATABASE()
              AND table_name = 'quotations'
              AND index_name = 'uq_quotations_tracking_code'
        `);

        if (Number(indexRows[0]?.total || 0) === 0) {
            await query(`
                ALTER TABLE quotations
                ADD UNIQUE INDEX uq_quotations_tracking_code (tracking_code)
            `);
        }

        console.log('Migration completed successfully!');
        await db.promise().end();
    } catch (error) {
        console.error('Migration failed:', error);
        process.exitCode = 1;
        await db.promise().end().catch(() => {});
    }
}

if (require.main === module) {
    runMigration();
}

module.exports = { runMigration };
