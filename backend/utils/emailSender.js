const nodemailer = require("nodemailer");
const db = require("../config/db");

function escapeHtml(value) {
    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function formatCurrency(value) {
    return `₱${Number(value || 0).toLocaleString("en-PH", {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    })}`;
}

function getMailTransporter() {
    const emailUser = String(process.env.EMAIL_USER || "").trim();
    const emailPass = String(process.env.EMAIL_PASS || "")
        .replace(/\s+/g, "")
        .trim();

    if (!emailUser || !emailPass) {
        throw new Error("Missing EMAIL_USER or EMAIL_PASS in .env");
    }

    return nodemailer.createTransport({
        service: "gmail",
        auth: { user: emailUser, pass: emailPass },
    });
}

async function sendViaAppsScript({ to, subject, html }) {
    const url = String(process.env.MAIL_SCRIPT_URL || "").trim();
    const secret = String(process.env.MAIL_SCRIPT_SECRET || "").trim();

    if (!url || !secret) return false;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ secret, to, subject, html }),
            signal: controller.signal,
        });
        const result = await response.json().catch(() => ({}));

        if (!response.ok || result.success === false) {
            throw new Error(result.message || "Google Apps Script email failed.");
        }

        return true;
    } finally {
        clearTimeout(timer);
    }
}

