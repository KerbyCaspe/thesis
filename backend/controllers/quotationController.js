const db = require("../config/db");
const crypto = require("crypto");
const {
    sendQuotationSubmittedEmail,
    sendBookingApprovedEmail,
} = require("../utils/emailSender");
const { recordAuditLog } = require("../utils/auditLogger");
const {
    buildLifecycle,
    generateUniqueCode,
    normalizePaymentRecords,
    summarizePayments,
    syncPaymentReceipts,
} = require("../utils/bookingLifecycle");

const PAX_RATE = 400;

const PACKAGE_PRICE_MAP = {
    "Per Pax Catering": { pricingType: "perPax", ratePerPax: 400, includedPax: null },
    "Birthday Catering Package": { pricingType: "perPax", ratePerPax: 400, includedPax: null },
    "Anniversary Catering Package": { pricingType: "perPax", ratePerPax: 400, includedPax: null },
    "Baptismal Catering Package": { pricingType: "perPax", ratePerPax: 400, includedPax: null },

    "Premium Kiddie Party Package": { pricingType: "fixed", price: 88000, includedPax: 100 },
    "Ultimate Kiddie Party Package": { pricingType: "fixed", price: 75000, includedPax: 100 },
    "Supreme Kiddie Party Package": { pricingType: "fixed", price: 52000, includedPax: 100 },
    "Classic Kiddie Party Package": { pricingType: "fixed", price: 40000, includedPax: 100 },

    "Supreme Christening Package": { pricingType: "fixed", price: 81000, includedPax: 100 },
    "Deluxe Christening Package": { pricingType: "fixed", price: 53000, includedPax: 100 },

    "Diamond Debut Package": { pricingType: "fixed", price: 135000, includedPax: 100 },
    "Platinum Debut Package": { pricingType: "fixed", price: 120000, includedPax: 100 },
    "Gold Debut Package": { pricingType: "fixed", price: 105000, includedPax: 100 },
    "Classic Debut Package": { pricingType: "fixed", price: 62000, includedPax: 100 },

    "Basic Wedding Package": { pricingType: "fixed", price: 58000, includedPax: 100 },
    "Enhanced Wedding Package": { pricingType: "fixed", price: 65000, includedPax: 100 },
    "Premium Wedding Package": { pricingType: "fixed", price: 75000, includedPax: 100 },
    "Elite Wedding Package": { pricingType: "fixed", price: 82000, includedPax: 100 },
    "Ultimate Wedding Package": { pricingType: "fixed", price: 90000, includedPax: 100 },
};

const ADD_ON_PRICE_MAP = {
    "Lights and Sounds": 4000,
    Host: 3500,
    Cake: 2000,
    Photo: 5000,
    "Photo Video": 15000,
    SDE: 27000,
    Clown: 3000,
};

const CUSTOM_INCLUSION_PRICE_MAP = {
    "Additional Main Course": 2000,
    "Extra Dessert": 1500,
    "Additional Beverage": 1000,
    "Extra Table Setup": 500,
    "Additional Chairs": 100,
    "Extra Decorations": 3000,
    "Additional Lighting": 2500,
    "Sound System Upgrade": 4000,
    Photographer: 5000,
    Videographer: 8000,
    "Live Band": 15000,
    "DJ Services": 3500,
    "Flower Arrangements": 2000,
    "Cake Tier Upgrade": 1500,
    "Custom Backdrop": 3500,
};

let packageTableAvailable = true;

function isMissingPackagesTableError(error) {
    return (
        error?.code === "ER_NO_SUCH_TABLE" &&
        String(error?.message || "").toLowerCase().includes("packages")
    );
}

function generateTrackingCode() {
    const value = crypto.randomInt(0, 10_000_000_000);
    return `QT-${String(value).padStart(10, "0")}`;
}

function normalizeStatus(status) {
    return String(status || "").trim().toLowerCase();
}

function shouldCreateBooking(status) {
    const normalized = normalizeStatus(status);
    return (
        normalized === "approved" ||
        normalized === "confirmed" ||
        normalized === "paid" ||
        normalized === "upcoming" ||
        normalized === "ongoing" ||
        normalized === "completed"
    );
}

function isAdminUser(req) {
    return normalizeStatus(req.user?.role) === "admin";
}

function getUserEmail(req) {
    return String(req.user?.email || "").trim().toLowerCase();
}

function safeJsonParse(value, fallback = []) {
    try {
        const parsed = JSON.parse(value || "[]");
        return Array.isArray(parsed) ? parsed : fallback;
    } catch {
        return fallback;
    }
}
function parseInputDate(value) {
    if (!value) return null;

    const dateText = String(value).slice(0, 10);
    const [year, month, day] = dateText.split("-").map(Number);

    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
}

