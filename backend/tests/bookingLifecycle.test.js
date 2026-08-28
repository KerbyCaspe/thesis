const {
    buildLifecycle,
    normalizePaymentRecords,
    summarizePayments,
} = require("../utils/bookingLifecycle");

describe("Booking lifecycle", () => {
    it("keeps payment active until the booking is fully paid", () => {
        const payments = normalizePaymentRecords([{ amount: 2000 }]);
        const paymentSummary = summarizePayments(payments, 10000);
        const lifecycle = buildLifecycle({
            quotationStatus: "Approved",
            booking: { booking_status: "Approved" },
            paymentSummary,
            receipts: [{ receiptCode: "RCPT-000000000001" }],
        });

        expect(paymentSummary.status).toBe("partial");
        expect(paymentSummary.balance).toBe(8000);
        expect(lifecycle.currentStage).toBe("payment");
        expect(lifecycle.stages[3].detail).toBe("Partial payment recorded");
    });

    it("completes the full six-stage flow for a paid completed event", () => {
        const paymentSummary = summarizePayments([{ amount: 10000 }], 10000);
        const lifecycle = buildLifecycle({
            quotationStatus: "Completed",
            booking: { booking_status: "Completed" },
            paymentSummary,
            receipts: [{ receiptCode: "RCPT-000000000001" }],
        });

        expect(lifecycle.stages.every((stage) => stage.status === "completed")).toBe(true);
    });
});
