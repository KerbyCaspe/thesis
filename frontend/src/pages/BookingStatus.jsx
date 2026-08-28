import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
    ArrowLeft,
    BadgeCheck,
    CalendarCheck2,
    CalendarDays,
    Check,
    Clock3,
    CreditCard,
    FileText,
    Loader2,
    MapPin,
    Package,
    PartyPopper,
    Printer,
    ReceiptText,
    Search,
    Users,
    Wallet,
} from "lucide-react";

function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL?.trim();
    if (!envUrl) return "http://localhost:8080/api";
    const cleaned = envUrl.replace(/\/+$/, "");
    return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = getApiBaseUrl();
const stageIcons = [FileText, BadgeCheck, CalendarCheck2, CreditCard, ReceiptText, PartyPopper];

function formatCurrency(value) {
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        maximumFractionDigits: 2,
    }).format(Number(value || 0));
}

function formatDate(value, includeTime = false) {
    if (!value) return "Not recorded yet";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
        ...(includeTime ? { hour: "numeric", minute: "2-digit" } : {}),
    });
}

function formatTime(value) {
    if (!value) return "Time to be confirmed";
    const [hour = "0", minute = "0"] = String(value).split(":");
    return new Date(2000, 0, 1, Number(hour), Number(minute)).toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function escapeHtml(value) {
    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");
}

function printReceipt(receipt, record) {
    const printWindow = window.open("", "_blank", "width=900,height=760");
    if (!printWindow) {
        window.alert("Please allow pop-ups to print the receipt.");
        return;
    }

    const booking = record.booking || {};
    const payment = record.paymentSummary || {};
    const rows = [
        ["Package", record.packageName || "Catering package", record.packagePrice],
        ["Add-ons", (record.addOns || []).join(", ") || "None", record.addOnsTotal],
        ["Custom inclusions", (record.packageInclusions || []).join(", ") || "None", record.customInclusionsTotal],
    ];

    printWindow.document.write(`<!doctype html>
        <html><head><title>${escapeHtml(receipt.receiptCode)}</title>
        <style>
            *{box-sizing:border-box}body{font-family:Arial,sans-serif;color:#102a23;margin:0;padding:36px;background:#f4f2ea}
            .paper{max-width:760px;margin:auto;background:white;padding:42px;border:1px solid #d9e3de;border-radius:18px}
            .head{display:flex;justify-content:space-between;gap:20px;border-bottom:3px solid #0f6b50;padding-bottom:20px}
            h1{margin:0;color:#0f4d3c;font-size:28px}.muted{color:#667a73;font-size:13px}.code{font-size:20px;font-weight:800;color:#0f6b50}
            .grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin:24px 0}.box{background:#f6faf8;padding:14px;border-radius:10px}
            table{width:100%;border-collapse:collapse;margin-top:20px}th,td{text-align:left;padding:12px;border-bottom:1px solid #e2e8e5}th{background:#eef7f3}
            .right{text-align:right}.total{font-weight:800;color:#0f6b50}.paid{margin-top:24px;padding:20px;background:#0f6b50;color:#fff;border-radius:12px;display:flex;justify-content:space-between;font-size:20px;font-weight:800}
            .footer{margin-top:28px;text-align:center;color:#667a73;font-size:12px}@media print{body{background:white;padding:0}.paper{border:0}}
        </style></head><body><div class="paper">
            <div class="head"><div><h1>Ebit's Catering and Services</h1><p class="muted">Payment Acknowledgement Receipt</p></div><div class="right"><div class="muted">RECEIPT NUMBER</div><div class="code">${escapeHtml(receipt.receiptCode)}</div><div class="muted">${escapeHtml(formatDate(receipt.issuedAt, true))}</div></div></div>
            <div class="grid">
                <div class="box"><div class="muted">RECEIVED FROM</div><strong>${escapeHtml(record.fullName)}</strong><div>${escapeHtml(record.email)}</div></div>
                <div class="box"><div class="muted">BOOKING / QUOTATION</div><strong>${escapeHtml(booking.displayBookingId)}</strong><div>${escapeHtml(record.displayQuotationId)}</div></div>
                <div class="box"><div class="muted">PAYMENT METHOD</div><strong>${escapeHtml(receipt.paymentMethod || "Manual payment")}</strong></div>
                <div class="box"><div class="muted">REFERENCE NUMBER</div><strong>${escapeHtml(receipt.referenceNumber || "—")}</strong></div>
            </div>
            <table><thead><tr><th>Description</th><th>Details</th><th class="right">Amount</th></tr></thead><tbody>
                ${rows.map(([label, detail, amount]) => `<tr><td>${escapeHtml(label)}</td><td>${escapeHtml(detail)}</td><td class="right">${escapeHtml(formatCurrency(amount))}</td></tr>`).join("")}
            </tbody></table>
            <div class="grid"><div class="box"><div class="muted">BOOKING TOTAL</div><strong>${escapeHtml(formatCurrency(record.totalAmount))}</strong></div><div class="box"><div class="muted">BOOKING CODE</div><strong>${escapeHtml(booking.displayBookingId)}</strong></div></div>
            <div class="paid"><span>Payment Received</span><span>${escapeHtml(formatCurrency(receipt.amount))}</span></div>
            <div class="grid"><div class="box"><div class="muted">TOTAL PAID TO DATE</div><strong>${escapeHtml(formatCurrency(payment.paid))}</strong></div><div class="box"><div class="muted">REMAINING BALANCE</div><strong>${escapeHtml(formatCurrency(payment.balance))}</strong></div></div>
            <p class="footer">System-generated payment acknowledgement. Keep this receipt number for your records.</p>
        </div><script>window.onload=()=>window.print();</script></body></html>`);
    printWindow.document.close();
}

function BookingStatus() {
    const [searchParams, setSearchParams] = useSearchParams();
    const [form, setForm] = useState({
        email: searchParams.get("email") || "",
        quotationId: searchParams.get("id") || "",
    });
    const [record, setRecord] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchBooking = async (email, quotationId, updateUrl = false) => {
        setLoading(true);
        setError("");
        setRecord(null);

        try {
            const response = await fetch(
                `${API_BASE_URL}/quotations/track?email=${encodeURIComponent(email.trim())}&id=${encodeURIComponent(quotationId.trim())}`
            );
            const data = await response.json().catch(() => ({}));
            if (!response.ok) throw new Error(data.message || "Booking not found.");
            if (!data.booking) {
                throw new Error("This quotation has not been approved as a booking yet.");
            }
            setRecord(data);
            if (updateUrl) setSearchParams({ email: email.trim(), id: quotationId.trim() });
        } catch (fetchError) {
            setError(fetchError.message || "Unable to load the booking.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const email = searchParams.get("email");
        const id = searchParams.get("id");
        if (email && id) fetchBooking(email, id);
        // Run only for the initial booking link.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const lifecycle = useMemo(() => record?.lifecycle?.stages || [], [record]);
    const payment = record?.paymentSummary || { paid: 0, balance: 0, status: "unpaid" };

    return (
        <main className="min-h-screen bg-[linear-gradient(135deg,#f5f1e7_0%,#edf5f1_50%,#f7f2e5_100%)] text-slate-900">
            <header className="bg-[linear-gradient(135deg,#073c2e_0%,#0d6b50_58%,#14906b_100%)] px-5 py-10 text-white shadow-xl sm:px-8">
                <div className="mx-auto max-w-6xl">
                    <Link to="/track-quotation" className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold hover:bg-white/20">
                        <ArrowLeft size={16} /> Back to Quotation Tracker
                    </Link>
                    <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.28em] text-[#f5cf67]">Accepted Booking Portal</p>
                    <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Booking Progress & Receipt</h1>
                    <p className="mt-3 max-w-2xl font-semibold text-white/80">Follow every step from the approved quotation up to payment, receipt, and event completion.</p>
                </div>
            </header>

            <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8">
                <motion.form
                    initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                    onSubmit={(event) => { event.preventDefault(); fetchBooking(form.email, form.quotationId, true); }}
                    className="grid gap-4 rounded-[28px] border border-[#d8e4df] bg-white p-5 shadow-lg md:grid-cols-[1fr_1fr_auto]"
                >
                    <input type="email" required value={form.email} onChange={(e) => setForm((old) => ({ ...old, email: e.target.value }))} placeholder="Email address" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0f6b50]" />
                    <input required value={form.quotationId} onChange={(e) => setForm((old) => ({ ...old, quotationId: e.target.value.toUpperCase() }))} placeholder="Quotation ID (QT-...)" className="rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:border-[#0f6b50]" />
                    <button disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#0f6b50] px-6 py-3 font-extrabold text-white disabled:opacity-60">
                        {loading ? <Loader2 className="animate-spin" size={18} /> : <Search size={18} />} Load Booking
                    </button>
                </motion.form>

                {error && <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5 text-center font-bold text-red-700">{error}</div>}

                {record && (
                    <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mt-7 space-y-6">
                        <section className="rounded-[30px] border border-emerald-200 bg-white p-6 shadow-lg sm:p-8">
                            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                                <div className="flex items-start gap-4">
                                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700"><BadgeCheck size={30} /></span>
                                    <div><p className="text-xs font-black uppercase tracking-[0.22em] text-emerald-700">Booking Accepted</p><h2 className="mt-1 text-3xl font-black text-[#0f4d3c]">{record.booking.displayBookingId}</h2><p className="mt-1 font-semibold text-slate-500">Quotation {record.displayQuotationId}</p></div>
                                </div>
                                <div className="rounded-2xl bg-[#f7fbf9] px-5 py-4 text-left lg:text-right"><p className="text-xs font-bold uppercase tracking-wider text-slate-500">Current Status</p><p className="mt-1 text-xl font-black text-[#0f6b50]">{record.booking.status}</p></div>
                            </div>
                        </section>

                        <section className="rounded-[30px] border border-[#d8e4df] bg-white p-6 shadow-lg sm:p-8">
                            <h2 className="text-2xl font-black text-[#0f4d3c]">Booking Lifecycle</h2>
                            <div className="mt-7 grid gap-3 md:grid-cols-6">
                                {lifecycle.map((stage, index) => {
                                    const Icon = stageIcons[index] || Check;
                                    const complete = stage.status === "completed";
                                    const active = stage.status === "active";
                                    return <div key={stage.key} className={`relative rounded-2xl border p-4 ${complete ? "border-emerald-300 bg-emerald-50" : active ? "border-amber-300 bg-amber-50" : "border-slate-200 bg-slate-50"}`}>
                                        <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${complete ? "bg-emerald-600 text-white" : active ? "bg-amber-400 text-[#473400]" : "bg-slate-200 text-slate-500"}`}>{complete ? <Check size={20} /> : <Icon size={20} />}</span>
                                        <p className="mt-3 text-sm font-black">{stage.label}</p><p className="mt-1 text-xs font-semibold capitalize text-slate-500">{stage.detail || stage.status}</p>
                                    </div>;
                                })}
                            </div>
                        </section>

                        <div className="grid gap-6 lg:grid-cols-2">
                            <section className="rounded-[30px] border border-[#d8e4df] bg-white p-6 shadow-lg">
                                <h2 className="flex items-center gap-2 text-xl font-black text-[#0f4d3c]"><CalendarCheck2 /> Confirmed Event</h2>
                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                    {[[CalendarDays, "Event Date", formatDate(record.booking.eventDate)], [Clock3, "Schedule", `${formatTime(record.booking.eventTime)}${record.booking.eventEndTime ? ` – ${formatTime(record.booking.eventEndTime)}` : ""}`], [MapPin, "Venue", record.booking.venue || "TBA"], [Users, "Guests", `${record.booking.guests || 0} pax`], [Package, "Package", record.booking.packageName], [Wallet, "Booking Total", formatCurrency(record.booking.totalAmount)]].map(([Icon, label, value]) => <div key={label} className="rounded-2xl bg-[#f5faf7] p-4"><Icon size={18} className="text-[#0f6b50]" /><p className="mt-2 text-xs font-bold uppercase tracking-wider text-slate-500">{label}</p><p className="mt-1 font-extrabold text-slate-800">{value}</p></div>)}
                                </div>
                            </section>

                            <section className="rounded-[30px] border border-[#d8e4df] bg-white p-6 shadow-lg">
                                <h2 className="flex items-center gap-2 text-xl font-black text-[#0f4d3c]"><CreditCard /> Payment Summary</h2>
                                <div className="mt-5 space-y-3">
                                    <div className="flex justify-between rounded-2xl bg-slate-50 p-4"><span className="font-semibold text-slate-500">Total Amount</span><strong>{formatCurrency(payment.total)}</strong></div>
                                    <div className="flex justify-between rounded-2xl bg-emerald-50 p-4"><span className="font-semibold text-emerald-700">Total Paid</span><strong className="text-emerald-700">{formatCurrency(payment.paid)}</strong></div>
                                    <div className="flex justify-between rounded-2xl bg-amber-50 p-4"><span className="font-semibold text-amber-700">Remaining Balance</span><strong className="text-amber-700">{formatCurrency(payment.balance)}</strong></div>
                                    <div className="flex justify-between rounded-2xl border border-slate-200 p-4"><span className="font-semibold text-slate-500">Payment Status</span><strong className="uppercase text-[#0f6b50]">{payment.status}</strong></div>
                                </div>
                            </section>
                        </div>

                        <section className="rounded-[30px] border border-[#d8e4df] bg-white p-6 shadow-lg sm:p-8">
                            <div className="flex items-center gap-3"><ReceiptText className="text-[#0f6b50]" /><div><h2 className="text-2xl font-black text-[#0f4d3c]">Payment Receipts</h2><p className="text-sm font-semibold text-slate-500">Receipts are created automatically whenever the admin records a payment.</p></div></div>
                            {record.receipts?.length ? <div className="mt-6 grid gap-4 md:grid-cols-2">{record.receipts.map((receipt) => <div key={receipt.receiptCode} className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><p className="text-xs font-black uppercase tracking-[0.2em] text-emerald-700">Receipt Number</p><p className="mt-1 text-xl font-black text-[#0f4d3c]">{receipt.receiptCode}</p><div className="mt-4 flex items-end justify-between gap-3"><div><p className="text-2xl font-black text-emerald-700">{formatCurrency(receipt.amount)}</p><p className="text-xs font-semibold text-slate-500">{formatDate(receipt.issuedAt, true)}</p></div><button type="button" onClick={() => printReceipt(receipt, record)} className="inline-flex items-center gap-2 rounded-xl bg-[#0f6b50] px-4 py-2.5 text-sm font-extrabold text-white"><Printer size={16} /> Print</button></div></div>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center"><ReceiptText className="mx-auto text-slate-400" /><p className="mt-3 font-extrabold text-slate-700">No payment receipt yet</p><p className="mt-1 text-sm font-semibold text-slate-500">A receipt will appear here after a payment is recorded.</p></div>}
                        </section>
                    </motion.div>
                )}
            </div>
        </main>
    );
}

export default BookingStatus;
