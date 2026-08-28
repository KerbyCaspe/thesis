import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    ChefHat,
    Utensils,
    Coffee,
    Cake,
    Fish,
    Beef,
    Drumstick,
    Leaf,
    ChevronRight,
    ArrowLeft,
} from "lucide-react";

const CATEGORIES = {
    beef: {
        name: "Beef Dishes",
        icon: <Beef className="h-6 w-6" />,
        color: "from-[#0f4d3c] via-[#1a6b54] to-[#0f6d51]",
        items: [
            "Beef Broccoli",
            "Beef Stroganoff",
            "Beef with Mushroom",
            "Beef Mechado",
            "Beef Caldereta",
            "Beef Kare-Kare",
            "Beef Teriyaki",
        ],
    },
    chicken: {
        name: "Chicken Dishes",
        icon: <Drumstick className="h-6 w-6" />,
        color: "from-[#1a6b54] via-[#0f6d51] to-[#14906b]",
        items: [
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
    },
    pork: {
        name: "Pork Dishes",
        icon: <Utensils className="h-6 w-6" />,
        color: "from-[#0f6d51] via-[#14906b] to-[#0b5a43]",
        items: [
            "Pork Hamonado",
            "Pork Caldereta",
            "Sweet and Sour Pork",
            "Grilled Pork with Mushroom Sauce",
            "Pork Mechado",
            "Pork Menudo",
            "Pork Loin with Gravy Sauce",
        ],
    },
    vegetables: {
        name: "Vegetables",
        icon: <Leaf className="h-6 w-6" />,
        color: "from-[#14906b] via-[#0b5a43] to-[#0e6a4f]",
        items: [
            "Chopsuey",
            "Green Peas with Quail Egg",
            "Mixed Vegetables with Quail Egg",
            "Stir-Fry Vegetables",
        ],
    },
    fish: {
        name: "Fish & Seafood",
        icon: <Fish className="h-6 w-6" />,
        color: "from-[#0b5a43] via-[#0e6a4f] to-[#0f4d3c]",
        items: [
            "Sweet and Sour Fish",
            "Fish Fillet with Tartar Sauce",
            "Seafood Kare-Kare",
        ],
    },
    pastaAndNoodles: {
        name: "Pasta & Noodles",
        icon: <Utensils className="h-6 w-6" />,
        color: "from-[#0f4d3c] via-[#1a6b54] to-[#0f6d51]",
        items: [
            "Baked Macaroni",
            "Creamy Carbonara",
            "Pasta Alfredo",
            "Spaghetti",
            "Pancit Canton",
            "Pancit Bihon",
        ],
    },
    desserts: {
        name: "Desserts",
        icon: <Cake className="h-6 w-6" />,
        color: "from-[#1a6b54] via-[#0f6d51] to-[#14906b]",
        items: [
            "Buko Salad",
            "Fruit Salad",
            "Buko Pandan",
            "Coffee Jelly",
            "Mango Sago",
        ],
    },
    drinks: {
        name: "Drinks & Beverages",
        icon: <Coffee className="h-6 w-6" />,
        color: "from-[#0f6d51] via-[#14906b] to-[#0b5a43]",
        items: [
            "Iced Tea",
            "Red Iced Tea",
            "Lemon Iced Tea",
            "Pineapple Juice",
            "Blue Lemonade",
            "Cucumber Lemonade",
            "Sago Gulaman",
        ],
    },
};

function Menu() {
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [isDark, setIsDark] = useState(false);

    return (
        <div className={`min-h-screen ${isDark ? "bg-[#0a211b]" : "bg-gradient-to-br from-[#f5f0e8] to-[#e8e4dc]"}`}>
            {/* Header */}
            <div className="relative overflow-hidden bg-[linear-gradient(135deg,#0f4d3c_0%,#1a6b54_50%,#0f4d3c_100%)]">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-30"></div>

                <div className="relative px-6 py-12 md:px-8">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white/90 transition hover:bg-white/20"
                    >
                        <ArrowLeft size={16} />
                        Back to Home
                    </Link>

                    <div className="mt-8 flex items-center gap-4">
                        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20">
                            <ChefHat className="h-8 w-8 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-extrabold tracking-tight text-white md:text-5xl">
                                Our Menu
                            </h1>
                            <p className="mt-2 text-sm font-semibold text-white/80 md:text-base">
                                Discover our delicious selection of dishes crafted with passion
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Menu Content */}
            <div className="px-6 py-12 md:px-8">
                {!selectedCategory ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {Object.entries(CATEGORIES).map(([key, category]) => (
                            <motion.button
                                key={key}
                                onClick={() => setSelectedCategory(key)}
                                whileHover={{ y: -8, scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                className={`group relative overflow-hidden rounded-3xl bg-gradient-to-br ${category.color} p-6 shadow-lg transition-all duration-300`}
                            >
                                <div className="absolute inset-0 bg-black/0 transition-all duration-300 group-hover:bg-black/10"></div>

                                <div className="relative">
                                    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
                                        {category.icon}
                                    </div>

                                    <h3 className="text-xl font-extrabold text-white">
                                        {category.name}
                                    </h3>

                                    <p className="mt-2 text-sm font-semibold text-white/80">
                                        {category.items.length} dishes available
                                    </p>

                                    <div className="mt-4 flex items-center gap-2 text-sm font-bold text-white/90">
                                        <span>View Menu</span>
                                        <ChevronRight size={16} className="transition-transform group-hover:translate-x-1" />
                                    </div>
                                </div>
                            </motion.button>
                        ))}
                    </div>
                ) : (
                    <AnimatePresence>
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            <button
                                onClick={() => setSelectedCategory(null)}
                                className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#0f4d3c] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1a6b54]"
                            >
                                <ArrowLeft size={16} />
                                Back to Categories
                            </button>

                            <div className={`rounded-3xl p-8 ${isDark ? "bg-[#0a211b] border border-white/10" : "bg-white shadow-xl"}`}>
                                <div className="mb-8 flex items-center gap-4">
                                    <div className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${CATEGORIES[selectedCategory].color}`}>
                                        {CATEGORIES[selectedCategory].icon}
                                    </div>
                                    <div>
                                        <h2 className="text-3xl font-extrabold text-[#0f4d3c]">
                                            {CATEGORIES[selectedCategory].name}
                                        </h2>
                                        <p className="mt-1 text-sm font-semibold text-gray-600">
                                            {CATEGORIES[selectedCategory].items.length} delicious options
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    {CATEGORIES[selectedCategory].items.map((item, index) => (
                                        <motion.div
                                            key={item}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: index * 0.05 }}
                                            className={`group rounded-2xl border-2 p-5 transition-all duration-300 hover:border-[#0f4d3c] hover:shadow-lg ${isDark ? "border-white/10 bg-white/5" : "border-gray-200 bg-gray-50"}`}
                                        >
                                            <div className="flex items-start gap-4">
                                                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${CATEGORIES[selectedCategory].color}`}>
                                                    <Utensils className="h-5 w-5 text-white" />
                                                </div>
                                                <div className="flex-1">
                                                    <h3 className={`font-extrabold ${isDark ? "text-white" : "text-gray-900"}`}>
                                                        {item}
                                                    </h3>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>

            {/* Footer */}
            <div className="px-6 py-8 text-center md:px-8">
                <p className={`text-sm font-semibold ${isDark ? "text-white/60" : "text-gray-600"}`}>
                    All dishes are prepared with the finest ingredients and cooked to perfection
                </p>
            </div>
        </div>
    );
}

export default Menu;
