import { useState, useEffect, useCallback } from "react";
import {
    Plus,
    UserRound,
    Search,
    X,
    Bell,
    House,
    LogOut
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import SearchBar from "./SearchBar";
import CreatePostModal from "./CreatePostModal";

const categories = [
    "All",
    "Technology",
    "Productivity",
    "Lifestyle",
    "Education",
    "Travel",
    "Personal",
    "Other"
];

function Navbar({ onPostCreated }) {
    const [showModal, setShowModal] = useState(false);
    const [showSearch, setShowSearch] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);
    const [activeCategory, setActiveCategory] = useState("All");

    const navigate = useNavigate();

    const fetchUnreadCount = useCallback(async () => {
        try {
            const response = await fetch(
                "http://localhost:3000/notifications/unread-count",
                { credentials: "include" }
            );

            if (!response.ok) return;

            const data = await response.json();
            setUnreadCount(data.count || 0);
        } catch (error) {
            console.error("Failed to fetch unread count:", error);
        }
    }, []);

    useEffect(() => {
        fetchUnreadCount();
        const interval = setInterval(fetchUnreadCount, 30000);
        return () => clearInterval(interval);
    }, [fetchUnreadCount]);

    useEffect(() => {
        const onCategory = event => {
            setActiveCategory(event.detail || "All");
        };

        window.addEventListener("greypost-category-change", onCategory);
        return () => window.removeEventListener("greypost-category-change", onCategory);
    }, []);

    function chooseCategory(category) {
        setActiveCategory(category);

        window.dispatchEvent(
            new CustomEvent("greypost-category-change", {
                detail: category
            })
        );

        if (window.location.pathname !== "/") navigate("/");
    }

    async function handleLogout() {
        if (loggingOut) return;
        setLoggingOut(true);

        try {
            const response = await fetch("http://localhost:3000/logout", {
                method: "GET",
                credentials: "include"
            });

            if (response.ok) navigate("/login");
        } catch (error) {
            console.error("Logout failed:", error);
        } finally {
            setLoggingOut(false);
        }
    }

    return (
        <>
            <header className="sticky top-0 z-50 border-b border-[#EFE4EC] bg-[#FFFBF9]/90 backdrop-blur-xl">
                {/* same max-width + side padding as <main> in Home so the logo lines up with the content */}
                <nav className="mx-auto flex min-h-[74px] max-w-[1440px] items-center gap-4 px-5 sm:px-8 lg:px-12">

                    {showSearch ? (
                        <>
                            <div className="min-w-0 flex-1">
                                <SearchBar />
                            </div>
                            <button
                                onClick={() => setShowSearch(false)}
                                className="flex h-10 w-10 items-center justify-center rounded-full text-[#492747] hover:bg-[#EAE0F4]"
                            >
                                <X size={20} />
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={() => navigate("/")}
                                className="shrink-0 font-serif text-[26px] font-bold tracking-tight text-[#211A29]"
                            >
                                GreyPost<span className="text-[#6B2FA0]">.</span>
                            </button>

                            <div className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 xl:flex">
                                {categories.map(category => (
                                    <button
                                        key={category}
                                        onClick={() => chooseCategory(category)}
                                        className={`whitespace-nowrap rounded-full px-4 py-2 text-[14px] font-medium transition ${
                                            activeCategory === category
                                                ? "bg-[#E9DDF3] text-[#3E2147]"
                                                : "text-[#2B2230] hover:bg-[#F3EAF4]"
                                        }`}
                                    >
                                        {category === "All" ? "Home" : category}
                                    </button>
                                ))}
                            </div>

                            <div className="ml-auto flex shrink-0 items-center gap-1.5">
                                <button
                                    onClick={() => setShowSearch(true)}
                                    aria-label="Search"
                                    className="flex h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <Search size={21} />
                                </button>

                                <button
                                    onClick={() => navigate("/notifications")}
                                    aria-label="Notifications"
                                    className="relative flex h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <Bell size={21} />
                                    {unreadCount > 0 && (
                                        <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#6B2FA0] px-1 text-[9px] font-bold text-white">
                                            {unreadCount > 99 ? "99+" : unreadCount}
                                        </span>
                                    )}
                                </button>

                                <button
                                    onClick={() => navigate("/")}
                                    aria-label="Home"
                                    className="hidden h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-[#F0E5F1] sm:flex"
                                >
                                    <House size={21} />
                                </button>

                                <button
                                    onClick={() => setShowModal(true)}
                                    className="ml-1.5 flex h-11 items-center gap-2 rounded-full bg-[#4A2650] px-5 text-[15px] font-semibold text-white shadow-[0_6px_16px_rgba(74,38,80,0.22)] transition hover:bg-[#623468]"
                                >
                                    <Plus size={18} />
                                    <span>Write</span>
                                </button>

                                <button
                                    onClick={() => navigate("/profile")}
                                    aria-label="Profile"
                                    className="ml-1.5 flex h-11 w-11 items-center justify-center rounded-full border border-[#E6D9E3] bg-white/60 text-[#2B2230] transition hover:bg-[#F0E5F1]"
                                >
                                    <UserRound size={20} />
                                </button>

                                <button
                                    onClick={handleLogout}
                                    disabled={loggingOut}
                                    aria-label="Logout"
                                    className="hidden h-10 w-10 items-center justify-center rounded-full text-[#2B2230] transition hover:bg-red-50 hover:text-red-600 sm:flex"
                                >
                                    <LogOut size={19} />
                                </button>
                            </div>
                        </>
                    )}
                </nav>

                {!showSearch && (
                    <div className="flex gap-1 overflow-x-auto border-t border-[#F1E8EF] px-4 py-2 scrollbar-hide xl:hidden">
                        {categories.map(category => (
                            <button
                                key={category}
                                onClick={() => chooseCategory(category)}
                                className={`whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium ${
                                    activeCategory === category
                                        ? "bg-[#E9DDF3] text-[#3E2147]"
                                        : "text-[#2B2230] hover:bg-[#F3EAF4]"
                                }`}
                            >
                                {category === "All" ? "Home" : category}
                            </button>
                        ))}
                    </div>
                )}
            </header>

            {showModal && (
                <CreatePostModal
                    onClose={() => setShowModal(false)}
                    onPostCreated={onPostCreated}
                />
            )}
        </>
    );
}

export default Navbar;