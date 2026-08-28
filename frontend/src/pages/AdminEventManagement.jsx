import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    X,
    ClipboardCheck,
    SquarePen,
    CalendarDays,
    MapPin,
    User,
    Users,
    FileText,
    Sparkles,
    BadgeCheck,
    ClipboardList,
    ArrowRight,
    UserPlus,
    Star,
    LoaderCircle,
    Package,
} from "lucide-react";
import { quotationService } from "../services/quotationService.js";

function useAdminTheme() {
    const getTheme = () => {
        if (typeof document === "undefined") return "light";
        return document.body.getAttribute("data-theme") === "dark"
            ? "dark"
            : "light";
    };

    const [theme, setTheme] = useState(getTheme);

    useEffect(() => {
        if (typeof document === "undefined") return;

        const observer = new MutationObserver(() => {
            setTheme(getTheme());
        });

        observer.observe(document.body, {
            attributes: true,
            attributeFilter: ["data-theme"],
        });

        return () => observer.disconnect();
    }, []);

    return theme;
}

function getEditInitialState() {
    return {
        fullName: "",
        contactNumber: "",
        email: "",
        eventType: "",
        eventDate: "",
        eventTime: "",
        venue: "",
        guestCount: "",
        packageType: "",
        classicMenu: "",
        themePreference: "",
        specialRequests: "",
        status: "Confirmed",
    };
}

function normalizeStatus(status = "") {
    return String(status || "").trim().toLowerCase();
}

function capitalizeStatus(status = "") {
    const normalized = normalizeStatus(status);
    if (!normalized) return "Pending";
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
}

function toInputDate(dateStr) {
    if (!dateStr) return "";
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toISOString().split("T")[0];
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString("en-PH", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}

function formatCurrency(value) {
    const amount = Number(value || 0);
    return new Intl.NumberFormat("en-PH", {
        style: "currency",
        currency: "PHP",
        minimumFractionDigits: 2,
    }).format(Number.isFinite(amount) ? amount : 0);
}

function getStatusChip(status = "", isDark = false) {
    const normalized = normalizeStatus(status);

    if (
        normalized === "confirmed" ||
        normalized === "approved" ||
        normalized === "paid" ||
        normalized === "completed"
    ) {
        return isDark
            ? "bg-[rgba(16,131,94,0.24)] text-[#98efcc] border border-[#22c58b]/18"
            : "bg-[#ecf8f2] text-[#0f7a51] border border-[#cceedd]";
    }

    if (
        normalized === "pending" ||
        normalized === "ongoing" ||
        normalized === "upcoming"
    ) {
        return isDark
            ? "bg-[rgba(133,102,26,0.24)] text-[#f5cf67] border border-[#d4af37]/18"
            : "bg-[#fff8e8] text-[#b07d12] border border-[#f4df9f]";
    }

    if (normalized === "cancelled" || normalized === "rejected") {
        return isDark
            ? "bg-[rgba(239,68,68,0.14)] text-[#fca5a5] border border-[rgba(248,113,113,0.24)]"
            : "bg-[#fef2f2] text-[#dc2626] border border-[#fecaca]";
    }

    return isDark
        ? "bg-[rgba(148,163,184,0.14)] text-[#d5e1dd] border border-white/10"
        : "bg-[#eef2f7] text-[#64748b] border border-[#dbe4ef]";
}

function shouldShowInEventManagement(status = "") {
    const normalized = normalizeStatus(status);
    return [
        "approved",
        "confirmed",
        "paid",
        "upcoming",
        "ongoing",
        "completed",
    ].includes(normalized);
}

function normalizeNumber(value) {
    const num = Number(value || 0);
    return Number.isFinite(num) ? num : 0;
}

function getBookingId(item) {
    return (
        item.bookingId ||
        item.booking_id ||
        item.booking_code ||
        item.bookingCode ||
        item.referenceNumber ||
        item.reference_number ||
        `BK-${item.id}`
    );
}

function formatBookingIdForDisplay(item) {
    const rawId = String(getBookingId(item) || "").trim();

    if (!rawId) return "BK-—";

    if (/^BK-\d+$/i.test(rawId)) {
        return rawId.toUpperCase();
    }

    if (item?.id !== undefined && item?.id !== null && item?.id !== "") {
        return `BK-${String(item.id).padStart(2, "0")}`;
    }

    return rawId;
}

function getTotalAmount(item) {
    return normalizeNumber(
        item.totalAmount ||
        item.estimatedTotal ||
        item.totalPrice ||
        item.price ||
        item.amount ||
        item.estimated_total ||
        item.total_price ||
        0
    );
}

function parseArrayField(value) {
    if (Array.isArray(value)) return value;
    if (!value) return [];
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        }
    }
    return [];
}

function mapQuotationToBooking(item) {
    return {
        ...item,
        bookingId: getBookingId(item),
        displayBookingId: formatBookingIdForDisplay(item),
        rawBookingId: getBookingId(item),
        fullName:
            item.full_name ||
            item.owner_name ||
            item.fullName ||
            item.client_name ||
            item.clientName ||
            "Client",
        contactNumber:
            item.contact_number ||
            item.contactNumber ||
            item.phone ||
            item.mobile ||
            "",
        email: item.email || item.owner_email || item.client_email || "",
        ownerEmail: item.owner_email || item.email || item.client_email || "",
        eventType: item.event_type || item.eventType || "Event",
        eventDate:
            item.preferred_date || item.event_date || item.eventDate || "",
        eventTime: item.event_time || item.eventTime || "",
        venue: item.venue || "",
        guestCount: normalizeNumber(
            item.guests || item.guest_count || item.guestCount || 0
        ),
        packageType:
            item.package_type || item.package_name || item.packageType || "",
        classicMenu: item.classic_menu || item.classicMenu || "",
        themePreference:
            item.theme_preference || item.themePreference || "",
        specialRequests:
            item.special_requests ||
            item.specialRequests ||
            item.notes ||
            "",
        totalAmount: getTotalAmount(item),
        assignedStaff: parseArrayField(
            item.assigned_staff || item.assignedStaff
        ),
        assignedInventory: parseArrayField(
            item.assigned_inventory || item.assignedInventory
        ),
        status: normalizeStatus(item.status || "pending"),
    };
}

