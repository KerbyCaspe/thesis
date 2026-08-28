const crypto = require("crypto");

function normalizeStatus(value) {
    return String(value || "").trim().toLowerCase();
}

function randomNumericCode(prefix, digits = 10) {
    const maximum = 10 ** digits;
    const value = crypto.randomInt(0, maximum);
    return `${prefix}-${String(value).padStart(digits, "0")}`;
}

async function generateUniqueCode(connection, { table, column, prefix, digits = 10 }) {
    for (let attempt = 0; attempt < 20; attempt += 1) {
        const code = randomNumericCode(prefix, digits);
        const [rows] = await connection.query(
            `SELECT 1 FROM \`${table}\` WHERE \`${column}\` = ? LIMIT 1`,
            [code]
        );

        if (rows.length === 0) return code;
    }

    throw new Error(`Unable to generate a unique ${prefix} code.`);
}

function getPaymentAmount(payment) {
    const value = Number(
        payment?.amount ?? payment?.paymentAmount ?? payment?.payment_amount ?? 0
    );
    return Number.isFinite(value) ? value : 0;
}

function getPaymentKey(payment, index = 0) {
    return String(
        payment?.paymentKey ||
        payment?.paymentId ||
        payment?.payment_id ||
        payment?.id ||
        payment?.referenceNumber ||
        payment?.reference_number ||
        `payment-${index + 1}`
    ).slice(0, 120);
}

function normalizePaymentRecords(payments) {
    if (!Array.isArray(payments)) return [];

    return payments.map((payment, index) => {
        const amount = getPaymentAmount(payment);
        const paymentId = String(
            payment?.paymentId ||
            payment?.payment_id ||
            payment?.id ||
            `PAY-${crypto.randomUUID().replace(/-/g, "").slice(0, 12).toUpperCase()}`
        );

        return {
            ...payment,
            id: payment?.id || paymentId,
            paymentId,
            paymentKey: getPaymentKey({ ...payment, paymentId }, index),
            amount,
            paymentAmount: amount,
            paymentMethod:
                payment?.paymentMethod || payment?.payment_method || "Manual Admin Entry",
            referenceNumber:
                payment?.referenceNumber || payment?.reference_number || paymentId,
            createdAt:
                payment?.createdAt || payment?.created_at || new Date().toISOString(),
        };
    });
}

function summarizePayments(payments, totalAmount) {
    const total = Math.max(Number(totalAmount || 0), 0);
    const rawPaid = (Array.isArray(payments) ? payments : []).reduce(
        (sum, payment) => sum + Math.max(getPaymentAmount(payment), 0),
        0
    );
    const paid = Math.min(rawPaid, total);
    const balance = Math.max(total - paid, 0);

    let status = "unpaid";
    if (paid > 0 && balance > 0) status = "partial";
    if (total > 0 && balance === 0) status = "paid";

    return { total, paid, balance, status, rawPaid };
}

async function syncPaymentReceipts({ connection, quotation, booking, payments }) {
    const activeKeys = [];

    for (let index = 0; index < payments.length; index += 1) {
        const payment = payments[index];
        const amount = getPaymentAmount(payment);
        if (amount <= 0) continue;

        const paymentKey = getPaymentKey(payment, index);
        activeKeys.push(paymentKey);

        const [existingRows] = await connection.query(
            `SELECT id, receipt_code FROM receipts WHERE quotation_id = ? AND payment_key = ? LIMIT 1`,
            [quotation.id, paymentKey]
        );

        const receiptCode = existingRows[0]?.receipt_code || await generateUniqueCode(connection, {
            table: "receipts",
            column: "receipt_code",
            prefix: "RCPT",
            digits: 12,
        });

        await connection.query(
            `
                INSERT INTO receipts
                    (
                        receipt_code, booking_id, quotation_id, payment_key,
                        client_name, client_email, amount, payment_method,
                        reference_number, issued_at, voided_at
                    )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
                ON DUPLICATE KEY UPDATE
                    booking_id = VALUES(booking_id),
                    client_name = VALUES(client_name),
                    client_email = VALUES(client_email),
                    amount = VALUES(amount),
                    payment_method = VALUES(payment_method),
                    reference_number = VALUES(reference_number),
                    issued_at = VALUES(issued_at),
                    voided_at = NULL
            `,
            [
                receiptCode,
                booking?.id || null,
                quotation.id,
                paymentKey,
                quotation.full_name || quotation.owner_name || booking?.client_name || "Client",
                quotation.email || quotation.owner_email || booking?.client_email || null,
                amount,
                payment.paymentMethod || "Manual Admin Entry",
                payment.referenceNumber || payment.paymentId || null,
                payment.createdAt ? new Date(payment.createdAt) : new Date(),
            ]
        );
    }

    if (activeKeys.length === 0) {
        await connection.query(
            `UPDATE receipts SET voided_at = NOW() WHERE quotation_id = ? AND voided_at IS NULL`,
            [quotation.id]
        );
    } else {
        const placeholders = activeKeys.map(() => "?").join(", ");
        await connection.query(
            `
                UPDATE receipts
                SET voided_at = NOW()
                WHERE quotation_id = ?
                  AND voided_at IS NULL
                  AND payment_key NOT IN (${placeholders})
            `,
            [quotation.id, ...activeKeys]
        );
    }

    const [receiptRows] = await connection.query(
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

    return receiptRows;
}

function buildLifecycle({ quotationStatus, booking, paymentSummary, receipts }) {
    const quotationNormalized = normalizeStatus(quotationStatus);
    const bookingNormalized = normalizeStatus(booking?.booking_status || booking?.status);
    const acceptedStatuses = [
        "approved",
        "confirmed",
        "paid",
        "upcoming",
        "ongoing",
        "completed",
    ];
    const approvalComplete = acceptedStatuses.includes(quotationNormalized);
    const bookingComplete = Boolean(booking);
    const paymentComplete = paymentSummary.status === "paid";
    const paymentStarted = paymentSummary.paid > 0;
    const receiptComplete = paymentComplete && receipts.length > 0;
    const eventComplete =
        bookingNormalized === "completed" || quotationNormalized === "completed";

    const completed = [
        true,
        approvalComplete,
        bookingComplete,
        paymentComplete,
        receiptComplete,
        eventComplete,
    ];
    const labels = [
        "Quotation",
        "Approval",
        "Booking",
        "Payment",
        "Receipt",
        "Completed Event",
    ];
    const stages = labels.map((label, index) => ({
        key: label.toLowerCase().replace(/\s+/g, "_"),
        label,
        status: completed[index]
            ? "completed"
            : completed.slice(0, index).every(Boolean)
                ? "active"
                : "pending",
    }));

    if (paymentStarted && !paymentComplete) {
        stages[3].detail = "Partial payment recorded";
    }

    return {
        currentStage: stages.find((stage) => stage.status === "active")?.key || "completed_event",
        stages,
    };
}

module.exports = {
    buildLifecycle,
    generateUniqueCode,
    normalizePaymentRecords,
    summarizePayments,
    syncPaymentReceipts,
};
