const { app, request, db } = require("./setup");
const jwt = require("jsonwebtoken");
const { getJwtSecret } = require("../config/security");

describe("Quotation security and pricing endpoints", () => {
    it("rejects incomplete public quotation payloads before database writes", async () => {
        const response = await request(app)
            .post("/api/quotations")
            .send({ email: "invalid" });

        expect(response.status).toBe(400);
        expect(response.body.message).toBe(
            "Please correct the submitted information."
        );
    });

    it("rejects malformed public tracking IDs", async () => {
        const response = await request(app).get(
            "/api/quotations/track?email=test@example.com&id=123"
        );

        expect(response.status).toBe(400);
    });

    it("serves the database-backed Platinum Debut price", async () => {
        const response = await request(app).get("/api/packages/public");
        const platinum = response.body.find(
            (item) => item.title === "Platinum Debut Package"
        );

        expect(response.status).toBe(200);
        expect(platinum.rawPrice).toBe(120000);
    });

    it("serves all packages to an authenticated administrator", async () => {
        const token = jwt.sign(
            { id: 1, role: "admin", email: "admin@example.com" },
            getJwtSecret(),
            { expiresIn: "5m" }
        );

        const response = await request(app)
            .get("/api/packages")
            .set("Authorization", `Bearer ${token}`);

        expect(response.status).toBe(200);
        expect(Array.isArray(response.body)).toBe(true);
        expect(response.body.length).toBeGreaterThan(0);
    });

    it("returns the accepted booking lifecycle from public quotation tracking", async () => {
        const response = await request(app).get(
            "/api/quotations/track?email=caspekerby969%40gmail.com&id=QT-3051544963"
        );

        expect(response.status).toBe(200);
        expect(response.body.booking.displayBookingId).toMatch(/^BK-\d{10}$/);
        expect(response.body.lifecycle.stages.map((stage) => stage.label)).toEqual([
            "Quotation",
            "Approval",
            "Booking",
            "Payment",
            "Receipt",
            "Completed Event",
        ]);
        expect(response.body.paymentSummary.total).toBe(137000);
    });

    it("records a full payment, generates a receipt, and completes the lifecycle", async () => {
        const uniqueDigits = String(Date.now()).slice(-10);
        const trackingCode = `QT-${uniqueDigits}`;
        const bookingCode = `BK-${uniqueDigits}`;
        const email = `flow-${uniqueDigits}@example.com`;
        const localToday = new Date();
        const eventDate = [
            localToday.getFullYear(),
            String(localToday.getMonth() + 1).padStart(2, "0"),
            String(localToday.getDate()).padStart(2, "0"),
        ].join("-");
        let quotationId;
        let bookingId;

        try {
            const [quotationResult] = await db.promise().query(
                `
                    INSERT INTO quotations
                        (
                            tracking_code, owner_email, owner_name, full_name, email,
                            event_type, preferred_date, event_time, venue, guests,
                            package_type, add_ons, package_inclusions, status, payments
                        )
                    VALUES (?, ?, 'Lifecycle Client', 'Lifecycle Client', ?,
                            'Wedding', ?, '10:00:00', 'Test Venue', 100,
                            'Basic Wedding Package', '[]', '[]', 'Approved', '[]')
                `,
                [trackingCode, email, email, eventDate]
            );
            quotationId = quotationResult.insertId;

            const [bookingResult] = await db.promise().query(
                `
                    INSERT INTO bookings
                        (
                            booking_code, quotation_id, client_name, client_email,
                            event_type, package_name, event_date, event_time, venue,
                            guests, total_price, payment_status, booking_status, approved_at
                        )
                    VALUES (?, ?, 'Lifecycle Client', ?, 'Wedding',
                            'Basic Wedding Package', ?, '10:00:00', 'Test Venue',
                            100, 58000, 'unpaid', 'Approved', NOW())
                `,
                [bookingCode, quotationId, email, eventDate]
            );
            bookingId = bookingResult.insertId;

            const token = jwt.sign(
                { id: 1, role: "admin", email: "admin@example.com" },
                getJwtSecret(),
                { expiresIn: "5m" }
            );
            const paymentResponse = await request(app)
                .put(`/api/quotations/${quotationId}`)
                .set("Authorization", `Bearer ${token}`)
                .send({
                    payments: [{
                        amount: 58000,
                        paymentMethod: "Cash",
                        referenceNumber: `TEST-${uniqueDigits}`,
                    }],
                });

            expect(paymentResponse.status).toBe(200);
            expect(paymentResponse.body.paymentSummary.status).toBe("paid");
            expect(paymentResponse.body.receipts[0].receiptCode).toMatch(/^RCPT-\d{12}$/);

            const completionResponse = await request(app)
                .put(`/api/quotations/${quotationId}/status`)
                .set("Authorization", `Bearer ${token}`)
                .send({ status: "Completed" });
            expect(completionResponse.status).toBe(200);

            const trackingResponse = await request(app).get(
                `/api/quotations/track?email=${encodeURIComponent(email)}&id=${trackingCode}`
            );
            expect(trackingResponse.status).toBe(200);
            expect(trackingResponse.body.receipts).toHaveLength(1);
            expect(
                trackingResponse.body.lifecycle.stages.every(
                    (stage) => stage.status === "completed"
                )
            ).toBe(true);
        } finally {
            if (quotationId) {
                await db.promise().query(`DELETE FROM receipts WHERE quotation_id = ?`, [quotationId]);
                await db.promise().query(
                    `DELETE FROM audit_logs WHERE entity_type = 'quotation' AND entity_id = ?`,
                    [quotationId]
                );
            }
            if (bookingId) {
                await db.promise().query(`DELETE FROM bookings WHERE id = ?`, [bookingId]);
            }
            if (quotationId) {
                await db.promise().query(`DELETE FROM quotations WHERE id = ?`, [quotationId]);
            }
        }
    });
});
