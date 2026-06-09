import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Send,
    MessageSquare,
    Bot,
    UserCircle2,
    ShieldCheck,
    Clock3,
    CheckCircle2,
    MessageCircleMore,
    CalendarCheck,
} from "lucide-react";

const DEFAULT_ACKNOWLEDGMENT =
    "Thank you for your inquiry. Our admin has received your message and will respond as soon as possible.";

function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL?.trim();

    if (!envUrl) {
        return "https://ebitscatering-production.up.railway.app/api";
    }

    const cleaned = envUrl.replace(/\/+$/, "");
    return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = getApiBaseUrl();

function getStoredToken() {
    return (
        localStorage.getItem("clientToken") ||
        localStorage.getItem("token") ||
        localStorage.getItem("adminToken") ||
        ""
    );
}

function buildHeaders(extra = {}) {
    const token = getStoredToken();

    return {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...extra,
    };
}

function getClientUser() {
    try {
        return (
            JSON.parse(localStorage.getItem("clientUser")) ||
            JSON.parse(localStorage.getItem("user")) ||
            {}
        );
    } catch {
        return {};
    }
}

function getCurrentClientEmail() {
    const clientUser = getClientUser();
    return (
        localStorage.getItem("currentClientEmail") ||
        localStorage.getItem("clientEmail") ||
        clientUser?.email ||
        ""
    );
}

function formatDateTime(dateString) {
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "No date";

    return date.toLocaleString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
    });
}

function isValidIsoDate(value) {
    const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return false;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(year, month - 1, day);

    return (
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day
    );
}

