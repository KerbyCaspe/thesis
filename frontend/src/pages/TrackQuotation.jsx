import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    Search,
    FileText,
    CalendarDays,
    MapPin,
    Users,
    CircleDollarSign,
    CheckCircle2,
    Clock3,
    XCircle,
    ArrowLeft,
    Loader2,
    CalendarCheck2,
    ChevronDown,
    CreditCard,
} from "lucide-react";

function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL?.trim();
    if (!envUrl) {
        return "http://localhost:8080/api";
    }
    const cleaned = envUrl.replace(/\/+$/, "");
    return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = getApiBaseUrl();

function formatCurrency(value) {
    return `₱${Number(value || 0).toLocaleString()}`;
}

function formatDate(dateString) {
    if (!dateString) return "No date set";
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatTime(timeString) {
    if (!timeString) return "Time to be confirmed";

    const [hours = "0", minutes = "0"] = String(timeString).split(":");
    const date = new Date(2000, 0, 1, Number(hours), Number(minutes));

    return date.toLocaleTimeString("en-PH", {
        hour: "numeric",
        minute: "2-digit",
    });
}

function getCalendarParts(dateString) {
    if (!dateString) return { month: "TBA", day: "--", weekday: "Date pending" };

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) {
        return { month: "TBA", day: "--", weekday: dateString };
    }

    return {
        month: date.toLocaleDateString("en-PH", { month: "short" }).toUpperCase(),
        day: date.toLocaleDateString("en-PH", { day: "2-digit" }),
        weekday: date.toLocaleDateString("en-PH", { weekday: "long" }),
    };
}

function getStatusClasses(status) {
    const normalized = String(status || "").toLowerCase();
    switch (normalized) {
        case "approved":
        case "confirmed":
        case "paid":
            return "bg-emerald-100 text-emerald-800 border-emerald-300";
        case "pending":
            return "bg-amber-100 text-amber-800 border-amber-300";
        case "rejected":
        case "cancelled":
            return "bg-red-100 text-red-800 border-red-300";
        default:
            return "bg-gray-100 text-gray-800 border-gray-300";
    }
}

function getStatusIcon(status) {
    const normalized = String(status || "").toLowerCase();
    switch (normalized) {
        case "approved":
        case "confirmed":
        case "paid":
            return <CheckCircle2 className="h-5 w-5 text-emerald-600" />;
        case "pending":
            return <Clock3 className="h-5 w-5 text-amber-600" />;
        case "rejected":
        case "cancelled":
            return <XCircle className="h-5 w-5 text-red-600" />;
        default:
            return <Clock3 className="h-5 w-5 text-gray-600" />;
    }
}