function isPastDateValue(value) {
    const selectedDate = parseInputDate(value);

    if (!selectedDate) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    selectedDate.setHours(0, 0, 0, 0);

    return selectedDate < today;
}
function getPackageFromDatabase(packageType) {
    return new Promise((resolve) => {
        if (!packageType || !packageTableAvailable) {
            return resolve(null);
        }

        const query = `
    SELECT *
    FROM packages
    WHERE LOWER(TRIM(title)) = LOWER(TRIM(?))
    LIMIT 1
`;

        db.query(query, [packageType], (err, results) => {
            if (err) {
                if (isMissingPackagesTableError(err)) {
                    packageTableAvailable = false;
                    console.warn(
                        "Packages table is unavailable; using the server price catalog."
                    );
                } else {
                    console.error("Fetch package price error:", err.message);
                }
                return resolve(null);
            }

            if (!results || results.length === 0) {
                return resolve(null);
            }

            const pkg = results[0];

            const rawPrice =
                pkg.price ??
                pkg.rawPrice ??
                pkg.raw_price ??
                pkg.package_price ??
                pkg.total_price ??
                pkg.amount ??
                0;

            const rawRatePerPax =
                pkg.rate_per_pax ??
                pkg.ratePerPax ??
                pkg.pax_rate ??
                pkg.price_per_pax ??
                pkg.per_pax_price ??
                null;

            const rawIncludedPax =
                pkg.included_pax ??
                pkg.includedPax ??
                pkg.pax ??
                pkg.good_for ??
                pkg.guests ??
                null;

            const pricingType =
                pkg.pricing_type ||
                pkg.pricingType ||
                (rawRatePerPax && Number(rawRatePerPax) > 0 ? "perPax" : "fixed");

            resolve({
                pricingType,
                price: Number(rawPrice || 0),
                ratePerPax: rawRatePerPax != null ? Number(rawRatePerPax) : null,
                includedPax: rawIncludedPax != null ? Number(rawIncludedPax) : null,
            });
        });
    });
}
function getAddOnsTotalFromDatabase(addOns = []) {
    return new Promise((resolve) => {
        if (!Array.isArray(addOns) || addOns.length === 0) {
            return resolve(0);
        }

        const normalizedNames = addOns
            .map((name) => String(name || "").trim().toLowerCase())
            .filter(Boolean);

        if (normalizedNames.length === 0) {
            return resolve(0);
        }

        if (!packageTableAvailable) {
            return resolve(
                addOns.reduce(
                    (sum, name) => sum + Number(ADD_ON_PRICE_MAP[name] || 0),
                    0
                )
            );
        }

        const placeholders = normalizedNames.map(() => "?").join(",");

        const query = `
            SELECT title, price
            FROM packages
            WHERE package_group = 'Add-on'
              AND LOWER(TRIM(title)) IN (${placeholders})
        `;

        db.query(query, normalizedNames, (err, results) => {
            if (err) {
                if (isMissingPackagesTableError(err)) {
                    packageTableAvailable = false;
                } else {
                    console.error("Fetch add-on prices error:", err.message);
                }

                const fallbackTotal = addOns.reduce(
                    (sum, name) => sum + Number(ADD_ON_PRICE_MAP[name] || 0),
                    0
                );

                return resolve(fallbackTotal);
            }

            const dbPriceMap = {};

            (results || []).forEach((item) => {
                dbPriceMap[String(item.title || "").trim().toLowerCase()] =
                    Number(item.price || 0);
            });

            const total = addOns.reduce((sum, name) => {
                const key = String(name || "").trim().toLowerCase();

                if (dbPriceMap[key] !== undefined) {
                    return sum + Number(dbPriceMap[key] || 0);
                }

                return sum + Number(ADD_ON_PRICE_MAP[name] || 0);
            }, 0);

            return resolve(total);
        });
    });
}
async function computeQuotationPricing(
    packageType,
    guests,
    addOns = [],
    packageInclusions = []
) {
    const databasePackage = await getPackageFromDatabase(packageType);
    const fallbackPackage = PACKAGE_PRICE_MAP[packageType];
    const selectedPackage = databasePackage || fallbackPackage;

    const guestCount = Number(guests || 0);

    const addOnsTotal = await getAddOnsTotalFromDatabase(
        Array.isArray(addOns) ? addOns : []
    );
    const customInclusionsTotal = (Array.isArray(packageInclusions)
        ? packageInclusions
        : []
    ).reduce(
        (sum, name) => sum + Number(CUSTOM_INCLUSION_PRICE_MAP[name] || 0),
        0
    );

    if (!selectedPackage) {
        return {
            packagePrice: 0,
            addOnsTotal,
            customInclusionsTotal,
            estimatedTotal: addOnsTotal + customInclusionsTotal,
            includedPax: null,
            pricingType: "fixed",
            ratePerPax: null,
            excessGuests: 0,
            excessCost: 0,
        };
    }

    if (selectedPackage.pricingType === "perPax") {
        const ratePerPax = Number(selectedPackage.ratePerPax || selectedPackage.price || PAX_RATE || 0);
        const packagePrice = guestCount * ratePerPax;

        return {
            packagePrice,
            addOnsTotal,
            customInclusionsTotal,
            estimatedTotal: packagePrice + addOnsTotal + customInclusionsTotal,
            includedPax: null,
            pricingType: "perPax",
            ratePerPax,
            excessGuests: 0,
            excessCost: 0,
        };
    }

    const includedPax = Number(selectedPackage.includedPax || 0);
    const excessGuests = includedPax > 0 && guestCount > includedPax ? guestCount - includedPax : 0;
    const excessCost = excessGuests * PAX_RATE;
    const packagePrice = Number(selectedPackage.price || 0) + excessCost;

    return {
        packagePrice,
        addOnsTotal,
        customInclusionsTotal,
        estimatedTotal: packagePrice + addOnsTotal + customInclusionsTotal,
        includedPax: includedPax || null,
        pricingType: "fixed",
        ratePerPax: null,
        excessGuests,
        excessCost,
    };
}

exports.getQuotations = (req, res) => {
    const userEmail = getUserEmail(req);

    if (!userEmail) {
        return res.status(401).json({ message: "Unauthorized user" });
    }

    let query = `
        SELECT
            quotations.*,
            COALESCE(
                quotations.tracking_code,
                CONCAT('Q', LPAD(quotations.id, 5, '0'))
            ) AS quotation_id,
            bookings.id AS linked_booking_id,
            bookings.booking_code,
            bookings.booking_status AS linked_booking_status,
            bookings.payment_status AS linked_payment_status
        FROM quotations
        LEFT JOIN bookings ON bookings.quotation_id = quotations.id
    `;
    let values = [];

    if (!isAdminUser(req)) {
        query += `
            WHERE LOWER(COALESCE(owner_email, '')) = ?
               OR LOWER(COALESCE(email, '')) = ?
        `;
        values = [userEmail, userEmail];
    }

    query += ` ORDER BY quotations.id DESC`;

    db.query(query, values, (err, results) => {
        if (err) {
            console.error("Get quotations error:", err);
            return res.status(500).json({
                message: "Failed to fetch quotations",
                error: err.message,
            });
        }

        return res.status(200).json(results || []);
    });
};

exports.getQuotationById = (req, res) => {
    const { id } = req.params;
    const userEmail = getUserEmail(req);
    const admin = isAdminUser(req);

    let query = `
        SELECT
            quotations.*,
            COALESCE(
                quotations.tracking_code,
                CONCAT('Q', LPAD(quotations.id, 5, '0'))
            ) AS quotation_id
        FROM quotations
        WHERE id = ?
    `;
    let values = [id];

    if (!admin) {
        query += `
            AND (
                LOWER(COALESCE(owner_email, '')) = ?
                OR LOWER(COALESCE(email, '')) = ?
            )
        `;
        values.push(userEmail, userEmail);
    }

    query += ` LIMIT 1`;

    db.query(query, values, (err, results) => {
        if (err) {
            console.error("Get quotation by id error:", err);
            return res.status(500).json({
                message: "Failed to fetch quotation",
                error: err.message,
            });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Quotation not found" });
        }

        return res.status(200).json(results[0]);
    });
};