async function sendConfiguredEmail({ to, subject, html }) {
    if (await sendViaAppsScript({ to, subject, html })) return;

    const transporter = getMailTransporter();
    await transporter.sendMail({
        from: `"Ebit's Catering" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
    });
}

async function recordEmailDelivery({
    recipient,
    subject,
    template,
    referenceType,
    referenceId,
    status,
    error = null,
    payload,
}) {
    try {
        await db.promise().query(
            `
                INSERT INTO email_deliveries
                (
                    recipient, subject, template, reference_type, reference_id,
                    status, last_error, payload, sent_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            `,
            [
                recipient,
                subject,
                template,
                referenceType || null,
                referenceId != null ? String(referenceId) : null,
                status,
                error?.message || null,
                JSON.stringify(payload || {}),
                status === "sent" ? new Date() : null,
            ]
        );
    } catch (logError) {
        console.warn("Email delivery log was not recorded:", logError.message);
    }
}

async function deliverTrackedEmail({
    to,
    subject,
    html,
    template,
    referenceType,
    referenceId,
    payload,
}) {
    try {
        await sendConfiguredEmail({ to, subject, html });
        await recordEmailDelivery({
            recipient: to,
            subject,
            template,
            referenceType,
            referenceId,
            status: "sent",
            payload,
        });
    } catch (error) {
        await recordEmailDelivery({
            recipient: to,
            subject,
            template,
            referenceType,
            referenceId,
            status: "failed",
            error,
            payload,
        });
        throw error;
    }
}

async function sendBookingApprovedEmail(booking) {
    const clientEmail = String(booking.client_email || "").trim().toLowerCase();

    if (!clientEmail) throw new Error("Booking has no client_email");

    const subject = "Your Booking Has Been Approved";
    const html = `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#222;">
            <h2 style="color:#0f4d3c;">Booking Approved!</h2>
            <p>Hello ${escapeHtml(booking.client_name || "Client")},</p>
            <p>Your booking request has been approved by Ebit's Catering.</p>
            <p><b>Booking ID:</b> ${escapeHtml(booking.id)}</p>
            <p><b>Event Type:</b> ${escapeHtml(booking.event_type || "N/A")}</p>
            <p><b>Package:</b> ${escapeHtml(booking.package_name || "N/A")}</p>
            <p><b>Event Date:</b> ${escapeHtml(booking.event_date || "N/A")}</p>
            <p><b>Event Time:</b> ${escapeHtml(booking.event_time || "N/A")}</p>
            <p><b>Venue:</b> ${escapeHtml(booking.venue || "N/A")}</p>
            <p><b>Guests:</b> ${escapeHtml(booking.guests || "N/A")}</p>
            <p><b>Total:</b> ${formatCurrency(booking.total_price)}</p>
        </div>
    `;

    return deliverTrackedEmail({
        to: clientEmail,
        subject,
        html,
        template: "booking_approved",
        referenceType: "booking",
        referenceId: booking.id,
        payload: booking,
    });
}

async function sendQuotationSubmittedEmail(quotation) {
    const clientEmail = String(quotation.clientEmail || "").trim().toLowerCase();

    if (!clientEmail) throw new Error("Quotation has no client email.");

    const frontendUrl = String(
        process.env.FRONTEND_URL || "http://localhost:5173"
    ).replace(/\/+$/, "");
    const trackingUrl = `${frontendUrl}/track-quotation?email=${encodeURIComponent(
        clientEmail
    )}&id=${encodeURIComponent(quotation.trackingCode)}`;
    const subject = `Quotation Request Received — ${quotation.trackingCode}`;
    const html = `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;max-width:640px;margin:0 auto;background:#f7f4ee;padding:24px;">
            <div style="background:#0f4d3c;color:#fff;padding:24px;border-radius:18px 18px 0 0;">
                <h1 style="margin:0;font-size:26px;">Ebit's Catering</h1>
                <p style="margin:8px 0 0;color:#f5d56a;">Quotation Request Received</p>
            </div>
            <div style="background:#fff;padding:26px;border:1px solid #e5e7eb;border-top:0;border-radius:0 0 18px 18px;">
                <p>Hello ${escapeHtml(quotation.clientName || "Client")},</p>
                <p>Your quotation request has been recorded and is ready for admin review.</p>
                <div style="background:#eef8f4;border-radius:14px;padding:18px;margin:22px 0;">
                    <div style="font-size:12px;color:#64748b;text-transform:uppercase;letter-spacing:.12em;">Your Quotation ID</div>
                    <div style="font-size:28px;font-weight:800;color:#0f4d3c;margin-top:4px;">${escapeHtml(quotation.trackingCode)}</div>
                </div>
                <p><b>Event Type:</b> ${escapeHtml(quotation.eventType || "N/A")}</p>
                <p><b>Event Date:</b> ${escapeHtml(quotation.eventDate || "N/A")}</p>
                <p><b>Package:</b> ${escapeHtml(quotation.packageName || "N/A")}</p>
                <p><b>Guests:</b> ${escapeHtml(quotation.guests || "N/A")}</p>
                <p><b>Estimated Total:</b> ${formatCurrency(quotation.estimatedTotal)}</p>
                <p style="margin:28px 0;"><a href="${escapeHtml(trackingUrl)}" style="display:inline-block;background:#0f4d3c;color:#fff;text-decoration:none;font-weight:700;padding:13px 20px;border-radius:12px;">Track My Quotation</a></p>
                <p style="font-size:13px;color:#64748b;">Keep this email and use the same email address together with your quotation ID when tracking.</p>
            </div>
        </div>
    `;

    return deliverTrackedEmail({
        to: clientEmail,
        subject,
        html,
        template: "quotation_submitted",
        referenceType: "quotation",
        referenceId: quotation.trackingCode,
        payload: quotation,
    });
}

async function sendEmailVerificationCode({ email, code }) {
    const subject = "Verify Your Email for Ebit's Catering";
    const html = `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1f2937;max-width:600px;margin:auto;">
            <h2 style="color:#0f4d3c;">Verify your email</h2>
            <p>Use this verification code to continue your quotation request:</p>
            <div style="font-size:32px;font-weight:800;letter-spacing:8px;color:#0f4d3c;background:#eef8f4;padding:18px;border-radius:14px;text-align:center;">${escapeHtml(code)}</div>
            <p>This code expires in 10 minutes. Do not share it with anyone.</p>
        </div>
    `;

    return deliverTrackedEmail({
        to: email,
        subject,
        html,
        template: "email_verification",
        referenceType: "email",
        referenceId: email,
        payload: { email },
    });
}

async function retryEmailDelivery(delivery) {
    const payload =
        typeof delivery.payload === "string"
            ? JSON.parse(delivery.payload || "{}")
            : delivery.payload || {};

    if (delivery.template === "quotation_submitted") {
        return sendQuotationSubmittedEmail(payload);
    }
    if (delivery.template === "booking_approved") {
        return sendBookingApprovedEmail(payload);
    }

    throw new Error("This email template cannot be retried automatically.");
}

module.exports = {
    sendBookingApprovedEmail,
    sendQuotationSubmittedEmail,
    sendEmailVerificationCode,
    retryEmailDelivery,
};