function TrackQuotation() {
    const [searchParams] = useSearchParams();
    const initialEmail = searchParams.get("email") || "";
    const initialQuotationId = searchParams.get("id") || "";

    const [formData, setFormData] = useState({
        email: initialEmail,
        quotationId: initialQuotationId,
    });
    const [quotation, setQuotation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [searched, setSearched] = useState(false);
    const [showBookingDetails, setShowBookingDetails] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setError("");
    };

    const trackQuotation = async (email, quotationId) => {
        setLoading(true);
        setError("");
        setQuotation(null);
        setSearched(true);
        setShowBookingDetails(false);

        try {
            const res = await fetch(
                `${API_BASE_URL}/quotations/track?email=${encodeURIComponent(email.trim())}&id=${encodeURIComponent(quotationId.trim())}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.message || "Quotation not found");
            }

            setQuotation(data);
        } catch (err) {
            setError(err.message || "Failed to fetch quotation");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await trackQuotation(formData.email, formData.quotationId);
    };

    useEffect(() => {
        if (initialEmail && initialQuotationId) {
            trackQuotation(initialEmail, initialQuotationId);
        }
        // The initial URL parameters should be tracked only once on page load.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const normalizedStatus = String(quotation?.status || "").toLowerCase();
    const isApproved = ["approved", "confirmed", "paid"].includes(normalizedStatus);
    const booking = quotation?.booking || null;
    const calendar = getCalendarParts(booking?.eventDate || quotation?.eventDate);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f5f0e8] to-[#e8e4dc]">
            {/* Header */}
            <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0f4d3c_0%,#1a6b54_50%,#0f4d3c_100%)]">
                <div className="px-6 py-12 md:px-8">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/20"
                    >
                        <ArrowLeft size={16} />
                        Back to Home
                    </Link>

                    <div className="mt-8">
                        <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
                            Track Your Quotation
                        </h1>
                        <p className="mt-2 text-sm font-semibold text-white/80 md:text-base">
                            Enter your email and quotation ID to check your status
                        </p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="px-6 py-12 md:px-8">
                <div className="mx-auto max-w-2xl">
                    {/* Search Form */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 rounded-3xl bg-white p-8 shadow-xl"
                    >
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                    placeholder="Enter your email"
                                    className="w-full rounded-2xl border-2 border-gray-200 px-4 py-3 text-gray-900 transition focus:border-[#0f4d3c] focus:outline-none"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-gray-700">
                                    Quotation ID
                                </label>
                                <input
                                    type="text"
                                    name="quotationId"
                                    value={formData.quotationId}
                                    onChange={handleChange}
                                    required
                                    placeholder="e.g., QT-3051544963"
                                    className="w-full rounded-2xl border-2 border-gray-200 px-4 py-3 text-gray-900 transition focus:border-[#0f4d3c] focus:outline-none"
                                />
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#0f4d3c_0%,#1a6b54_100%)] px-6 py-3.5 font-bold text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                        Searching...
                                    </>
                                ) : (
                                    <>
                                        <Search size={18} />
                                        Track Quotation
                                    </>
                                )}
                            </button>
                        </form>
                    </motion.div>

                    {/* Error Message */}
                    <AnimatePresence>
                        {error && (
                            <motion.div
                                initial={{ opacity: 0, y: -10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="mb-6 rounded-2xl border-2 border-red-200 bg-red-50 p-4 text-center"
                            >
                                <p className="font-semibold text-red-800">{error}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Quotation Details */}
                    <AnimatePresence>
                        {quotation && (
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="rounded-3xl bg-white p-8 shadow-xl"
                            >
                                {/* Status Badge */}
                                <div className="mb-6 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        {getStatusIcon(quotation.status)}
                                        <span
                                            className={`rounded-full border px-4 py-2 text-sm font-bold ${getStatusClasses(quotation.status)}`}
                                        >
                                            {String(quotation.status || "").toUpperCase()}
                                        </span>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-gray-500">Quotation ID</p>
                                        <p className="text-xl font-bold text-[#0f4d3c]">
                                            {quotation.displayQuotationId || quotation.quotation_id}
                                        </p>
                                    </div>
                                </div>

                                {/* Client Info */}
                                <div className="mb-6 rounded-2xl bg-gray-50 p-6">
                                    <h3 className="mb-4 text-lg font-bold text-gray-900">Client Information</h3>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="flex items-start gap-3">
                                            <FileText className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Name</p>
                                                <p className="font-bold text-gray-900">{quotation.fullName || quotation.full_name}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <FileText className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Email</p>
                                                <p className="font-bold text-gray-900">{quotation.email}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Event Details */}
                                <div className="mb-6 rounded-2xl bg-gray-50 p-6">
                                    <h3 className="mb-4 text-lg font-bold text-gray-900">Event Details</h3>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className="flex items-start gap-3">
                                            <CalendarDays className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Event Date</p>
                                                <p className="font-bold text-gray-900">{formatDate(quotation.eventDate || quotation.preferred_date)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <MapPin className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Venue</p>
                                                <p className="font-bold text-gray-900">{quotation.venue || "Not specified"}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <Users className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Number of Guests</p>
                                                <p className="font-bold text-gray-900">{quotation.guests || 0} pax</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <FileText className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Event Type</p>
                                                <p className="font-bold text-gray-900">{quotation.eventType || quotation.event_type}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Package & Pricing */}
                                <div className="mb-6 rounded-2xl bg-gray-50 p-6">
                                    <h3 className="mb-4 text-lg font-bold text-gray-900">Package & Pricing</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-start gap-3">
                                            <FileText className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Package</p>
                                                <p className="font-bold text-gray-900">{quotation.packageName || quotation.package_name}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-start gap-3">
                                            <CircleDollarSign className="h-5 w-5 text-[#0f4d3c]" />
                                            <div>
                                                <p className="text-sm font-semibold text-gray-500">Total Amount</p>
                                                <p className="text-2xl font-bold text-[#0f4d3c]">
                                                    {formatCurrency(quotation.totalAmount || quotation.total_price)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {isApproved && (
                                    <div className="mb-6">
                                        {booking && (
                                            <Link
                                                to={`/booking-status?email=${encodeURIComponent(formData.email.trim())}&id=${encodeURIComponent(formData.quotationId.trim())}`}
                                                className="mb-3 flex w-full items-center justify-between gap-4 rounded-2xl border-2 border-[#d4af37] bg-[#fffaf0] px-5 py-4 text-left text-[#0f4d3c] shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                                            >
                                                <span className="flex items-center gap-3">
                                                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#d4af37] text-[#0f4d3c]">
                                                        <CreditCard size={22} />
                                                    </span>
                                                    <span>
                                                        <span className="block text-sm font-extrabold">
                                                            Open Accepted Booking Page
                                                        </span>
                                                        <span className="mt-0.5 block text-xs font-semibold text-slate-500">
                                                            Track payment, receipt, and completed-event progress
                                                        </span>
                                                    </span>
                                                </span>
                                                <span className="text-lg font-black">→</span>
                                            </Link>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => setShowBookingDetails((current) => !current)}
                                            disabled={!booking}
                                            className="flex w-full items-center justify-between gap-4 rounded-2xl bg-[linear-gradient(135deg,#0f4d3c_0%,#1a6b54_100%)] px-5 py-4 text-left text-white shadow-lg transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-65"
                                        >
                                            <span className="flex items-center gap-3">
                                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
                                                    <CalendarCheck2 size={22} />
                                                </span>
                                                <span>
                                                    <span className="block text-sm font-extrabold">
                                                        {booking ? "View Booking & Calendar" : "Booking is being prepared"}
                                                    </span>
                                                    <span className="mt-0.5 block text-xs font-semibold text-white/75">
                                                        {booking
                                                            ? "See your confirmed schedule and booking status"
                                                            : "Please check again shortly"}
                                                    </span>
                                                </span>
                                            </span>
                                            {booking && (
                                                <ChevronDown
                                                    size={20}
                                                    className={`shrink-0 transition-transform ${showBookingDetails ? "rotate-180" : ""}`}
                                                />
                                            )}
                                        </button>

                                        <AnimatePresence>
                                            {showBookingDetails && booking && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0, y: -8 }}
                                                    animate={{ opacity: 1, height: "auto", y: 0 }}
                                                    exit={{ opacity: 0, height: 0, y: -8 }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="mt-4 overflow-hidden rounded-3xl border border-emerald-200 bg-emerald-50/70">
                                                        <div className="flex flex-col md:flex-row">
                                                            <div className="flex min-w-[150px] flex-col items-center justify-center bg-[linear-gradient(145deg,#0f4d3c,#16805f)] px-8 py-7 text-white">
                                                                <span className="text-sm font-black tracking-[0.2em] text-emerald-100">
                                                                    {calendar.month}
                                                                </span>
                                                                <span className="mt-1 text-5xl font-black leading-none">
                                                                    {calendar.day}
                                                                </span>
                                                                <span className="mt-2 text-sm font-bold text-white/80">
                                                                    {calendar.weekday}
                                                                </span>
                                                            </div>

                                                            <div className="flex-1 p-6">
                                                                <div className="flex flex-wrap items-start justify-between gap-3">
                                                                    <div>
                                                                        <p className="text-xs font-black uppercase tracking-[0.18em] text-emerald-700">
                                                                            Confirmed Booking
                                                                        </p>
                                                                        <h3 className="mt-1 text-2xl font-extrabold text-gray-900">
                                                                            {booking.displayBookingId || `B${String(booking.id).padStart(5, "0")}`}
                                                                        </h3>
                                                                    </div>
                                                                    <span className={`rounded-full border px-3 py-1.5 text-xs font-extrabold uppercase ${getStatusClasses(booking.status)}`}>
                                                                        {booking.status}
                                                                    </span>
                                                                </div>

                                                                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                                                                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                                                                        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Schedule</p>
                                                                        <p className="mt-1 font-extrabold text-gray-900">{formatDate(booking.eventDate)}</p>
                                                                        <p className="mt-1 text-sm font-semibold text-gray-600">{formatTime(booking.eventTime)}</p>
                                                                    </div>
                                                                    <div className="rounded-2xl bg-white p-4 shadow-sm">
                                                                        <div className="flex items-center gap-2 text-gray-500">
                                                                            <CreditCard size={16} />
                                                                            <p className="text-xs font-bold uppercase tracking-wide">Payment Status</p>
                                                                        </div>
                                                                        <p className="mt-2 font-extrabold capitalize text-gray-900">
                                                                            {booking.paymentStatus || "pending"}
                                                                        </p>
                                                                        <p className="mt-1 text-sm font-bold text-[#0f4d3c]">
                                                                            {formatCurrency(booking.totalAmount)}
                                                                        </p>
                                                                    </div>
                                                                    <div className="rounded-2xl bg-white p-4 shadow-sm sm:col-span-2">
                                                                        <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Event Location</p>
                                                                        <p className="mt-1 font-extrabold text-gray-900">{booking.venue || "Venue to be confirmed"}</p>
                                                                        <p className="mt-1 text-sm font-semibold text-gray-600">
                                                                            {booking.packageName || quotation.packageName} · {booking.guests || quotation.guests || 0} pax
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                )}

                                {/* Action Button */}
                                <div className="flex gap-4">
                                    <Link
                                        to="/quotation"
                                        className="flex-1 rounded-2xl bg-[linear-gradient(135deg,#0f4d3c_0%,#1a6b54_100%)] px-6 py-3.5 text-center font-bold text-white shadow-lg transition hover:brightness-110"
                                    >
                                        Create New Quotation
                                    </Link>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* No Results */}
                    <AnimatePresence>
                        {searched && !quotation && !error && !loading && (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="rounded-2xl border-2 border-gray-200 bg-white p-8 text-center"
                            >
                                <Search className="mx-auto h-12 w-12 text-gray-400" />
                                <p className="mt-4 text-lg font-bold text-gray-900">No quotation found</p>
                                <p className="mt-2 text-sm text-gray-600">
                                    Please check your email and quotation ID and try again
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
}

export default TrackQuotation;
