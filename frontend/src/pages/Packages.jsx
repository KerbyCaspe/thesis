import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    CheckCircle2,
    Gift,
    Sparkles,
    Camera,
    Mic2,
    PartyPopper,
    ChevronRight,
    Menu,
    X,
    Crown,
    Star,
    ArrowRight,
    HeartHandshake,
    ShieldCheck,
    Gem,
} from "lucide-react";
import logo from "../assets/logo.png";

const debutPackages = [
    {
        id: "diamond-debut",
        title: "Diamond Debut Package",
        price: "₱135,000",
        rawPrice: 135000,
        pax: "100 pax",
        includedPax: 100,
        category: "Debut Package",
        eventType: "Debut",
        features: [
            "Complete debut setup",
            "Red carpet",
            "Tiffany chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Professional event host",
            "Lights and sounds with DJ",
            "Two on-the-day coordinators",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Two-hour unlimited mobile bar",
            "Two-tier thematic cake",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer with same-day edit video",
            "Aerial shot",
            "Hair and makeup artist",
            "LED wall (9 × 12 feet)",
            "Free use of mannequin",
            "Sintra board or welcome board",
            "18 artificial lighted candles",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
    {
        id: "platinum-debut",
        title: "Platinum Debut Package",
        price: "₱120,000",
        rawPrice: 120000,
        pax: "100 pax",
        includedPax: 100,
        category: "Debut Package",
        eventType: "Debut",
        features: [
            "Complete debut setup",
            "Red carpet",
            "Tiffany chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Professional event host",
            "Lights and sounds with DJ",
            "Two on-the-day coordinators",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Two-hour unlimited mobile bar",
            "Two-tier thematic cake",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer with same-day edit video",
            "Aerial shot",
            "Hair and makeup artist",
            "AVP projector with white screen",
            "Free use of mannequin",
            "Sintra board or welcome board",
            "18 artificial lighted candles",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
    {
        id: "gold-debut",
        title: "Gold Debut Package",
        price: "₱105,000",
        rawPrice: 105000,
        pax: "100 pax",
        includedPax: 100,
        category: "Debut Package",
        eventType: "Debut",
        features: [
            "Complete debut setup",
            "Red carpet",
            "Monoblock chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Professional event host",
            "Lights and sounds with DJ",
            "Two on-the-day coordinators",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Two-hour unlimited mobile bar",
            "Two-tier thematic cake",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer",
            "MTV highlights with free aerial shot",
            "Free use of mannequin",
            "Sintra board or welcome board",
            "18 artificial lighted candles",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
    {
        id: "classic-debut",
        title: "Classic Debut Package",
        price: "₱62,000",
        rawPrice: 62000,
        pax: "100 pax",
        includedPax: 100,
        category: "Debut Package",
        eventType: "Debut",
        features: [
            "Complete debut setup",
            "Red carpet",
            "Monoblock chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Professional event host",
            "Lights and sounds with DJ",
            "On-the-day coordinator",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Free use of mannequin",
            "18 artificial lighted candles",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
];

const weddingPackages = [
    {
        id: "basic-wedding",
        title: "Basic Wedding Package",
        price: "₱58,000",
        rawPrice: 58000,
        pax: "100 pax",
        includedPax: 100,
        category: "Wedding Package",
        eventType: "Wedding",
        features: [
            "2 main courses",
            "Soup, pasta, dessert",
            "Rice",
            "Drinks",
            "Complete dining setup",
            "Skirted buffet table",
            "Uniformed waiters",
            "Basic table centerpiece",
            "Standard backdrop",
        ],
    },
    {
        id: "enhanced-wedding",
        title: "Enhanced Wedding Package",
        price: "₱65,000",
        rawPrice: 65000,
        pax: "100 pax",
        includedPax: 100,
        category: "Wedding Package",
        eventType: "Wedding",
        features: [
            "3 main courses",
            "Soup, pasta, dessert",
            "Rice",
            "Drinks",
            "Complete dining setup",
            "Skirted buffet table",
            "Uniformed waiters",
            "Flower centerpiece",
            "Elegant backdrop",
            "Cake",
        ],
    },
    {
        id: "premium-wedding",
        title: "Premium Wedding Package",
        price: "₱75,000",
        rawPrice: 75000,
        pax: "100 pax",
        includedPax: 100,
        category: "Wedding Package",
        eventType: "Wedding",
        features: [
            "4 main courses",
            "Soup, pasta, dessert",
            "Rice",
            "Drinks",
            "Complete dining setup",
            "Skirted buffet table",
            "Uniformed waiters",
            "Premium flower centerpiece",
            "Themed backdrop",
            "Cake",
            "Photobooth",
        ],
    },
    {
        id: "elite-wedding",
        title: "Elite Wedding Package",
        price: "₱82,000",
        rawPrice: 82000,
        pax: "100 pax",
        includedPax: 100,
        category: "Wedding Package",
        eventType: "Wedding",
        features: [
            "5 main courses",
            "Soup, pasta, dessert",
            "Rice",
            "Drinks",
            "Complete dining setup",
            "Skirted buffet table",
            "Uniformed waiters",
            "Premium flower centerpiece",
            "Themed backdrop",
            "Cake",
            "Photobooth",
            "Host",
            "Lights and sounds",
        ],
    },
    {
        id: "ultimate-wedding",
        title: "Ultimate Wedding Package",
        price: "₱90,000",
        rawPrice: 90000,
        pax: "100 pax",
        includedPax: 100,
        category: "Wedding Package",
        eventType: "Wedding",
        features: [
            "6 main courses",
            "Soup, pasta, dessert",
            "Rice",
            "Drinks",
            "Complete dining setup",
            "Skirted buffet table",
            "Uniformed waiters",
            "Premium flower centerpiece",
            "Themed backdrop",
            "Cake",
            "Photobooth",
            "Host",
            "Lights and sounds",
            "Coordinator",
            "Event styling",
        ],
    },
];

const kiddiePackages = [
    {
        id: "premium-kiddie",
        title: "Premium Kiddie Party Package",
        price: "₱88,000",
        rawPrice: 88000,
        pax: "100 pax",
        includedPax: 100,
        category: "Kiddie Party Package",
        eventType: "Birthday",
        features: [
            "Kiddie setup",
            "Red carpet",
            "Tiffany chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "30 kiddie chairs and tables",
            "Kids' menu: spaghetti, fried chicken, hotdog with mallows, dessert, rice, drinks",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Lights and sounds with DJ",
            "Clown, magician, or host",
            "Two-hour unlimited photobooth",
            "Two-tier themed cake",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer",
            "MTV highlights with free aerial shots",
            "Same-day edit video",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Two on-the-day coordinators",
            "30 pieces of loot bags",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Number standee",
            "Sintra board",
            "Happy Birthday neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
    {
        id: "ultimate-kiddie",
        title: "Ultimate Kiddie Party Package",
        price: "₱75,000",
        rawPrice: 75000,
        pax: "100 pax",
        includedPax: 100,
        category: "Kiddie Party Package",
        eventType: "Birthday",
        features: [
            "Kiddie setup",
            "Red carpet",
            "Tiffany chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "30 kiddie chairs and tables",
            "Kids' menu: spaghetti, fried chicken, hotdog with mallows, dessert, rice, drinks",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Lights and sounds with DJ",
            "Clown, magician, or host",
            "Two-hour unlimited photobooth",
            "Two-tier themed cake",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer with free aerial shots",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "On-the-day coordinator",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Number standee",
            "Sintra board",
            "Happy Birthday neon light signage",
            "Food tasting",
            "Free transportation around Dasmariñas",
        ],
    },
    {
        id: "supreme-kiddie",
        title: "Supreme Kiddie Party Package",
        price: "₱52,000",
        rawPrice: 52000,
        pax: "100 pax",
        includedPax: 100,
        category: "Kiddie Party Package",
        eventType: "Birthday",
        features: [
            "Kiddie setup",
            "Red carpet",
            "Monoblock chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "30 kiddie chairs and tables",
            "Kids' menu: spaghetti, fried chicken, hotdog with mallows, dessert, rice, drinks",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Lights and sounds with DJ",
            "Clown, magician, or host",
            "Two-hour unlimited photobooth",
            "On-the-day coordinator",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Number standee",
            "Happy Birthday neon light signage",
            "Food tasting",
            "Free transportation around Dasmariñas",
        ],
    },
    {
        id: "classic-kiddie",
        title: "Classic Kiddie Party Package",
        price: "₱40,000",
        rawPrice: 40000,
        pax: "100 pax",
        includedPax: 100,
        category: "Kiddie Party Package",
        eventType: "Birthday",
        features: [
            "Kiddie setup",
            "Red carpet",
            "Monoblock chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "30 kiddie chairs and tables",
            "Kids' menu: spaghetti, fried chicken, hotdog with mallows, dessert, rice, drinks",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Number standee",
            "Happy Birthday neon light signage",
            "Food tasting",
            "Free transportation around Dasmariñas",
        ],
    },
];

const christeningPackages = [
    {
        id: "supreme-christening",
        title: "Supreme Christening Package",
        price: "₱81,000",
        rawPrice: 81000,
        pax: "100 pax",
        includedPax: 100,
        category: "Christening Package",
        eventType: "Christening",
        features: [
            "Complete catering setup",
            "Red carpet",
            "Tiffany chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Two-hour unlimited photobooth",
            "On-the-day photographer with pre-photoshoot",
            "On-the-day videographer with MTV highlights",
            "Two-tier thematic cake",
            "Professional event host",
            "Lights and sounds with DJ",
            "Grazing table with five kinds of fruits",
            "Kakanin: sapin-sapin, puto, pitchi",
            "Cookies and biscuits",
            "Nachos and chips",
            "Brewed coffee and juice",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
    {
        id: "deluxe-christening",
        title: "Deluxe Christening Package",
        price: "₱53,000",
        rawPrice: 53000,
        pax: "100 pax",
        includedPax: 100,
        category: "Christening Package",
        eventType: "Christening",
        features: [
            "Complete catering setup",
            "Red carpet",
            "Monoblock chairs",
            "Round tables",
            "Table napkins",
            "Balloon or flower centerpiece",
            "Entrance arch",
            "Complete dining setup (glasses, flatware, silverware, goblets, cutlery)",
            "Skirted buffet table with elegant chafing dishes",
            "Uniformed waiters and servers",
            "Three main courses: Beef/Pork, Chicken, Fish/Vegetables",
            "Dessert",
            "Rice",
            "Drinks",
            "Two-hour unlimited photobooth",
            "On-the-day photographer with pre-photoshoot",
            "One-tier thematic cake",
            "Elegant backdrop",
            "Couch for the celebrant",
            "Neon light signage",
            "Food tasting",
            "Free transportation within limited areas",
        ],
    },
];
const addOns = [
    { name: "Lights and Sounds", price: "₱4,000", icon: <Mic2 className="h-5 w-5" /> },
    { name: "Host", price: "₱3,500", icon: <PartyPopper className="h-5 w-5" /> },
    { name: "Cake", price: "₱2,000", icon: <Gift className="h-5 w-5" /> },
    { name: "Photo", price: "₱5,000", icon: <Camera className="h-5 w-5" /> },
    { name: "Photo/Video", price: "₱15,000", icon: <Camera className="h-5 w-5" /> },
    { name: "SDE", price: "₱27,000", icon: <Sparkles className="h-5 w-5" /> },
];

const menuCategories = {
    beef: [
        "Beef Broccoli",
        "Beef Stroganoff",
        "Beef with Mushroom",
        "Beef Mechado",
        "Beef Caldereta",
        "Beef Kare-Kare",
        "Beef Teriyaki",
    ],
    chicken: [
        "Chicken Cordon Bleu",
        "Chicken Teriyaki",
        "Orange Chicken",
        "Breaded Baked Chicken",
        "Chicken Fillet with Gravy Sauce",
        "Fried Chicken",
        "Chicken Pastel",
        "Chicken Afritada",
        "Chicken Fillet Ala King",
    ],
    pork: [
        "Pork Hamonado",
        "Pork Caldereta",
        "Sweet and Sour Pork",
        "Grilled Pork with Mushroom Sauce",
        "Pork Mechado",
        "Pork Menudo",
        "Pork Loin with Gravy Sauce",
    ],
    vegetables: [
        "Chopsuey",
        "Green Peas with Quail Egg",
        "Mixed Vegetables with Quail Egg",
        "Stir-Fry Vegetables",
    ],
    fish: [
        "Sweet and Sour Fish",
        "Fish Fillet with Tartar Sauce",
        "Seafood Kare-Kare",
    ],
    pastaAndNoodles: [
        "Baked Macaroni",
        "Creamy Carbonara",
        "Pasta Alfredo",
        "Spaghetti",
        "Pancit Canton",
        "Pancit Bihon",
    ],
    desserts: [
        "Buko Salad",
        "Fruit Salad",
        "Buko Pandan",
        "Coffee Jelly",
        "Mango Sago",
    ],
    drinks: [
        "Iced Tea",
        "Red Iced Tea",
        "Lemon Iced Tea",
        "Pineapple Juice",
        "Blue Lemonade",
        "Cucumber Lemonade",
        "Sago Gulaman",
        "Fresh Lemonade",
        "Fresh Fruit Shake",
        "Iced Coffee",
    ],
};

const fallbackPackages = [
    ...debutPackages,
    ...kiddiePackages,
    ...christeningPackages,
    ...weddingPackages,
];

function getApiBaseUrl() {
    const envUrl = import.meta.env.VITE_API_URL?.trim();

    if (!envUrl) {
        return "https://ebitscatering.onrender.com/api";
    }

    const cleaned = envUrl.replace(/\/+$/, "");
    return cleaned.endsWith("/api") ? cleaned : `${cleaned}/api`;
}

const API_BASE_URL = getApiBaseUrl();

function formatPeso(value) {
    return `₱${Number(value || 0).toLocaleString()}`;
}

function safeArray(value) {
    if (Array.isArray(value)) return value;

    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return value
                .split(/[\n,]/)
                .map((item) => item.trim())
                .filter(Boolean);
        }
    }

    return [];
}

function normalizeEventType(value, packageName = "") {
    const raw = String(value || "").trim();

    if (raw) {
        const lowered = raw.toLowerCase();
        if (lowered.includes("wedding")) return "Wedding";
        if (lowered.includes("debut")) return "Debut";
        if (lowered.includes("birthday")) return "Birthday";
        if (lowered.includes("anniversary")) return "Anniversary";
        if (lowered.includes("baptismal")) return "Baptismal";
        if (lowered.includes("classic menu") || lowered.includes("menu")) return "Classic Menu";
        if (lowered.includes("add")) return "Add-on";
        return raw.charAt(0).toUpperCase() + raw.slice(1);
    }

    const name = String(packageName || "").toLowerCase();
    if (name.includes("wedding")) return "Wedding";
    if (name.includes("debut")) return "Debut";
    if (name.includes("birthday")) return "Birthday";
    if (name.includes("anniversary")) return "Anniversary";
    if (name.includes("baptismal")) return "Baptismal";
    if (name.includes("classic menu") || name.includes("menu")) return "Classic Menu";
    if (name.includes("add")) return "Add-on";

    return "";
}

function getAddonIcon(name = "") {
    const lowered = String(name).toLowerCase();

    if (lowered.includes("sound") || lowered.includes("host")) {
        return <Mic2 className="h-5 w-5" />;
    }

    if (lowered.includes("cake")) {
        return <Gift className="h-5 w-5" />;
    }

    if (lowered.includes("photo") || lowered.includes("video")) {
        return <Camera className="h-5 w-5" />;
    }

    if (lowered.includes("sde")) {
        return <Sparkles className="h-5 w-5" />;
    }

    return <PartyPopper className="h-5 w-5" />;
}

function normalizePackageFromAPI(item, index = 0) {
    const title =
        item?.title ||
        item?.name ||
        item?.package_name ||
        item?.packageName ||
        item?.package_type ||
        item?.packageType ||
        `Package ${index + 1}`;

    const packageGroup =
        item?.packageGroup ||
        item?.package_group ||
        item?.group ||
        normalizeEventType(item?.eventType || item?.event_type || item?.category || item?.type, title);

    const eventType = normalizeEventType(
        item?.eventType || item?.event_type || item?.category || item?.type || packageGroup,
        title
    );
    const fallbackMatch = fallbackPackages.find(
        (pkg) =>
            String(pkg.id || "").toLowerCase() ===
                String(item?.id || item?.package_id || "").toLowerCase() ||
            String(pkg.title || "").toLowerCase() === title.toLowerCase()
    );

    const rawPriceValue =
        item?.rawPrice ??
        item?.raw_price ??
        item?.price ??
        item?.package_price ??
        item?.total_price ??
        item?.amount ??
        0;

    const rawPrice = Number(String(rawPriceValue).replace(/[^0-9.]/g, "")) || 0;

    const rawIncludedPax =
        item?.includedPax ??
        item?.included_pax ??
        item?.good_for ??
        item?.guests ??
        item?.pax ??
        fallbackMatch?.includedPax ??
        null;

    const includedPax = rawIncludedPax != null
        ? Number(String(rawIncludedPax).replace(/[^0-9.]/g, "")) || null
        : null;

    const apiFeatures = safeArray(
        item?.features ||
        item?.inclusions ||
        item?.package_inclusions ||
        item?.description
    );
    const features = apiFeatures.length
        ? apiFeatures
        : safeArray(fallbackMatch?.features);

    return {
        id: item?.id || item?.package_id || `${eventType}-${title}-${index}`,
        title,
        price: formatPeso(rawPrice),
        rawPrice,
        pax: includedPax ? `${includedPax} pax` : item?.pax || "",
        includedPax,
        category:
            item?.category ||
            (eventType === "Wedding"
                ? "Wedding Package"
                : eventType === "Debut"
                    ? "Debut Package"
                    : packageGroup || "Package"),
        eventType,
        packageGroup,
        description: item?.description || "",
        features,
    };
}


const fadeUp = {
    hidden: { opacity: 0, y: 36 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.8,
            delay: i * 0.07,
            ease: [0.22, 1, 0.36, 1],
        },
    }),
};

const softScale = {
    hidden: { opacity: 0, scale: 0.965 },
    visible: {
        opacity: 1,
        scale: 1,
        transition: {
            duration: 0.75,
            ease: [0.22, 1, 0.36, 1],
        },
    },
};

const cardReveal = {
    hidden: { opacity: 0, y: 26, scale: 0.98 },
    visible: (i = 0) => ({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.7,
            delay: i * 0.05,
            ease: [0.22, 1, 0.36, 1],
        },
    }),
};

function SectionTitle({ eyebrow, title, highlight, desc, light = false }) {
    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="mb-10 text-center md:mb-14"
        >
            <div
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.28em] ${light
                    ? "border-white/15 bg-white/10 text-white/80"
                    : "border-[#e7dcc6] bg-[#fffaf0] text-[#0b4d3b]/70"
                    }`}
            >
                <Sparkles className="h-3.5 w-3.5 text-[#d4a514]" />
                {eyebrow}
            </div>

            <h2
                className={`mt-5 text-[32px] font-black leading-tight sm:text-[40px] md:text-[54px] ${light ? "text-white" : "text-[#0b4d3b]"
                    }`}
            >
                {title} <span className="text-[#d4a514]">{highlight}</span>
            </h2>

            <p
                className={`mx-auto mt-4 max-w-3xl text-[15px] leading-7 md:text-[16px] ${light ? "text-white/80" : "text-slate-600"
                    }`}
            >
                {desc}
            </p>
        </motion.div>
    );
}

function FloatingOrb({ className, delay = 0, duration = 8 }) {
    return (
        <motion.div
            className={className}
            animate={{ y: [0, -18, 0], x: [0, 12, 0], scale: [1, 1.05, 1] }}
            transition={{
                duration,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay,
            }}
        />
    );
}

function HeroParticle({ className, delay = 0, duration = 7 }) {
    return (
        <motion.div
            className={className}
            animate={{ y: [0, -24, 0], opacity: [0.2, 0.7, 0.2] }}
            transition={{
                duration,
                repeat: Infinity,
                ease: "easeInOut",
                delay,
            }}
        />
    );
}

function GlowButton({ children, onClick, icon, full = false }) {
    return (
        <motion.button
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.985 }}
            onClick={onClick}
            className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-[#f2bf2f] px-7 py-4 font-bold text-[#0b4d3b] shadow-[0_18px_36px_rgba(0,0,0,0.22)] transition ${full ? "w-full" : ""
                }`}
        >
            <span className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                <span className="absolute -left-10 top-0 h-full w-16 rotate-[20deg] bg-white/35 blur-md transition duration-700 group-hover:left-[110%]" />
            </span>
            <span className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-white/10" />
            <span className="relative z-10">{children}</span>
            {icon ? <span className="relative z-10">{icon}</span> : null}
        </motion.button>
    );
}

function PackageCard({ item, onQuote, badge, featured = false, dark = false }) {
    const features = Array.isArray(item?.features) ? item.features : [];
    const visibleFeatures = features.slice(0, 8);
    const extraCount = Math.max(features.length - visibleFeatures.length, 0);

    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={softScale}
            whileHover={{
                y: -12,
                scale: featured ? 1.025 : 1.012,
            }}
            className={`group relative flex h-full flex-col overflow-hidden rounded-[32px] border p-6 transition duration-300 md:p-7 ${featured
                ? dark
                    ? "border-[#f2bf2f]/35 bg-white text-[#0b4d3b] shadow-[0_28px_80px_rgba(0,0,0,0.24)] ring-1 ring-[#f2bf2f]/25"
                    : "border-[#f2bf2f]/40 bg-[linear-gradient(180deg,#fffdf8_0%,#fff7e3_100%)] text-[#0b4d3b] shadow-[0_28px_78px_rgba(191,151,39,0.18)] ring-1 ring-[#f2bf2f]/25"
                : dark
                    ? "border-white/10 bg-white text-[#0b4d3b] shadow-[0_18px_40px_rgba(0,0,0,0.18)]"
                    : "border-[#e7dfd1] bg-white text-[#0b4d3b] shadow-[0_14px_40px_rgba(15,23,42,0.06)]"
                }`}
        >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,165,20,0.14),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(11,77,59,0.08),transparent_24%)] opacity-0 transition duration-300 group-hover:opacity-100" />
            <div className="pointer-events-none absolute right-0 top-0 h-28 w-28 translate-x-8 -translate-y-8 rounded-full bg-[#f2bf2f]/10 blur-2xl" />
            <div className="pointer-events-none absolute left-[-35%] top-0 h-full w-[30%] rotate-[18deg] bg-white/25 opacity-0 blur-xl transition duration-700 group-hover:left-[115%] group-hover:opacity-100" />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-50" />

            <div className="relative z-10 flex items-start justify-between gap-4">
                <div className="min-w-0">
                    {badge ? (
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#fff3c8] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9b7510] shadow-[0_10px_18px_rgba(212,165,20,0.10)]">
                            <Crown className="h-3.5 w-3.5" />
                            {badge}
                        </div>
                    ) : (
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#f5f7f6] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#0b4d3b]/60">
                            <Gem className="h-3.5 w-3.5 text-[#d4a514]" />
                            Signature Offer
                        </div>
                    )}

                    <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#0b4d3b]/50">
                        {item.category}
                    </p>

                    <h3 className="mt-3 text-[24px] font-black leading-tight md:text-[28px]">
                        {item.title}
                    </h3>

                    <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-[#f5f7f6] px-3 py-1 text-xs font-semibold text-[#0b4d3b]/75">
                            {item.pax}
                        </span>
                        <span className="rounded-full bg-[#fff4cf] px-3 py-1 text-xs font-semibold text-[#9b7510]">
                            Elegant setup included
                        </span>
                    </div>
                </div>

                <div className="shrink-0 text-right">
                    <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                        Starting at
                    </p>
                    <p className="mt-2 text-[26px] font-black leading-none text-[#d1a31d] md:text-[32px]">
                        {item.price}
                    </p>
                </div>
            </div>

            <div className="relative z-10 my-6 h-px w-full bg-gradient-to-r from-[#d4a514] via-[#ecd796] to-transparent" />

            <ul className="relative z-10 flex-1 space-y-3">
                {visibleFeatures.map((feature, index) => (
                    <li
                        key={index}
                        className="flex items-start gap-3 text-[14px] text-slate-700 md:text-[15px]"
                    >
                        <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fff3cf] shadow-[0_4px_10px_rgba(212,165,20,0.12)]">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#c99d1a]" />
                        </div>
                        <span>{feature}</span>
                    </li>
                ))}

                {extraCount > 0 && (
                    <li className="pt-2 text-[13px] font-semibold text-[#0b4d3b]/70">
                        +{extraCount} more premium inclusions
                    </li>
                )}
            </ul>

            <div className="relative z-10 mt-7 flex flex-col gap-3 sm:flex-row">
                <GlowButton
                    onClick={() => onQuote(item)}
                    icon={<ArrowRight className="h-4 w-4" />}
                >
                    Get Quotation
                </GlowButton>

                <div className="inline-flex items-center justify-center rounded-2xl border border-[#e8dfce] bg-[#faf8f2] px-4 py-3 text-sm font-semibold text-[#0b4d3b]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)]">
                    Best for {item.eventType}
                </div>
            </div>
        </motion.div>
    );
}

