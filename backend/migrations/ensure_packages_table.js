require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const db = require("../config/db");
const { allCatalogItems } = require("../data/packageCatalog");

const createPackagesTable = `
    CREATE TABLE IF NOT EXISTS packages (
        id VARCHAR(120) NOT NULL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NULL,
        category VARCHAR(120) NOT NULL,
        package_group VARCHAR(120) NOT NULL,
        pax VARCHAR(50) NULL,
        price DECIMAL(12,2) NOT NULL DEFAULT 0,
        pricing_type VARCHAR(30) NOT NULL DEFAULT 'fixed',
        rate_per_pax DECIMAL(12,2) NULL,
        included_pax INT NULL,
        features LONGTEXT NULL,
        is_active TINYINT(1) NOT NULL DEFAULT 1,
        show_on_client TINYINT(1) NOT NULL DEFAULT 1,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_packages_title (title),
        INDEX idx_packages_visibility (is_active, show_on_client),
        INDEX idx_packages_group (package_group)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
`;

function query(sql, values = []) {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, result) => {
            if (error) reject(error);
            else resolve(result);
        });
    });
}

async function ensurePackagesTable() {
    await query(createPackagesTable);

    for (const item of allCatalogItems) {
        await query(
            `
                INSERT INTO packages
                (
                    id, title, category, package_group, pax, price,
                    pricing_type, rate_per_pax, included_pax, features,
                    is_active, show_on_client
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
                ON DUPLICATE KEY UPDATE id = id
            `,
            [
                item.id,
                item.title,
                item.category,
                item.packageGroup,
                item.pax,
                item.price,
                item.pricingType,
                item.ratePerPax,
                item.includedPax,
                JSON.stringify(item.features),
            ]
        );
    }
}

async function runMigration() {
    try {
        await ensurePackagesTable();
        console.log("Packages table is ready and seeded.");
    } catch (error) {
        console.error("Packages migration failed:", error);
        process.exitCode = 1;
    } finally {
        await db.promise().end().catch(() => {});
    }
}

if (require.main === module) {
    runMigration();
}

module.exports = { ensurePackagesTable, runMigration };