exports.createQuotation = async (req, res) => {
    const {
        owner_email,
        owner_name,
        full_name,
        email,
        contact_number,
        event_type,
        preferred_date,
        event_time,
        event_start_time,
        event_end_time,
        venue,
        guests,
        package_type,
        classic_menu,
        add_ons,
        theme_preference,
        special_requests,
        package_inclusions,
        status,
        payments,
        expenses,
        inquiries,
        event_outcome,
        evaluation_notes,
        client_satisfaction,
        staff_performance,
        assigned_staff,
    } = req.body;

    if (!full_name || !email || !event_type || !preferred_date || !venue) {
        return res.status(400).json({
            message: "full_name, email, event_type, preferred_date, and venue are required",
        });
    }
    if (isPastDateValue(preferred_date)) {
        return res.status(400).json({
            message: "Past dates are not allowed. Please select today or a future date.",
        });
    }
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedOwnerEmail = String(owner_email || email || "")
        .trim()
        .toLowerCase();
    let emailVerificationId = null;

    if (String(process.env.REQUIRE_EMAIL_VERIFICATION).toLowerCase() === "true") {
        const verificationToken = String(
            req.body.email_verification_token || ""
        ).trim();
        const tokenHash = verificationToken
            ? crypto.createHash("sha256").update(verificationToken).digest("hex")
            : "";
        const [verificationRows] = await db.promise().query(
            `
                SELECT id
                FROM email_verifications
                WHERE email = ?
                  AND verification_token_hash = ?
                  AND verified_at IS NOT NULL
                  AND token_expires_at > NOW()
                  AND consumed_at IS NULL
                LIMIT 1
            `,
            [normalizedEmail, tokenHash]
        );

        if (!verificationRows.length) {
            return res.status(403).json({
                message: "Verify your email before submitting a quotation.",
                code: "EMAIL_VERIFICATION_REQUIRED",
            });
        }

        emailVerificationId = verificationRows[0].id;
    }

    const selectedAddOns = Array.isArray(add_ons) ? add_ons : [];
    const selectedPackageInclusions = Array.isArray(package_inclusions)
        ? package_inclusions
        : [];
    const recalculated = await computeQuotationPricing(
        package_type || null,
        Number(guests || 0),
        selectedAddOns,
        selectedPackageInclusions
    );
    const trackingCode = generateTrackingCode();

    const insertQuery = `
        INSERT INTO quotations (
            tracking_code,
            owner_email,
            owner_name,
            full_name,
            email,
            contact_number,
            event_type,
            preferred_date,
            event_time,
            event_start_time,
            event_end_time,
            venue,
            guests,
            package_type,
            classic_menu,
            add_ons,
            theme_preference,
            special_requests,
            package_price,
            add_ons_total,
            estimated_total,
            included_pax,
            pricing_type,
            rate_per_pax,
            excess_guests,
            excess_cost,
            package_inclusions,
            status,
            payments,
            expenses,
            inquiries,
            event_outcome,
            evaluation_notes,
            client_satisfaction,
            staff_performance,
            assigned_staff
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        trackingCode,
        normalizedOwnerEmail || normalizedEmail,
        owner_name || full_name,
        full_name,
        normalizedEmail,
        contact_number || null,
        event_type,
        preferred_date,
        event_time || null,
        event_start_time || event_time || null,
        event_end_time || null,
        venue,
        Number(guests || 0),
        package_type || null,
        classic_menu || null,
        JSON.stringify(selectedAddOns),
        theme_preference || null,
        special_requests || null,
        recalculated.packagePrice,
        recalculated.addOnsTotal,
        recalculated.estimatedTotal,
        recalculated.includedPax,
        recalculated.pricingType,
        recalculated.ratePerPax,
        recalculated.excessGuests,
        recalculated.excessCost,
        JSON.stringify(selectedPackageInclusions),
        "Pending",
        "[]",
        "[]",
        "[]",
        null,
        null,
        null,
        null,
        "[]",
    ];

    try {
        const result = await new Promise((resolve, reject) => {
            db.query(insertQuery, values, (err, insertResult) => {
                if (err) reject(err);
                else resolve(insertResult);
            });
        });

        if (emailVerificationId) {
            await db
                .promise()
                .query(
                    `UPDATE email_verifications SET consumed_at = NOW() WHERE id = ?`,
                    [emailVerificationId]
                );
        }

        let emailSent = false;

        try {
            await sendQuotationSubmittedEmail({
                trackingCode,
                clientName: full_name,
                clientEmail: normalizedEmail,
                eventType: event_type,
                eventDate: preferred_date,
                packageName: package_type || "Custom Catering",
                guests: Number(guests || 0),
                estimatedTotal: recalculated.estimatedTotal,
            });
            emailSent = true;
        } catch (mailErr) {
            console.warn("Quotation confirmation email was not sent:", mailErr.message);
        }

        return res.status(201).json({
            message: "Quotation created successfully",
            id: result.insertId,
            insertId: result.insertId,
            quotationId: trackingCode,
            trackingCode,
            emailSent,
            recalculated: true,
            estimatedTotal: recalculated.estimatedTotal,
        });
    } catch (err) {
        console.error("Create quotation error:", err);
        return res.status(500).json({
            message: "Failed to create quotation",
            error: err.message,
        });
    }
};

exports.updateQuotation = (req, res) => {
    const { id } = req.params;
    const userEmail = getUserEmail(req);
    const admin = isAdminUser(req);

    let fetchQuery = `SELECT * FROM quotations WHERE id = ?`;
    const fetchValues = [id];

    if (!admin) {
        fetchQuery += `
            AND (
                LOWER(COALESCE(owner_email, '')) = ?
                OR LOWER(COALESCE(email, '')) = ?
            )
        `;
        fetchValues.push(userEmail, userEmail);
    }

    fetchQuery += ` LIMIT 1`;

    db.query(fetchQuery, fetchValues, async (fetchErr, results) => {
        if (fetchErr) {
            console.error("Fetch quotation before update error:", fetchErr);
            return res.status(500).json({
                message: "Failed to update quotation",
                error: fetchErr.message,
            });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Quotation not found" });
        }

        const current = results[0];
        const body = req.body || {};
        const currentStatus = normalizeStatus(current.status);

        if (!admin && currentStatus !== "pending") {
            return res.status(403).json({
                message: "Only pending quotations can be edited.",
            });
        }

        const nextOwnerEmail = String(
            body.ownerEmail ||
            body.owner_email ||
            current.owner_email ||
            current.email ||
            ""
        )
            .trim()
            .toLowerCase();

        const nextEmail = String(body.email || current.email || nextOwnerEmail || "")
            .trim()
            .toLowerCase();

        const addOns =
            body.addOns ??
            body.add_ons ??
            safeJsonParse(current.add_ons);

        const packageInclusions =
            admin && (body.packageInclusions || body.package_inclusions)
                ? body.packageInclusions || body.package_inclusions
                : safeJsonParse(current.package_inclusions);

        const assignedStaff =
            admin && (body.assignedStaff || body.assigned_staff)
                ? body.assignedStaff || body.assigned_staff
                : safeJsonParse(current.assigned_staff);

        const paymentsWereSubmitted =
            admin && Object.prototype.hasOwnProperty.call(body, "payments");
        const payments = normalizePaymentRecords(
            paymentsWereSubmitted ? body.payments : safeJsonParse(current.payments)
        );

        const expenses =
            admin && body.expenses ? body.expenses : safeJsonParse(current.expenses);

        const inquiries =
            admin && body.inquiries ? body.inquiries : safeJsonParse(current.inquiries);

        const nextPackageType =
            body.packageType ||
            body.package_type ||
            current.package_type ||
            null;

        const nextGuests = Number(body.guests ?? body.guestCount ?? current.guests ?? 0);

        const nextPreferredDate =
            body.preferredDate ||
            body.preferred_date ||
            body.eventDate ||
            current.preferred_date ||
            null;

        const allowedStatuses = new Map([
            ["pending", "Pending"],
            ["processing", "Processing"],
            ["approved", "Approved"],
            ["confirmed", "Confirmed"],
            ["paid", "Paid"],
            ["upcoming", "Upcoming"],
            ["ongoing", "Ongoing"],
            ["completed", "Completed"],
            ["rejected", "Rejected"],
            ["cancelled", "Cancelled"],
            ["canceled", "Cancelled"],
        ]);
        const requestedStatus = normalizeStatus(body.status || current.status || "Pending");
        const nextStatus = admin
            ? allowedStatuses.get(requestedStatus) || current.status || "Pending"
            : current.status || "Pending";

        if (
            isPastDateValue(nextPreferredDate) &&
            !(admin && ["ongoing", "completed"].includes(normalizeStatus(nextStatus)))
        ) {
            return res.status(400).json({
                message: "Past dates are not allowed. Please select today or a future date.",
            });
        }

        const recalculated = await computeQuotationPricing(
            nextPackageType,
            nextGuests,
            Array.isArray(addOns) ? addOns : [],
            Array.isArray(packageInclusions) ? packageInclusions : []
        );
        const paymentSummary = summarizePayments(payments, recalculated.estimatedTotal);

        if (payments.some((payment) => Number(payment.amount || 0) <= 0)) {
            return res.status(400).json({ message: "Every payment amount must be greater than zero." });
        }

        if (paymentSummary.rawPaid > recalculated.estimatedTotal + 0.01) {
            return res.status(400).json({
                message: "Recorded payments cannot exceed the booking total.",
            });
        }

        if (
            admin &&
            normalizeStatus(nextStatus) === "completed" &&
            paymentSummary.status !== "paid"
        ) {
            return res.status(409).json({
                message: "Complete the payment and issue its receipt before marking the event completed.",
            });
        }

        const updateQuery = `
            UPDATE quotations
            SET
                owner_email = ?,
                owner_name = ?,
                full_name = ?,
                email = ?,
                contact_number = ?,
                event_type = ?,
                preferred_date = ?,
                event_time = ?,
                venue = ?,
                guests = ?,
                package_type = ?,
                classic_menu = ?,
                add_ons = ?,
                theme_preference = ?,
                special_requests = ?,
                package_price = ?,
                add_ons_total = ?,
                estimated_total = ?,
                included_pax = ?,
                pricing_type = ?,
                rate_per_pax = ?,
                excess_guests = ?,
                excess_cost = ?,
                package_inclusions = ?,
                status = ?,
                payments = ?,
                expenses = ?,
                inquiries = ?,
                event_outcome = ?,
                evaluation_notes = ?,
                client_satisfaction = ?,
                staff_performance = ?,
                assigned_staff = ?
            WHERE id = ?
        `;

        const updateValues = [
            nextOwnerEmail || null,
            body.ownerName ||
            body.owner_name ||
            current.owner_name ||
            body.fullName ||
            body.full_name ||
            current.full_name ||
            null,
            body.fullName || body.full_name || current.full_name,
            nextEmail || null,
            body.contactNumber || body.contact_number || current.contact_number || null,
            body.eventType || body.event_type || current.event_type || null,
            nextPreferredDate,
            body.eventTime || body.event_time || current.event_time || null,
            body.venue || current.venue || null,
            nextGuests,
            nextPackageType,
            admin
                ? body.classicMenu || body.classic_menu || current.classic_menu || null
                : current.classic_menu || null,
            JSON.stringify(Array.isArray(addOns) ? addOns : []),
            body.themePreference || body.theme_preference || current.theme_preference || null,
            body.specialRequests || body.special_requests || current.special_requests || null,

            recalculated.packagePrice,
            recalculated.addOnsTotal,
            recalculated.estimatedTotal,
            recalculated.includedPax,
            recalculated.pricingType,
            recalculated.ratePerPax,
            recalculated.excessGuests,
            recalculated.excessCost,

            JSON.stringify(Array.isArray(packageInclusions) ? packageInclusions : []),
            nextStatus,
            JSON.stringify(Array.isArray(payments) ? payments : []),
            JSON.stringify(Array.isArray(expenses) ? expenses : []),
            JSON.stringify(Array.isArray(inquiries) ? inquiries : []),
            admin ? body.eventOutcome || body.event_outcome || current.event_outcome || null : current.event_outcome || null,
            admin ? body.evaluationNotes || body.evaluation_notes || current.evaluation_notes || null : current.evaluation_notes || null,
            admin ? body.clientSatisfaction || body.client_satisfaction || current.client_satisfaction || null : current.client_satisfaction || null,
            admin ? body.staffPerformance || body.staff_performance || current.staff_performance || null : current.staff_performance || null,
            JSON.stringify(Array.isArray(assignedStaff) ? assignedStaff : []),
            id,
        ];

        let connection;

        try {
            connection = await db.promise().getConnection();
            await connection.beginTransaction();

            const [bookingRows] = await connection.query(
                `SELECT * FROM bookings WHERE quotation_id = ? LIMIT 1 FOR UPDATE`,
                [current.id]
            );
            const linkedBooking = bookingRows[0] || null;

            if (paymentsWereSubmitted && !linkedBooking) {
                const error = new Error(
                    "Approve the quotation and create its booking before recording a payment."
                );
                error.statusCode = 409;
                throw error;
            }

            const [updateResult] = await connection.query(updateQuery, updateValues);
            if (!updateResult || updateResult.affectedRows === 0) {
                const error = new Error("Quotation not found");
                error.statusCode = 404;
                throw error;
            }

            let receipts = [];
            if (linkedBooking) {
                await connection.query(
                    `
                        UPDATE bookings
                        SET
                            client_name = ?, client_email = ?, contact_number = ?,
                            event_type = ?, package_name = ?, event_date = ?,
                            event_time = ?, venue = ?, guests = ?, total_price = ?,
                            payment_status = ?, booking_status = ?,
                            approved_at = CASE
                                WHEN LOWER(?) IN ('approved','confirmed','paid','upcoming','ongoing','completed')
                                THEN COALESCE(approved_at, NOW()) ELSE approved_at END,
                            payment_completed_at = CASE
                                WHEN ? = 'paid' THEN COALESCE(payment_completed_at, NOW())
                                ELSE NULL END,
                            completed_at = CASE
                                WHEN LOWER(?) = 'completed' THEN COALESCE(completed_at, NOW())
                                ELSE completed_at END
                        WHERE id = ?
                    `,
                    [
                        body.fullName || body.full_name || current.full_name,
                        nextEmail || null,
                        body.contactNumber || body.contact_number || current.contact_number || null,
                        body.eventType || body.event_type || current.event_type || null,
                        nextPackageType,
                        nextPreferredDate,
                        body.eventTime || body.event_time || current.event_time || null,
                        body.venue || current.venue || null,
                        nextGuests,
                        recalculated.estimatedTotal,
                        paymentSummary.status,
                        nextStatus,
                        nextStatus,
                        paymentSummary.status,
                        nextStatus,
                        linkedBooking.id,
                    ]
                );

                receipts = await syncPaymentReceipts({
                    connection,
                    quotation: {
                        ...current,
                        full_name: body.fullName || body.full_name || current.full_name,
                        email: nextEmail,
                    },
                    booking: linkedBooking,
                    payments,
                });

                if (receipts.length > 0) {
                    await connection.query(
                        `UPDATE bookings SET receipt_issued_at = COALESCE(receipt_issued_at, NOW()) WHERE id = ?`,
                        [linkedBooking.id]
                    );
                }
            }

            await recordAuditLog({
                connection,
                req,
                action: paymentsWereSubmitted
                    ? "booking.payment_records_updated"
                    : "quotation.updated",
                entityType: "quotation",
                entityId: current.id,
                before: { status: current.status, payments: safeJsonParse(current.payments) },
                after: { status: nextStatus, paymentSummary },
            });

            await connection.commit();
            return res.status(200).json({
                message: "Quotation and booking lifecycle updated successfully",
                recalculated: true,
                estimatedTotal: recalculated.estimatedTotal,
                paymentSummary,
                receipts,
            });
        } catch (updateError) {
            if (connection) await connection.rollback().catch(() => {});
            console.error("Update quotation lifecycle error:", updateError);
            return res.status(updateError.statusCode || 500).json({
                message: updateError.message || "Failed to update quotation",
            });
        } finally {
            connection?.release();
        }
    });
};

exports.updateQuotationStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const userEmail = getUserEmail(req);
    const admin = isAdminUser(req);

    if (!status) {
        return res.status(400).json({ message: "status is required" });
    }

    let fetchQuery = `SELECT * FROM quotations WHERE id = ?`;
    let fetchValues = [id];

    if (!admin) {
        fetchQuery += `
            AND (
                LOWER(COALESCE(owner_email, '')) = ?
                OR LOWER(COALESCE(email, '')) = ?
            )
        `;
        fetchValues.push(userEmail, userEmail);
    }

    fetchQuery += ` LIMIT 1`;

    db.query(fetchQuery, fetchValues, (fetchErr, quotationResults) => {
        if (fetchErr) {
            console.error("Fetch quotation before status update error:", fetchErr);
            return res.status(500).json({
                message: "Failed to update quotation status",
                error: fetchErr.message,
            });
        }

        if (!quotationResults || quotationResults.length === 0) {
            return res.status(404).json({ message: "Quotation not found" });
        }

        const quotation = quotationResults[0];

        if (shouldCreateBooking(status) && isPastDateValue(quotation.preferred_date)) {
            return res.status(400).json({
                message: "This quotation has a past event date and cannot be approved as a booking.",
            });
        }

        db.query(
            `UPDATE quotations SET status = ? WHERE id = ?`,
            [status, id],
            (updateErr, updateResult) => {
                if (updateErr) {
                    console.error("Update quotation status error:", updateErr);
                    return res.status(500).json({
                        message: "Failed to update quotation status",
                        error: updateErr.message,
                    });
                }

                if (!updateResult || updateResult.affectedRows === 0) {
                    return res.status(404).json({ message: "Quotation not found" });
                }

                if (!shouldCreateBooking(status)) {
                    return res.status(200).json({
                        message: "Quotation status updated successfully",
                    });
                }

                const bookingLookupQuery = `
                    SELECT id
                    FROM bookings
                    WHERE quotation_id = ?
                    LIMIT 1
                `;

                const bookingLookupValues = [quotation.id];

                db.query(
                    bookingLookupQuery,
                    bookingLookupValues,
                    (bookingCheckErr, bookingResults) => {
                        if (bookingCheckErr) {
                            console.error("Check existing booking error:", bookingCheckErr);
                            return res.status(500).json({
                                message: "Quotation status updated but failed to sync booking",
                                error: bookingCheckErr.message,
                            });
                        }

                        if (bookingResults && bookingResults.length > 0) {
                            return res.status(200).json({
                                message: "Quotation status updated successfully",
                                bookingSynced: true,
                                bookingCreated: false,
                            });
                        }

                        const notesParts = [];

                        if (quotation.classic_menu) {
                            notesParts.push(`Classic Menu: ${quotation.classic_menu}`);
                        }

                        try {
                            const parsedAddOns = JSON.parse(quotation.add_ons || "[]");
                            if (Array.isArray(parsedAddOns) && parsedAddOns.length > 0) {
                                notesParts.push(`Add-ons: ${parsedAddOns.join(", ")}`);
                            }
                        } catch {
                            if (quotation.add_ons) {
                                notesParts.push(`Add-ons: ${quotation.add_ons}`);
                            }
                        }

                        if (quotation.theme_preference) {
                            notesParts.push(`Theme Preference: ${quotation.theme_preference}`);
                        }

                        if (quotation.special_requests) {
                            notesParts.push(`Special Requests: ${quotation.special_requests}`);
                        }

                        notesParts.push(
                            `Quotation ID: ${quotation.tracking_code || `Q${String(quotation.id).padStart(5, "0")}`}`
                        );

                        const bookingInsertQuery = `
                            INSERT INTO bookings
                            (
                                quotation_id,
                                client_name,
                                client_email,
                                contact_number,
                                event_type,
                                package_name,
                                event_date,
                                event_time,
                                venue,
                                guests,
                                total_price,
                                payment_status,
                                booking_status,
                                notes
                            )
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        `;

                        const bookingInsertValues = [
                            quotation.id,
                            quotation.full_name || quotation.owner_name || "Client",
                            quotation.email || quotation.owner_email || null,
                            quotation.contact_number || null,
                            quotation.event_type || null,
                            quotation.package_type || null,
                            quotation.preferred_date,
                            quotation.event_time || null,
                            quotation.venue,
                            Number(quotation.guests || 0),
                            Number(quotation.estimated_total || 0),
                            normalizeStatus(status) === "paid" ? "paid" : "pending",
                            status,
                            notesParts.join(" | ") || null,
                        ];

                        db.query(
                            bookingInsertQuery,
                            bookingInsertValues,
                            (bookingInsertErr) => {
                                if (bookingInsertErr) {
                                    console.error(
                                        "Create booking from quotation error:",
                                        bookingInsertErr
                                    );
                                    return res.status(500).json({
                                        message: "Quotation status updated but failed to create booking",
                                        error: bookingInsertErr.message,
                                    });
                                }

                                return res.status(200).json({
                                    message: "Quotation status updated successfully",
                                    bookingSynced: true,
                                    bookingCreated: true,
                                });
                            }
                        );
                    }
                );
            }
        );
    });
};

// Override the legacy callback implementation above with an atomic approval
// workflow. The quotation status and linked booking now commit or roll back
// together, and booking capacity/time conflicts are checked while locked.
exports.updateQuotationStatus = async (req, res) => {
    const { id } = req.params;
    const requestedStatus = String(req.body?.status || "").trim();
    const normalizedRequestedStatus = normalizeStatus(requestedStatus);
    const allowedStatuses = new Map([
        ["pending", "Pending"],
        ["processing", "Processing"],
        ["approved", "Approved"],
        ["confirmed", "Confirmed"],
        ["paid", "Paid"],
        ["upcoming", "Upcoming"],
        ["ongoing", "Ongoing"],
        ["completed", "Completed"],
        ["rejected", "Rejected"],
        ["cancelled", "Cancelled"],
        ["canceled", "Cancelled"],
    ]);

    if (!isAdminUser(req)) {
        return res.status(403).json({ message: "Admin access only." });
    }

    if (!allowedStatuses.has(normalizedRequestedStatus)) {
        return res.status(400).json({ message: "Invalid quotation status." });
    }

    const finalStatus = allowedStatuses.get(normalizedRequestedStatus);
    let connection;
    let approvedBooking = null;
    let bookingCreated = false;

    try {
        connection = await db.promise().getConnection();
        await connection.beginTransaction();

        const [quotationRows] = await connection.query(
            `SELECT * FROM quotations WHERE id = ? LIMIT 1 FOR UPDATE`,
            [id]
        );

        if (quotationRows.length === 0) {
            const error = new Error("Quotation not found");
            error.statusCode = 404;
            throw error;
        }

        const quotation = quotationRows[0];
        const createsBooking = shouldCreateBooking(finalStatus);

        if (normalizedRequestedStatus === "completed") {
            const currentPayments = normalizePaymentRecords(safeJsonParse(quotation.payments));
            const currentPaymentSummary = summarizePayments(
                currentPayments,
                quotation.estimated_total
            );

            if (currentPaymentSummary.status !== "paid") {
                const error = new Error(
                    "Complete the payment and issue its receipt before marking the event completed."
                );
                error.statusCode = 409;
                throw error;
            }
        }

        if (createsBooking && isPastDateValue(quotation.preferred_date)) {
            const error = new Error(
                "This quotation has a past event date and cannot be approved as a booking."
            );
            error.statusCode = 400;
            throw error;
        }

        const [existingBookingRows] = await connection.query(
            `SELECT * FROM bookings WHERE quotation_id = ? LIMIT 1 FOR UPDATE`,
            [quotation.id]
        );
        const existingBooking = existingBookingRows[0] || null;

        if (createsBooking && !existingBooking) {
            const [sameDayBookings] = await connection.query(
                `
                    SELECT id, event_time, event_end_time
                    FROM bookings
                    WHERE DATE(event_date) = DATE(?)
                      AND LOWER(COALESCE(booking_status, '')) NOT IN
                          ('cancelled', 'canceled', 'rejected')
                    FOR UPDATE
                `,
                [quotation.preferred_date]
            );

            if (sameDayBookings.length >= 5) {
                const error = new Error(
                    "This event date is fully booked. Choose another date before approving."
                );
                error.statusCode = 409;
                throw error;
            }

            const startTime = quotation.event_start_time || quotation.event_time || null;
            const endTime = quotation.event_end_time || null;
            const hasTimeConflict = sameDayBookings.some((booking) => {
                const bookedStart = booking.event_time || null;
                const bookedEnd = booking.event_end_time || null;

                if (!startTime || !bookedStart) return false;
                if (startTime === bookedStart) return true;
                if (!endTime || !bookedEnd) return false;

                return startTime < bookedEnd && endTime > bookedStart;
            });

            if (hasTimeConflict) {
                const error = new Error(
                    "Another active booking overlaps this event time."
                );
                error.statusCode = 409;
                throw error;
            }

            const notesParts = [];
            const parsedAddOns = safeJsonParse(quotation.add_ons);

            if (quotation.classic_menu) {
                notesParts.push(`Classic Menu: ${quotation.classic_menu}`);
            }
            if (parsedAddOns.length) {
                notesParts.push(`Add-ons: ${parsedAddOns.join(", ")}`);
            }
            if (quotation.theme_preference) {
                notesParts.push(`Theme Preference: ${quotation.theme_preference}`);
            }
            if (quotation.special_requests) {
                notesParts.push(`Special Requests: ${quotation.special_requests}`);
            }
            notesParts.push(
                `Quotation ID: ${
                    quotation.tracking_code ||
                    `Q${String(quotation.id).padStart(5, "0")}`
                }`
            );

            const bookingCode = await generateUniqueCode(connection, {
                table: "bookings",
                column: "booking_code",
                prefix: "BK",
                digits: 10,
            });
            const [bookingResult] = await connection.query(
                `
                    INSERT INTO bookings
                    (
                        booking_code, quotation_id, client_name, client_email, contact_number,
                        event_type, package_name, event_date, event_time,
                        event_end_time, venue, guests, total_price,
                        payment_status, booking_status, notes, approved_at, completed_at
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), ?)
                `,
                [
                    bookingCode,
                    quotation.id,
                    quotation.full_name || quotation.owner_name || "Client",
                    quotation.email || quotation.owner_email || null,
                    quotation.contact_number || null,
                    quotation.event_type || null,
                    quotation.package_type || null,
                    quotation.preferred_date,
                    startTime,
                    endTime,
                    quotation.venue,
                    Number(quotation.guests || 0),
                    Number(quotation.estimated_total || 0),
                    normalizedRequestedStatus === "paid" ? "paid" : "pending",
                    finalStatus,
                    notesParts.join(" | ") || null,
                    normalizedRequestedStatus === "completed" ? new Date() : null,
                ]
            );

            approvedBooking = {
                id: bookingResult.insertId,
                booking_code: bookingCode,
                client_name: quotation.full_name || quotation.owner_name || "Client",
                client_email: quotation.email || quotation.owner_email || null,
                event_type: quotation.event_type,
                package_name: quotation.package_type,
                event_date: quotation.preferred_date,
                event_time: startTime,
                venue: quotation.venue,
                guests: quotation.guests,
                total_price: quotation.estimated_total,
            };
            bookingCreated = true;
        } else if (existingBooking) {
            await connection.query(
                `
                    UPDATE bookings
                    SET
                        booking_status = ?,
                        payment_status = CASE
                            WHEN ? = 'Paid' THEN 'paid'
                            ELSE payment_status
                        END,
                        approved_at = CASE
                            WHEN LOWER(?) IN ('approved','confirmed','paid','upcoming','ongoing','completed')
                            THEN COALESCE(approved_at, NOW()) ELSE approved_at END,
                        completed_at = CASE
                            WHEN LOWER(?) = 'completed' THEN COALESCE(completed_at, NOW())
                            ELSE completed_at END
                    WHERE id = ?
                `,
                [finalStatus, finalStatus, finalStatus, finalStatus, existingBooking.id]
            );
        }

        await connection.query(`UPDATE quotations SET status = ? WHERE id = ?`, [
            finalStatus,
            quotation.id,
        ]);

        await recordAuditLog({
            connection,
            req,
            action: "quotation.status_updated",
            entityType: "quotation",
            entityId: quotation.id,
            before: { status: quotation.status },
            after: {
                status: finalStatus,
                bookingCreated,
                bookingId: approvedBooking?.id || existingBooking?.id || null,
            },
        });

        await connection.commit();

        if (approvedBooking) {
            try {
                await sendBookingApprovedEmail(approvedBooking);
            } catch (emailError) {
                console.warn("Booking approval email was not sent:", emailError.message);
            }
        }

        return res.status(200).json({
            message: "Quotation status updated successfully",
            bookingSynced: createsBooking,
            bookingCreated,
        });
    } catch (error) {
        if (connection) {
            await connection.rollback().catch(() => {});
        }

        console.error("Transactional quotation status update error:", error);
        return res.status(error.statusCode || 500).json({
            message: error.message || "Failed to update quotation status",
        });
    } finally {
        connection?.release();
    }
};

exports.trackQuotation = async (req, res) => {
    const { email, id } = req.query;

    if (!email || !id) {
        return res.status(400).json({ message: "Email and quotation ID are required" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const normalizedId = String(id).trim().toUpperCase();
    const legacyMatch = normalizedId.match(/^Q(\d+)$/);
    const numericId = legacyMatch
        ? legacyMatch[1].replace(/^0+/, "") || "0"
        : null;

    if (!/^QT-\d{10}$/.test(normalizedId) && numericId === null) {
        return res.status(400).json({ message: "Invalid quotation ID" });
    }

    try {
        const [results] = await db.promise().query(
            `
                SELECT
                    q.*,
                    COALESCE(q.tracking_code, CONCAT('Q', LPAD(q.id, 5, '0'))) AS displayQuotationId,
                    b.id AS booking_id,
                    b.booking_code,
                    b.booking_status AS linked_booking_status,
                    b.payment_status AS linked_payment_status,
                    b.event_date AS booking_event_date,
                    b.event_time AS booking_event_time,
                    b.event_end_time AS booking_event_end_time,
                    b.venue AS booking_venue,
                    b.guests AS booking_guests,
                    b.total_price AS booking_total_price,
                    b.package_name AS booking_package_name,
                    b.approved_at,
                    b.payment_completed_at,
                    b.receipt_issued_at,
                    b.completed_at
                FROM quotations q
                LEFT JOIN bookings b ON b.quotation_id = q.id
                WHERE LOWER(TRIM(q.email)) = LOWER(TRIM(?))
                  AND (
                      q.tracking_code = ?
                      OR (? IS NOT NULL AND q.id = ?)
                  )
                LIMIT 1
            `,
            [normalizedEmail, normalizedId, numericId, numericId]
        );

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Quotation not found" });
        }

        const quotation = results[0];
        const payments = normalizePaymentRecords(safeJsonParse(quotation.payments));
        const paymentSummary = summarizePayments(payments, quotation.estimated_total);
        const [receiptRows] = await db.promise().query(
            `
                SELECT
                    id, receipt_code AS receiptCode, booking_id AS bookingId,
                    quotation_id AS quotationId, payment_key AS paymentKey,
                    amount, payment_method AS paymentMethod,
                    reference_number AS referenceNumber, issued_at AS issuedAt
                FROM receipts
                WHERE quotation_id = ? AND voided_at IS NULL
                ORDER BY issued_at DESC, id DESC
            `,
            [quotation.id]
        );
        const receipts = receiptRows.map((receipt) => ({
            ...receipt,
            amount: Number(receipt.amount || 0),
        }));
        const booking = quotation.booking_id
            ? {
                id: quotation.booking_id,
                booking_code: quotation.booking_code,
                booking_status: quotation.linked_booking_status || "Approved",
                payment_status: paymentSummary.status,
                event_date: quotation.booking_event_date || quotation.preferred_date,
                event_time: quotation.booking_event_time || quotation.event_time,
                event_end_time: quotation.booking_event_end_time || quotation.event_end_time,
                venue: quotation.booking_venue || quotation.venue,
                guests: quotation.booking_guests ?? quotation.guests,
                total_price: quotation.booking_total_price ?? quotation.estimated_total,
                package_name: quotation.booking_package_name || quotation.package_type,
                approved_at: quotation.approved_at,
                payment_completed_at: quotation.payment_completed_at,
                receipt_issued_at: quotation.receipt_issued_at,
                completed_at: quotation.completed_at,
            }
            : null;
        const lifecycle = buildLifecycle({
            quotationStatus: quotation.status,
            booking,
            paymentSummary,
            receipts,
        });

        return res.status(200).json({
            id: quotation.id,
            quotation_id: quotation.displayQuotationId,
            displayQuotationId: quotation.displayQuotationId,
            fullName: quotation.full_name,
            email: quotation.email,
            owner_email: quotation.email,
            contact_number: quotation.contact_number,
            eventType: quotation.event_type,
            eventDate: quotation.preferred_date,
            eventTime: quotation.event_start_time || quotation.event_time,
            eventEndTime: quotation.event_end_time,
            venue: quotation.venue,
            guests: quotation.guests,
            packageName: quotation.package_type,
            packagePrice: Number(quotation.package_price || 0),
            addOns: safeJsonParse(quotation.add_ons),
            addOnsTotal: Number(quotation.add_ons_total || 0),
            packageInclusions: safeJsonParse(quotation.package_inclusions),
            customInclusionsTotal: Math.max(
                Number(quotation.estimated_total || 0) -
                Number(quotation.package_price || 0) -
                Number(quotation.add_ons_total || 0),
                0
            ),
            totalAmount: Number(quotation.estimated_total || 0),
            status: quotation.status,
            created_at: quotation.created_at,
            payments,
            paymentSummary,
            receipts,
            lifecycle,
            booking: booking
                ? {
                    id: booking.id,
                    bookingCode: booking.booking_code,
                    displayBookingId:
                        booking.booking_code || `B${String(booking.id).padStart(5, "0")}`,
                    status: booking.booking_status,
                    paymentStatus: booking.payment_status,
                    eventDate: booking.event_date,
                    eventTime: booking.event_time,
                    eventEndTime: booking.event_end_time,
                    venue: booking.venue,
                    guests: booking.guests,
                    totalAmount: Number(booking.total_price || 0),
                    packageName: booking.package_name,
                    approvedAt: booking.approved_at,
                    paymentCompletedAt: booking.payment_completed_at,
                    receiptIssuedAt: booking.receipt_issued_at,
                    completedAt: booking.completed_at,
                }
                : null,
        });
    } catch (error) {
        console.error("Track quotation lifecycle error:", error.message);
        return res.status(500).json({ message: "Failed to track quotation and booking" });
    }
};

exports.deleteQuotation = (req, res) => {
    const { id } = req.params;
    const userEmail = getUserEmail(req);
    const admin = isAdminUser(req);

    let fetchQuery = `SELECT * FROM quotations WHERE id = ?`;
    let fetchValues = [id];

    if (!admin) {
        fetchQuery += `
            AND (
                LOWER(COALESCE(owner_email, '')) = ?
                OR LOWER(COALESCE(email, '')) = ?
            )
        `;
        fetchValues.push(userEmail, userEmail);
    }

    fetchQuery += ` LIMIT 1`;

    db.query(fetchQuery, fetchValues, (fetchErr, results) => {
        if (fetchErr) {
            console.error("Fetch quotation before delete error:", fetchErr);
            return res.status(500).json({
                message: "Failed to delete quotation",
                error: fetchErr.message,
            });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Quotation not found" });
        }

        const current = results[0];

        if (!admin && normalizeStatus(current.status) !== "pending") {
            return res.status(403).json({
                message: "Only pending quotations can be deleted.",
            });
        }

        db.query(`DELETE FROM quotations WHERE id = ?`, [id], (err, result) => {
            if (err) {
                console.error("Delete quotation error:", err);
                return res.status(500).json({
                    message: "Failed to delete quotation",
                    error: err.message,
                });
            }

            if (!result || result.affectedRows === 0) {
                return res.status(404).json({ message: "Quotation not found" });
            }

            return res.status(200).json({
                message: "Quotation deleted successfully",
            });
        });
    });
};

// Reused by the data-repair migration so historical totals follow the same
// server-side pricing rules as new and edited quotations.
exports.computeQuotationPricing = computeQuotationPricing;
