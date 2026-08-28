import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopbar from "../components/AdminTopbar";

function AdminLayout() {
    const location = useLocation();

    const getSafeJson = (key) => {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    };

    const adminAuth = localStorage.getItem("adminAuth") === "true";
    const adminUser = getSafeJson("adminUser");
    const genericUser = getSafeJson("user");

    const isAdmin =
        adminAuth &&
        (adminUser?.role === "admin" || genericUser?.role === "admin");

    const [theme, setTheme] = useState(() => {
        const savedTheme = localStorage.getItem("adminTheme");
        return savedTheme === "dark" ? "dark" : "light";
    });

    useEffect(() => {
        const safeTheme = theme === "dark" ? "dark" : "light";

        localStorage.setItem("adminTheme", safeTheme);

        document.documentElement.setAttribute("data-theme", safeTheme);
        document.body.setAttribute("data-theme", safeTheme);

        document.documentElement.classList.remove("admin-dark", "admin-light");
        document.body.classList.remove("admin-dark", "admin-light");

        document.documentElement.classList.add(
            safeTheme === "dark" ? "admin-dark" : "admin-light"
        );
        document.body.classList.add(
            safeTheme === "dark" ? "admin-dark" : "admin-light"
        );
    }, [theme]);

    const handleToggleTheme = () => {
        setTheme((prev) => (prev === "dark" ? "light" : "dark"));
    };

    if (!isAdmin) {
        return <Navigate to="/admin-login" replace />;
    }

    return (
        <div
            data-admin-theme={theme}
            className={`admin-shell admin-theme-${theme} relative min-h-screen overflow-x-hidden transition-colors duration-300 ${theme === "dark"
                    ? "bg-[linear-gradient(180deg,#041612_0%,#07211b_48%,#0b2f25_100%)]"
                    : "bg-[linear-gradient(180deg,#edf6f2_0%,#f7fbf9_48%,#eef7f3_100%)]"
                }`}
        >
            <AdminSidebar theme={theme} />

            <div className="relative min-w-0 transition-all duration-300 lg:ml-[240px]">
                <AdminTopbar
                    currentPath={location.pathname}
                    theme={theme}
                    onToggleTheme={handleToggleTheme}
                />

                <main className="min-w-0 px-3 pb-5 pt-3 sm:px-4 sm:pb-6 sm:pt-4 md:px-5 md:pb-6 md:pt-5 lg:px-6 lg:pb-7 lg:pt-5">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                        className={`admin-main-surface relative min-w-0 rounded-[30px] border ${theme === "dark"
                                ? "border-white/10 bg-[linear-gradient(180deg,rgba(8,28,22,0.97)_0%,rgba(9,34,26,0.97)_100%)] shadow-[0_25px_60px_rgba(0,0,0,0.30)]"
                                : "border-[#dfe8e3] bg-[linear-gradient(180deg,rgba(255,255,255,0.98)_0%,rgba(250,252,251,0.98)_100%)] shadow-[0_25px_60px_rgba(15,77,60,0.10)]"
                            }`}
                    >
                        <div className="pointer-events-none absolute inset-0">
                            <motion.div
                                animate={{ y: [0, -10, 0] }}
                                transition={{ duration: 6, repeat: Infinity }}
                                className={`absolute -top-10 right-10 h-40 w-40 rounded-full blur-3xl ${theme === "dark"
                                        ? "bg-[#d4af37]/6"
                                        : "bg-[#d4af37]/8"
                                    }`}
                            />
                            <motion.div
                                animate={{ y: [0, 10, 0] }}
                                transition={{ duration: 7, repeat: Infinity }}
                                className={`absolute bottom-0 left-0 h-32 w-32 rounded-full blur-3xl ${theme === "dark"
                                        ? "bg-[#0f6d51]/8"
                                        : "bg-[#0f4d3c]/5"
                                    }`}
                            />
                        </div>

                        <div className="relative w-full p-3 sm:p-4 md:p-5 lg:p-6">
                            <div className="min-w-0">
                                <Outlet />
                            </div>
                        </div>
                    </motion.div>
                </main>
            </div>
        </div>
    );
}

export default AdminLayout;
