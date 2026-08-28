require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });
const db = require("../config/db");

const addBookingsColumns = `
    ALTER TABLE bookings
    ADD COLUMN IF NOT EXISTS quotation_id BIGINT UNSIGNED NULL,
    ADD COLUMN IF NOT EXISTS client_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS client_email VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS contact_number VARCHAR(50) NULL,
    ADD COLUMN IF NOT EXISTS event_type VARCHAR(100) NULL,
    ADD COLUMN IF NOT EXISTS package_name VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS event_date DATE NULL,
    ADD COLUMN IF NOT EXISTS event_time TIME NULL,
    ADD COLUMN IF NOT EXISTS event_end_time TIME NULL,
    ADD COLUMN IF NOT EXISTS venue VARCHAR(255) NULL,
    ADD COLUMN IF NOT EXISTS guests INT NULL,
    ADD COLUMN IF NOT EXISTS total_price DECIMAL(10,2) NULL,
    ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS booking_status VARCHAR(50) DEFAULT 'pending',
    ADD COLUMN IF NOT EXISTS notes TEXT NULL
`;

db.query(addBookingsColumns, (error) => {
    if (error) {
        console.error("Bookings migration failed:", error);
        process.exitCode = 1;
    } else {
        console.log("Bookings migration completed successfully.");
    }

    db.end();
});
