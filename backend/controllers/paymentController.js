const db = require("../config/db");
const { recordAuditLog } = require("../utils/auditLogger");

exports.getPayments = (req, res) => {
    db.query("SELECT * FROM payments ORDER BY id DESC", (err, results) => {
        if (err) {
            console.error("Get payments error:", err);
            return res.status(500).json({
                message: "Failed to fetch payments",
                error: err.message,
            });
        }

        return res.status(200).json(results);
    });
};

exports.getPaymentById = (req, res) => {
    const { id } = req.params;

    db.query("SELECT * FROM payments WHERE id = ? LIMIT 1", [id], (err, results) => {
        if (err) {
            console.error("Get payment by id error:", err);
            return res.status(500).json({
                message: "Failed to fetch payment",
                error: err.message,
            });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ message: "Payment not found" });
        }

        return res.status(200).json(results[0]);
    });
};

exports.createPayment = (req, res) => {
    const {
        booking_id,
        client_name,
        client_email,
        amount,
        payment_method,
        payment_status,
        reference_number,
        notes,
    } = req.body;

    if (!client_name || !client_email || amount === undefined || amount === null || amount === "") {
        return res.status(400).json({
            message: "client_name, client_email, and amount are required",
        });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
        return res.status(400).json({
            message: "amount must be a valid number",
        });
    }

    const query = `
        INSERT INTO payments
        (
            booking_id,
            client_name,
            client_email,
            amount,
            payment_method,
            payment_status,
            reference_number,
            notes
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
        booking_id || null,
        client_name,
        client_email,
        numericAmount,
        payment_method || null,
        payment_status || "pending",
        reference_number || null,
        notes || null,
    ];

    db.query(query, values, async (err, result) => {
        if (err) {
            console.error("Create payment error:", err);
            return res.status(500).json({
                message: "Failed to create payment",
                error: err.message,
            });
        }

        await recordAuditLog({
            req,
            action: "payment.created",
            entityType: "payment",
            entityId: result.insertId,
            after: { bookingId: booking_id, amount: numericAmount, status: payment_status || "pending" },
        });

        return res.status(201).json({
            message: "Payment created successfully",
            id: result.insertId,
        });
    });
};

exports.updatePayment = (req, res) => {
    const { id } = req.params;
    const {
        booking_id,
        client_name,
        client_email,
        amount,
        payment_method,
        payment_status,
        reference_number,
        notes,
    } = req.body;

    if (!client_name || !client_email || amount === undefined || amount === null || amount === "") {
        return res.status(400).json({
            message: "client_name, client_email, and amount are required",
        });
    }

    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount) || numericAmount < 0) {
        return res.status(400).json({
            message: "amount must be a valid number",
        });
    }

    const query = `
        UPDATE payments
        SET
            booking_id = ?,
            client_name = ?,
            client_email = ?,
            amount = ?,
            payment_method = ?,
            payment_status = ?,
            reference_number = ?,
            notes = ?
        WHERE id = ?
    `;

    const values = [
        booking_id || null,
        client_name,
        client_email,
        numericAmount,
        payment_method || null,
        payment_status || "pending",
        reference_number || null,
        notes || null,
        id,
    ];

    db.query(query, values, async (err, result) => {
        if (err) {
            console.error("Update payment error:", err);
            return res.status(500).json({
                message: "Failed to update payment",
                error: err.message,
            });
        }

        if (!result || result.affectedRows === 0) {
            return res.status(404).json({ message: "Payment not found" });
        }

        await recordAuditLog({
            req,
            action: "payment.updated",
            entityType: "payment",
            entityId: id,
            after: { bookingId: booking_id, amount: numericAmount, status: payment_status || "pending" },
        });

        return res.status(200).json({ message: "Payment updated successfully" });
    });
};

exports.deletePayment = (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM payments WHERE id = ?", [id], async (err, result) => {
        if (err) {
            console.error("Delete payment error:", err);
            return res.status(500).json({
                message: "Failed to delete payment",
                error: err.message,
            });
        }

        if (!result || result.affectedRows === 0) {
            return res.status(404).json({ message: "Payment not found" });
        }

        await recordAuditLog({
            req,
            action: "payment.deleted",
            entityType: "payment",
            entityId: id,
        });

        return res.status(200).json({ message: "Payment deleted successfully" });
    });
};
