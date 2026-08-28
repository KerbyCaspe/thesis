require("dotenv").config({ path: require("path").resolve(__dirname, "../.env") });

const db = require("../config/db");
const {
    computeQuotationPricing,
} = require("../controllers/quotationController");

function query(sql, values = []) {
    return new Promise((resolve, reject) => {
        db.query(sql, values, (error, result) => {
            if (error) reject(error);
            else resolve(result);
        });
    });
}

function parseArray(value) {
    if (Array.isArray(value)) return value;

    try {
        const parsed = JSON.parse(value || "[]");
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

async function runMigration() {
    try {
        const quotations = await query(`
            SELECT id, package_type, guests, add_ons, package_inclusions
            FROM quotations
            ORDER BY id
        `);

        for (const quotation of quotations) {
            const recalculated = await computeQuotationPricing(
                quotation.package_type,
                quotation.guests,
                parseArray(quotation.add_ons),
                parseArray(quotation.package_inclusions)
            );

            await query(
                `
                    UPDATE quotations
                    SET
                        package_price = ?,
                        add_ons_total = ?,
                        estimated_total = ?,
                        included_pax = ?,
                        pricing_type = ?,
                        rate_per_pax = ?,
                        excess_guests = ?,
                        excess_cost = ?
                    WHERE id = ?
                `,
                [
                    recalculated.packagePrice,
                    recalculated.addOnsTotal,
                    recalculated.estimatedTotal,
                    recalculated.includedPax,
                    recalculated.pricingType,
                    recalculated.ratePerPax,
                    recalculated.excessGuests,
                    recalculated.excessCost,
                    quotation.id,
                ]
            );

            await query(
                `UPDATE bookings SET total_price = ? WHERE quotation_id = ?`,
                [recalculated.estimatedTotal, quotation.id]
            );

            console.log(
                `Quotation ${quotation.id}: total updated to ${recalculated.estimatedTotal}`
            );
        }

        console.log("Quotation and linked booking totals recalculated successfully.");
    } catch (error) {
        console.error("Quotation total recalculation failed:", error);
        process.exitCode = 1;
    } finally {
        await db.promise().end().catch(() => {});
    }
}

if (require.main === module) {
    runMigration();
}

module.exports = { runMigration };