async function updateQuotationRecord(id, payload) {
    if (typeof quotationService?.updateQuotation === "function") {
        return quotationService.updateQuotation(id, payload);
    }

    if (typeof quotationService?.updateStatus === "function" && payload?.status) {
        return quotationService.updateStatus(id, payload.status, payload);
    }

    throw new Error(
        "quotationService.updateQuotation is not available. Add updateQuotation in quotationService.js."
    );
}

function AdminEventManagement() {
    const theme = useAdminTheme();
    const isDark = theme === "dark";

    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [staffInput, setStaffInput] = useState({});
    const [staffDropdown, setStaffDropdown] = useState({});
    const [availableStaff, setAvailableStaff] = useState([]);
    const [inventoryInput, setInventoryInput] = useState({});
    const [availableInventory, setAvailableInventory] = useState([]);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState(getEditInitialState());
    const [popup, setPopup] = useState({
        open: false,
        type: "success",
        title: "",
        message: "",
    });

    const openPopup = useCallback((type, title, message) => {
        setPopup({
            open: true,
            type,
            title,
            message,
        });
    }, []);

    const closePopup = useCallback(() => {
        setPopup({
            open: false,
            type: "success",
            title: "",
            message: "",
        });
    }, []);

    const loadBookings = useCallback(async () => {
        setLoading(true);
        try {
            const rows = await quotationService.getQuotations();
            const mapped = Array.isArray(rows)
                ? rows
                    .map(mapQuotationToBooking)
                    .filter((item) =>
                        shouldShowInEventManagement(item.status)
                    )
                    .filter(
                        (item) =>
                            normalizeStatus(item.status) !== "cancelled" &&
                            normalizeStatus(item.status) !== "rejected"
                    )
                : [];

            setBookings(mapped);
        } catch (error) {
            console.error("Failed to load event management records:", error);
            openPopup(
                "error",
                "Load Failed",
                error.message || "Failed to load event records."
            );
        } finally {
            setLoading(false);
        }
    }, [openPopup]);

    useEffect(() => {
        loadBookings();
        loadAvailableStaff();
        loadAvailableInventory();
    }, [loadBookings]);

    const loadAvailableStaff = async () => {
        try {
            const API_BASE = import.meta.env.VITE_API_URL?.trim() || "http://localhost:8080/api";
            const res = await fetch(`${API_BASE}/staff`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (res.ok) {
                const data = await res.json();
                setAvailableStaff(Array.isArray(data) ? data : []);
            }
        } catch (error) {
            console.error("Failed to load staff:", error);
        }
    };

    const loadAvailableInventory = async () => {
        try {
            const API_BASE = import.meta.env.VITE_API_URL?.trim() || "http://localhost:8080/api";
            const res = await fetch(`${API_BASE}/inventory`, {
                method: "GET",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (res.ok) {
                const data = await res.json();
                setAvailableInventory(Array.isArray(data?.data) ? data.data : []);
            }
        } catch (error) {
            console.error("Failed to load inventory:", error);
        }
    };

    useEffect(() => {
        if (popup.open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [popup.open]);

    useEffect(() => {
        if (showEditModal) {
            document.body.style.overflow = "hidden";
        } else if (!popup.open) {
            document.body.style.overflow = "";
        }

        return () => {
            document.body.style.overflow = "";
        };
    }, [showEditModal, popup.open]);

    const summary = useMemo(() => {
        return {
            active: bookings.length,
            upcoming: bookings.filter((item) => {
                const d = new Date(item.eventDate || "");
                return !Number.isNaN(d.getTime());
            }).length,
            confirmed: bookings.filter((item) =>
                ["confirmed", "approved", "paid"].includes(
                    normalizeStatus(item.status)
                )
            ).length,
        };
    }, [bookings]);

    const handleAddStaff = async (booking) => {
        const value = (staffInput[booking.id] || "").trim();
        if (!value) return;

        const current = Array.isArray(booking.assignedStaff)
            ? booking.assignedStaff
            : [];

        const alreadyExists = current.some(
            (staff) => String(staff).trim().toLowerCase() === value.toLowerCase()
        );

        if (alreadyExists) {
            openPopup(
                "error",
                "Duplicate Staff",
                "That staff member is already assigned to this event."
            );
            return;
        }

        const nextAssignedStaff = [...current, value];

        try {
            setSaving(true);

            setBookings((prev) =>
                prev.map((b) =>
                    b.id === booking.id
                        ? { ...b, assignedStaff: nextAssignedStaff }
                        : b
                )
            );

            await updateQuotationRecord(booking.id, {
                assigned_staff: JSON.stringify(nextAssignedStaff),
                assignedStaff: nextAssignedStaff,
                updated_at: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            setStaffInput((prev) => ({ ...prev, [booking.id]: "" }));

            openPopup(
                "success",
                "Staff Added",
                "The staff member was added successfully."
            );
        } catch (error) {
            console.error("Failed to add staff:", error);
            await loadBookings();
            openPopup(
                "error",
                "Update Failed",
                error.message || "Failed to add staff member."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveStaff = async (booking, staffName) => {
        try {
            setSaving(true);

            const nextAssignedStaff = (booking.assignedStaff || []).filter(
                (name) => name !== staffName
            );

            setBookings((prev) =>
                prev.map((b) =>
                    b.id === booking.id
                        ? { ...b, assignedStaff: nextAssignedStaff }
                        : b
                )
            );

            await updateQuotationRecord(booking.id, {
                assigned_staff: JSON.stringify(nextAssignedStaff),
                assignedStaff: nextAssignedStaff,
                updated_at: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            openPopup(
                "success",
                "Staff Removed",
                "The staff member was removed successfully."
            );
        } catch (error) {
            console.error("Failed to remove staff:", error);
            await loadBookings();
            openPopup(
                "error",
                "Update Failed",
                error.message || "Failed to remove staff member."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleAddInventory = async (booking) => {
        const value = (inventoryInput[booking.id] || "").trim();
        if (!value) return;

        const current = Array.isArray(booking.assignedInventory)
            ? booking.assignedInventory
            : [];

        const alreadyExists = current.some(
            (item) => String(item).trim().toLowerCase() === value.toLowerCase()
        );

        if (alreadyExists) {
            openPopup(
                "error",
                "Duplicate Inventory",
                "That inventory item is already assigned to this event."
            );
            return;
        }

        const nextAssignedInventory = [...current, value];

        try {
            setSaving(true);

            setBookings((prev) =>
                prev.map((b) =>
                    b.id === booking.id
                        ? { ...b, assignedInventory: nextAssignedInventory }
                        : b
                )
            );

            await updateQuotationRecord(booking.id, {
                assigned_inventory: JSON.stringify(nextAssignedInventory),
                assignedInventory: nextAssignedInventory,
                updated_at: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            setInventoryInput((prev) => ({ ...prev, [booking.id]: "" }));

            openPopup(
                "success",
                "Inventory Added",
                "The inventory item was added successfully."
            );
        } catch (error) {
            console.error("Failed to add inventory:", error);
            await loadBookings();
            openPopup(
                "error",
                "Update Failed",
                error.message || "Failed to add inventory item."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleRemoveInventory = async (booking, itemName) => {
        try {
            setSaving(true);

            const nextAssignedInventory = (booking.assignedInventory || []).filter(
                (item) => item !== itemName
            );

            setBookings((prev) =>
                prev.map((b) =>
                    b.id === booking.id
                        ? { ...b, assignedInventory: nextAssignedInventory }
                        : b
                )
            );

            await updateQuotationRecord(booking.id, {
                assigned_inventory: JSON.stringify(nextAssignedInventory),
                assignedInventory: nextAssignedInventory,
                updated_at: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            openPopup(
                "success",
                "Inventory Removed",
                "The inventory item was removed successfully."
            );
        } catch (error) {
            console.error("Failed to remove inventory:", error);
            await loadBookings();
            openPopup(
                "error",
                "Update Failed",
                error.message || "Failed to remove inventory item."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleOpenEdit = (booking) => {
        setSelectedBooking(booking);
        setEditForm({
            fullName: booking.fullName || "",
            contactNumber: booking.contactNumber || "",
            email: booking.email || "",
            eventType: booking.eventType || "",
            eventDate: booking.eventDate ? toInputDate(booking.eventDate) : "",
            eventTime: booking.eventTime || "",
            venue: booking.venue || "",
            guestCount: booking.guestCount || "",
            packageType: booking.packageType || "",
            classicMenu: booking.classicMenu || "",
            themePreference: booking.themePreference || "",
            specialRequests: booking.specialRequests || "",
            status: capitalizeStatus(booking.status || "confirmed"),
        });
        setShowEditModal(true);
    };

    const handleCloseEdit = () => {
        setSelectedBooking(null);
        setShowEditModal(false);
        setEditForm(getEditInitialState());
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSaveEdit = async (e) => {
        e.preventDefault();
        if (!selectedBooking) return;

        try {
            setSaving(true);

            await updateQuotationRecord(selectedBooking.id, {
                full_name: editForm.fullName,
                fullName: editForm.fullName,
                contact_number: editForm.contactNumber,
                contactNumber: editForm.contactNumber,
                email: editForm.email,
                owner_email: editForm.email || selectedBooking.ownerEmail || "",
                ownerEmail: editForm.email || selectedBooking.ownerEmail || "",
                event_type: editForm.eventType,
                eventType: editForm.eventType,
                preferred_date: editForm.eventDate,
                eventDate: editForm.eventDate,
                preferredDate: editForm.eventDate,
                event_time: editForm.eventTime,
                eventTime: editForm.eventTime,
                venue: editForm.venue,
                guests: normalizeNumber(editForm.guestCount),
                guestCount: normalizeNumber(editForm.guestCount),
                package_type: editForm.packageType,
                packageType: editForm.packageType,
                classic_menu: editForm.classicMenu,
                classicMenu: editForm.classicMenu,
                theme_preference: editForm.themePreference,
                themePreference: editForm.themePreference,
                special_requests: editForm.specialRequests,
                specialRequests: editForm.specialRequests,
                status: normalizeStatus(editForm.status || "confirmed"),
                updated_at: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            });

            await loadBookings();
            handleCloseEdit();
            openPopup(
                "success",
                "Event Updated",
                "The booking details were updated successfully."
            );
        } catch (error) {
            console.error("Failed to update event:", error);
            openPopup(
                "error",
                "Update Failed",
                error.message || "Failed to update event details."
            );
        } finally {
            setSaving(false);
        }
    };

    const surfaceClass = isDark
        ? "border-white/10 bg-[linear-gradient(180deg,rgba(7,25,19,0.96)_0%,rgba(10,31,24,0.96)_100%)] shadow-[0_18px_50px_rgba(0,0,0,0.25)]"
        : "border-[#dce7e2] bg-white shadow-[0_18px_50px_rgba(14,61,47,0.07)]";

    const sectionClass = isDark
        ? "border-white/10 bg-[linear-gradient(180deg,rgba(8,28,22,0.96)_0%,rgba(10,34,26,0.96)_100%)] shadow-[0_14px_36px_rgba(0,0,0,0.22)]"
        : "border-[#dce7e2] bg-white shadow-[0_14px_36px_rgba(14,61,47,0.06)]";

    return (
        <>
            <div className="space-y-6">
                <motion.section
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className={`overflow-hidden rounded-[30px] border ${surfaceClass}`}
                >
                    <div className="relative overflow-hidden bg-[linear-gradient(135deg,#07382d_0%,#0c4d3d_34%,#0f6b52_68%,#18a06c_100%)] px-6 py-7 text-white md:px-8">
                        <div className="pointer-events-none absolute inset-0">
                            <div className="absolute -top-12 right-[-30px] h-40 w-40 rounded-full bg-[#d4af37]/20 blur-3xl" />
                            <div className="absolute bottom-[-30px] left-[-20px] h-28 w-28 rounded-full bg-white/10 blur-3xl" />
                        </div>

                        <motion.div
                            animate={{ x: ["-30%", "130%"] }}
                            transition={{
                                duration: 7,
                                repeat: Infinity,
                                repeatDelay: 2,
                                ease: "linear",
                            }}
                            className="pointer-events-none absolute inset-y-0 left-[-35%] w-[28%] rotate-[18deg] bg-gradient-to-r from-transparent via-white/10 to-transparent"
                        />

                        <div className="relative">
                            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/80">
                                <Sparkles size={13} />
                                Event Management
                            </div>

                            <h1 className="mt-4 text-3xl font-extrabold md:text-[42px]">
                                Admin Event Management
                            </h1>
                            <p className="mt-2 max-w-3xl text-sm leading-7 text-white/85 md:text-[15px]">
                                Manage booking schedules, assign staff, update event
                                details, and evaluate completed events in one polished
                                workspace.
                            </p>
                        </div>
                    </div>

                    <div
                        className={`grid gap-4 border-t px-5 py-5 md:grid-cols-3 md:px-6 ${isDark
                            ? "border-white/10 bg-[rgba(255,255,255,0.02)]"
                            : "border-[#e8efeb] bg-[#fbfdfc]"
                            }`}
                    >
                        <SummaryCard
                            icon={ClipboardList}
                            label="Active Events"
                            value={summary.active}
                            delay={0.05}
                            isDark={isDark}
                        />
                        <SummaryCard
                            icon={CalendarDays}
                            label="Upcoming Schedule"
                            value={summary.upcoming}
                            delay={0.1}
                            isDark={isDark}
                        />
                        <SummaryCard
                            icon={BadgeCheck}
                            label="Confirmed Events"
                            value={summary.confirmed}
                            delay={0.15}
                            isDark={isDark}
                        />
                    </div>
                </motion.section>

                {loading ? (
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-[24px] border p-10 text-center shadow-sm ${sectionClass}`}
                    >
                        <div
                            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${isDark
                                ? "bg-white/10 text-[#98efcc]"
                                : "bg-[#edf8f3] text-[#0f4d3c]"
                                }`}
                        >
                            <LoaderCircle className="animate-spin" size={24} />
                        </div>
                        <p
                            className={`mt-4 font-medium ${isDark ? "text-[#dce9e4]" : "text-gray-500"
                                }`}
                        >
                            Loading event records...
                        </p>
                    </motion.div>
                ) : bookings.length > 0 ? (
                    bookings.map((booking, index) => (
                        <MotionCard
                            key={booking.id || booking.bookingId}
                            delay={index * 0.06}
                            isDark={isDark}
                        >
                            <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
                                <div>
                                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                        <div>
                                            <p
                                                className={`text-xs font-semibold uppercase tracking-[0.18em] ${isDark
                                                    ? "text-[#f5cf67]"
                                                    : "text-[#b99117]"
                                                    }`}
                                            >
                                                Event Record
                                            </p>
                                            <h2
                                                className={`mt-1 text-2xl font-extrabold md:text-3xl ${isDark
                                                    ? "text-white"
                                                    : "text-[#0f4d3c]"
                                                    }`}
                                            >
                                                {booking.eventType || "Event"}
                                            </h2>
                                        </div>

                                        <span
                                            className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${getStatusChip(
                                                booking.status,
                                                isDark
                                            )}`}
                                        >
                                            {capitalizeStatus(booking.status)}
                                        </span>
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                        <InfoCard
                                            icon={FileText}
                                            label="Booking ID"
                                            value={
                                                booking.displayBookingId ||
                                                booking.bookingId
                                            }
                                            title={
                                                booking.rawBookingId ||
                                                booking.bookingId
                                            }
                                            isDark={isDark}
                                        />
                                        <InfoCard
                                            icon={User}
                                            label="Client"
                                            value={booking.fullName}
                                            isDark={isDark}
                                        />
                                        <InfoCard
                                            icon={CalendarDays}
                                            label="Event Date"
                                            value={formatDate(booking.eventDate)}
                                            isDark={isDark}
                                        />
                                        <InfoCard
                                            icon={MapPin}
                                            label="Venue"
                                            value={booking.venue || "Not set"}
                                            isDark={isDark}
                                        />
                                        <InfoCard
                                            icon={Users}
                                            label="Guests"
                                            value={booking.guestCount}
                                            isDark={isDark}
                                        />
                                        <InfoCard
                                            icon={ClipboardCheck}
                                            label="Total Amount"
                                            value={formatCurrency(
                                                booking.totalAmount
                                            )}
                                            highlight
                                            isDark={isDark}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <motion.div
                                        whileHover={{ y: -4 }}
                                        transition={{ duration: 0.2 }}
                                        className={`rounded-[24px] border p-5 shadow-sm ${isDark
                                            ? "border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.02)_0%,rgba(255,255,255,0.015)_100%)]"
                                            : "border-[#e4ece8] bg-[linear-gradient(180deg,#ffffff_0%,#fbfdfc_100%)]"
                                            }`}
                                    >
                                        <div className="mb-3 flex items-center gap-3">
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isDark
                                                    ? "bg-white/10 text-[#98efcc]"
                                                    : "bg-[#edf8f3] text-[#0f4d3c]"
                                                    }`}
                                            >
                                                <UserPlus size={19} />
                                            </div>
                                            <h3
                                                className={`text-xl font-extrabold ${isDark
                                                    ? "text-white"
                                                    : "text-[#0f4d3c]"
                                                    }`}
                                            >
                                                Assigned Staff
                                            </h3>
                                        </div>

                                        {Array.isArray(booking.assignedStaff) &&
                                            booking.assignedStaff.length > 0 ? (
                                            <div className="space-y-2">
                                                {booking.assignedStaff.map(
                                                    (staff, staffIndex) => (
                                                        <motion.div
                                                            key={`${booking.id}-${staff}-${staffIndex}`}
                                                            initial={{
                                                                opacity: 0,
                                                                x: -10,
                                                            }}
                                                            animate={{
                                                                opacity: 1,
                                                                x: 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.25,
                                                                delay:
                                                                    staffIndex *
                                                                    0.03,
                                                            }}
                                                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${isDark
                                                                ? "border-white/10 bg-white/5"
                                                                : "border-gray-200 bg-white"
                                                                }`}
                                                        >
                                                            <span
                                                                className={`font-medium ${isDark
                                                                    ? "text-white"
                                                                    : "text-[#0f4d3c]"
                                                                    }`}
                                                            >
                                                                {staff}
                                                            </span>
                                                            <button
                                                                onClick={() =>
                                                                    handleRemoveStaff(
                                                                        booking,
                                                                        staff
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                                className="text-sm font-bold text-red-500 transition hover:scale-105 hover:text-red-600 disabled:opacity-50"
                                                            >
                                                                Remove
                                                            </button>
                                                        </motion.div>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <div
                                                className={`rounded-2xl border px-4 py-5 text-sm ${isDark
                                                    ? "border-white/10 bg-white/5 text-[#b7cbc3]"
                                                    : "border-dashed border-[#dce7e2] bg-[#f8fbf9] text-slate-500"
                                                    }`}
                                            >
                                                No assigned staff yet.
                                            </div>
                                        )}

                                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                            <select
                                                value={staffDropdown[booking.id] || ""}
                                                onChange={(e) => {
                                                    const selectedStaff = e.target.value;
                                                    setStaffDropdown((prev) => ({
                                                        ...prev,
                                                        [booking.id]: selectedStaff,
                                                    }));
                                                    if (selectedStaff) {
                                                        setStaffInput((prev) => ({
                                                            ...prev,
                                                            [booking.id]: selectedStaff,
                                                        }));
                                                    }
                                                }}
                                                className={`flex-1 rounded-2xl px-4 py-3 outline-none transition ${isDark
                                                    ? "border border-white/10 bg-[#0b1f1a] text-white focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                                                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                                                    }`}
                                            >
                                                <option value="">Select staff from list...</option>
                                                {availableStaff.map((staff) => (
                                                    <option key={staff.id} value={staff.name}>
                                                        {staff.name} ({staff.role})
                                                    </option>
                                                ))}
                                            </select>
                                            <input
                                                type="text"
                                                value={staffInput[booking.id] || ""}
                                                onChange={(e) => {
                                                    setStaffInput((prev) => ({
                                                        ...prev,
                                                        [booking.id]: e.target.value,
                                                    }));
                                                    setStaffDropdown((prev) => ({
                                                        ...prev,
                                                        [booking.id]: "",
                                                    }));
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        handleAddStaff(booking);
                                                    }
                                                }}
                                                placeholder="Or enter on-call staff name"
                                                className={`flex-1 rounded-2xl px-4 py-3 outline-none transition ${isDark
                                                    ? "border border-white/10 bg-[#0b1f1a] text-white placeholder:text-white/35 focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                                                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                                                    }`}
                                            />
                                            <motion.button
                                                whileHover={{ y: -2, scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() =>
                                                    handleAddStaff(booking)
                                                }
                                                disabled={saving}
                                                className="rounded-2xl bg-[#0b4a3a] px-5 py-3 font-bold text-white transition hover:bg-[#09382d] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Add Staff
                                            </motion.button>
                                        </div>
                                    </motion.div>

                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15, duration: 0.3 }}
                                        className={`mt-6 rounded-[24px] border p-5 ${isDark
                                            ? "border-white/10 bg-white/5"
                                            : "border-gray-200 bg-white"
                                            }`}
                                    >
                                        <div className="mb-3 flex items-center gap-3">
                                            <div
                                                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isDark
                                                    ? "bg-white/10 text-[#98efcc]"
                                                    : "bg-[#edf8f3] text-[#0f4d3c]"
                                                    }`}
                                            >
                                                <Package size={19} />
                                            </div>
                                            <h3
                                                className={`text-xl font-extrabold ${isDark
                                                    ? "text-white"
                                                    : "text-[#0f4d3c]"
                                                    }`}
                                            >
                                                Assigned Inventory
                                            </h3>
                                        </div>

                                        {Array.isArray(booking.assignedInventory) &&
                                            booking.assignedInventory.length > 0 ? (
                                            <div className="space-y-2">
                                                {booking.assignedInventory.map(
                                                    (item, itemIndex) => (
                                                        <motion.div
                                                            key={`${booking.id}-${item}-${itemIndex}`}
                                                            initial={{
                                                                opacity: 0,
                                                                x: -10,
                                                            }}
                                                            animate={{
                                                                opacity: 1,
                                                                x: 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.25,
                                                                delay:
                                                                    itemIndex *
                                                                    0.03,
                                                            }}
                                                            className={`flex items-center justify-between rounded-2xl border px-4 py-3 ${isDark
                                                                ? "border-white/10 bg-white/5"
                                                                : "border-gray-200 bg-white"
                                                                }`}
                                                        >
                                                            <span
                                                                className={`font-medium ${isDark
                                                                    ? "text-white"
                                                                    : "text-[#0f4d3c]"
                                                                    }`}
                                                            >
                                                                {item}
                                                            </span>
                                                            <button
                                                                onClick={() =>
                                                                    handleRemoveInventory(
                                                                        booking,
                                                                        item
                                                                    )
                                                                }
                                                                disabled={
                                                                    saving
                                                                }
                                                                className="text-sm font-bold text-red-500 transition hover:scale-105 hover:text-red-600 disabled:opacity-50"
                                                            >
                                                                Remove
                                                            </button>
                                                        </motion.div>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <div
                                                className={`rounded-2xl border px-4 py-5 text-sm ${isDark
                                                    ? "border-white/10 bg-white/5 text-[#b7cbc3]"
                                                    : "border-dashed border-[#dce7e2] bg-[#f8fbf9] text-slate-500"
                                                    }`}
                                            >
                                                No assigned inventory yet.
                                            </div>
                                        )}

                                        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                                            <select
                                                value={inventoryInput[booking.id] || ""}
                                                onChange={(e) => {
                                                    const selectedItem = e.target.value;
                                                    setInventoryInput((prev) => ({
                                                        ...prev,
                                                        [booking.id]: selectedItem,
                                                    }));
                                                }}
                                                className={`flex-1 rounded-2xl px-4 py-3 outline-none transition ${isDark
                                                    ? "border border-white/10 bg-[#0b1f1a] text-white focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                                                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                                                    }`}
                                            >
                                                <option value="">Select inventory from list...</option>
                                                {availableInventory.map((inv) => (
                                                    <option key={inv.id} value={inv.itemName}>
                                                        {inv.itemName} ({inv.category}) - {inv.availableQuantity} {inv.unit}
                                                    </option>
                                                ))}
                                            </select>
                                            <motion.button
                                                whileHover={{ y: -2, scale: 1.02 }}
                                                whileTap={{ scale: 0.98 }}
                                                onClick={() =>
                                                    handleAddInventory(booking)
                                                }
                                                disabled={saving}
                                                className="rounded-2xl bg-[#0b4a3a] px-5 py-3 font-bold text-white transition hover:bg-[#09382d] disabled:cursor-not-allowed disabled:opacity-60"
                                            >
                                                Add Inventory
                                            </motion.button>
                                        </div>
                                    </motion.div>

                                    <motion.button
                                        whileHover={{ y: -2, scale: 1.01 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() =>
                                            handleOpenEdit(booking)
                                        }
                                        className="w-full rounded-2xl bg-[#0b4a3a] px-5 py-3 font-bold text-white transition hover:bg-[#09382d]"
                                    >
                                        Edit Event Details
                                    </motion.button>
                                </div>
                            </div>
                        </MotionCard>
                    ))
                ) : (
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-[24px] border p-8 text-center shadow-sm ${isDark
                            ? "border-white/10 bg-[linear-gradient(180deg,rgba(7,25,19,0.96)_0%,rgba(10,31,24,0.96)_100%)] text-[#b7cbc3]"
                            : "border-gray-100 bg-white text-gray-500"
                            }`}
                    >
                        No event records yet.
                    </motion.div>
                )}
            </div>

            <AnimatePresence>
                {showEditModal && selectedBooking && (
                    <ModalShell onClose={handleCloseEdit}>
                        <motion.div
                            initial={{ opacity: 0, y: 24, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 24, scale: 0.98 }}
                            transition={{ duration: 0.24 }}
                            className={`flex max-h-[calc(100vh-2rem)] w-full max-w-5xl flex-col overflow-hidden rounded-[30px] border shadow-[0_25px_60px_rgba(0,0,0,0.20)] ${isDark
                                ? "border-white/10 bg-[linear-gradient(180deg,rgba(10,33,27,0.99)_0%,rgba(13,40,32,0.99)_100%)]"
                                : "border-gray-100 bg-white"
                                }`}
                        >
                            <div
                                className={`sticky top-0 z-20 border-b px-5 py-5 backdrop-blur-md sm:px-8 ${isDark
                                    ? "border-white/10 bg-[rgba(11,31,26,0.94)]"
                                    : "border-gray-100 bg-white/95"
                                    }`}
                            >
                                <div className="flex items-start justify-between gap-4">
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#0f4d3c] text-white">
                                            <SquarePen size={22} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#b99117]">
                                                Event Management
                                            </p>
                                            <h2
                                                className={`truncate text-2xl font-extrabold sm:text-3xl ${isDark
                                                    ? "text-white"
                                                    : "text-[#0f4d3c]"
                                                    }`}
                                            >
                                                Edit Event Details
                                            </h2>
                                            <p
                                                className={`mt-1 text-sm ${isDark
                                                    ? "text-[#b7cbc3]"
                                                    : "text-slate-500"
                                                    }`}
                                            >
                                                Update booking information
                                                without cutting off the modal
                                                view.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleCloseEdit}
                                        className={`rounded-full p-2 transition ${isDark
                                            ? "text-white/70 hover:bg-white/10"
                                            : "text-gray-500 hover:bg-gray-100"
                                            }`}
                                    >
                                        <X size={24} />
                                    </button>
                                </div>
                            </div>

                            <form
                                onSubmit={handleSaveEdit}
                                className="flex min-h-0 flex-1 flex-col"
                            >
                                <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-8 sm:py-6">
                                    <div className="mb-5 grid gap-4 md:grid-cols-3">
                                        <PreviewInfo
                                            label="Booking ID"
                                            value={
                                                selectedBooking.displayBookingId ||
                                                selectedBooking.bookingId ||
                                                "—"
                                            }
                                            title={
                                                selectedBooking.rawBookingId ||
                                                selectedBooking.bookingId ||
                                                "—"
                                            }
                                            isDark={isDark}
                                        />
                                        <PreviewInfo
                                            label="Current Status"
                                            value={capitalizeStatus(
                                                selectedBooking.status
                                            )}
                                            isDark={isDark}
                                        />
                                        <PreviewInfo
                                            label="Current Amount"
                                            value={formatCurrency(
                                                selectedBooking.totalAmount
                                            )}
                                            isDark={isDark}
                                        />
                                    </div>

                                    <div className="grid gap-5 md:grid-cols-2">
                                        <Field
                                            label="Full Name"
                                            name="fullName"
                                            value={editForm.fullName}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Contact Number"
                                            name="contactNumber"
                                            value={editForm.contactNumber}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Email Address"
                                            name="email"
                                            value={editForm.email}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Event Type"
                                            name="eventType"
                                            value={editForm.eventType}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Event Date"
                                            name="eventDate"
                                            type="date"
                                            value={editForm.eventDate}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Event Time"
                                            name="eventTime"
                                            type="time"
                                            value={editForm.eventTime}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Venue / Location"
                                            name="venue"
                                            value={editForm.venue}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Number of Guests"
                                            name="guestCount"
                                            type="number"
                                            value={editForm.guestCount}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Preferred Package"
                                            name="packageType"
                                            value={editForm.packageType}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Classic Menu"
                                            name="classicMenu"
                                            value={editForm.classicMenu}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <Field
                                            label="Theme / Style Preference"
                                            name="themePreference"
                                            value={editForm.themePreference}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                        <SelectField
                                            label="Status"
                                            name="status"
                                            value={editForm.status}
                                            onChange={handleEditChange}
                                            options={[
                                                "Confirmed",
                                                "Approved",
                                                "Pending",
                                                "Upcoming",
                                                "Ongoing",
                                                "Completed",
                                                "Cancelled",
                                            ]}
                                            isDark={isDark}
                                        />
                                    </div>

                                    <div className="mt-5">
                                        <TextAreaField
                                            label="Special Requests"
                                            name="specialRequests"
                                            value={editForm.specialRequests}
                                            onChange={handleEditChange}
                                            isDark={isDark}
                                        />
                                    </div>
                                </div>

                                <div
                                    className={`sticky bottom-0 z-20 border-t px-5 py-4 backdrop-blur-md sm:px-8 ${isDark
                                        ? "border-white/10 bg-[rgba(11,31,26,0.94)]"
                                        : "border-gray-100 bg-white/95"
                                        }`}
                                >
                                    <div className="flex flex-col gap-3 sm:flex-row">
                                        <motion.button
                                            whileHover={{ y: -2, scale: 1.01 }}
                                            whileTap={{ scale: 0.98 }}
                                            type="submit"
                                            disabled={saving}
                                            className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0f4d3c] py-3.5 font-bold text-white transition hover:bg-[#0c3f31] disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            Save Changes
                                            <ArrowRight size={17} />
                                        </motion.button>
                                        <motion.button
                                            whileHover={{ y: -2, scale: 1.01 }}
                                            whileTap={{ scale: 0.98 }}
                                            type="button"
                                            onClick={handleCloseEdit}
                                            className="flex-1 rounded-2xl bg-[#d4af37] py-3.5 font-bold text-[#0b4a3a] transition hover:bg-[#c79f23]"
                                        >
                                            Cancel
                                        </motion.button>
                                    </div>
                                </div>
                            </form>
                        </motion.div>
                    </ModalShell>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {popup.open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
                        onClick={closePopup}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.97 }}
                            onClick={(e) => e.stopPropagation()}
                            className={`w-full max-w-md overflow-hidden rounded-[28px] border shadow-[0_25px_60px_rgba(0,0,0,0.25)] ${isDark
                                ? "border-white/10 bg-[linear-gradient(180deg,rgba(10,33,27,0.99)_0%,rgba(13,40,32,0.99)_100%)]"
                                : "border-gray-100 bg-white"
                                }`}
                        >
                            <div
                                className={`px-6 py-5 text-white ${popup.type === "success"
                                    ? "bg-gradient-to-r from-[#0f4d3c] via-[#11614c] to-[#22b67f]"
                                    : "bg-gradient-to-r from-[#b91c1c] via-[#dc2626] to-[#ef4444]"
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white/15">
                                        {popup.type === "success" ? (
                                            <ClipboardCheck size={30} />
                                        ) : (
                                            <X size={30} />
                                        )}
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">
                                            System Update
                                        </p>
                                        <h3 className="mt-1 text-2xl font-extrabold">
                                            {popup.title}
                                        </h3>
                                    </div>
                                </div>
                            </div>

                            <div className="px-6 py-6">
                                <p
                                    className={`text-[15px] leading-7 ${isDark
                                        ? "text-[#dce9e4]"
                                        : "text-gray-600"
                                        }`}
                                >
                                    {popup.message}
                                </p>

                                <motion.button
                                    whileHover={{ y: -2, scale: 1.01 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={closePopup}
                                    className={`mt-6 w-full rounded-2xl px-5 py-3.5 font-bold text-white transition ${popup.type === "success"
                                        ? "bg-[#0f4d3c] hover:bg-[#0c3f31]"
                                        : "bg-red-500 hover:bg-red-600"
                                        }`}
                                >
                                    Okay
                                </motion.button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

function ModalShell({ children, onClose }) {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
            <div
                className="absolute inset-0"
                onClick={onClose}
            />

            <div
                onClick={(e) => e.stopPropagation()}
                className="relative z-[9999] flex max-h-[calc(100vh-2rem)] w-full items-center justify-center overflow-y-auto"
            >
                {children}
            </div>
        </motion.div>
    );
}

function SummaryCard({ icon: Icon, label, value, delay = 0, isDark = false }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay }}
            whileHover={{ y: -4 }}
            className={`rounded-[22px] border p-4 shadow-sm transition-shadow hover:shadow-md ${isDark
                ? "border-white/10 bg-[linear-gradient(180deg,rgba(7,25,19,0.96)_0%,rgba(10,31,24,0.96)_100%)]"
                : "border-[#e2ebe7] bg-white"
                }`}
        >
            <div className="flex items-center gap-3">
                <div
                    className={`flex h-11 w-11 items-center justify-center rounded-2xl ${isDark
                        ? "border border-[#22c58b]/18 bg-[linear-gradient(135deg,rgba(16,96,69,0.45)_0%,rgba(22,146,102,0.24)_100%)] text-[#98efcc]"
                        : "bg-[linear-gradient(135deg,#edf8f3_0%,#dff1e8_100%)] text-[#0f4d3c]"
                        }`}
                >
                    <Icon size={20} />
                </div>
                <div>
                    <p
                        className={`text-xs font-semibold uppercase tracking-[0.18em] ${isDark ? "text-white/40" : "text-slate-400"
                            }`}
                    >
                        {label}
                    </p>
                    <h3
                        className={`mt-1 text-2xl font-extrabold ${isDark ? "text-white" : "text-[#0f4d3c]"
                            }`}
                    >
                        {value}
                    </h3>
                </div>
            </div>
        </motion.div>
    );
}

function MotionCard({ children, delay = 0, isDark = false }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.38, delay, ease: "easeOut" }}
            whileHover={{ y: -4 }}
            className={`rounded-[28px] border p-6 transition-shadow hover:shadow-[0_18px_42px_rgba(14,61,47,0.10)] ${isDark
                ? "border-white/10 bg-[linear-gradient(180deg,rgba(7,25,19,0.96)_0%,rgba(10,31,24,0.96)_100%)] shadow-[0_14px_36px_rgba(0,0,0,0.28)]"
                : "border-[#dce7e2] bg-white shadow-[0_14px_36px_rgba(14,61,47,0.06)]"
                }`}
        >
            {children}
        </motion.div>
    );
}

function InfoCard({
    icon: Icon,
    label,
    value,
    highlight = false,
    title = "",
    isDark = false,
}) {
    return (
        <motion.div
            whileHover={{ y: -3 }}
            transition={{ duration: 0.18 }}
            className={`rounded-[22px] border p-4 shadow-sm ${isDark
                ? "border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.02)_0%,rgba(255,255,255,0.015)_100%)]"
                : "border-[#e4ece8] bg-[linear-gradient(180deg,#ffffff_0%,#fbfdfc_100%)]"
                }`}
        >
            <div
                className={`mb-3 flex h-10 w-10 items-center justify-center rounded-2xl ${isDark
                    ? "bg-white/10 text-[#98efcc]"
                    : "bg-[#edf8f3] text-[#0f4d3c]"
                    }`}
            >
                <Icon size={18} />
            </div>
            <p
                className={`text-xs font-semibold uppercase tracking-[0.16em] ${isDark ? "text-white/40" : "text-slate-400"
                    }`}
            >
                {label}
            </p>
            <p
                title={title || value || ""}
                className={`mt-2 break-words text-base font-bold ${highlight
                    ? isDark
                        ? "text-[#f5cf67]"
                        : "text-[#b99117]"
                    : isDark
                        ? "text-white"
                        : "text-[#0f4d3c]"
                    }`}
            >
                {value || "—"}
            </p>
        </motion.div>
    );
}

function PreviewInfo({ label, value, title = "", isDark = false }) {
    return (
        <div
            className={`rounded-[20px] border p-4 ${isDark
                ? "border-white/10 bg-[#0f2a23]"
                : "border-[#e4ece8] bg-[#f8fbf9]"
                }`}
        >
            <p
                className={`text-xs font-semibold uppercase tracking-[0.16em] ${isDark ? "text-white/40" : "text-slate-400"
                    }`}
            >
                {label}
            </p>
            <p
                title={title || value || ""}
                className={`mt-2 break-words text-base font-bold ${isDark ? "text-white" : "text-[#0f4d3c]"
                    }`}
            >
                {value || "—"}
            </p>
        </div>
    );
}

function Field({
    label,
    name,
    value,
    onChange,
    type = "text",
    placeholder = "",
    isDark = false,
}) {
    return (
        <div>
            <label
                className={`mb-2 block text-sm font-semibold ${isDark ? "text-white" : "text-[#0f4d3c]"
                    }`}
            >
                {label}
            </label>
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-2xl px-4 py-3.5 outline-none transition ${isDark
                    ? "border border-white/10 bg-[#0b1f1a] text-white placeholder:text-white/35 focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                    }`}
            />
        </div>
    );
}

function SelectField({
    label,
    name,
    value,
    onChange,
    options = [],
    isDark = false,
}) {
    return (
        <div>
            <label
                className={`mb-2 block text-sm font-semibold ${isDark ? "text-white" : "text-[#0f4d3c]"
                    }`}
            >
                {label}
            </label>
            <select
                name={name}
                value={value}
                onChange={onChange}
                className={`w-full rounded-2xl px-4 py-3.5 outline-none transition ${isDark
                    ? "border border-white/10 bg-[#0b1f1a] text-white focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                    }`}
            >
                {options.map((option) => (
                    <option
                        key={option}
                        value={option}
                        className={isDark ? "bg-[#0b1f1a] text-white" : ""}
                    >
                        {option}
                    </option>
                ))}
            </select>
        </div>
    );
}

function TextAreaField({
    label,
    name,
    value,
    onChange,
    placeholder = "",
    rows = 5,
    isDark = false,
}) {
    return (
        <div>
            <label
                className={`mb-2 block text-sm font-semibold ${isDark ? "text-white" : "text-[#0f4d3c]"
                    }`}
            >
                {label}
            </label>
            <textarea
                name={name}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                rows={rows}
                className={`w-full resize-none rounded-2xl px-4 py-3.5 outline-none transition ${isDark
                    ? "border border-white/10 bg-[#0b1f1a] text-white placeholder:text-white/35 focus:border-[#d4af37]/40 focus:ring-2 focus:ring-[#d4af37]/15"
                    : "border border-gray-300 bg-white text-[#0f4d3c] focus:border-[#d4af37] focus:ring-2 focus:ring-[#d4af37]/20"
                    }`}
            />
        </div>
    );
}

export default AdminEventManagement;