function StatCard({ item, index, featured = false }) {
    return (
        <motion.div
            custom={index}
            variants={cardReveal}
            initial="hidden"
            animate="visible"
            whileHover={{ y: -4, scale: 1.01 }}
            className={`relative overflow-hidden rounded-[24px] border px-5 py-5 ${featured
                ? "border-[#f2bf2f]/25 bg-[#fff9e6]/95 text-[#0b4d3b] shadow-[0_10px_20px_rgba(242,191,47,0.06)]"
                : "border-white/12 bg-white/12 text-white"
                }`}
        >
            <div className="absolute right-0 top-0 h-20 w-20 translate-x-5 -translate-y-5 rounded-full bg-[#f2bf2f]/10 blur-2xl" />
            <p className={`relative z-10 text-sm ${featured ? "text-[#0b4d3b]/65" : "text-white/65"}`}>
                {item.label}
            </p>
            <p
                className={`relative z-10 mt-2 text-[22px] font-black leading-tight md:text-[26px] ${featured ? "text-[#0b4d3b]" : "text-[#f2bf2f]"
                    }`}
            >
                {item.value}
            </p>
        </motion.div>
    );
}
function AddOnCard({ addon, index }) {
    return (
        <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            custom={index}
            variants={cardReveal}
            whileHover={{ y: -8, scale: 1.015 }}
            className="group relative overflow-hidden rounded-[28px] border border-[#e8e2d6] bg-white p-6 shadow-[0_10px_28px_rgba(0,0,0,0.05)] transition hover:shadow-[0_22px_60px_rgba(212,165,20,0.18)]"
        >
            <div className="absolute right-0 top-0 h-24 w-24 translate-x-6 -translate-y-6 rounded-full bg-[#f2bf2f]/10 blur-2xl" />
            <div className="absolute left-[-35%] top-0 h-full w-[30%] rotate-[18deg] bg-white/30 opacity-0 blur-xl transition duration-700 group-hover:left-[115%] group-hover:opacity-100" />

            <div className="relative z-10 mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fbf4df] text-[#c99d1a] shadow-[0_8px_20px_rgba(212,165,20,0.08)]">
                {addon.icon || <PartyPopper className="h-5 w-5" />}
            </div>

            <h3 className="relative z-10 text-lg font-black text-[#0b4d3b] md:text-xl">
                {addon.name}
            </h3>
            <p className="relative z-10 mt-3 text-[28px] font-black text-[#d1a31d]">
                {addon.price}
            </p>
            <p className="relative z-10 mt-3 text-sm leading-6 text-slate-500">
                A premium add-on that enhances the event atmosphere and guest
                experience.
            </p>
        </motion.div>
    );
}

