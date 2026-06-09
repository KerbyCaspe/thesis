import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    MessageCircle,
    X,
    Send,
    Phone,
    MapPin,
    Mail,
    Package,
    Coins,
    CalendarDays,
    Copy,
    Sparkles,
    Bot,
} from "lucide-react";

function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL?.trim();

    if (!envUrl) {
        return "http://localhost:5000/api";
    }

    const cleaned = envUrl.replace(/\/+$/, "");
    return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = getApiBaseUrl();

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

export default function ChatBot() {
    const [open, setOpen] = useState(false);
    const [input, setInput] = useState("");
    const [showCallPopup, setShowCallPopup] = useState(false);
    const [chatMode, setChatMode] = useState(null);
    const [lastIntent, setLastIntent] = useState(null);
    const [isTyping, setIsTyping] = useState(false);

    const [messages, setMessages] = useState([
        {
            sender: "bot",
            text: "Hello! Welcome to Ebit's Catering and Services. How can I help you today?",
            time: "11:52 PM",
        },
    ]);

    const messagesEndRef = useRef(null);

    const PHONE_NUMBER = "0917 679 0643";
    const PHONE_NUMBER_RAW = "09176790643";
    const FB_PAGE = "https://www.facebook.com/ebitscateringandservices";
    const MAP_LINK =
        "https://www.google.com/maps/search/Blk+5+Lot+14+Tierra+Verde+Residences+Burol+3+Dasmarinas+City+Cavite";

    const quickReplies = [
        { label: "Start Inquiry", icon: <Mail size={15} /> },
        { label: "View Packages", icon: <Package size={15} /> },
        { label: "Pricing", icon: <Coins size={15} /> },
        { label: "Check Availability", icon: <CalendarDays size={15} /> },
    ];

    const getCurrentTime = () => {
        return new Date().toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
        });
    };

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({
                behavior: "smooth",
                block: "end",
            });
        }
    }, [messages, isTyping, open]);

    const addUserMessage = (text) => {
        setMessages((prev) => [
            ...prev,
            {
                sender: "user",
                text,
                time: getCurrentTime(),
            },
        ]);
    };

    const addBotMessage = (text) => {
        setMessages((prev) => [
            ...prev,
            {
                sender: "bot",
                text,
                time: getCurrentTime(),
            },
        ]);
    };

    const formatCurrency = (amount) => `₱${amount.toLocaleString()}`;
    const normalize = (text) => text.toLowerCase().trim();
    const hasAny = (msg, words) => words.some((word) => msg.includes(word));

    const extractGuests = (msg) => {
        const match =
            msg.match(/how much for (\d+)/i) ||
            msg.match(/for (\d+)\s*(guest|guests|pax|people|persons)/i) ||
            msg.match(/(\d+)\s*(guest|guests|pax|people|persons)/i) ||
            msg.match(/^(\d+)$/);

        return match ? parseInt(match[1], 10) : null;
    };

    const extractPhone = (msg) => {
        const match = msg.match(/09\d{9}/);
        return match ? match[0] : null;
    };

    const hasDate = (msg) => {
        return /\b(\d{1,2}\/\d{1,2}\/\d{2,4}|\d{4}-\d{2}-\d{2}|january|february|march|april|may|june|july|august|september|october|november|december)\b/i.test(
            msg
        );
    };

    const extractEventType = (msg) => {
        if (msg.includes("wedding")) return "Wedding";
        if (msg.includes("debut")) return "Debut";
        if (msg.includes("birthday")) return "Birthday";
        if (msg.includes("anniversary")) return "Anniversary";
        if (msg.includes("baptismal") || msg.includes("binyag")) return "Baptismal";
        return null;
    };

    const looksLikeInquiryReply = (msg) => {
        return (
            !!extractPhone(msg) ||
            !!extractGuests(msg) ||
            hasDate(msg) ||
            !!extractEventType(msg) ||
            msg.includes(",")
        );
    };

    const checkAvailability = async (dateValue) => {
        const response = await fetch(
            `${API_BASE_URL}/bookings/check-availability?date=${encodeURIComponent(
                dateValue
            )}`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.message || "Failed to check availability.");
        }

        return data;
    };

    const buildAvailabilityResultReply = (data, dateValue) => {
        const readableDate = formatReadableDate(dateValue);

        if (data?.available) {
            return `Good news! Based on the admin calendar, ${readableDate} is still available for booking. ✨

You may proceed with your booking inquiry or quotation request for this date.`;
        }

        return `Sorry, based on the admin calendar, ${readableDate} is already fully booked.

Please choose another event date.`;
    };

    const fetchPublicPackages = async () => {
        const response = await fetch(`${API_BASE_URL}/packages/public`, {
            method: "GET",
            credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data?.message || "Failed to load packages.");
        }

        return Array.isArray(data) ? data : data?.packages || data?.data || [];
    };

    const buildPublicPackagesReply = (packagesList) => {
        if (!packagesList.length) {
            return `Sorry, there are no available packages shown for clients right now.

Please contact Ebit's Catering directly for package assistance:
${PHONE_NUMBER}`;
        }

        const grouped = packagesList.reduce((map, item) => {
            const group = item.packageGroup || item.category || "Other Packages";

            if (!map[group]) {
                map[group] = [];
            }

            map[group].push(item);
            return map;
        }, {});

        const groupOrder = [
            "Wedding",
            "Debut",
            "Birthday",
            "Corporate",
            "Anniversary",
            "Christening",
            "Classic Menu",
            "Add-on",
            "Custom",
        ];

        const sortedGroups = Object.keys(grouped).sort((a, b) => {
            const aIndex = groupOrder.indexOf(a);
            const bIndex = groupOrder.indexOf(b);

            return (aIndex === -1 ? 999 : aIndex) - (bIndex === -1 ? 999 : bIndex);
        });

        const packageText = sortedGroups
            .map((group) => {
                const title =
                    group === "Add-on"
                        ? "ADD-ONS"
                        : group === "Classic Menu"
                        ? "CLASSIC MENUS"
                        : `${group.toUpperCase()} PACKAGES`;

                const items = grouped[group]
                    .map((item) => {
                        const price =
                            item.price ||
                            (item.rawPrice
                                ? `₱${Number(item.rawPrice).toLocaleString()}`
                                : "Price available upon request");

                        const pax = item.pax ? ` • ${item.pax}` : "";

                        return `• ${item.title} - ${price}${pax}`;
                    })
                    .join("\n");

                return `${title}\n${items}`;
            })
            .join("\n\n");

        return `Of course! Here are the currently available packages from our admin package list:

${packageText}

You can also ask:
• "What is included in Classic Debut?"
• "What is included in the 75k Wedding Package?"
• "What is included in Diamond Elite Debut?"

Only active packages marked as "Show on Client" are displayed here.`;
    };

    const normalizeSearchText = (value) => {
        return String(value || "")
            .toLowerCase()
            .replace(/[₱,]/g, "")
            .replace(/[^a-z0-9\s]/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    };

    const findMatchingPackage = (packagesList, messageText) => {
        const message = normalizeSearchText(messageText);

        let bestMatch = null;
        let bestScore = 0;

        packagesList.forEach((item) => {
            const title = normalizeSearchText(item.title);
            const group = normalizeSearchText(item.packageGroup || item.category);

            const rawPrice =
                Number(
                    item.rawPrice ||
                        String(item.price || "").replace(/[₱,\s]/g, "")
                ) || 0;

            const pricePlain = rawPrice ? String(rawPrice) : "";
            const priceK =
                rawPrice && rawPrice % 1000 === 0
                    ? `${rawPrice / 1000}k`
                    : "";

            if (title && message.includes(title)) {
                bestMatch = item;
                bestScore = 999;
                return;
            }

            let score = 0;

            const titleWords = title
                .split(" ")
                .filter((word) => word.length > 2);

            titleWords.forEach((word) => {
                if (message.includes(word)) score += 1;
            });

            if (group && message.includes(group)) score += 1;
            if (pricePlain && message.includes(pricePlain)) score += 3;
            if (priceK && message.includes(priceK)) score += 3;

            if (score > bestScore) {
                bestScore = score;
                bestMatch = item;
            }
        });

        return bestScore >= 2 ? bestMatch : null;
    };

    const buildPackageDetailsReply = (item) => {
        const features = Array.isArray(item.features) ? item.features : [];

        const price =
            item.price ||
            (item.rawPrice
                ? `₱${Number(item.rawPrice).toLocaleString()}`
                : "Price available upon request");

        const pax = item.pax ? `\nPax: ${item.pax}` : "";

        const description = item.description
            ? `\n\nDescription:\n${item.description}`
            : "";

        const inclusions = features.length
            ? features.map((feature) => `• ${feature}`).join("\n")
            : "No inclusions/details are listed for this package yet.";

        return `${String(item.title || "Selected Package").toUpperCase()}

Price: ${price}${pax}${description}

Inclusions / Details:
${inclusions}`;
    };

    const buildPackageChoicesReply = (packagesList) => {
        if (!packagesList.length) {
            return `Sorry, there are no available packages shown for clients right now.

Please contact Ebit's Catering directly:
${PHONE_NUMBER}`;
        }

        const packageNames = packagesList
            .map((item) => {
                const price =
                    item.price ||
                    (item.rawPrice
                        ? `₱${Number(item.rawPrice).toLocaleString()}`
                        : "Price available upon request");

                return `• ${item.title} - ${price}`;
            })
            .join("\n");

        return `I can show the inclusions of a package. Please tell me the exact package name.

Available packages:
${packageNames}

Examples:
• "What is included in Classic Debut?"
• "Ano laman ng Diamond Elite Debut?"
• "Ano kasama sa 75k wedding package?"`;
    };

    const handlePackageDetailsQuestion = async (messageText) => {
        addUserMessage(messageText);
        setInput("");
        setIsTyping(true);

        try {
            const packagesList = await fetchPublicPackages();
            const matchedPackage = findMatchingPackage(packagesList, messageText);

            setTimeout(() => {
                setIsTyping(false);

                if (!matchedPackage) {
                    addBotMessage(buildPackageChoicesReply(packagesList));
                    setChatMode("packages");
                    setLastIntent("packages");
                    return;
                }

                addBotMessage(buildPackageDetailsReply(matchedPackage));
                setChatMode("packages");
                setLastIntent("package_details");
            }, 700);
        } catch (error) {
            console.error("Load package details error:", error);

            setTimeout(() => {
                setIsTyping(false);
                addBotMessage(`Sorry, I could not load the package details right now.

Please try again later or contact Ebit's Catering directly:
${PHONE_NUMBER}`);
            }, 700);
        }
    };

    const handleViewPackagesClick = async (messageText = "View Packages") => {
        addUserMessage(messageText);
        setInput("");
        setIsTyping(true);

        try {
            const packagesList = await fetchPublicPackages();
            const reply = buildPublicPackagesReply(packagesList);

            setTimeout(() => {
                setIsTyping(false);
                addBotMessage(reply);
                setLastIntent("packages");
                setChatMode("packages");
            }, 700);
        } catch (error) {
            console.error("Load public packages error:", error);

            setTimeout(() => {
                setIsTyping(false);
                addBotMessage(`Sorry, I could not load the current package list right now.

Please try again later or contact Ebit's Catering directly:
${PHONE_NUMBER}`);
            }, 700);
        }
    };

    const copyPhoneNumber = async () => {
        try {
            await navigator.clipboard.writeText(PHONE_NUMBER_RAW);
            addBotMessage(
                `Sure! I copied our contact number for you.

You may call us at:
${PHONE_NUMBER}

You can also message our Facebook page here:
${FB_PAGE}`
            );
        } catch {
            addBotMessage(`You may call us at ${PHONE_NUMBER}.`);
        }
    };

    const getInquiryAcknowledgement = (message) => {
        return `Thank you! I’ve received your inquiry details. ✨

Here’s what you sent:
${message}

Our team can review this and help you choose the most suitable package for your event.

For faster processing, please make sure your details include:
• Full Name
• Contact Number
• Event Type
• Preferred Date
• Number of Guests
• Special Requests

You may also continue through the "Get Quotation" button on our website if you'd like a more complete inquiry process.`;
    };

    const getBotReply = (message) => {
        const msg = normalize(message);
        const guests = extractGuests(msg);
        const phone = extractPhone(msg);
        const dateDetected = hasDate(msg);
        const eventType = extractEventType(msg);

        if (
            hasAny(msg, [
                "hello",
                "hi",
                "hey",
                "good morning",
                "good afternoon",
                "good evening",
            ])
        ) {
            setLastIntent("greeting");
            return `Hello! Welcome to Ebit's Catering and Services. ✨

How can I help you today?

You can ask me about:
• Packages
• Pricing
• Availability
• Booking inquiries
• Contact information
• Location`;
        }

        if (hasAny(msg, ["thank you", "thanks", "ty", "salamat"])) {
            setLastIntent("thanks");
            return `You're very welcome! ✨

If you still need help with packages, pricing, or booking concerns, just send me a message anytime.`;
        }

        if (hasAny(msg, ["start inquiry", "i want to inquire", "inquire", "inquiry"])) {
            setChatMode("inquiry");
            setLastIntent("inquiry");
            return `I'd be happy to help you start your inquiry. ✨

Please send the following details:
• Full Name
• Contact Number
• Event Type (Wedding, Debut, Birthday, etc.)
• Preferred Date
• Number of Guests
• Special Requests

Example:
"Maria Santos, 09123456789, Birthday, April 1, 2026, 50 guests, simple setup"

Once you send those details, I’ll acknowledge them and guide you on the next step.`;
        }

        if (chatMode === "inquiry" && looksLikeInquiryReply(msg)) {
            setLastIntent("inquiry_details");
            return getInquiryAcknowledgement(message);
        }

        if (
            hasAny(msg, [
                "quotation",
                "quote",
                "get quotation",
                "quotation form",
            ])
        ) {
            setChatMode("quotation");
            setLastIntent("quotation");
            return `Sure! For a quotation request, please provide these details:

• Event Type
• Preferred Date
• Number of Guests
• Preferred Package if any
• Special Requests

Example:
"I need a quotation for a wedding on December 18, 2026 for 100 guests."

You may also click the "Get Quotation" button on our website to continue.`;
        }

        if (chatMode === "quotation" && (guests || dateDetected || eventType || phone)) {
            setLastIntent("quotation_details");
            return `Thank you! Your quotation request details have been noted. ✨

Here’s what you sent:
${message}

Our team can review your request and prepare the most suitable package recommendation and quotation for your event.`;
        }

        if (hasAny(msg, ["pricing", "price", "how much", "rates", "rate", "magkano"])) {
            setChatMode("pricing");
            setLastIntent("pricing");

            if (guests && guests > 0 && guests <= 1000) {
                const total = guests * 400;
                return `For ${guests} guests, the estimated base catering rate is:

${guests} × ₱400 = ${formatCurrency(total)}

Please note that this is the base rate only and does not yet include package inclusions or add-ons.

You can also click View Packages to see the current admin package list.`;
            }

            return `Our pricing starts at ₱400 per guest.

Formula:
Total = (Guests × ₱400) + Add-ons

Sample estimates:
• 50 guests = ₱20,000
• 75 guests = ₱30,000
• 100 guests = ₱40,000
• 150 guests = ₱60,000

You can also click View Packages to see the current package list from admin.`;
        }

        if (chatMode === "pricing" && guests && guests > 0 && guests <= 1000) {
            setLastIntent("pricing_followup");
            const total = guests * 400;
            return `For ${guests} guests, the estimated base catering price is:

${guests} × ₱400 = ${formatCurrency(total)}

That does not yet include add-ons. You can also click View Packages to see available packages from admin.`;
        }

        if (
            hasAny(msg, [
                "check availability",
                "availability",
                "available",
                "date available",
                "is this available",
            ])
        ) {
            setChatMode("availability");
            setLastIntent("availability");

            return `Sure! Please send your preferred event date so I can check the admin calendar.

Examples:
• July 16 2026
• 2026-07-16
• March 15, 2026`;
        }

        if (chatMode === "availability" && (eventType || guests)) {
            setLastIntent("availability_details");
            return `I noted those details. Please send the preferred event date so I can check the admin calendar.

Examples:
• July 16 2026
• 2026-07-16
• March 15, 2026`;
        }

        if (hasAny(msg, ["book", "booking", "reserve", "reservation", "i want to book"])) {
            setChatMode("booking");
            setLastIntent("booking");
            return `Of course! To start your booking request, please send:

• Full Name
• Contact Number
• Event Type
• Preferred Date
• Number of Guests
• Preferred Package
• Special Requests

You may also use the "Get Quotation" button on our website if you want a more complete booking inquiry process.`;
        }

        if (chatMode === "booking" && (guests || dateDetected || eventType || phone)) {
            setLastIntent("booking_details");
            return `Thank you! Your booking details have been noted. ✨

Here’s what you sent:
${message}

Our team can review your request and guide you through the next step of the booking process.`;
        }

        if (
            hasAny(msg, [
                "payment",
                "downpayment",
                "down payment",
                "mode of payment",
                "pay",
            ])
        ) {
            setLastIntent("payment");
            return `For payment and downpayment concerns, we recommend contacting Ebit's Catering directly so our team can give you the most accurate details based on your package and event requirements.

You may contact us through:
• Phone: ${PHONE_NUMBER}
• Facebook: ${FB_PAGE}`;
        }

        if (
            hasAny(msg, [
                "call",
                "call us",
                "contact",
                "contact number",
                "phone",
                "phone number",
                "number",
            ])
        ) {
            setLastIntent("contact");
            return `You can contact Ebit's Catering through:

Phone: ${PHONE_NUMBER}
Facebook: ${FB_PAGE}

If you're using a mobile phone, you can tap the Call Us button below to call directly.`;
        }

        if (hasAny(msg, ["facebook", "fb page", "messenger", "page link", "social media"])) {
            setLastIntent("facebook");
            return `You can message us on Facebook here:

${FB_PAGE}

Our page is open for inquiries and updates as well.`;
        }

        if (
            hasAny(msg, [
                "location",
                "address",
                "where are you located",
                "where are you",
                "located",
            ])
        ) {
            setLastIntent("location");
            return `Our location is:

Blk 5 Lot 14 Tierra Verde Residences
Burol 3, Dasmariñas City, Cavite

You can also use the Location button below to open it on Google Maps.`;
        }

        if (hasAny(msg, ["business hours", "hours", "open", "opening hours", "what time"])) {
            setLastIntent("hours");
            return `For business hours and immediate response concerns, we recommend contacting Ebit's Catering directly through phone or Facebook so our team can assist you right away.

Phone: ${PHONE_NUMBER}
Facebook: ${FB_PAGE}`;
        }

        if (lastIntent === "packages" && hasAny(msg, ["which one", "best", "recommend", "suggest"])) {
            return `If you're choosing a package, it usually depends on your event type, guest count, and budget.

You can tell me your:
• Event type
• Number of guests
• Budget range

and I’ll suggest based on the available package list.`;
        }

        if (chatMode === "inquiry" && guests) {
            return getInquiryAcknowledgement(message);
        }

        if (dateDetected && (chatMode === "inquiry" || chatMode === "booking")) {
            return `Thanks! I noted the date you sent.

Please also include:
• Event type
• Number of guests
• Contact number

That way, our team can process your request more accurately.`;
        }

        return `I’d be happy to help. ✨

You can ask me about:
• Packages
• Package inclusions
• Pricing
• Availability
• Booking inquiries
• Contact information
• Facebook page
• Location

Examples:
• "View packages"
• "Ano laman ng Classic Debut?"
• "What is included in 75k wedding package?"
• "Check availability"`;
    };

    const handleSend = async (textFromButton = null) => {
        const finalMessage = textFromButton || input;
        if (!finalMessage.trim()) return;

        const normalizedMessage = normalize(finalMessage);

        const hasPackageDetailsIntent = hasAny(normalizedMessage, [
            "included",
            "include",
            "includes",
            "inclusion",
            "inclusions",
            "laman",
            "nilalaman",
            "kasama",
            "ano kasama",
            "ano laman",
            "ano nilalaman",
            "details",
            "detail",
            "features",
            "what is included",
            "what includes",
        ]);

        if (hasPackageDetailsIntent) {
            await handlePackageDetailsQuestion(finalMessage);
            return;
        }

        const hasPackageIntent = hasAny(normalizedMessage, [
            "view packages",
            "packages",
            "package",
            "show packages",
            "package list",
            "available packages",
            "wedding packages",
            "debut packages",
            "birthday packages",
            "add-ons",
            "addons",
            "menu",
            "menus",
        ]);

        if (hasPackageIntent) {
            await handleViewPackagesClick(finalMessage);
            return;
        }

        addUserMessage(finalMessage);
        setInput("");
        setIsTyping(true);

        const hasAvailabilityIntent = hasAny(normalizedMessage, [
            "check availability",
            "availability",
            "available",
            "date available",
            "is this available",
            "check date",
            "available ba",
            "available po ba",
        ]);

        const messageHasDate = hasDate(normalizedMessage);
        const messageHasGuests = !!extractGuests(normalizedMessage);
        const messageHasPhone = !!extractPhone(normalizedMessage);
        const messageHasEventType = !!extractEventType(normalizedMessage);

        const dateOnlyMessage =
            messageHasDate &&
            !messageHasGuests &&
            !messageHasPhone &&
            !messageHasEventType;

        const isAvailabilityDateReply =
            (chatMode === "availability" && messageHasDate) ||
            (lastIntent === "availability" && messageHasDate) ||
            (hasAvailabilityIntent && messageHasDate) ||
            dateOnlyMessage;

        if (isAvailabilityDateReply) {
            const preferredDate = parsePreferredDate(finalMessage);

            if (!preferredDate) {
                setTimeout(() => {
                    setIsTyping(false);
                    addBotMessage(`Please send a valid event date.

Examples:
• July 16 2026
• 2026-07-16
• March 15, 2026`);
                }, 700);

                return;
            }

            try {
                const availabilityData = await checkAvailability(preferredDate);

                const reply = buildAvailabilityResultReply(
                    availabilityData,
                    preferredDate
                );

                setTimeout(() => {
                    setIsTyping(false);
                    addBotMessage(reply);
                    setLastIntent("availability_checked");
                    setChatMode(null);
                }, 700);
            } catch (error) {
                console.error("Availability check error:", error);

                setTimeout(() => {
                    setIsTyping(false);
                    addBotMessage(`Sorry, I could not check the admin calendar right now.

Please try again later or contact Ebit's Catering directly:
${PHONE_NUMBER}`);
                    setChatMode(null);
                }, 700);
            }

            return;
        }

        const reply = getBotReply(finalMessage);

        setTimeout(() => {
            setIsTyping(false);
            addBotMessage(reply);
        }, 700);
    };

    const handleCheckAvailabilityClick = () => {
        addUserMessage("Check Availability");
        setInput("");
        setChatMode("availability");
        setLastIntent("availability");
        setIsTyping(true);

        setTimeout(() => {
            setIsTyping(false);
            addBotMessage(`Sure! I can check the admin calendar for your preferred event date. ✨

Please send the date you want to check.

Examples:
• July 16 2026
• 2026-07-16
• March 15, 2026

After you send the date, I will reply if it is still available or already fully booked.`);
        }, 700);
    };

    const handleCallUs = () => {
        addUserMessage("Call Us");
        setIsTyping(true);

        const callReply = `Of course! You can reach Ebit's Catering through:

Phone: ${PHONE_NUMBER}
Facebook: ${FB_PAGE}

If you're using a mobile phone, the call can open directly.
If you're on desktop, you can copy the number from the popup.`;

        setTimeout(() => {
            setIsTyping(false);
            addBotMessage(callReply);
        }, 500);

        if (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
            setTimeout(() => {
                window.location.href = `tel:${PHONE_NUMBER_RAW}`;
            }, 650);
        } else {
            setShowCallPopup(true);
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-[9999] max-h-[calc(100vh-40px)] sm:bottom-6 sm:right-6">
            <AnimatePresence>
                {!open && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.7, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.7, y: 20 }}
                        transition={{ duration: 0.32 }}
                        onClick={() => setOpen(true)}
                        className="group relative flex h-[74px] w-[74px] items-center justify-center rounded-full border border-[#d4af37]/35 bg-[linear-gradient(135deg,#d4af37_0%,#f3d769_48%,#b78917_100%)] shadow-[0_20px_40px_rgba(15,77,60,0.28)]"
                    >
                        <span className="absolute inset-0 rounded-full bg-[#d4af37]/20 animate-[ping_2.5s_ease-out_infinite]"></span>
                        <span className="absolute -inset-2 rounded-full bg-[#d4af37]/15 blur-xl"></span>
                        <MessageCircle
                            size={31}
                            className="relative z-10 text-[#0b4f3a] transition-transform duration-300 group-hover:scale-110"
                        />
                    </motion.button>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 34, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 18, scale: 0.98 }}
                        transition={{ duration: 0.28, ease: "easeOut" }}
                        className="flex h-[min(780px,calc(100vh-40px))] w-[520px] max-w-[calc(100vw-20px)] flex-col overflow-hidden rounded-[30px] border border-white/40 bg-white/95 shadow-[0_30px_90px_rgba(2,20,16,0.26)] backdrop-blur-xl"
                    >
                        <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0b4f3a_0%,#0d6047_55%,#07382d_100%)] px-5 py-5 text-white">
                            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-[#d4af37]/20 blur-2xl"></div>
                            <div className="absolute left-0 bottom-0 h-24 w-24 rounded-full bg-white/10 blur-2xl"></div>

                            <div className="relative flex items-start justify-between gap-4">
                                <div className="flex items-start gap-3">
                                    <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#f4d56a_0%,#d4af37_60%,#b88919_100%)] shadow-lg">
                                        <Bot size={28} className="text-[#0b4f3a]" />
                                        <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-[#0b4f3a] bg-lime-400 shadow-[0_0_12px_rgba(132,204,22,0.85)]"></span>
                                    </div>

                                    <div>
                                        <div className="flex items-center gap-2">
                                            <h2 className="text-[21px] font-extrabold leading-none tracking-tight sm:text-[22px]">
                                                Ebit&apos;s Catering
                                            </h2>
                                            <Sparkles size={16} className="text-[#f4d56a]" />
                                        </div>

                                        <p className="mt-1 text-sm text-white/75">
                                            Virtual Assistant
                                        </p>

                                        <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[12px] text-white/95 backdrop-blur">
                                            <span className="h-2.5 w-2.5 rounded-full bg-lime-400 shadow-[0_0_10px_rgba(132,204,22,0.95)]"></span>
                                            Online now
                                        </div>
                                    </div>
                                </div>

                                <motion.button
                                    whileHover={{ rotate: 90, scale: 1.05 }}
                                    whileTap={{ scale: 0.94 }}
                                    onClick={() => setOpen(false)}
                                    className="rounded-full border border-white/10 bg-white/10 p-2 text-white/90 hover:bg-white/15 hover:text-white"
                                >
                                    <X size={20} />
                                </motion.button>
                            </div>
                        </div>

                        <div className="flex min-h-0 flex-1 flex-col bg-[linear-gradient(180deg,#f8faf9_0%,#f2f5f3_100%)]">
                            <div className="chatbot-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
                                <div className="space-y-4">
                                    {messages.map((msg, index) => (
                                        <motion.div
                                            key={index}
                                            initial={{ opacity: 0, y: 14 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.22 }}
                                            className={`flex ${
                                                msg.sender === "user"
                                                    ? "justify-end"
                                                    : "justify-start"
                                            }`}
                                        >
                                            <div
                                                className={`flex max-w-[88%] flex-col ${
                                                    msg.sender === "user"
                                                        ? "items-end"
                                                        : "items-start"
                                                }`}
                                            >
                                                <div
                                                    className={`whitespace-pre-line rounded-[22px] px-4 py-3 text-[14px] leading-7 sm:text-[15px] ${
                                                        msg.sender === "bot"
                                                            ? "border border-[#e5e7eb] bg-white text-slate-700 shadow-[0_10px_25px_rgba(0,0,0,0.06)]"
                                                            : "bg-[linear-gradient(135deg,#d4af37_0%,#f4d56a_100%)] text-[#0b4f3a] shadow-[0_12px_30px_rgba(212,175,55,0.30)]"
                                                    }`}
                                                >
                                                    {msg.text}
                                                </div>

                                                <p
                                                    className={`mt-1.5 px-1 text-[11px] text-slate-400 ${
                                                        msg.sender === "user"
                                                            ? "text-right"
                                                            : "text-left"
                                                    }`}
                                                >
                                                    {msg.time}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}

                                    {isTyping && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 8 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="flex justify-start"
                                        >
                                            <div className="rounded-[20px] border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_10px_24px_rgba(0,0,0,0.06)]">
                                                <div className="flex items-center gap-1.5">
                                                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f4d3c] [animation-delay:-0.3s]"></span>
                                                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f4d3c] [animation-delay:-0.15s]"></span>
                                                    <span className="h-2.5 w-2.5 animate-bounce rounded-full bg-[#0f4d3c]"></span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}

                                    <div ref={messagesEndRef}></div>
                                </div>
                            </div>

                            <div className="border-t border-slate-200/80 bg-white/95 px-4 py-4 backdrop-blur sm:px-5">
                                <div className="mb-3 flex items-center gap-2">
                                    <div className="h-6 w-1 rounded-full bg-[linear-gradient(180deg,#d4af37_0%,#0f4d3c_100%)]"></div>
                                    <p className="text-[13px] font-bold uppercase tracking-[0.12em] text-[#0b4f3a]">
                                        Quick Replies
                                    </p>
                                </div>

                                <div className="mb-4 grid grid-cols-2 gap-2.5">
                                    {quickReplies.map((item, index) => (
                                        <motion.button
                                            key={index}
                                            whileHover={{ y: -2, scale: 1.01 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                if (item.label === "Check Availability") {
                                                    handleCheckAvailabilityClick();
                                                    return;
                                                }

                                                if (item.label === "View Packages") {
                                                    handleViewPackagesClick(item.label);
                                                    return;
                                                }

                                                handleSend(item.label);
                                            }}
                                            className="flex items-center justify-center gap-2 rounded-2xl border border-[#e7eaed] bg-white px-3 py-3 text-[13px] font-semibold text-[#0b4f3a] shadow-[0_6px_18px_rgba(0,0,0,0.06)] transition-all duration-200 hover:border-[#d4af37]/70 hover:bg-[#fffdf6] hover:shadow-[0_12px_26px_rgba(212,175,55,0.18)] sm:text-[14px]"
                                        >
                                            <span className="text-[#b99117]">
                                                {item.icon}
                                            </span>
                                            <span className="truncate">
                                                {item.label}
                                            </span>
                                        </motion.button>
                                    ))}
                                </div>

                                <div className="mb-4 flex items-center gap-3">
                                    <div className="relative flex-1">
                                        <input
                                            type="text"
                                            placeholder={
                                                chatMode === "availability"
                                                    ? "Type event date, example: July 16 2026"
                                                    : "Type your message..."
                                            }
                                            value={input}
                                            onChange={(e) => setInput(e.target.value)}
                                            onKeyDown={(e) =>
                                                e.key === "Enter" && handleSend()
                                            }
                                            className="w-full rounded-2xl border border-[#e5e7eb] bg-[#fafaf9] px-4 py-3.5 pr-12 text-[14px] outline-none transition focus:border-[#d4af37] focus:bg-white focus:shadow-[0_0_0_4px_rgba(212,175,55,0.12)] sm:text-[15px]"
                                        />
                                        <MessageCircle
                                            size={17}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300"
                                        />
                                    </div>

                                    <motion.button
                                        whileHover={{ scale: 1.04, rotate: -8 }}
                                        whileTap={{ scale: 0.95 }}
                                        onClick={() => handleSend()}
                                        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#d4af37_0%,#f4d56a_100%)] shadow-[0_12px_26px_rgba(212,175,55,0.34)]"
                                    >
                                        <Send size={20} className="text-[#0b4f3a]" />
                                    </motion.button>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <motion.button
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={handleCallUs}
                                        className="flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#10b53f_0%,#079230_100%)] py-3.5 text-[14px] font-bold text-white shadow-[0_14px_26px_rgba(12,168,58,0.24)] sm:text-[15px]"
                                    >
                                        <Phone size={17} />
                                        Call Us
                                    </motion.button>

                                    <motion.a
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.98 }}
                                        href={MAP_LINK}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#0b4f3a_0%,#10684d_100%)] py-3.5 text-[14px] font-bold text-white shadow-[0_14px_26px_rgba(11,79,58,0.24)] sm:text-[15px]"
                                    >
                                        <MapPin size={17} />
                                        Location
                                    </motion.a>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {showCallPopup && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/45 px-4 backdrop-blur-[2px]"
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.94 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 12, scale: 0.97 }}
                            className="w-full max-w-sm rounded-[28px] border border-white/30 bg-white/95 p-6 text-center shadow-[0_30px_70px_rgba(0,0,0,0.22)] backdrop-blur-xl"
                        >
                            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#f7e7a6_0%,#d4af37_100%)] shadow-md">
                                <Phone className="text-[#0B4F3A]" size={28} />
                            </div>

                            <h3 className="mb-2 text-2xl font-extrabold text-[#0B4F3A]">
                                Call Ebit&apos;s Catering
                            </h3>

                            <p className="mb-5 text-[15px] leading-7 text-slate-600">
                                You&apos;re using a desktop browser. Please call us at:
                            </p>

                            <p className="mb-6 bg-gradient-to-r from-[#b99117] to-[#d4af37] bg-clip-text text-3xl font-black text-transparent">
                                {PHONE_NUMBER}
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={copyPhoneNumber}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-[#f8f3df] py-3 font-bold text-[#0B4F3A] hover:bg-[#f3e7bc]"
                                >
                                    <Copy size={17} />
                                    Copy Number
                                </button>

                                <button
                                    onClick={() => setShowCallPopup(false)}
                                    className="flex-1 rounded-2xl bg-[#0B4F3A] py-3 font-bold text-white hover:brightness-95"
                                >
                                    Close
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}