function formatDateForApi(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function parsePreferredDate(value) {
    const text = String(value || "").trim();

    if (!text) return "";

    if (isValidIsoDate(text)) {
        return text;
    }

    const parsed = new Date(text);

    if (Number.isNaN(parsed.getTime())) {
        return "";
    }

    return formatDateForApi(parsed);
}

function formatReadableDate(dateValue) {
    const isoDate = parsePreferredDate(dateValue);

    if (!isoDate) return dateValue || "the selected date";

    const date = new Date(`${isoDate}T00:00:00`);

    return date.toLocaleDateString("en-PH", {
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function buildAvailabilityReply(data, dateValue) {
    const readableDate = formatReadableDate(dateValue);
    const bookingsCount = Number(data?.bookingsCount || 0);

    if (data?.available) {
        return `Good news! Based on the admin calendar, ${readableDate} is still available for booking. You may proceed with your booking request.`;
    }

    return `Sorry, based on the admin calendar, ${readableDate} is already fully booked. Please choose another event date.`;
}

function buildAutoReply(messageText) {
    const text = (messageText || "").toLowerCase();

    if (
        text.includes("quotation") ||
        text.includes("quote") ||
        text.includes("presyo") ||
        text.includes("price")
    ) {
        return "Thank you for your message. Our admin has noted your quotation concern. Please wait for the review and confirmation of your request.";
    }

    if (
        text.includes("booking") ||
        text.includes("schedule") ||
        text.includes("calendar") ||
        text.includes("date")
    ) {
        return "Your schedule-related concern has been received. The admin will verify your preferred date and booking details soon.";
    }

    if (
        text.includes("payment") ||
        text.includes("bayad") ||
        text.includes("downpayment")
    ) {
        return "We have received your payment concern. The admin will check your payment record and update you as soon as possible.";
    }

    if (
        text.includes("package") ||
        text.includes("menu") ||
        text.includes("add-on") ||
        text.includes("addon")
    ) {
        return "Thank you for asking about our packages and add-ons. The admin will send you the available options and details shortly.";
    }

    return DEFAULT_ACKNOWLEDGMENT;
}

function normalizeInquiry(row, clientName = "Client") {
    return {
        id: row.id,
        sender: row.sender,
        senderName: row.sender === "admin" ? "Admin" : row.client_name || clientName,
        email: row.client_email,
        text: row.message,
        createdAt: row.created_at,
        status: "delivered",
        isAutoAcknowledgment: Boolean(row.is_auto_acknowledgment),
    };
}

const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.42, ease: "easeOut" },
    },
};

const staggerContainer = {
    hidden: {},
    show: {
        transition: {
            staggerChildren: 0.08,
        },
    },
};

function ClientInquiries() {
    const clientUser = getClientUser();
    const email = getCurrentClientEmail();

    const [theme, setTheme] = useState(
        () => localStorage.getItem("clientPortalTheme") || "light"
    );

    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");
    const [isAdminTyping, setIsAdminTyping] = useState(false);
    const [loading, setLoading] = useState(false);
    const [availabilityMode, setAvailabilityMode] = useState(false);

    const messagesEndRef = useRef(null);
    const chatBodyRef = useRef(null);
    const typingTimeoutRef = useRef(null);
    const shouldAutoScrollRef = useRef(true);
    const availabilityModeRef = useRef(false);

    useEffect(() => {
        availabilityModeRef.current = availabilityMode;
    }, [availabilityMode]);

    const sleep = (ms) =>
        new Promise((resolve) => {
            setTimeout(resolve, ms);
        });

    const loadMessages = async () => {
        if (!email) return;

        try {
            const res = await fetch(
                `${API_BASE_URL}/inquiries/${encodeURIComponent(email)}`,
                {
                    method: "GET",
                    headers: buildHeaders(),
                    credentials: "include",
                }
            );

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data?.message || "Failed to load inquiries.");
            }

            const normalized = Array.isArray(data)
                ? data.map((row) => normalizeInquiry(row, clientUser?.name || "Client"))
                : [];

            setMessages(normalized);
        } catch (err) {
            console.error("Load client inquiries error:", err);
        }
    };

    const createInquiryMessage = async ({
        sender,
        message,
        isAutoAcknowledgment = false,
    }) => {
        const res = await fetch(`${API_BASE_URL}/inquiries`, {
            method: "POST",
            headers: buildHeaders({
                "Content-Type": "application/json",
            }),
            credentials: "include",
            body: JSON.stringify({
                client_name: clientUser?.name || "Client",
                client_email: email,
                sender,
                message,
                is_auto_acknowledgment: isAutoAcknowledgment ? 1 : 0,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data?.message || "Failed to send inquiry.");
        }

        return data;
    };

    const checkBookingAvailability = async (dateValue) => {
        const res = await fetch(
            `${API_BASE_URL}/bookings/check-availability?date=${encodeURIComponent(
                dateValue
            )}`,
            {
                method: "GET",
                headers: buildHeaders(),
                credentials: "include",
            }
        );

        const data = await res.json();

        if (!res.ok) {
            throw new Error(data?.message || "Failed to check availability.");
        }

        return data;
    };

    useEffect(() => {
        const syncTheme = () => {
            setTheme(localStorage.getItem("clientPortalTheme") || "light");
        };

        window.addEventListener("storage", syncTheme);
        window.addEventListener("client-theme-change", syncTheme);

        return () => {
            window.removeEventListener("storage", syncTheme);
            window.removeEventListener("client-theme-change", syncTheme);
        };
    }, []);

    useEffect(() => {
        loadMessages();
        const interval = setInterval(loadMessages, 2000);

        return () => clearInterval(interval);
    }, [email]);

    const sortedMessages = useMemo(() => {
        return [...messages].sort(
            (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
        );
    }, [messages]);

    const messageSummary = useMemo(() => {
        const total = sortedMessages.length;
        const clientCount = sortedMessages.filter(
            (msg) => msg.sender === "client"
        ).length;
        const adminCount = sortedMessages.filter(
            (msg) => msg.sender === "admin"
        ).length;

        return { total, clientCount, adminCount };
    }, [sortedMessages]);

    const isNearBottom = () => {
        const el = chatBodyRef.current;
        if (!el) return true;

        const threshold = 120;
        return el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
    };

    const scrollToBottom = (behavior = "smooth") => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({
                behavior,
                block: "end",
            });
        }, 80);
    };

    useEffect(() => {
        if (shouldAutoScrollRef.current) {
            scrollToBottom("smooth");
        }
    }, [sortedMessages.length, isAdminTyping]);

    useEffect(() => {
        return () => {
            clearTimeout(typingTimeoutRef.current);
        };
    }, []);

    const handleCheckAvailabilityClick = async () => {
        if (loading) return;

        if (!email) {
            alert("No client email found. Please login again.");
            return;
        }

        try {
            setLoading(true);
            shouldAutoScrollRef.current = true;

            await createInquiryMessage({
                sender: "client",
                message: "Check Availability",
            });

            await loadMessages();

            setAvailabilityMode(true);
            availabilityModeRef.current = true;

            setIsAdminTyping(true);
            await sleep(1000);

            await createInquiryMessage({
                sender: "admin",
                message:
                    "Sure! Please enter your preferred event date so I can check the admin calendar. Example format: 2026-06-20",
                isAutoAcknowledgment: true,
            });

            await loadMessages();
        } catch (err) {
            console.error("Check availability start error:", err);
            alert(err.message || "Failed to start availability check.");
        } finally {
            setIsAdminTyping(false);
            setLoading(false);
        }
    };

    const handleSendMessage = async () => {
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        if (!email) {
            alert("No client email found. Please login again.");
            return;
        }

        try {
            setLoading(true);

            await createInquiryMessage({
                sender: "client",
                message: trimmed,
            });

            setInput("");
            shouldAutoScrollRef.current = true;
            await loadMessages();

            if (availabilityModeRef.current) {
                setIsAdminTyping(true);
                await sleep(1200);

                const preferredDate = parsePreferredDate(trimmed);

                if (!preferredDate) {
                    await createInquiryMessage({
                        sender: "admin",
                        message:
                            "Please send a valid event date so I can check the admin calendar. Example: 2026-06-20",
                        isAutoAcknowledgment: true,
                    });

                    setAvailabilityMode(true);
                    availabilityModeRef.current = true;
                    await loadMessages();
                    return;
                }

                try {
                    const availabilityData = await checkBookingAvailability(preferredDate);

                    await createInquiryMessage({
                        sender: "admin",
                        message: buildAvailabilityReply(
                            availabilityData,
                            preferredDate
                        ),
                        isAutoAcknowledgment: true,
                    });

                    setAvailabilityMode(false);
                    availabilityModeRef.current = false;
                    await loadMessages();
                    return;
                } catch (availabilityErr) {
                    console.error("Availability check error:", availabilityErr);

                    await createInquiryMessage({
                        sender: "admin",
                        message:
                            "Sorry, I could not check the admin calendar right now. Please try again later or wait for the admin confirmation.",
                        isAutoAcknowledgment: true,
                    });

                    setAvailabilityMode(false);
                    availabilityModeRef.current = false;
                    await loadMessages();
                    return;
                }
            }

            const acknowledgmentText = buildAutoReply(trimmed);

            const hasAdminReply = messages.some(
                (msg) => msg.sender === "admin" && !msg.isAutoAcknowledgment
            );

            const hasSameAcknowledgment = messages.some(
                (msg) => msg.sender === "admin" && msg.text === acknowledgmentText
            );

            if (hasAdminReply || hasSameAcknowledgment) {
                setIsAdminTyping(false);
                return;
            }

            setIsAdminTyping(true);
            await sleep(1400);

            await createInquiryMessage({
                sender: "admin",
                message: acknowledgmentText,
                isAutoAcknowledgment: true,
            });

            await loadMessages();
        } catch (err) {
            console.error("Send inquiry error:", err);
            alert(err.message || "Failed to send message.");
        } finally {
            setIsAdminTyping(false);
            setLoading(false);
        }
    };

    const isDark = theme === "dark";

    const summaryCard = isDark
        ? "border border-white/10 bg-[linear-gradient(180deg,rgba(10,33,27,0.96)_0%,rgba(13,40,32,0.96)_100%)] shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
        : "border border-[#e3ebe7] bg-[linear-gradient(180deg,#ffffff_0%,#fbfdfc_100%)] shadow-sm";

    const shellCard = isDark
        ? "border border-white/10 bg-[linear-gradient(180deg,rgba(9,30,24,0.98)_0%,rgba(12,37,30,0.98)_100%)] shadow-[0_18px_40px_rgba(0,0,0,0.22)]"
        : "border border-[#dce7e2] bg-white shadow-[0_16px_40px_rgba(14,61,47,0.07)]";

    const chatBody = isDark
        ? "bg-[linear-gradient(180deg,#081d18_0%,#0b241d_100%)]"
        : "bg-[linear-gradient(180deg,#f9fcfb_0%,#f5f8fc_100%)]";

    const footerCard = isDark
        ? "border-t border-white/10 bg-[linear-gradient(180deg,rgba(10,33,27,0.98)_0%,rgba(13,40,32,0.98)_100%)]"
        : "border-t border-[#edf2ef] bg-[linear-gradient(180deg,#ffffff_0%,#fbfdfc_100%)]";

    const incomingBubble = isDark
        ? "border border-white/10 bg-[linear-gradient(180deg,rgba(12,38,30,0.98)_0%,rgba(15,43,35,0.98)_100%)] text-white/90 shadow-[0_12px_24px_rgba(0,0,0,0.18)]"
        : "border border-[#e3ebe7] bg-white text-slate-700 shadow-[0_12px_24px_rgba(14,61,47,0.05)]";

    const typingBubble = incomingBubble;

    const titleColor = isDark ? "text-white" : "text-[#0d5c46]";
    const subtitleColor = isDark ? "text-white/72" : "text-slate-500";

    return (
        <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="space-y-7"
        >
            <motion.section
                variants={fadeUp}
                className={`relative overflow-hidden rounded-[34px] ${shellCard}`}
            >
                <div className="pointer-events-none absolute inset-0">
                    <div className="absolute -top-10 right-[-20px] h-44 w-44 rounded-full bg-[#d4af37]/15 blur-3xl" />
                    <div className="absolute bottom-[-30px] left-[-30px] h-40 w-40 rounded-full bg-white/10 blur-3xl" />
                </div>

                <div className="relative bg-[linear-gradient(135deg,#0a5a43_0%,#0f6d51_55%,#138062_100%)] px-6 py-8 text-white md:px-8 md:py-10">
                    <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                        <div className="max-w-3xl">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.24em] text-white/80 backdrop-blur">
                                <Sparkles size={14} />
                                Client Support
                            </div>

                            <h1 className="mt-4 text-3xl font-extrabold leading-tight md:text-5xl">
                                My Inquiries
                            </h1>

                            <p className="mt-3 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
                                Message the admin in a cleaner, more premium support
                                center designed for follow-ups, clarifications, and event
                                concerns.
                            </p>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px] lg:grid-cols-1">
                            <div className="rounded-[24px] border border-white/10 bg-white/10 p-4 backdrop-blur-md">
                                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">
                                    Support Status
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    <div
                                        className={`h-2.5 w-2.5 rounded-full ${
                                            isAdminTyping
                                                ? "bg-[#f5c94a] shadow-[0_0_14px_rgba(245,201,74,0.8)]"
                                                : "bg-[#5df1a6] shadow-[0_0_14px_rgba(93,241,166,0.75)]"
                                        }`}
                                    />
                                    <p className="text-lg font-bold text-white">
                                        {isAdminTyping
                                            ? "Admin is typing..."
                                            : availabilityMode
                                            ? "Waiting for event date"
                                            : "Chat Support Active"}
                                    </p>
                                </div>
                                <p className="mt-1 text-sm text-white/75">
                                    Messages are saved online in your account
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-4 px-6 py-6 md:grid-cols-3 md:px-8">
                    {[
                        {
                            label: "Total Messages",
                            value: messageSummary.total,
                            icon: MessageSquare,
                            iconWrap: isDark
                                ? "bg-[linear-gradient(135deg,rgba(21,64,50,0.95)_0%,rgba(24,77,60,0.95)_100%)] text-[#98efcc]"
                                : "bg-gradient-to-br from-[#edf8f3] to-[#dff1e8] text-[#0d5c46]",
                            valueClass: isDark ? "text-[#98efcc]" : "text-[#0d5c46]",
                        },
                        {
                            label: "Your Messages",
                            value: messageSummary.clientCount,
                            icon: UserCircle2,
                            iconWrap: isDark
                                ? "bg-[linear-gradient(135deg,rgba(88,67,20,0.75)_0%,rgba(120,91,27,0.72)_100%)] text-[#f5cf67]"
                                : "bg-gradient-to-br from-[#fff9e7] to-[#fff0bf] text-[#b99117]",
                            valueClass: isDark ? "text-[#f5cf67]" : "text-[#b99117]",
                        },
                        {
                            label: "Admin Replies",
                            value: messageSummary.adminCount,
                            icon: ShieldCheck,
                            iconWrap: isDark
                                ? "bg-[linear-gradient(135deg,rgba(24,52,104,0.72)_0%,rgba(35,82,168,0.55)_100%)] text-[#9ac0ff]"
                                : "bg-gradient-to-br from-[#eef6ff] to-[#dbeafe] text-[#2563eb]",
                            valueClass: isDark ? "text-[#9ac0ff]" : "text-[#2563eb]",
                        },
                    ].map((item) => {
                        const Icon = item.icon;

                        return (
                            <motion.div
                                key={item.label}
                                variants={fadeUp}
                                whileHover={{ y: -5, scale: 1.01 }}
                                className={`group rounded-[26px] p-5 transition ${summaryCard}`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div>
                                        <p className={`text-sm font-semibold ${subtitleColor}`}>
                                            {item.label}
                                        </p>
                                        <h2 className={`mt-3 text-3xl font-extrabold ${item.valueClass}`}>
                                            {item.value}
                                        </h2>
                                    </div>

                                    <div
                                        className={`flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm transition duration-300 group-hover:scale-110 ${item.iconWrap}`}
                                    >
                                        <Icon size={24} />
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </motion.section>

            <motion.section
                variants={fadeUp}
                className={`overflow-hidden rounded-[34px] ${shellCard}`}
            >
                <div
                    className={`px-6 py-5 ${
                        isDark
                            ? "border-b border-white/10 bg-[linear-gradient(90deg,rgba(13,38,31,0.98)_0%,rgba(23,58,45,0.96)_100%)]"
                            : "border-b border-[#edf2ef] bg-[linear-gradient(90deg,#f3fbf8_0%,#fff8ea_100%)]"
                    }`}
                >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <p className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${subtitleColor}`}>
                                Inquiry Center
                            </p>
                            <h2 className={`mt-1 text-2xl font-extrabold md:text-3xl ${titleColor}`}>
                                Message the Admin
                            </h2>
                        </div>

                        <div
                            className={`rounded-2xl px-4 py-2 text-sm font-semibold shadow-sm ${
                                isDark
                                    ? "border border-[rgba(97,76,24,0.34)] bg-[rgba(97,76,24,0.28)] text-[#f5cf67]"
                                    : "border border-[#f1d98a] bg-[#fff8e6] text-[#b99117]"
                            }`}
                        >
                            {isAdminTyping
                                ? "Admin is typing..."
                                : availabilityMode
                                ? "Enter your preferred event date"
                                : "Admin usually replies here"}
                        </div>
                    </div>
                </div>

                <div
                    ref={chatBodyRef}
                    onScroll={() => {
                        shouldAutoScrollRef.current = isNearBottom();
                    }}
                    className={`relative min-h-[540px] max-h-[540px] overflow-y-auto p-5 md:p-6 ${chatBody}`}
                >
                    <div className="pointer-events-none absolute inset-0 opacity-[0.045]">
                        <div
                            className="h-full w-full"
                            style={{
                                backgroundImage:
                                    "linear-gradient(to right, rgba(11,90,67,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(11,90,67,0.18) 1px, transparent 1px)",
                                backgroundSize: "34px 34px",
                            }}
                        />
                    </div>

                    {sortedMessages.length === 0 && !isAdminTyping ? (
                        <div className="relative flex h-[430px] items-center justify-center">
                            <div className="max-w-xl text-center">
                                <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-[28px] bg-[linear-gradient(135deg,#0f4d3c_0%,#127254_100%)] text-white shadow-[0_18px_35px_rgba(15,77,60,0.2)]">
                                    <MessageCircleMore size={34} />
                                </div>

                                <h3 className={`text-2xl font-extrabold md:text-3xl ${titleColor}`}>
                                    No inquiries yet
                                </h3>
                                <p className={`mx-auto mt-3 max-w-lg text-sm leading-7 md:text-base ${subtitleColor}`}>
                                    Start a conversation with the admin regarding your
                                    quotation, booking, payment, package, or event
                                    schedule. Your messages will appear here in a clean
                                    chat timeline.
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="relative space-y-4">
                            <AnimatePresence initial={false}>
                                {sortedMessages.map((message) => {
                                    const isClient = message.sender === "client";

                                    return (
                                        <motion.div
                                            key={message.id}
                                            initial={{ opacity: 0, y: 16, scale: 0.98 }}
                                            animate={{ opacity: 1, y: 0, scale: 1 }}
                                            exit={{ opacity: 0, y: 10 }}
                                            transition={{ duration: 0.28 }}
                                            className={`flex ${isClient ? "justify-end" : "justify-start"}`}
                                        >
                                            <div
                                                className={`max-w-[90%] md:max-w-[72%] rounded-[28px] px-4 py-4 shadow-sm md:px-5 ${
                                                    isClient
                                                        ? "border border-[#e8c95e] bg-[linear-gradient(135deg,#d4af37_0%,#f0cb58_100%)] text-[#0f4d3c] shadow-[0_14px_28px_rgba(212,175,55,0.2)]"
                                                        : incomingBubble
                                                }`}
                                            >
                                                <div className="mb-3 flex items-center gap-2">
                                                    <div
                                                        className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                                                            isClient
                                                                ? "bg-white/30"
                                                                : isDark
                                                                ? "bg-[linear-gradient(135deg,rgba(21,64,50,0.95)_0%,rgba(24,77,60,0.95)_100%)] text-[#98efcc]"
                                                                : "bg-[#edf8f3] text-[#0d5c46]"
                                                        }`}
                                                    >
                                                        {isClient ? (
                                                            <UserCircle2 size={16} />
                                                        ) : (
                                                            <Bot size={16} />
                                                        )}
                                                    </div>

                                                    <div>
                                                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] opacity-80">
                                                            {isClient
                                                                ? message.senderName || "You"
                                                                : message.senderName || "Admin"}
                                                        </p>
                                                        <p className="text-[11px] opacity-60">
                                                            {isClient
                                                                ? "Client message"
                                                                : message.isAutoAcknowledgment
                                                                ? "Auto acknowledgment"
                                                                : "Admin reply"}
                                                        </p>
                                                    </div>
                                                </div>

                                                <p className="whitespace-pre-wrap text-sm leading-7 md:text-[15px]">
                                                    {message.text}
                                                </p>

                                                <div className="mt-3 flex items-center justify-end gap-2 text-[11px] opacity-70">
                                                    {isClient ? (
                                                        <Clock3 size={12} />
                                                    ) : (
                                                        <CheckCircle2 size={12} />
                                                    )}
                                                    <span>{formatDateTime(message.createdAt)}</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    );
                                })}

                                {isAdminTyping && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="flex justify-start"
                                    >
                                        <div className={`max-w-[85%] rounded-[28px] px-4 py-4 md:max-w-[70%] md:px-5 ${typingBubble}`}>
                                            <div className="flex items-center gap-2">
                                                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f6d51]" />
                                                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f6d51] [animation-delay:0.15s]" />
                                                <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f6d51] [animation-delay:0.3s]" />
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <div ref={messagesEndRef} />
                        </div>
                    )}
                </div>

                <div className={`p-5 md:p-6 ${footerCard}`}>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                        <motion.button
                            whileHover={{ y: -2, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleCheckAvailabilityClick}
                            disabled={loading}
                            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition disabled:cursor-not-allowed disabled:opacity-70 ${
                                isDark
                                    ? "border border-[#f5cf67]/30 bg-[#f5cf67]/15 text-[#f5cf67] hover:bg-[#f5cf67]/20"
                                    : "border border-[#f1d98a] bg-[#fff8e6] text-[#b99117] hover:bg-[#fff1c7]"
                            }`}
                        >
                            <CalendarCheck size={16} />
                            Check Availability
                        </motion.button>

                        {availabilityMode && (
                            <span
                                className={`rounded-2xl px-3 py-2 text-xs font-semibold ${
                                    isDark
                                        ? "bg-white/10 text-white/70"
                                        : "bg-[#edf8f3] text-[#0d5c46]"
                                }`}
                            >
                                Waiting for date. Example: 2026-06-20
                            </span>
                        )}
                    </div>

                    <div className="flex flex-col gap-3 md:flex-row">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                    handleSendMessage();
                                }
                            }}
                            placeholder={
                                availabilityMode
                                    ? "Enter event date here, example: 2026-06-20"
                                    : "Type your message here..."
                            }
                            className={`flex-1 rounded-[22px] px-4 py-3.5 text-sm outline-none transition ${
                                isDark
                                    ? "border border-white/10 bg-[rgba(12,38,30,0.96)] text-white placeholder:text-white/35 focus:border-[#d4af37] focus:ring-4 focus:ring-[rgba(212,175,55,0.18)]"
                                    : "border border-[#d7e1dc] bg-white focus:border-[#d4af37] focus:ring-4 focus:ring-[#f6e8b9]"
                            }`}
                        />

                        <motion.button
                            whileHover={{ y: -2, scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            type="button"
                            onClick={handleSendMessage}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-[22px] bg-[linear-gradient(135deg,#0f4d3c_0%,#127254_100%)] px-6 py-3.5 font-semibold text-white shadow-[0_14px_26px_rgba(15,77,60,0.2)] transition hover:shadow-[0_18px_32px_rgba(15,77,60,0.26)] disabled:cursor-not-allowed disabled:opacity-70"
                        >
                            <Send size={16} />
                            {loading ? "Sending..." : "Send Message"}
                        </motion.button>
                    </div>

                    <p className={`mt-3 text-xs ${isDark ? "text-white/40" : "text-slate-400"}`}>
                        This chat saves your inquiries online through the system database.
                    </p>
                </div>
            </motion.section>
        </motion.div>
    );
}

export default ClientInquiries;