function Packages({ embedded = false }) {
    const navigate = useNavigate();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("wedding");
    const [packagesFromAPI, setPackagesFromAPI] = useState([]);

    const weddingRef = useRef(null);
    const debutRef = useRef(null);
    const otherPackagesRef = useRef(null);
    const addonsRef = useRef(null);

    useEffect(() => {
        let isMounted = true;

        const fetchPackages = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/packages/public`, {
                    method: "GET",
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Failed to load packages");
                }

                const data = await response.json();
                const list = Array.isArray(data) ? data : data?.packages || data?.data || [];
                const normalized = list
                    .map((item, index) => normalizePackageFromAPI(item, index))
                    .filter((item) => item.title);

                if (isMounted) {
                    setPackagesFromAPI(normalized);
                }
            } catch (error) {
                console.error("Failed to fetch packages:", error);
                if (isMounted) {
                    setPackagesFromAPI([]);
                }
            }
        };

        fetchPackages();

        return () => {
            isMounted = false;
        };
    }, []);
    const livePackages = useMemo(() => {
        const packageOnly = packagesFromAPI.filter((item) => {
            const group = String(item.packageGroup || item.category || item.eventType || "").toLowerCase();

            const isMenu = group.includes("classic menu") || group === "menu";
            const isAddOn = group.includes("add");

            return !isMenu && !isAddOn;
        });

        return packageOnly.length > 0 ? packageOnly : fallbackPackages;
    }, [packagesFromAPI]);

    const liveWeddingPackages = useMemo(() => {
        const filtered = livePackages.filter(
            (item) => item.eventType === "Wedding" || item.packageGroup === "Wedding"
        );

        return filtered.length > 0 ? filtered : weddingPackages;
    }, [livePackages]);

    const liveDebutPackages = useMemo(() => {
        const filtered = livePackages.filter(
            (item) => item.eventType === "Debut" || item.packageGroup === "Debut"
        );

        return filtered.length > 0 ? filtered : debutPackages;
    }, [livePackages]);

    const liveOtherPackages = useMemo(() => {
        return livePackages.filter((item) => {
            const eventType = String(item.eventType || "").toLowerCase();
            const group = String(item.packageGroup || item.category || "").toLowerCase();

            const isWedding = eventType === "wedding" || group.includes("wedding");
            const isDebut = eventType === "debut" || group.includes("debut");
            const isMenu = eventType === "classic menu" || group.includes("classic menu") || group === "menu";
            const isAddOn = eventType === "add-on" || group.includes("add-on");

            return !isWedding && !isDebut && !isMenu && !isAddOn;
        });
    }, [livePackages]);

    const liveAddOns = useMemo(() => {
        const filtered = packagesFromAPI.filter((item) => {
            const group = String(item.packageGroup || item.category || item.eventType || "").toLowerCase();
            return group.includes("add");
        });

        if (filtered.length === 0) return addOns;

        return filtered.map((item) => ({
            name: item.title,
            price: item.price,
            icon: getAddonIcon(item.title),
        }));
    }, [packagesFromAPI]);

    const stats = useMemo(
        () => [
            { label: "Starting Rate", value: "₱20,000" },
            { label: "Guest Capacity", value: "50–100 pax" },
            { label: "Event Styles", value: "Wedding & Debut" },
            { label: "Luxury Touch", value: "Premium Setup" },
        ],
        []
    );

    const highlights = useMemo(
        () => [
            {
                icon: <Crown className="h-5 w-5 text-[#f2bf2f]" />,
                label: "Elegant Styling",
            },
            {
                icon: <ShieldCheck className="h-5 w-5 text-[#f2bf2f]" />,
                label: "Trusted Service",
            },
            {
                icon: <HeartHandshake className="h-5 w-5 text-[#f2bf2f]" />,
                label: "Memorable Experience",
            },
        ],
        []
    );

    const handleGetQuotation = (selectedPackage) => {
        localStorage.setItem("selectedPackage", JSON.stringify(selectedPackage));
        navigate("/quotation");
    };

    const scrollToSection = (section) => {
        const map = {
            wedding: weddingRef,
            debut: debutRef,
            other: otherPackagesRef,
            addons: addonsRef,
        };

        const target = map[section]?.current;
        if (!target) return;

        setActiveTab(section);

        const top = target.getBoundingClientRect().top + window.scrollY - 130;
        window.scrollTo({
            top,
            behavior: "smooth",
        });
    };

    useEffect(() => {
        const sections = [
            { key: "wedding", ref: weddingRef },
            { key: "debut", ref: debutRef },
            { key: "other", ref: otherPackagesRef },
            { key: "addons", ref: addonsRef },
        ];

        const handleScroll = () => {
            const scrollPosition = window.scrollY + 180;

            let current = "wedding";

            for (const section of sections) {
                const el = section.ref.current;
                if (!el) continue;

                const top = el.offsetTop;
                if (scrollPosition >= top) {
                    current = section.key;
                }
            }

            setActiveTab(current);
        };

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const mobileLinkClass =
        "block rounded-2xl px-4 py-3 text-base font-semibold text-white transition hover:bg-white/10";

    const navTabs = [
        { key: "wedding", label: "Wedding" },
        { key: "debut", label: "Debut" },
        ...(liveOtherPackages.length > 0
            ? [{ key: "other", label: "Other Packages" }]
            : []),
        { key: "addons", label: "Add-ons" },
    ];
    return (<div className={`${embedded ? "" : "min-h-screen"} overflow-x-hidden bg-[#f6f3ec] text-[#0b4d3b]`}>

        {!embedded && (
            <header className="sticky top-0 z-50 flex h-[82px] items-center justify-between gap-4 border-b border-white/10 bg-[#0b4d3b]/80 px-5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] backdrop-blur-2xl md:px-10 lg:px-14">
                <Link to="/" className="flex min-w-0 items-center gap-3">
                    <img
                        src={logo}
                        alt="Ebit's Catering and Services"
                        className="h-12 w-12 shrink-0 rounded-full border border-yellow-400/45 object-cover shadow-[0_10px_24px_rgba(0,0,0,0.18)]"
                    />
                    <div className="min-w-0 leading-none">
                        <h1 className="truncate text-[17px] font-extrabold tracking-tight text-yellow-400 sm:text-[21px] md:text-[25px]">
                            Ebit&apos;s Catering and Services
                        </h1>
                    </div>
                </Link>

                <nav className="hidden items-center gap-7 text-[15px] md:flex">
                    <Link
                        to="/"
                        className="relative px-1 pb-1 font-medium text-white transition after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:rounded-full after:bg-[#f5c94a] hover:text-[#f5c94a] hover:after:w-full after:transition-all"
                    >
                        Home
                    </Link>

                    <Link
                        to="/packages"
                        className="relative px-1 pb-1 font-medium text-[#f5c94a] transition after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#f5c94a]"
                    >
                        Packages
                    </Link>

                </nav>

                <button
                    type="button"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                    className="inline-flex shrink-0 items-center justify-center rounded-xl border border-white/20 p-2 md:hidden"
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                </button>

                <AnimatePresence>
                    {mobileMenuOpen && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="absolute left-0 right-0 top-[82px] overflow-hidden border-t border-white/10 bg-[#0b4d3b]/95 px-5 pb-4 shadow-md backdrop-blur-xl md:hidden"
                        >
                            <div className="flex flex-col gap-2 pt-4">
                                <Link
                                    to="/"
                                    className={mobileLinkClass}
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Home
                                </Link>
                                <Link
                                    to="/packages"
                                    className={mobileLinkClass}
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Packages
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </header>
        )}

        <section className="relative isolate overflow-hidden bg-[linear-gradient(135deg,#072f25_0%,#0b4d3b_45%,#10624a_100%)] px-5 pb-20 pt-14 md:px-10 md:pb-24 md:pt-20 lg:px-20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(242,191,47,0.16),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.07),transparent_20%)]" />
            <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.55)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.55)_1px,transparent_1px)] [background-size:34px_34px]" />
            <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(255,255,255,0.02),transparent,rgba(0,0,0,0.08))]" />

            <FloatingOrb className="absolute left-[4%] top-[14%] h-36 w-36 rounded-full bg-[#f2bf2f]/10 blur-3xl" />
            <FloatingOrb
                className="absolute right-[8%] top-[10%] h-44 w-44 rounded-full bg-white/8 blur-3xl"
                delay={1}
                duration={10}
            />
            <FloatingOrb
                className="absolute bottom-[10%] left-[38%] h-36 w-36 rounded-full bg-[#f2bf2f]/10 blur-3xl"
                delay={0.7}
                duration={9}
            />

            <HeroParticle className="absolute left-[18%] top-[22%] h-2 w-2 rounded-full bg-white/50" delay={0.4} />
            <HeroParticle className="absolute left-[30%] top-[14%] h-1.5 w-1.5 rounded-full bg-[#f2bf2f]/70" delay={1} duration={6} />
            <HeroParticle className="absolute right-[24%] top-[26%] h-2 w-2 rounded-full bg-white/50" delay={0.7} duration={8} />
            <HeroParticle className="absolute right-[14%] bottom-[22%] h-1.5 w-1.5 rounded-full bg-[#f2bf2f]/70" delay={0.3} duration={7} />

            <div className="relative z-10 mx-auto max-w-7xl">
                <div className="grid items-center gap-10 lg:grid-cols-[1.08fr_.92fr]">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={fadeUp}
                        className="text-white"
                    >
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs text-white/90 shadow-[0_8px_20px_rgba(0,0,0,0.14)] backdrop-blur-sm md:text-sm">
                            <Sparkles size={14} className="text-[#f2bf2f]" />
                            Premium packages crafted for once-in-a-lifetime moments
                        </div>

                        <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.4em] text-white/60 md:text-xs">
                            Ebit&apos;s Catering Collection
                        </p>

                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                            className="mt-4 max-w-4xl text-[38px] font-black leading-[0.98] sm:text-[52px] md:text-[70px]"
                        >
                            Luxury Event
                            <span className="mt-1 block bg-gradient-to-r from-[#f8d35a] via-[#f2bf2f] to-[#d4a514] bg-clip-text text-transparent">
                                Packages That Impress
                            </span>
                        </motion.h2>

                        <p className="mt-6 max-w-2xl text-[15px] leading-8 text-white/82 md:text-[17px]">
                            Discover beautifully curated wedding and debut packages with
                            premium styling, elegant inclusions, optional add-ons, and a
                            polished presentation that feels aligned with your best pages.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-4">
                            <GlowButton
                                onClick={() =>
                                    handleGetQuotation({
                                        id: "general-quotation",
                                        title: "General Package Inquiry",
                                    })
                                }
                                icon={<ArrowRight size={18} />}
                            >
                                Get Quotation
                            </GlowButton>
                        </div>

                        <div className="mt-10 grid gap-4 sm:grid-cols-3">
                            {highlights.map((item, index) => (
                                <motion.div
                                    key={item.label}
                                    custom={index}
                                    variants={cardReveal}
                                    initial="hidden"
                                    animate="visible"
                                    whileHover={{ y: -4, scale: 1.01 }}
                                    className="rounded-[24px] border border-white/12 bg-white/10 px-5 py-4 shadow-[0_10px_24px_rgba(0,0,0,0.12)] backdrop-blur-lg"
                                >
                                    <div className="mb-3">{item.icon}</div>
                                    <p className="text-sm font-semibold text-white/90">
                                        {item.label}
                                    </p>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={softScale}
                        className="relative"
                    >
                        <div className="absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#f2bf2f]/16 blur-3xl" />
                        <div className="absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-white/12 blur-3xl" />

                        <motion.div
                            animate={{ y: [0, -6, 0] }}
                            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                            className="relative rounded-[36px] border border-white/12 bg-white/10 p-4 shadow-[0_30px_70px_rgba(0,0,0,0.28)] backdrop-blur-2xl"
                        >
                            <div className="rounded-[30px] border border-white/12 bg-[linear-gradient(180deg,rgba(255,255,255,0.16),rgba(255,255,255,0.08))] p-5 md:p-6">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/65">
                                            Featured Collection
                                        </p>
                                        <h3 className="mt-3 text-[28px] font-black leading-tight text-white md:text-[34px]">
                                            Signature
                                            <span className="mt-1 block text-[#f2bf2f]">
                                                Celebration Packages
                                            </span>
                                        </h3>
                                    </div>

                                    <div className="rounded-2xl border border-[#f2bf2f]/20 bg-[#f2bf2f]/14 p-3 shadow-[0_10px_24px_rgba(242,191,47,0.12)]">
                                        <Gem className="h-7 w-7 text-[#f2bf2f]" />
                                    </div>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                    {stats.map((item, index) => (
                                        <StatCard
                                            key={item.label}
                                            item={item}
                                            index={index}
                                            featured={index === 0 || index === 3}
                                        />
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>
                </div>
            </div>
        </section>

        <section className="sticky top-[72px] z-40 border-b border-[#e7dfd1] bg-[#f6f3ec]/85 backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-5 py-3 md:px-8">
                {navTabs.map((tab) => {
                    const active = activeTab === tab.key;
                    return (
                        <button
                            key={tab.key}
                            type="button"
                            onClick={() => scrollToSection(tab.key)}
                            className={`whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-bold transition ${active
                                ? "bg-[#0b4d3b] text-white shadow-[0_12px_24px_rgba(11,77,59,0.22)]"
                                : "border border-[#dfd6c7] bg-white text-[#0b4d3b] hover:-translate-y-0.5 hover:border-[#d4a514]/40 hover:text-[#0b4d3b]"
                                }`}
                        >
                            {tab.label}
                        </button>
                    );
                })}
            </div>
        </section>

        <section className="relative bg-[linear-gradient(180deg,#f6f3ec_0%,#f0f4f1_100%)] px-5 py-20 md:px-10 md:py-24 lg:px-20">
            <div className="mx-auto max-w-6xl">
                <SectionTitle
                    eyebrow="Quick Rate Guide"
                    title="Starting"
                    highlight="Rates"
                    desc="A clean overview of standard catering package rates based on guest count."
                />

                <div className="grid gap-5 md:grid-cols-3">
                    {[
                        { pax: "50 Pax", price: "₱20,000", note: "Ideal for intimate celebrations" },
                        { pax: "75 Pax", price: "₱30,000", note: "Balanced and flexible setup" },
                        { pax: "100 Pax", price: "₱40,000", note: "Best for bigger memorable events" },
                    ].map((rate, index) => (
                        <motion.div
                            key={rate.pax}
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, amount: 0.2 }}
                            custom={index}
                            variants={cardReveal}
                            whileHover={{ y: -8, scale: 1.015 }}
                            className={`relative overflow-hidden rounded-[30px] border p-7 text-center transition ${index === 1
                                ? "border-transparent bg-[linear-gradient(180deg,#0b4d3b_0%,#08392d_100%)] text-white shadow-[0_20px_50px_rgba(11,77,59,0.25)]"
                                : "border-[#e8dfd1] bg-white text-[#0b4d3b] shadow-[0_12px_30px_rgba(15,23,42,0.05)]"
                                }`}
                        >
                            <div className="absolute right-0 top-0 h-28 w-28 translate-x-6 -translate-y-6 rounded-full bg-[#f2bf2f]/10 blur-2xl" />

                            <p className="relative z-10 text-sm font-semibold uppercase tracking-[0.28em] opacity-70">
                                Guest Count
                            </p>
                            <h3 className="relative z-10 mt-3 text-[32px] font-black md:text-[40px]">
                                {rate.pax}
                            </h3>
                            <div className="relative z-10 mx-auto my-5 h-[3px] w-14 rounded-full bg-[#d7ad34]" />
                            <p className="relative z-10 text-[34px] font-black text-[#d7ad34] md:text-[44px]">
                                {rate.price}
                            </p>
                            <p
                                className={`relative z-10 mt-4 text-sm leading-6 ${index === 1 ? "text-white/75" : "text-slate-500"
                                    }`}
                            >
                                {rate.note}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>

        <section className="bg-[#f0f4f1] px-5 pb-20 md:px-10 md:pb-24 lg:px-20">
            <motion.div
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                variants={softScale}
                className="mx-auto max-w-6xl rounded-[34px] border border-[#eadfbe] bg-[linear-gradient(135deg,#fffaf0_0%,#fff4d9_100%)] p-7 shadow-[0_18px_48px_rgba(0,0,0,0.08)] md:p-9"
            >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                    <div className="flex items-start gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#f2bf2f]/20">
                            <Gift className="h-7 w-7 text-[#b78a11]" />
                        </div>

                        <div>
                            <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#0b4d3b]/55 md:text-xs">
                                Special Inclusion
                            </p>
                            <h3 className="mt-3 text-[28px] font-black text-[#0b4d3b] md:text-[40px]">
                                Free <span className="text-[#d4a514]">Backdrop</span>
                            </h3>
                            <p className="mt-3 max-w-2xl leading-7 text-slate-600">
                                Selected offers include a complimentary backdrop to elevate
                                the styling, ambiance, and overall presentation of your
                                celebration.
                            </p>
                        </div>
                    </div>

                    <div className="inline-flex w-fit items-center gap-2 rounded-full bg-[#0c5a43] px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_rgba(12,90,67,0.2)]">
                        <Gift className="h-4 w-4 text-[#f2bf2f]" />
                        Included in selected packages
                    </div>
                </div>
            </motion.div>
        </section>
        <section
            ref={weddingRef}
            className="bg-white px-5 py-20 md:px-10 md:py-24 lg:px-20"
        >
            <div className="mx-auto max-w-7xl">
                <SectionTitle
                    eyebrow="Wedding Collection"
                    title="Wedding"
                    highlight="Packages"
                    desc="Curated wedding package offers designed for elegant, polished, and memorable celebrations."
                />

                <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">

                    {liveWeddingPackages.map((item, index) => (
                        <PackageCard
                            key={item.id}
                            item={item}
                            onQuote={handleGetQuotation}
                            badge={
                                index === 2
                                    ? "Popular Choice"
                                    : index === 4
                                        ? "Ultimate"
                                        : ""
                            }
                            featured={index === 2 || index === 4}
                        />
                    ))}
                </div>
            </div>
        </section>

        <section
            ref={debutRef}
            className="relative overflow-hidden bg-[linear-gradient(180deg,#0b4d3b_0%,#082f25_100%)] px-5 py-20 md:px-10 md:py-24 lg:px-20"
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(242,191,47,0.12),transparent_24%),radial-gradient(circle_at_bottom_left,rgba(255,255,255,0.06),transparent_18%)]" />
            <div className="absolute inset-0 opacity-[0.06] [background-image:linear-gradient(rgba(255,255,255,0.7)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.7)_1px,transparent_1px)] [background-size:42px_42px]" />

            <div className="relative z-10 mx-auto max-w-7xl">
                <SectionTitle
                    eyebrow="Debut Collection"
                    title="Debut"
                    highlight="Packages"
                    desc="Premium selections crafted for glamorous and unforgettable debut celebrations."
                    light
                />

                <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                    {liveDebutPackages.map((item, index) => (
                        <PackageCard
                            key={item.id}
                            item={item}
                            onQuote={handleGetQuotation}
                            badge={
                                index === 1
                                    ? "Recommended"
                                    : index === 3
                                        ? "Elite Choice"
                                        : ""
                            }
                            featured={index === 1 || index === 3}
                            dark
                        />
                    ))}
                </div>
            </div>
        </section>

        {liveOtherPackages.length > 0 && (
            <section
                ref={otherPackagesRef}
                className="bg-white px-5 py-20 md:px-10 md:py-24 lg:px-20"
            >
                <div className="mx-auto max-w-7xl">
                    <SectionTitle
                        eyebrow="Celebration Collection"
                        title="Other Event"
                        highlight="Packages"
                        desc="Additional packages for birthdays, anniversaries, baptismal celebrations, corporate events, and custom occasions."
                    />

                    <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
                        {liveOtherPackages.map((item, index) => (
                            <PackageCard
                                key={item.id}
                                item={item}
                                onQuote={handleGetQuotation}
                                badge={index === 0 ? "Available" : ""}
                                featured={index === 0}
                            />
                        ))}
                    </div>
                </div>
            </section>
        )}

        <section
            ref={addonsRef}
            className="bg-[#f6f3ec] px-5 py-20 md:px-10 md:py-24 lg:px-20"
        >
            <div className="mx-auto max-w-6xl">
                <SectionTitle
                    eyebrow="Optional Services"
                    title="Available"
                    highlight="Add-ons"
                    desc="Optional enhancements you can include to make your celebration even more complete and premium."
                />

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {liveAddOns.map((addon, index) => (
                        <AddOnCard key={addon.name} addon={addon} index={index} />
                    ))}
                </div>
            </div>
        </section>
    </div>
    );
}

export default Packages;
